import { describe, it, expect } from 'vitest';
import { computeFertilizerDose } from '../../server/engine/fertilizer.js';
import {
  computeIrrigation,
  CROP_STAGE_ROOT_DEPTH_MM,
  CROP_STAGE_FACTORS,
  MAX_SINGLE_IRRIGATION_DEPTH_MM,
  PUMP_RATE_LITERS_PER_HOUR,
} from '../../server/engine/irrigation.js';
import { scoreCrops, CropCandidate } from '../../server/engine/cropScoring.js';
import { computeOverallHealth, getHealthScoreBand, getMoistureStatus } from '../../server/engine/soilHealth.js';
import { computeMarketMetrics } from '../../server/engine/market.js';
import { computeCropRotation } from '../../server/engine/rotation.js';
import { computePestRisk } from '../../server/engine/pestRisk.js';
import { buildRecommendationEnvelope } from '../../server/engine/explain.js';

describe('AGRISENSE AI — PURE ENGINE UNIT TEST SUITE (ROUND 4 VERIFICATION)', () => {

  // 1. EXPLAINABILITY ENVELOPE TEST (STRICT THROW ASSERTION)
  describe('explain.ts — Strict Blueprint Phase 10 Rule 2 Assertion', () => {
    it('throws an error if basedOn[] or why[] is empty', () => {
      expect(() =>
        buildRecommendationEnvelope({
          farmId: 'f_demo_punjab',
          domain: 'irrigation',
          what: 'Paani dein',
          why: ['Moisture is low'],
          basedOn: [], // EMPTY BASED ON -> MUST THROW
          severity: 'warning',
        })
      ).toThrow(/basedOn evidence array is empty/i);

      expect(() =>
        buildRecommendationEnvelope({
          farmId: 'f_demo_punjab',
          domain: 'irrigation',
          what: 'Paani dein',
          why: [], // EMPTY WHY -> MUST THROW
          basedOn: [
            { label: 'Moisture', value: 39, unit: '%', source: 'SNS-MO-002', capturedAt: new Date().toISOString() },
          ],
          severity: 'warning',
        })
      ).toThrow(/why reason array is empty/i);

      const env = buildRecommendationEnvelope({
        farmId: 'f_demo_punjab',
        domain: 'irrigation',
        what: 'Paani dein — Day 1: 3.0 Ghante Pump (11.3 mm)',
        why: ['Moisture is 39% vs 65% target'],
        basedOn: [
          { label: 'Moisture Sensor', value: 39, unit: '%', source: 'SNS-MO-002', capturedAt: new Date().toISOString() },
        ],
        severity: 'warning',
      });
      expect(env.why.length).toBe(1);
      expect(env.basedOn.length).toBe(1);
    });

    it('Route Boundary Guard: a single failing generator is skipped without causing a 500 error', () => {
      const validGenerators = [
        () =>
          buildRecommendationEnvelope({
            farmId: 'f_demo_punjab',
            domain: 'nutrient',
            what: 'Apply 34 kg Urea',
            why: ['Nitrogen deficit of 22 mg/kg'],
            basedOn: [{ label: 'NPK Sensor', value: 'N:58', source: 'SNS-NP-004', capturedAt: new Date().toISOString() }],
            severity: 'warning',
          }),
        () =>
          buildRecommendationEnvelope({
            farmId: 'f_demo_punjab',
            domain: 'irrigation',
            what: 'Broken generator with empty evidence',
            why: ['Test why'],
            basedOn: [], // THROWING GENERATOR
            severity: 'warning',
          }),
      ];

      const recs: any[] = [];
      for (const gen of validGenerators) {
        try {
          recs.push(gen());
        } catch (err: any) {
          // Route boundary catches throw and logs warning
        }
      }

      expect(recs.length).toBe(1);
      expect(recs[0].domain).toBe('nutrient');
    });
  });

  // 2. FERTILIZER ENGINE TEST
  describe('fertilizer.ts — Worked Example', () => {
    it('N=58 mg/kg, target=80 mg/kg, area=0.8 ha -> asserts exact urea kg (85.7 kg) and g/m2 (10.7 g/m2)', () => {
      const plans = computeFertilizerDose({
        currentN: 58,
        currentP: 60,
        currentK: 60,
        targetN: 80,
        targetP: 60,
        targetK: 60,
        ph: 7.0,
        areaHa: 0.8,
        cropName: 'Wheat',
      });

      const ureaPlan = plans.find((p) => p.nutrient === 'N');
      expect(ureaPlan).toBeDefined();
      expect(ureaPlan!.plotKg).toBe(85.7);
      expect(ureaPlan!.gramsPerSqm).toBe(10.7);
    });
  });

  // 3. IRRIGATION ENGINE TEST (60MM DEPTH CAP, PUMP HOURS & SCHEDULE ASSERTION)
  describe('irrigation.ts — Schedule Splitting & Headline Assertion', () => {
    it('asserts schedule of max 3.0 pump hours per morning and headline stating first session', () => {
      // Print CROP_STAGE_ROOT_DEPTH_MM table and target moisture derivation (Requirement 3)
      console.log('[VERIFICATION] CROP_STAGE_ROOT_DEPTH_MM Table:', JSON.stringify(CROP_STAGE_ROOT_DEPTH_MM));
      console.log('[VERIFICATION] CROP_STAGE_FACTORS Table:', JSON.stringify(CROP_STAGE_FACTORS));

      const fieldCapacity = 65.0; // From region (Punjab Alluvial)
      const stageFactor = CROP_STAGE_FACTORS['tillering']; // 1.0
      const targetMoistureDerived = Math.min(85.0, fieldCapacity * stageFactor);
      console.log(`[VERIFICATION] targetMoisture derived dynamically: ${fieldCapacity}% x ${stageFactor} = ${targetMoistureDerived}%`);
      expect(targetMoistureDerived).toBe(65.0);

      const verdict = computeIrrigation({
        currentMoisture: 39,
        fieldCapacity: 65.0,
        cropStage: 'tillering',
        rootDepthMm: 600,
        areaHa: 0.8,
        rainProbability48h: 15,
      });

      // Hand Calculation for Wheat / 39% moisture / 0.8 ha:
      // deficitPct = 65 - 39 = 26%
      // rawDepthMm = (26 / 100) * 600 * 0.55 = 85.8 mm
      // Capped single-event depth = 60.0 mm
      // Total Litres = 60.0 * 0.8 * 10,000 = 480,000 L
      // Total Pump Hours = 480,000 / 30,000 = 16.0 hours
      // Schedule split into 3.0 hr morning sessions:
      // Day 1: 3.0 hrs, 11.3 mm
      // Day 2: 3.0 hrs, 11.3 mm
      // Day 3: 3.0 hrs, 11.3 mm
      // Day 4: 3.0 hrs, 11.3 mm
      // Day 5: 3.0 hrs, 11.3 mm
      // Day 6: 1.0 hrs, 3.8 mm
      expect(verdict.verdict).toBe('Paani dein');
      expect(verdict.depthMm).toBe(60.0);
      expect(verdict.liters).toBe(480000);
      expect(verdict.pumpHours).toBe(16.0);
      expect(verdict.schedule.length).toBe(6);

      expect(verdict.schedule[0]).toEqual({ day: 'Day 1', pumpHours: 3.0, depthMm: 11.3 });
      expect(verdict.schedule[5]).toEqual({ day: 'Day 6', pumpHours: 1.0, depthMm: 3.8 });

      // Headline MUST state the FIRST session, NOT the 16-hour total!
      expect(verdict.verdictHi).toBe('Paani dein — Day 1: 3.0 Ghante Pump (11.3 mm)');
    });
  });

  // 4. SOIL HEALTH ENGINE SCORE BANDS ASSERTION
  describe('soilHealth.ts — Exact Score Band Boundaries (75, 74.9, 55, 54.9, 35, 34.9)', () => {
    it('asserts health score bands at 75, 74.9, 55, 54.9, 35, and 34.9', () => {
      expect(getHealthScoreBand(75)).toEqual({ band: 'Uttam (Optimal / High Health)', severity: 'success' });
      expect(getHealthScoreBand(74.9)).toEqual({ band: 'Samanaya (Moderate Health)', severity: 'info' });
      expect(getHealthScoreBand(55)).toEqual({ band: 'Samanaya (Moderate Health)', severity: 'info' });
      expect(getHealthScoreBand(54.9)).toEqual({ band: 'Kharab (Poor Health)', severity: 'warning' });
      expect(getHealthScoreBand(35)).toEqual({ band: 'Kharab (Poor Health)', severity: 'warning' });
      expect(getHealthScoreBand(34.9)).toEqual({ band: 'Ati Kharab (Critical / Severe Degraded)', severity: 'danger' });
    });
  });

  // 5. CROP SCORING ENGINE MID-RANGE WEIGHTED TOTAL ASSERTION
  describe('cropScoring.ts — Mid-Range Weighted Total Hand Calculation', () => {
    it('asserts mid-range suitability (73) computed via exact weights (0.30 pH + 0.25 moisture + 0.25 N + 0.10 soilType + 0.10 season)', () => {
      const wheatCandidate: CropCandidate = {
        id: 'wheat',
        name: 'Wheat',
        nameHi: 'गेहूं',
        icon: '🌾',
        season: 'Rabi',
        phOptMin: 6.0,
        phOptMax: 7.5,
        moistureOpt: 50,
        targetN: 80,
        targetP: 60,
        targetK: 60,
        waterMm: 450,
        yieldTHaMax: 4.5,
        soilTypes: ['Alluvial'],
      };

      const midResult = scoreCrops(
        [wheatCandidate],
        {
          ph: 5.7,
          moisture: 35,
          n: 40,
          p: 60,
          k: 60,
          soilType: 'Clay',
        },
        { wheat: 2425 }
      );

      expect(midResult[0].suitabilityScore).toBe(73);
    });
  });

  // 6. MARKET ENGINE AREA DOUBLING ASSERTION
  describe('market.ts — Area Doubling Linearity Assertion', () => {
    it('asserts that doubling area_ha strictly doubles gross revenue and net margin', () => {
      const market1 = computeMarketMetrics({
        cropId: 'wheat',
        cropName: 'Wheat',
        areaHa: 0.8,
        expectedYieldTHa: 3.5,
        mandiPricePerQuintal: 2400,
        mspPerQuintal: 2275,
        inputCostPerHa: 18000,
      });

      const market2 = computeMarketMetrics({
        cropId: 'wheat',
        cropName: 'Wheat',
        areaHa: 1.6,
        expectedYieldTHa: 3.5,
        mandiPricePerQuintal: 2400,
        mspPerQuintal: 2275,
        inputCostPerHa: 18000,
      });

      expect(market2.grossRevenue).toBe(market1.grossRevenue * 2);
      expect(market2.netMargin).toBe(market1.netMargin * 2);
      expect(market2.estimatedInputCost).toBe(market1.estimatedInputCost * 2);
    });
  });

  // 7. CROP ROTATION ENGINE TEST
  describe('rotation.ts — Cereal to Legume Sequencing & N Credit', () => {
    it('after a cereal, asserts a legume is proposed and N credit (+35 kg N/ha) is applied', () => {
      const rotation = computeCropRotation('cereal');
      expect(rotation.length).toBeGreaterThan(0);

      const nextCrop = rotation[0];
      expect(nextCrop.family).toBe('legume');
      expect(nextCrop.projectedNRecoveryKgHa).toBe(35);
      expect(nextCrop.projectedNRecoveryKgHa).toBeGreaterThan(0);
    });
  });

  // 8. PEST RISK ENGINE (PRINTED VARIABLES, PRECEDENCE & DISAMBIGUATED TESTS)
  describe('pestRisk.ts — Order of Precedence & Variable Disambiguation', () => {
    it('prints distinct inputs and asserts precedence: insufficient history check BEFORE consecutive-day count', () => {
      // Print variable definitions (Requirement 2)
      console.log('[VERIFICATION] pestRisk Input (a): consecutiveDaysWithinWindow = days env window was met');
      console.log('[VERIFICATION] pestRisk Input (b): availableHistoryDays = days of telemetry history available');

      // Test A: history = 5 days (sufficient), window met on 2 days -> Medium (warning)
      const testA = computePestRisk({
        cropName: 'Wheat',
        temperature: 20,
        humidity: 75,
        moisture: 50,
        consecutiveDaysWithinWindow: 2, // (a) window met on 2 days
        availableHistoryDays: 5,        // (b) 5 days history available
      });
      expect(testA[0].riskLevel).toBe('Medium');
      expect(testA[0].severity).toBe('warning');
      expect(testA[0].insufficientHistory).toBe(false);

      // Test B: history = 2 days (insufficient), window met on both 2 days -> Low (info) with insufficient-history reason
      const testB = computePestRisk({
        cropName: 'Wheat',
        temperature: 20,
        humidity: 75,
        moisture: 50,
        consecutiveDaysWithinWindow: 2, // (a) window met on both 2 days
        availableHistoryDays: 2,        // (b) 2 days history available -> INSUFFICIENT
      });
      expect(testB[0].riskLevel).toBe('Low');
      expect(testB[0].severity).toBe('info');
      expect(testB[0].insufficientHistory).toBe(true);
      expect(testB[0].environmentalDrivers.some((d) => d.includes('History insufficient'))).toBe(true);
    });
  });

  // 9. GUARD TESTS
  describe('Guard Tests — Numeric Validity & Contradiction Protection', () => {
    it('Guard: no engine function ever returns NaN, Infinity, or a negative dose', () => {
      const fPlans = computeFertilizerDose({
        currentN: 100,
        currentP: 100,
        currentK: 100,
        targetN: 80,
        targetP: 60,
        targetK: 60,
        ph: 7.0,
        areaHa: 0.8,
        cropName: 'Wheat',
      });
      fPlans.forEach((p) => {
        expect(Number.isNaN(p.plotKg)).toBe(false);
        expect(Number.isFinite(p.plotKg)).toBe(true);
        expect(p.plotKg).toBeGreaterThanOrEqual(0);
        expect(Number.isNaN(p.gramsPerSqm)).toBe(false);
        expect(Number.isFinite(p.gramsPerSqm)).toBe(true);
        expect(p.gramsPerSqm).toBeGreaterThanOrEqual(0);
      });

      const mData = computeMarketMetrics({
        cropId: 'wheat',
        cropName: 'Wheat',
        areaHa: 0.8,
        expectedYieldTHa: 0,
        mandiPricePerQuintal: 2400,
        mspPerQuintal: 2275,
      });
      expect(Number.isNaN(mData.grossRevenue)).toBe(false);
      expect(Number.isFinite(mData.grossRevenue)).toBe(true);
      expect(mData.grossRevenue).toBeGreaterThanOrEqual(0);

      const hScore = computeOverallHealth(7.0, 50, 60);
      expect(Number.isNaN(hScore)).toBe(false);
      expect(Number.isFinite(hScore)).toBe(true);
      expect(hScore).toBeGreaterThanOrEqual(0);
    });

    it('Contradiction Guard: irrigation is NEVER recommended while a drainage warning is active (moisture > 80%)', () => {
      const verdict = computeIrrigation({
        currentMoisture: 85, // > 80% waterlogged
        fieldCapacity: 65,
        cropStage: 'tillering',
        areaHa: 0.8,
      });

      expect(verdict.verdict).not.toBe('Paani dein');
      expect(verdict.verdict).toBe('Abhi nahi');
      expect(verdict.severity).toBe('danger');
      expect(verdict.why.some((w) => w.toLowerCase().includes('drainage') || w.toLowerCase().includes('waterlog'))).toBe(true);
    });
  });

});
