import { sqliteTable, text, real, integer } from 'drizzle-orm/sqlite-core';

export const regions = sqliteTable('regions', {
  key: text('key').primaryKey(),
  name: text('name').notNull(),
  soilType: text('soil_type').notNull(),
  region: text('region').notNull(),
  basePH: real('base_ph').notNull(),
  baseMoisture: real('base_moisture').notNull(),
  baseFertility: real('base_fertility').notNull(),
  baseN: real('base_n').notNull(),
  baseP: real('base_p').notNull(),
  baseK: real('base_k').notNull(),
  baseTemp: real('base_temp').notNull(),
  baseAQI: real('base_aqi').notNull(),
  fieldCapacity: real('field_capacity').notNull().default(65.0),
});

export const farms = sqliteTable('farms', {
  id: text('id').primaryKey(),
  nickname: text('nickname'),
  khasra: text('khasra').notNull(),
  regionKey: text('region_key').notNull().references(() => regions.key),
  areaHa: real('area_ha').notNull(),
  areaUnitPref: text('area_unit_pref').notNull().default('hectare'),
  currentCropId: text('current_crop_id'),
  plannedCropId: text('planned_crop_id'),
  cropStage: text('crop_stage').default('tillering'),
  geometry: text('geometry'), // GeoJSON polygon string (E8)
  sownAt: text('sown_at'),
  createdAt: text('created_at').notNull(),
});

export const devices = sqliteTable('devices', {
  id: text('id').primaryKey(),
  farmId: text('farm_id').notNull().references(() => farms.id, { onDelete: 'cascade' }),
  kind: text('kind').notNull(),
  label: text('label').notNull(),
  unit: text('unit').notNull(),
  status: text('status').notNull().default('online'),
  battery: integer('battery').notNull().default(90),
  signal: integer('signal').notNull().default(85),
  lastSeen: text('last_seen'),
});

export const sensorReadings = sqliteTable('sensor_readings', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  farmId: text('farm_id').notNull().references(() => farms.id, { onDelete: 'cascade' }),
  deviceId: text('device_id').references(() => devices.id),
  metric: text('metric').notNull(),
  value: real('value').notNull(),
  unit: text('unit').notNull(),
  quality: text('quality').notNull().default('ok'),
  source: text('source').notNull().default('simulated'),
  capturedAt: text('captured_at').notNull(),
});

export const crops = sqliteTable('crops', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  nameHi: text('name_hi').notNull(),
  icon: text('icon').notNull(),
  family: text('family').notNull(),
  season: text('season').notNull(),
  durationDays: integer('duration_days').notNull(),
  phMin: real('ph_min').notNull(),
  phOptMin: real('ph_opt_min').notNull(),
  phOptMax: real('ph_opt_max').notNull(),
  phMax: real('ph_max').notNull(),
  moistureMin: real('moisture_min').notNull(),
  moistureOpt: real('moisture_opt').notNull(),
  moistureMax: real('moisture_max').notNull(),
  targetN: real('target_n').notNull(),
  targetP: real('target_p').notNull(),
  targetK: real('target_k').notNull(),
  waterMm: integer('water_mm').notNull(),
  rootDepthMm: integer('root_depth_mm').notNull(),
  yieldTHaMin: real('yield_t_ha_min').notNull(),
  yieldTHaMax: real('yield_t_ha_max').notNull(),
  nFixing: integer('n_fixing', { mode: 'boolean' }).notNull().default(false),
  soilTypes: text('soil_types').notNull(),
});

export const fertilizers = sqliteTable('fertilizers', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  grade: text('grade').notNull(),
  nFrac: real('n_frac').notNull(),
  pFrac: real('p_frac').notNull(),
  kFrac: real('k_frac').notNull(),
  costPerKg: real('cost_per_kg').notNull(),
  form: text('form').notNull(),
});

export const marketPrices = sqliteTable('market_prices', {
  id: text('id').primaryKey(),
  cropId: text('crop_id').notNull().references(() => crops.id),
  regionKey: text('region_key').notNull().references(() => regions.key),
  month: integer('month').notNull(),
  pricePerQuintal: real('price_per_quintal').notNull(),
  mspPerQuintal: real('msp_per_quintal').notNull(),
  demandIndex: integer('demand_index').notNull().default(75),
});

export const recommendations = sqliteTable('recommendations', {
  id: text('id').primaryKey(),
  farmId: text('farm_id').notNull().references(() => farms.id, { onDelete: 'cascade' }),
  domain: text('domain').notNull(),
  what: text('what').notNull(),
  why: text('why').notNull(),
  basedOn: text('based_on').notNull(),
  confidence: real('confidence').notNull(),
  severity: text('severity').notNull(),
  action: text('action'),
  computedBy: text('computed_by').notNull().default('rules'),
  createdAt: text('created_at').notNull(),
  validUntil: text('valid_until').notNull(),
  status: text('status').notNull().default('active'),
});

export const fieldEvents = sqliteTable('field_events', {
  id: text('id').primaryKey(),
  farmId: text('farm_id').notNull().references(() => farms.id, { onDelete: 'cascade' }),
  kind: text('kind').notNull(),
  payload: text('payload').notNull(),
  occurredAt: text('occurred_at').notNull(),
});

export const alerts = sqliteTable('alerts', {
  id: text('id').primaryKey(),
  farmId: text('farm_id').notNull().references(() => farms.id, { onDelete: 'cascade' }),
  recommendationId: text('recommendation_id').references(() => recommendations.id),
  severity: text('severity').notNull(),
  title: text('title').notNull(),
  body: text('body').notNull(),
  acknowledgedAt: text('acknowledged_at'),
  createdAt: text('created_at').notNull(),
});

export const conversations = sqliteTable('conversations', {
  id: text('id').primaryKey(),
  farmId: text('farm_id').notNull().references(() => farms.id, { onDelete: 'cascade' }),
  role: text('role').notNull(),
  content: text('content').notNull(),
  lang: text('lang').notNull().default('hinglish'),
  createdAt: text('created_at').notNull(),
});
