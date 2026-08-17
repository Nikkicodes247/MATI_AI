import { drizzle } from 'drizzle-orm/libsql';
import { createClient } from '@libsql/client';
import * as schema from './schema.js';
import dotenv from 'dotenv';

dotenv.config();

const dbPath = process.env.DATABASE_URL || 'sqlite.db';
const url = dbPath.startsWith('file:') ? dbPath : `file:${dbPath}`;

export const client = createClient({ url });

// Execute initial schema DDL
export async function initDbSchema() {
  await client.execute(`
    CREATE TABLE IF NOT EXISTS regions (
      key TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      soil_type TEXT NOT NULL,
      region TEXT NOT NULL,
      base_ph REAL NOT NULL,
      base_moisture REAL NOT NULL,
      base_fertility REAL NOT NULL,
      base_n REAL NOT NULL,
      base_p REAL NOT NULL,
      base_k REAL NOT NULL,
      base_temp REAL NOT NULL,
      base_aqi REAL NOT NULL,
      field_capacity REAL NOT NULL DEFAULT 65.0
    );
  `);

  await client.execute(`
    CREATE TABLE IF NOT EXISTS farms (
      id TEXT PRIMARY KEY,
      nickname TEXT,
      khasra TEXT NOT NULL,
      region_key TEXT NOT NULL REFERENCES regions(key),
      area_ha REAL NOT NULL,
      area_unit_pref TEXT NOT NULL DEFAULT 'hectare',
      current_crop_id TEXT,
      planned_crop_id TEXT,
      crop_stage TEXT DEFAULT 'tillering',
      sown_at TEXT,
      created_at TEXT NOT NULL
    );
  `);

  await client.execute(`
    CREATE TABLE IF NOT EXISTS devices (
      id TEXT PRIMARY KEY,
      farm_id TEXT NOT NULL REFERENCES farms(id) ON DELETE CASCADE,
      kind TEXT NOT NULL,
      label TEXT NOT NULL,
      unit TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'online',
      battery INTEGER NOT NULL DEFAULT 90,
      signal INTEGER NOT NULL DEFAULT 85,
      last_seen TEXT
    );
  `);

  await client.execute(`
    CREATE TABLE IF NOT EXISTS sensor_readings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      farm_id TEXT NOT NULL REFERENCES farms(id) ON DELETE CASCADE,
      device_id TEXT REFERENCES devices(id),
      metric TEXT NOT NULL,
      value REAL NOT NULL,
      unit TEXT NOT NULL,
      quality TEXT NOT NULL DEFAULT 'ok',
      source TEXT NOT NULL DEFAULT 'simulated',
      captured_at TEXT NOT NULL
    );
  `);

  await client.execute(`
    CREATE TABLE IF NOT EXISTS crops (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      name_hi TEXT NOT NULL,
      icon TEXT NOT NULL,
      family TEXT NOT NULL,
      season TEXT NOT NULL,
      duration_days INTEGER NOT NULL,
      ph_min REAL NOT NULL,
      ph_opt_min REAL NOT NULL,
      ph_opt_max REAL NOT NULL,
      ph_max REAL NOT NULL,
      moisture_min REAL NOT NULL,
      moisture_opt REAL NOT NULL,
      moisture_max REAL NOT NULL,
      target_n REAL NOT NULL,
      target_p REAL NOT NULL,
      target_k REAL NOT NULL,
      water_mm INTEGER NOT NULL,
      root_depth_mm INTEGER NOT NULL,
      yield_t_ha_min REAL NOT NULL,
      yield_t_ha_max REAL NOT NULL,
      n_fixing INTEGER NOT NULL DEFAULT 0,
      soil_types TEXT NOT NULL
    );
  `);

  await client.execute(`
    CREATE TABLE IF NOT EXISTS fertilizers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      grade TEXT NOT NULL,
      n_frac REAL NOT NULL,
      p_frac REAL NOT NULL,
      k_frac REAL NOT NULL,
      cost_per_kg REAL NOT NULL,
      form TEXT NOT NULL
    );
  `);

  await client.execute(`
    CREATE TABLE IF NOT EXISTS market_prices (
      id TEXT PRIMARY KEY,
      crop_id TEXT NOT NULL REFERENCES crops(id),
      region_key TEXT NOT NULL REFERENCES regions(key),
      month INTEGER NOT NULL,
      price_per_quintal REAL NOT NULL,
      msp_per_quintal REAL NOT NULL,
      demand_index INTEGER NOT NULL DEFAULT 75
    );
  `);

  await client.execute(`
    CREATE TABLE IF NOT EXISTS recommendations (
      id TEXT PRIMARY KEY,
      farm_id TEXT NOT NULL REFERENCES farms(id) ON DELETE CASCADE,
      domain TEXT NOT NULL,
      what TEXT NOT NULL,
      why TEXT NOT NULL,
      based_on TEXT NOT NULL,
      confidence REAL NOT NULL,
      severity TEXT NOT NULL,
      action TEXT,
      computed_by TEXT NOT NULL DEFAULT 'rules',
      created_at TEXT NOT NULL,
      valid_until TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active'
    );
  `);

  await client.execute(`
    CREATE TABLE IF NOT EXISTS field_events (
      id TEXT PRIMARY KEY,
      farm_id TEXT NOT NULL REFERENCES farms(id) ON DELETE CASCADE,
      kind TEXT NOT NULL,
      payload TEXT NOT NULL,
      occurred_at TEXT NOT NULL
    );
  `);

  await client.execute(`
    CREATE TABLE IF NOT EXISTS alerts (
      id TEXT PRIMARY KEY,
      farm_id TEXT NOT NULL REFERENCES farms(id) ON DELETE CASCADE,
      recommendation_id TEXT REFERENCES recommendations(id),
      severity TEXT NOT NULL,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      acknowledged_at TEXT,
      created_at TEXT NOT NULL
    );
  `);

  await client.execute(`
    CREATE TABLE IF NOT EXISTS conversations (
      id TEXT PRIMARY KEY,
      farm_id TEXT NOT NULL REFERENCES farms(id) ON DELETE CASCADE,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      lang TEXT NOT NULL DEFAULT 'hinglish',
      created_at TEXT NOT NULL
    );
  `);
}

export const db = drizzle(client, { schema });
