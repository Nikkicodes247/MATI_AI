# 🛰️ MATiAi Earth Observation (EO) & Satellite Data Sources Specification

This document provides a comprehensive technical reference for the 6 Earth Observation (EO) and Remote Sensing adapters integrated into the MATiAi platform.

---

## 1. NASA POWER (Agroclimatology)
- **Provides:** Daily maximum/minimum temperature (°C), corrected precipitation (mm/day), relative humidity (%), and all-sky solar radiation ($MJ/m^2/day$).
- **Spatial Resolution:** $0.5^\circ \times 0.5^\circ$ ($\approx 50\text{ km}$ GSD).
- **Revisit Period:** Daily (1 day).
- **Access Protocol:** Open API, no API key required.
- **Endpoint Used:** `https://power.larc.nasa.gov/api/temporal/daily/point?parameters=T2M_MAX,T2M_MIN,PRECTOTCORR,RH2M,ALLSKY_SWRAD_DAILY&community=AG&longitude={lon}&latitude={lat}&start={start}&end={end}&format=JSON`
- **Current Integration Status:** **LIVE** (Verified via automated HTTP fetch).
- **Impact if Switched to Cloud Production:** Provides real-time daily rainfall and humidity feeds directly into the irrigation deferral engine and pest risk alert rules.

---

## 2. Copernicus Data Space Ecosystem (Sentinel-2)
- **Provides:** High-resolution optical multi-spectral canopy reflectance (Bands B2 Blue, B3 Green, B4 Red, B8 NIR, B11 SWIR) and Normalized Difference Vegetation Index (NDVI).
- **Spatial Resolution:** $10\text{m}$ Ground Sample Distance (GSD).
- **Revisit Period:** 5 days (Sentinel-2A + Sentinel-2B constellation).
- **Access Protocol:** Free registration at Copernicus Data Space Ecosystem (CDSE) OpenID Connect / OData API (`COPERNICUS_CLIENT_ID` & `COPERNICUS_CLIENT_SECRET`).
- **Current Integration Status:** **SEEDED FALLBACK / DEMO DATA** (Adapter built, falls back to seeded $10\text{m}$ scene when credentials are not configured).
- **Impact if Switched to Live Credentials:** Enables live automated field polygon canopy vigor tracking and sub-plot crop stress detection.

---

## 3. Copernicus Sentinel-1 (C-Band Synthetic Aperture Radar - SAR)
- **Provides:** Cloud-penetrating C-Band radar surface backscatter ($\sigma^\circ$, VV/VH polarization) and surface soil moisture ($0\text{--}5\text{ cm}$ topsoil).
- **Spatial Resolution:** $20\text{m}$ GSD.
- **Revisit Period:** 6 days.
- **Access Protocol:** Copernicus CDSE OAuth2 authentication.
- **Current Integration Status:** **SEEDED FALLBACK / DEMO DATA** (Adapter built; provides ground truth satellite moisture estimate for monsoon cloud penetration).
- **Impact if Switched to Live Credentials:** Provides continuous surface soil moisture estimations even during heavy cloud cover during the Indian Monsoon.

---

## 4. ISRO MOSDAC (Space Applications Centre, Ahmedabad)
- **Provides:** SCATSAT-1 scatterometer soil moisture and GSMap ISRO precipitation rate over the Indian subcontinent.
- **Spatial Resolution:** $10\text{ km}$ grid.
- **Revisit Period:** 1 day.
- **Access Protocol:** Requires MOSDAC Single Sign-On (SSO) API key from ISRO SAC.
- **Current Integration Status:** **SEEDED FALLBACK / DEMO DATA** (Adapter built).
- **Impact if Switched to Live Credentials:** Delivers ISRO-calibrated daily soil moisture over Indian agro-climatic zones.

---

## 5. Bhoonidhi (NRSC / ISRO Geo-Portal)
- **Provides:** EOS-04 C-Band SAR surface soil moisture at 500 m resolution and NISAR S-Band dual-frequency polarimetric radar datasets.
- **Spatial Resolution:** $500\text{ m}$ GSD.
- **Revisit Period:** 12 days.
- **Access Protocol:** Formal data access request to NRSC Data Centre (NDEM/Bhoonidhi Portal). Once approved, NRSC issues an API token (`BHOONIDHI_API_KEY`).
- **Current Integration Status:** **SEEDED FALLBACK / DEMO DATA** (Adapter built).
- **Impact if Switched to Live Credentials:** Unlocks sub-kilometer SAR radar soil moisture from Indian remote sensing satellites.

---

## 6. ISRO Bhuvan (NRSC Thematic Vector Layers)
- **Provides:** 1:50,000 scale District Soil Type, Geomorphology, Drainage, and Land Use / Land Cover (LULC) thematic layers.
- **Spatial Resolution:** $50\text{ m}$ equivalent vector scale (1:50,000).
- **Revisit Period:** Annual / Static baseline update.
- **Access Protocol:** Open Web Map Service (WMS) endpoint (`https://bhuvan-vec1.nrsc.gov.in/bhuvan/wms`).
- **Current Integration Status:** **LIVE** (District-level spatial query adapter active).
- **Impact if Switched to Cloud Production:** Dynamically assigns regional soil baselines (Alfisol, Vertisol, Inceptisol) based on exact field GPS coordinates.
