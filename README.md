# 🌾 MATiAi — Precision Satellite Soil & Climate Intelligence Platform

> **Geospatial Earth Observation (EO) & In-Situ IoT Telemetry System for Indian Precision Agriculture**

[![License: MIT](https://img.shields.io/badge/License-MIT-emerald.svg)](LICENSE)
[![React 18](https://img.shields.io/badge/Frontend-React%2018%20%7C%20Vite%20%7C%20Tailwind-blue.svg)](https://react.dev/)
[![Express & Node.js](https://img.shields.io/badge/Backend-Node.js%20%7C%20Express%20%7C%20Drizzle-purple.svg)](https://expressjs.com/)
[![Space Data](https://img.shields.io/badge/Satellite-NASA%20POWER%20%7C%20Copernicus%20%7C%20ISRO-orange.svg)](docs/EO_SOURCES.md)

---

## 🛰️ Executive Overview

**MATiAi** (*"MATi"* Soil + *"Ai"* Intelligence) is an end-to-end Geospatial Space-Tech & Precision Farming platform. It fuses **live Earth Observation (EO) satellite data** with **in-situ IoT ground sensor probes** to deliver hyper-local soil health analytics, Ground Truth Calibration, smart morning irrigation schedules, N-P-K fertilizer dosing, and pest risk advisories for smallholder farmers across India.

### 🌟 Key Highlights
- **🛰️ 6 Earth Observation (EO) Adapters:** Unified boundary connecting **NASA POWER API**, **Copernicus Sentinel-2** (10m NDVI), **Sentinel-1** (20m SAR C-Band Radar Moisture), **ISRO MOSDAC**, **ISRO Bhoonidhi** (EOS-04 & NISAR S-Band), and **ISRO Bhuvan** (1:50k District Soil Maps).
- **🎯 Ground Truth Calibration Engine:** Dynamically calculates spatial error offsets ($\text{Offset} = \text{Probe} - \text{Satellite}$) to calibrate 500m–10km satellite grids against field IoT sensors.
- **🗺️ Interactive Field Map:** Leaflet polygon renderer with red-to-green Sentinel-2 NDVI canopy vigor overlays and crop stress zone highlights.
- **🌱 Pure Agronomy Engines:** Rule-based calculation modules for irrigation split morning schedules, NPK fertilizer deficits, crop rotation planning, and environmental pest vulnerability windows.
- **🇮🇳 Multi-State & Multi-Lingual Support:** Supports 12 Indian States (cascading across 70 Districts) and Hinglish/Hindi localization.

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           MATiAi FRONTEND                               │
│        React 18 · Vite · TailwindCSS · Leaflet Maps · Chart.js          │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │ HTTP / REST / SSE Stream
┌────────────────────────────────────▼────────────────────────────────────┐
│                            EXPRESS BACKEND                              │
│                      Drizzle ORM · LibSQL / SQLite                      │
├────────────────────────────────────┬────────────────────────────────────┤
│           EARTH OBSERVATION ADAPTERS (server/eo/)                      │
│   NASA POWER  ·  Sentinel-2 NDVI  ·  Sentinel-1 SAR  ·  ISRO MOSDAC/Bhoonidhi │
├────────────────────────────────────┴────────────────────────────────────┤
│                        PURE AGRONOMY ENGINES                            │
│  irrigation.ts  ·  fertilizer.ts  ·  pestRisk.ts  ·  soilHealth.ts       │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Node.js**: `v18.0.0` or higher
- **npm**: `v9.0.0` or higher

### 2. Installation & Setup

Clone the repository and install dependencies:

```bash
git clone https://github.com/your-username/matiai-soil-health.git
cd matiai-soil-health
npm install
```

### 3. Initialize & Seed Database

Populate the local SQLite database with region soil baselines, crop targets, fertilizers, and 70 State x District combinations:

```bash
npm run db:seed
```

### 4. Run Local Development Server

Launch the full stack (Express Server on Port `5000` + Vite Frontend on Port `3000`):

```bash
npm run dev
```

Open your browser to:
- **🌾 Main Dashboard:** [http://localhost:3000/](http://localhost:3000/)
- **🚀 Pitch Demo (13-Beat Script):** [http://localhost:3000/?demo=1](http://localhost:3000/?demo=1)
- **🛰️ Satellite & Climate Hub (Chhattisgarh, Raipur):** [http://localhost:3000/farm/f_chhattisgarh_raipur/climate](http://localhost:3000/farm/f_chhattisgarh_raipur/climate)

---

## ⚡ High-Speed Production Build

For ultra-fast (< 10ms first paint) static production serving:

```bash
# 1. Build client and server bundles
npm run build

# 2. Launch production server
npm run dev
```

Then navigate directly to **[http://localhost:5000/?demo=1](http://localhost:5000/?demo=1)**.

---

## 📁 Repository Directory Structure

```text
.
├── api/                    # Vercel Serverless Function entry point (api/index.ts)
├── client/                 # React 18 + Vite Frontend Application
│   ├── src/
│   │   ├── components/     # UI components, Leaflet Map, Charts, Forms, Navigation
│   │   ├── hooks/          # Custom hooks (SSE live stream, i18n, etc.)
│   │   ├── pages/          # Dashboard, Climate, Soil, Nutrients, Market, Irrigation, Sensors
│   │   └── lib/            # Location data, Chart.js config, API helpers
├── docs/                   # System Documentation & Technical Specifications
│   └── EO_SOURCES.md       # Technical spec for all 6 Earth Observation satellite adapters
├── server/                 # Express API Server & Pure Agronomy Engine
│   ├── db/                 # Drizzle ORM schema, SQLite client, seed data
│   ├── engine/             # Pure math modules (irrigation, fertilizer, pestRisk, rotation)
│   ├── eo/                 # 6 Earth Observation satellite adapters & unified boundary
│   └── routes/             # Express API REST endpoints
├── shared/                 # Zod validation schemas & shared TypeScript interfaces
├── tests/                  # Vitest unit & regression test suite (100% clean passing)
├── drizzle.config.ts       # Drizzle ORM migration configuration
├── vercel.json             # Vercel production deployment configuration
├── package.json            # Root dependencies and scripts
└── README.md               # Project documentation
```

---

## 🛰️ Earth Observation (EO) Data Sources

| Source / Provider | Data Product | Resolution & Revisit | Integration Status |
|---|---|---|---|
| **NASA POWER** | Daily Temp ($T_{\max}/T_{\min}$), Rain (mm/day), Relative Humidity | $50\text{ km}$ GSD · Daily | **LIVE API** |
| **Copernicus Sentinel-2** | Multi-Spectral L2A NDVI Raster | $10\text{m}$ GSD · 5 days | **Seeded Fallback** |
| **Copernicus Sentinel-1** | SAR C-Band Radar Soil Moisture | $20\text{m}$ GSD · 6 days | **Seeded Fallback** |
| **ISRO MOSDAC** | SCATSAT-1 Soil Moisture & GSMap Rain | $10\text{ km}$ grid · Daily | **Seeded Fallback** |
| **ISRO Bhoonidhi** | EOS-04 SAR & NISAR S-Band Polarimetry | $500\text{m}$ GSD · 12 days | **Seeded Fallback** |
| **ISRO Bhuvan** | 1:50,000 District Soil Type & LULC Map | $50\text{m}$ Vector Scale | **LIVE WMS** |

*For complete technical integration specifications, see [`docs/EO_SOURCES.md`](docs/EO_SOURCES.md).*

---

## 🧪 Testing

Run the full Vitest suite (12 test suites, 70 State x District regression tests):

```bash
npm run test
```

---

## 📄 License

This project is licensed under the **MIT License**.
