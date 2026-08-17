import { db } from './client.js';
import * as schema from './schema.js';
import { eq } from 'drizzle-orm';
import { sql } from 'drizzle-orm';

export async function seedDatabase() {
  console.log('🌱 Seeding MATiAi database...');

  // Auto-migrate schema: add geometry column to farms table if not exists (E8)
  try {
    await db.run(sql`ALTER TABLE farms ADD COLUMN geometry text;`);
  } catch (e) {
    // Ignore error if column already exists
  }

  // 1. Seed Agro-Climatic Regions (All 12 Supported Regions)
  const regionList = [
    { key: 'punjab_indogangetic', name: 'Punjab (Indo-Gangetic Plain)', region: 'North India', soilType: 'Alluvial', basePH: 7.8, baseMoisture: 52.0, baseFertility: 75, baseN: 58.0, baseP: 62.0, baseK: 85.0, baseTemp: 24.0, baseAQI: 68, fieldCapacity: 65.0 },
    { key: 'haryana_indogangetic', name: 'Haryana (Indo-Gangetic Plain)', region: 'North India', soilType: 'Alluvial / Loamy', basePH: 7.6, baseMoisture: 48.0, baseFertility: 72, baseN: 55.0, baseP: 58.0, baseK: 80.0, baseTemp: 25.0, baseAQI: 82, fieldCapacity: 62.0 },
    { key: 'up_central', name: 'Central Uttar Pradesh', region: 'North-Central', soilType: 'Deep Alluvial', basePH: 7.4, baseMoisture: 55.0, baseFertility: 70, baseN: 50.0, baseP: 52.0, baseK: 75.0, baseTemp: 26.0, baseAQI: 95, fieldCapacity: 60.0 },
    { key: 'mp_malwa', name: 'Malwa Plateau (Madhya Pradesh)', region: 'Central India', soilType: 'Black Cotton (Vertisol)', basePH: 7.9, baseMoisture: 42.0, baseFertility: 68, baseN: 45.0, baseP: 48.0, baseK: 90.0, baseTemp: 27.0, baseAQI: 55, fieldCapacity: 70.0 },
    { key: 'maharashtra_desh', name: 'Desh / Western Maharashtra', region: 'West-Central', soilType: 'Medium Black', basePH: 7.7, baseMoisture: 40.0, baseFertility: 65, baseN: 42.0, baseP: 45.0, baseK: 95.0, baseTemp: 28.0, baseAQI: 60, fieldCapacity: 68.0 },
    { key: 'rajasthan_semiarid', name: 'Semi-Arid Rajasthan', region: 'North-West', soilType: 'Red Sandy / Desert', basePH: 8.1, baseMoisture: 32.0, baseFertility: 45, baseN: 35.0, baseP: 38.0, baseK: 65.0, baseTemp: 29.0, baseAQI: 72, fieldCapacity: 45.0 },
    { key: 'wb_gangetic', name: 'Gangetic West Bengal', region: 'East India', soilType: 'Alluvial / Clay Loam', basePH: 6.8, baseMoisture: 68.0, baseFertility: 78, baseN: 62.0, baseP: 55.0, baseK: 70.0, baseTemp: 26.0, baseAQI: 78, fieldCapacity: 72.0 },
    { key: 'tn_cauvery', name: 'Cauvery Delta (Tamil Nadu)', region: 'South India', soilType: 'Deltaic Alluvial', basePH: 7.2, baseMoisture: 60.0, baseFertility: 76, baseN: 60.0, baseP: 52.0, baseK: 82.0, baseTemp: 30.0, baseAQI: 50, fieldCapacity: 66.0 },
    { key: 'chhattisgarh_central', name: 'Central Chhattisgarh (Mahanadi Basin)', region: 'East-Central India', soilType: 'Red and Yellow Soil (Alfisol)', basePH: 6.8, baseMoisture: 48.0, baseFertility: 62, baseN: 44.0, baseP: 42.0, baseK: 72.0, baseTemp: 28.0, baseAQI: 62, fieldCapacity: 58.0 },
    { key: 'gujarat_saurashtra', name: 'Saurashtra Region (Gujarat)', region: 'West India', soilType: 'Medium Black / Loamy', basePH: 7.8, baseMoisture: 44.0, baseFertility: 66, baseN: 46.0, baseP: 50.0, baseK: 88.0, baseTemp: 29.0, baseAQI: 64, fieldCapacity: 64.0 },
    { key: 'bihar_north', name: 'North Bihar Plains', region: 'East India', soilType: 'Sandy Loam Alluvial', basePH: 7.2, baseMoisture: 62.0, baseFertility: 74, baseN: 54.0, baseP: 52.0, baseK: 76.0, baseTemp: 26.0, baseAQI: 88, fieldCapacity: 65.0 },
    { key: 'karnataka_deccan', name: 'Deccan Plateau (Karnataka)', region: 'South India', soilType: 'Red Sandy Loam', basePH: 7.1, baseMoisture: 45.0, baseFertility: 64, baseN: 48.0, baseP: 46.0, baseK: 80.0, baseTemp: 27.0, baseAQI: 58, fieldCapacity: 60.0 },
  ];

  for (const reg of regionList) {
    const existing = await db.select().from(schema.regions).where(eq(schema.regions.key, reg.key));
    if (existing.length === 0) {
      console.log(`Inserting region ${reg.key}...`);
      await db.insert(schema.regions).values(reg);
    }
  }

  // 2. Seed Crops (10 major Indian crops)
  const existingCrops = await db.select().from(schema.crops);
  if (existingCrops.length === 0) {
    console.log('Inserting major crop profiles...');
    await db.insert(schema.crops).values([
      {
        id: 'wheat',
        name: 'Wheat (Gehun)',
        nameHi: 'गेहूं (Wheat)',
        icon: '🌾',
        family: 'cereal',
        season: 'Rabi',
        durationDays: 120,
        phMin: 5.5, phOptMin: 6.0, phOptMax: 7.5, phMax: 8.2,
        moistureMin: 35.0, moistureOpt: 55.0, moistureMax: 75.0,
        targetN: 80.0, targetP: 60.0, targetK: 60.0,
        waterMm: 450, rootDepthMm: 600, yieldTHaMin: 3.0, yieldTHaMax: 5.0,
        nFixing: false,
        soilTypes: JSON.stringify(['Alluvial', 'Deep Alluvial', 'Medium Black', 'Black Cotton (Vertisol)', 'Sandy Loam Alluvial', 'Red and Yellow Soil (Alfisol)']),
      },
      {
        id: 'rice',
        name: 'Paddy / Rice (Dhan)',
        nameHi: 'धान (Rice)',
        icon: '🌾',
        family: 'cereal',
        season: 'Kharif',
        durationDays: 135,
        phMin: 5.0, phOptMin: 5.5, phOptMax: 7.0, phMax: 8.0,
        moistureMin: 60.0, moistureOpt: 80.0, moistureMax: 95.0,
        targetN: 90.0, targetP: 50.0, targetK: 50.0,
        waterMm: 1200, rootDepthMm: 400, yieldTHaMin: 3.5, yieldTHaMax: 6.0,
        nFixing: false,
        soilTypes: JSON.stringify(['Alluvial', 'Deltaic Alluvial', 'Clay Loam', 'Red and Yellow Soil (Alfisol)']),
      },
    ]);
  }

  // Seed Demo Farm (f_demo_punjab) if not existing
  const existingFarms = await db.select().from(schema.farms).where(eq(schema.farms.id, 'f_demo_punjab'));
  if (existingFarms.length === 0) {
    console.log('Inserting Punjab demo farm (f_demo_punjab)...');
    await db.insert(schema.farms).values({
      id: 'f_demo_punjab',
      nickname: 'Punjab Wheat Field',
      khasra: '1247',
      regionKey: 'punjab_indogangetic',
      areaHa: 0.8,
      areaUnitPref: 'hectare',
      currentCropId: 'wheat',
      plannedCropId: 'wheat',
      cropStage: 'tillering',
      sownAt: new Date(Date.now() - 30 * 86400000).toISOString(),
      createdAt: new Date().toISOString(),
    });
  }

  // Seed Flagship Pitch Farm: Chhattisgarh, Raipur Land (f_chhattisgarh_raipur)
  const existingCG = await db.select().from(schema.farms).where(eq(schema.farms.id, 'f_chhattisgarh_raipur'));
  if (existingCG.length === 0) {
    console.log('Inserting Chhattisgarh Raipur pitch farm (f_chhattisgarh_raipur)...');
    await db.insert(schema.farms).values({
      id: 'f_chhattisgarh_raipur',
      nickname: 'Raipur Mahanadi Basin Plot',
      khasra: '889/12',
      regionKey: 'chhattisgarh_central',
      areaHa: 0.8,
      areaUnitPref: 'hectare',
      currentCropId: 'wheat',
      plannedCropId: 'wheat',
      cropStage: 'tillering',
      sownAt: new Date(Date.now() - 30 * 86400000).toISOString(),
      createdAt: new Date().toISOString(),
    });
  }

  console.log('✅ MATiAi database seeding complete.');
}
