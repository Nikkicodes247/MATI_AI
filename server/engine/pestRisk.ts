export interface PestRiskInput {
  cropName: string;
  temperature: number;
  humidity: number;
  moisture: number;
  consecutiveDaysWithinWindow?: number;
  availableHistoryDays?: number;
}

export interface PestRiskResult {
  pestName: string;
  riskLevel: 'Low' | 'Medium' | 'High';
  severity: 'info' | 'warning' | 'danger';
  environmentalDrivers: string[];
  preventiveAction: string;
  scoutingInstruction: string;
  insufficientHistory?: boolean;
}

export function computePestRisk(input: PestRiskInput): PestRiskResult[] {
  const {
    cropName,
    temperature,
    humidity,
    moisture,
    consecutiveDaysWithinWindow = 3,
    availableHistoryDays = 5,
  } = input;
  const results: PestRiskResult[] = [];

  // Order of Precedence: Insufficient history (< 3 days) is checked FIRST
  const isHistoryInsufficient = availableHistoryDays < 3;

  if (cropName.toLowerCase().includes('wheat')) {
    const envMatch = temperature >= 15 && temperature <= 24 && humidity > 70;

    let riskLevel: 'Low' | 'Medium' | 'High' = 'Low';
    let severity: 'info' | 'warning' | 'danger' = 'info';

    if (isHistoryInsufficient) {
      riskLevel = 'Low';
      severity = 'info';
    } else if (envMatch && consecutiveDaysWithinWindow >= 3) {
      riskLevel = 'High';
      severity = 'danger';
    } else if (envMatch && consecutiveDaysWithinWindow === 2) {
      riskLevel = 'Medium';
      severity = 'warning';
    }

    const drivers = [
      `Temperature (${temperature}°C) is in 15-24°C vulnerability window.`,
      `Humidity (${humidity}%) exceeds 70% threshold.`,
    ];

    if (isHistoryInsufficient) {
      drivers.push(
        `History insufficient: Only ${availableHistoryDays} day(s) of telemetry available (3 consecutive days required for high confidence pest risk assessment).`
      );
    } else {
      drivers.push(
        `Favorable conditions active for ${consecutiveDaysWithinWindow} consecutive day(s) (threshold: 3 days).`
      );
    }

    results.push({
      pestName: 'Yellow Rust (Puccinia striiformis)',
      riskLevel,
      severity,
      environmentalDrivers: drivers,
      preventiveAction: isHistoryInsufficient
        ? 'Insufficient historical telemetry history (< 3 days). Continue monitoring field weekly as telemetry history accumulates.'
        : riskLevel === 'High'
        ? 'Spray Propiconazole 25% EC @ 1 ml/L water immediately.'
        : riskLevel === 'Medium'
        ? 'Prepare fungicide spray; monitor field daily.'
        : 'Monitor lower leaves once weekly.',
      scoutingInstruction: 'Inspect lower leaves on north edge of the plot for yellow pustules.',
      insufficientHistory: isHistoryInsufficient,
    });
  } else if (cropName.toLowerCase().includes('rice') || cropName.toLowerCase().includes('paddy')) {
    const envMatch = moisture > 75 && humidity > 80;

    let riskLevel: 'Low' | 'Medium' | 'High' = 'Low';
    let severity: 'info' | 'warning' | 'danger' = 'info';

    if (isHistoryInsufficient) {
      riskLevel = 'Low';
      severity = 'info';
    } else if (envMatch && consecutiveDaysWithinWindow >= 3) {
      riskLevel = 'High';
      severity = 'danger';
    } else if (envMatch && consecutiveDaysWithinWindow === 2) {
      riskLevel = 'Medium';
      severity = 'warning';
    }

    const drivers = [
      `High moisture (${moisture}%) and humidity (${humidity}%).`,
    ];

    if (isHistoryInsufficient) {
      drivers.push(
        `History insufficient: Only ${availableHistoryDays} day(s) of telemetry available (3 consecutive days required for high confidence pest risk assessment).`
      );
    } else {
      drivers.push(
        `Favorable conditions active for ${consecutiveDaysWithinWindow} consecutive day(s) (threshold: 3 days).`
      );
    }

    results.push({
      pestName: 'Paddy Blast (Pyricularia oryzae)',
      riskLevel,
      severity,
      environmentalDrivers: drivers,
      preventiveAction: isHistoryInsufficient
        ? 'Insufficient historical telemetry history (< 3 days). Continue monitoring field weekly as telemetry history accumulates.'
        : riskLevel === 'High'
        ? 'Spray Tricyclazole 75% WP @ 0.6 g/L.'
        : riskLevel === 'Medium'
        ? 'Prepare Tricyclazole spray.'
        : 'Maintain balanced Nitrogen dosing.',
      scoutingInstruction: 'Check leaf tips for spindle-shaped lesions with dark margins.',
      insufficientHistory: isHistoryInsufficient,
    });
  } else {
    const isMedium = !isHistoryInsufficient && humidity > 75 && consecutiveDaysWithinWindow >= 3;
    results.push({
      pestName: 'General Stem Borer / Aphids',
      riskLevel: isMedium ? 'Medium' : 'Low',
      severity: isMedium ? 'warning' : 'info',
      environmentalDrivers: [
        `Humidity level: ${humidity}%`,
        ...(isHistoryInsufficient
          ? [`History insufficient: Only ${availableHistoryDays} day(s) of telemetry available.`]
          : []),
      ],
      preventiveAction: 'Deploy yellow sticky traps @ 10 traps/acre.',
      scoutingInstruction: 'Check undersides of young shoots for aphid clusters.',
      insufficientHistory: isHistoryInsufficient,
    });
  }

  return results;
}
