# AGRISENSE AI — PROTOTYPE BLUEPRINT & SOURCE OF TRUTH

Version 1.0 · 11 Aug 2026 · Build target: Antigravity

**How to read the tags**

| Tag | Meaning |
|---|---|
| `[PPT]` | Explicitly stated in the AgriSense AI presentation |
| `[MAATI — OBSERVED]` | Actually observed in the running Maati AI app (DOM, behaviour, or its served source files) |
| `[INFERENCE]` | Conclusion drawn from the two sources |
| `[RECOMMENDATION]` | New proposal for the prototype |

**Weather exclusion.** The Maati AI Weather section was never opened, clicked, or triggered. No weather API was called. Where this document talks about climate, it is `[PPT]` + `[RECOMMENDATION]` only.

---

# PHASE 1 — PROJECT UNDERSTANDING

## 1.1 Project identity `[PPT]`

| Field | Value |
|---|---|
| Name | AgriSense AI |
| Subtitle | Precision Agriculture Platform |
| Positioning line | Integrating IoT Sensors · AI Analytics · Real-Time Soil Intelligence |
| Domain | IoT + Machine Learning + AgriTech |
| Branch | Electronics & Telecommunication |
| Format | Engineering Project, 2026 |
| Scale claim | 140M+ farmers in India need precision agriculture now |

## 1.2 Problem statement `[PPT]`

Six named problems, slide 2:

1. **Traditional Methods** — manual, data-free practices limit productivity.
2. **Generational Cropping** — same crops grown by habit, regardless of shifting soil vitality.
3. **No Modernization** — no sensors, so no data on pH, moisture, AQI or fertility.
4. **Climate Vulnerability** — high exposure to unpredictable weather and localized shifts.
5. **Resource Overuse** — blind fertilizer and water application degrades soil rapidly.
6. **Market Disconnect** — farmers do not know which high-value crops their soil can support.

The closing line is the real thesis: *farmers increase yield but not income; the production-to-profit gap is widening.*

`[INFERENCE]` This single sentence should drive every product decision. AgriSense is not a soil-monitoring product. It is an **income product that uses soil data**. Any screen that shows a number without connecting it to money, risk, or an action is off-thesis.

## 1.3 Solution — eight pillars `[PPT]` (slide 3)

| # | Pillar | PPT description |
|---|---|---|
| 01 | IoT Sensor Suite | Affordable sensors tracking soil health, moisture, AQI, NPK in real time |
| 02 | AI Crop Planner | Soil + climate analysis to recommend most profitable crops for that land |
| 03 | Resource Optimizer | Exact grams/liters of fertilizer per sq. meter |
| 04 | Climate Adaptation | Hyper-local weather via ISRO, Google, local forecasts tied to farm GPS |
| 05 | AI Crop Rotation | Automated rotation that restores nutrients, defeats mono-cropping |
| 06 | Early Warning System | Predict and alert on pest infestation or crop disease before spread |
| 07 | Smart Irrigation | Watering schedules from live moisture data and weather windows |
| 08 | Market Intelligence | Match regional demand to soil capability, maximise revenue per acre |

Tagline: **We Sense · We Analyze · We Recommend · We Optimize.**

## 1.4 Architecture as the PPT describes it `[PPT]` (slides 4, 6, 9)

```
FIELD LAYER            DATA LAYER                 INTELLIGENCE LAYER
Hardware & IoT    →    External Aggregation   →   AI Engine & Dashboard

ESP32-WROOM-32          Climate APIs               Fuses DATA 1+2+3 into a
(DOIT DevKit V1)        (Google, Bing, ISRO)       customised farm action plan
Raspberry Pi gateway    Market crop-demand data
```

Data flow: `Soil Sensors → Climate APIs → Market Data → AI Model → Dashboard`

Three named data streams (slide 6):

- **DATA 1 — Local Soil Intelligence.** On-farm IoT. Real-time pH, moisture, NPK. Continuous AQI via MQ-135. ESP32 + Raspberry Pi edge processing. Timestamped field-level data packets.
- **DATA 2 — Climate & Weather.** Hyper-local forecasts tied to farm GPS and Khasra number. 7-day predictive rainfall modelling. Drought and flood early-warning triggers. Historical climate pattern analysis.
- **DATA 3 — Market & Crop Intelligence.** Live regional crop demand and pricing. Optimal growth conditions per crop species. MSP and wholesale price benchmarks. Seasonal crop opportunity windows.

Sensor suite named on slide 5: capacitive soil moisture, Winsen gas sensor (AQI), Gravity analog pH sensor, NPK RS485 (N, P, K).

Slides 10–11 are photographs of a physical 4-in-1 soil/water tester: soil temperature, light in lux, water TDS, pH on a 3–9 scale, soil fertility 0–95%, and moisture in five bands (DRY− 5–20%, DRY+ 20–40%, NOR 40–60%, WET− 60–80%, WET+ 80–95%).

`[INFERENCE]` Those five moisture bands are the project's own vocabulary. The prototype should use them in the UI instead of a bare percentage.

## 1.5 AI outputs the PPT promises `[PPT]` (slide 7)

Crop Recommendations · Resource Allocation (grams/liters per square meter) · Soil Treatment Plans (pH correction, NPK restoration) · Irrigation Strategy · Crop Rotation Schedule · Pest & Disease Alerts.

## 1.6 Differentiators `[PPT]` (slide 8)

| Feature | Traditional | Generic advisory apps | AgriSense AI |
|---|---|---|---|
| Real-time soil data | None | Manual input only | Live IoT sensors |
| Climate integration | None | Generic forecasts | Farm GPS + ISRO APIs |
| Fertilizer guidance | — | — | Gram-level calculation |
| Crop rotation | Generational | Basic crop calendar | AI-driven NPK restore |
| Market-linked advice | Word of mouth | Static suggestions | Live demand matching |
| Pest/disease alerts | After damage | Reactive only | Predictive early warning |

`[INFERENCE]` The competitive claim is *specificity*. "Apply urea" is what a generic app says. "Apply 41 kg/ha of urea on your 0.8-hectare plot, because N is 62 mg/kg against a 80 mg/kg target for wheat" is AgriSense. **Every recommendation in the prototype must carry a number and a unit.**

## 1.7 Target user `[INFERENCE]`

The PPT never states a persona explicitly. Two are implied and both must be served:

- **Primary — the smallholder farmer in India.** Identifies land by Khasra/Gata number, not by GPS coordinates. Reads Hindi or Hinglish more comfortably than English. Uses a phone. Needs one clear action, not a dashboard.
- **Secondary — the demo audience** (judges, evaluators, panel). Needs to see the full system depth on a laptop screen in under ten minutes.

`[RECOMMENDATION]` Design mobile-first for the farmer, then let the desktop layout expand into the wide analytical view the panel wants. Do not build two products.

---

# PHASE 2 — FEATURE EXTRACTION FROM THE PPT

| # | Feature | PPT evidence | User value | Prototype requirement | Future requirement |
|---|---|---|---|---|---|
| F1 | Live soil sensing (pH, moisture, fertility, temp) | Slides 3, 5, 6 | Replaces guesswork with measurement | Mock ingestion API + simulated device stream, live-updating UI | ESP32 + capacitive moisture + Gravity pH probe |
| F2 | NPK monitoring | Slides 5, 6, 7 | Tells farmer which nutrient is short | Simulated N/P/K in mg/kg with optimal bands per crop | NPK RS485 probe |
| F3 | AQI monitoring | Slides 3, 5, 6 | Air quality context, crop stress signal | Simulated AQI + standard CPCB bands | MQ-135 / Winsen gas sensor |
| F4 | Farm identity by Khasra/Gata number | Slides 6, 9 | Matches how land is legally identified in India | Khasra as required field, shown on every screen | Khatoni/land-record API lookup |
| F5 | Crop recommendation | Slides 3, 7, 8 | Answers "what should I grow" | Deterministic scoring over soil + season + market, with reasons | Trained model on regional yield data |
| F6 | Fertilizer/resource optimization | Slides 3, 7, 8 | Cuts input cost, protects soil | Gram- and kg-level dose maths per plot area | Soil-test-lab calibration |
| F7 | Soil treatment plan | Slide 7 | Fixes pH and depleted NPK | Lime/gypsum/sulfur dosing rules | Agronomist-validated tables |
| F8 | Irrigation strategy | Slides 3, 7 | Saves water, prevents stress | Water-balance calculation, liters + timing | Live ET₀ + rainfall forecast |
| F9 | Crop rotation schedule | Slides 3, 7, 8 | Restores soil, breaks mono-cropping | 3-season rotation planner with N-fixing logic | Multi-year history tracking |
| F10 | Pest / disease early warning | Slides 3, 7, 8 | Prevents loss before it happens | Rule-based risk index from humidity, temp, crop stage | Trained risk model + image diagnosis |
| F11 | Market intelligence | Slides 3, 6, 8 | Connects yield to income | Seeded price/demand dataset, revenue estimate | Agmarknet / e-NAM / MSP feeds |
| F12 | Climate intelligence | Slides 3, 4, 6 | Weather-aware planning | Rebuilt from scratch, seeded forecast, clearly labelled | ISRO / IMD / Google APIs |
| F13 | Edge gateway aggregation | Slides 4, 5, 9 | Field-to-cloud pipeline | Documented ingestion contract only | Raspberry Pi gateway service |
| F14 | Unified action dashboard | Slides 4, 7, 9 | One place to decide | The centre of the prototype | Same |

## 2.1 Priority classification

**P0 — demo critical.** F1, F2, F4, F5, F6, F8, F11, F14. Plus the explainability envelope (Phase 10) and the AI assistant, which is the "AI" the audience feels.

**P1 — important if time allows.** F3, F7, F9, F10, F12, alerts centre.

**P2 — architectural support only.** F13 (contract exists, no hardware), multi-user accounts, historical analytics beyond 8 weeks, image-based disease diagnosis.

---

# PHASE 3 — MAATI AI REVERSE ENGINEERING

Everything in this phase is `[MAATI — OBSERVED]`. It comes from the live DOM and from the app's own source files served by its Vite dev server.

## 3.0 What the app actually is

| Fact | Detail |
|---|---|
| Served from | Replit dev server, Vite + React 18 + TypeScript |
| Workspace path | `/home/runner/workspace/artifacts/soil-dashboard` |
| Package name | `@workspace/soil-dashboard` |
| Entry | `src/main.tsx` → `src/App.tsx` → `src/pages/Dashboard.tsx` |
| Router | **None.** No react-router, no wouter. Navigation is a `View` union in React state |
| Backend | **None.** No server folder, no API calls, no database |
| Persistence | `localStorage` only: `maati-lands`, `maati-lang`, `maati-dark` |
| Data source | `src/data/soilData.ts` — hardcoded constants plus `Math.random()` jitter |
| LLM | **None.** "AI" responses are keyword-matched string templates |
| Charting | `chart.js` + `react-chartjs-2` (Line, Bar, Radar) |
| Animation | `framer-motion` throughout |
| Styling | Tailwind via CDN script + heavy inline `style={{}}` objects |
| Installed but unused | `@tanstack/react-query` (a `QueryClientProvider` wraps the app but nothing queries), `@radix-ui/*` and `@hookform/*` (present in package.json, not used by the code) |
| i18n | `src/i18n/translations.ts` — three languages: `en`, `hi`, `hinglish` |

`[INFERENCE]` This is a well-executed **front-end demo shell**, not an application. The visual language and the screen inventory are genuinely good and worth keeping. The intelligence layer is a facade and must be rebuilt for AgriSense. That is the single most important conclusion of this audit.

## 3.1 Site map (actual)

```
maAtI (single page, view-state machine)
│
├── my-lands            ← default view on load
│   ├── (empty state)   ← "AI se Mitti ki Smart Dekhbhal" + Khet Jodo CTA
│   └── (land cards)    ← select / delete
│
├── add-land            ← "Naya Khet Jodo" form
│
└── dashboard           ← requires an active land
    ├── tab: soil       ← default
    ├── tab: weather    ← WeatherPanel  [NOT INSPECTED — EXCLUDED]
    │
    └── module launchers (4 cards → full-screen views)
        ├── iot         → IoTSensorsPage
        ├── ai          → AIAnalysisPage
        ├── crop        → CropAdvisorPage
        └── npk         → NPKMonitoringPage
```

Bottom nav has four tabs: **Khet** (home), **Mitti** (soil), **Mausam** (weather), **Vishleshan** (analysis).

## 3.2 Route map

There are no URLs. Every view is `useState<View>` inside `Dashboard.tsx`.

| View key | Reached by | Parent | Guard | Notes |
|---|---|---|---|---|
| `my-lands` | Initial load; logo click; Home tab | — | none | Lists saved lands |
| `add-land` | "Khet Jodo" button | my-lands | none | Cancel returns to dashboard if a land is active, else my-lands |
| `dashboard` | Selecting a land card; saving a new land | my-lands | needs active land | The main screen |
| `iot` | Module card 1; Mitti/Vishleshan tabs | dashboard | needs active land | |
| `ai` | Module card 2 | dashboard | needs active land | |
| `crop` | Module card 3 | dashboard | needs active land | |
| `npk` | Module card 4 | dashboard | needs active land | |

**Observed consequences of having no router:** the browser back button leaves the app entirely, no screen is linkable or shareable, a page refresh always drops the user back to `my-lands`, and deep-linking a demo step is impossible. For a live demo this is a real risk.

**Observed navigation defect:** in `BottomNav`, the `Mitti` and `Mausam` tab handlers both fall through to `setView("iot")` and `setView("dashboard")` respectively rather than opening a soil view and a weather view. The three non-home tabs are `disabled` until a land exists — correct as a guard, but they render at full opacity with no explanation of why they cannot be tapped.

## 3.3 Component map

| Component | Location | Purpose | Data in | Keep / rework / remove |
|---|---|---|---|---|
| `BrandLogo` | Dashboard.tsx | ma**AI**tI wordmark, gradient on "AI" | size | **Keep** — strong identity |
| `AppHeader` | Dashboard.tsx | Fixed 56px bar: back, language, theme | lang, dark, back handlers | **Keep**, extract to own file |
| `BottomNav` | Dashboard.tsx | 4-tab mobile nav | view, hasLand | **Rework** — fix routing, add labels for disabled state |
| `MyLandsView` | Dashboard.tsx | Land list + empty state | lands[] | **Keep** — good empty state |
| `AddLandForm` | Dashboard.tsx | Khasra + region + nickname, live soil preview | — | **Rework** — needs plot area and current crop |
| `GlassCard` | Dashboard.tsx | Frosted surface primitive | children, dark | **Keep** — the core visual token |
| `Chip` | Dashboard.tsx | Small status pill | icon, label, color | **Keep** |
| `SensorCard` | Dashboard.tsx | Metric tile, expands to a trend chart | value, status, colour | **Keep** — best component in the app |
| `SoilDashboardContent` | Dashboard.tsx | The whole dashboard body | land | **Redesign** — see Phase 8 |
| `WeatherPanel` | components/ | Weather tab | forecast | **EXCLUDED — not inspected** |
| `IoTSensorsPage` | pages/ | Device fleet view | locationKey, khasra | **Keep** — highest demo value |
| `AIAnalysisPage` | pages/ | Soil report + score + chat | locationKey, khasra | **Rework** — real reasoning behind it |
| `CropAdvisorPage` | pages/ | Crop cards + calendar | locationKey, khasra | **Rework** — add market and profit |
| `NPKMonitoringPage` | pages/ | NPK gauges, radar, fertilizer recs | locationKey, khasra | **Keep + extend** to per-plot dosing |

**Missing entirely, and needed by the PPT:** irrigation, crop rotation, pest/disease, market intelligence, alerts, settings, any notion of plot area, any notion of the currently planted crop.

## 3.4 Data model as it exists

```ts
interface Land {
  id: string;
  locationKey: LocationKey;   // one of 8 fixed regions
  khasra: string;
  nickname: string;
  addedAt: string;
}
```

That is the entire persisted model. There is no crop, no area, no sensor, no reading, no history, no recommendation, no user.

`LOCATIONS` holds eight hardcoded regions, each with `basePH`, `baseMoisture`, `baseFertility`, `baseN`, `baseP`, `baseK`, `baseTemp`, `baseAQI`:

| Key | Region | Soil type | pH | Moist | Fert | N | P | K | Temp | AQI |
|---|---|---|---|---|---|---|---|---|---|---|
| raipur | Raipur, Chhattisgarh | Red Laterite | 5.8 | 58 | 62 | 55 | 48 | 72 | 32 | 85 |
| delhi | Delhi, NCR | Sandy Loam | 7.2 | 38 | 45 | 40 | 38 | 55 | 28 | 162 |
| punjab | Punjab | Alluvial | 7.8 | 72 | 88 | 82 | 75 | 90 | 24 | 68 |
| mumbai | Mumbai, Maharashtra | Black Cotton (Vertisol) | 7.4 | 65 | 74 | 68 | 62 | 78 | 30 | 128 |
| bangalore | Bangalore, Karnataka | Red Sandy | 6.2 | 48 | 55 | 50 | 45 | 62 | 26 | 92 |
| hyderabad | Hyderabad, Telangana | Red and Black | 6.8 | 52 | 60 | 56 | 52 | 68 | 34 | 110 |
| chennai | Chennai, Tamil Nadu | Red Loamy | 6.5 | 55 | 58 | 52 | 48 | 65 | 35 | 102 |
| kolkata | Kolkata, West Bengal | Alluvial Deltaic | 6.4 | 78 | 82 | 76 | 70 | 85 | 29 | 145 |

`[RECOMMENDATION]` **Keep this table.** It is plausible, regionally differentiated, and already tuned so different demo locations tell different stories. It should become a seeded database table, not hardcoded constants.

## 3.5 Intelligence as it exists

```ts
generateSensorData(loc) → { pH, moisture, fertility, nitrogen, phosphorus,
                            potassium, temperature, organicMatter, aqi }
```
Each value is `base + (Math.random() - 0.5) * range`. **It is independent noise, not a time series** — a reading can jump 44% → 61% → 39% between refreshes. Nothing trends, so nothing can trigger.

Deterministic rules that do exist and are sound:

- `getPHStatus` — <6.0 Acidic, >7.5 Alkaline, else Neutral
- `getMoistureStatus` — <35 Dry, >75 Wet, else Optimal
- `getFertilityStatus` — <40 Low, >70 High, else Medium
- `getAQIStatus` — 50/100/150/200 bands, CPCB-aligned
- `getOverallHealth` — `fertility/100*40 + min(moisture,75)/75*30 + pH band bonus (30/20/10)` → Excellent ≥75, Good ≥55, Moderate ≥35, else Poor
- `getFertilizerRec` (NPK page) — Urea if N<60 at `(80−N)×2.2 kg/ha`, DAP if P<50 at `(70−P)×1.5 kg/ha`, MOP if K<60 at `(80−K)×1.2 kg/ha`

The "AI":

```ts
getAIResponse(query, data, loc) {
  if (q.includes("crop")||"grow"||"plant"||"best"||"sow") return AI_RESPONSES.crop(...)
  if (q.includes("improve")||"fix"||"fertiliz"...)         return AI_RESPONSES.improve(...)
  if (q.includes("ph")||"acid"||"alkaline"||"lime")        return AI_RESPONSES.ph(...)
  if (q.includes("moisture")||"water"||"irrigat"...)       return AI_RESPONSES.moisture(...)
  return AI_RESPONSES.default(...)
}
```

Five canned templates, substring matching, English keywords only. A Hindi or Hinglish question — in an app whose default language is Hinglish — always falls to the default response.

`getCropRecommendations` is a rule cascade on moisture / pH / fertility / soil type producing up to four crops with a `suitability` number. The suitability formulas are arbitrary (`Math.min(88, 45 + ph * 6)`) but the *shape* — name, icon, reason, suitability — is exactly right and should be preserved.

## 3.6 User flow reconstruction

**Flow A — first run (observed live).**
```
Load app  →  my-lands, empty state
             "AI se Mitti ki Smart Dekhbhal"
             "Mitti ki dekhbhal shuru karne ke liye apna pehla khet jodein"
             [+ Khet Jodo]   pills: IoT Sensors · AI Analysis · Crop Advisor · NPK Monitor
             bottom nav: Mitti / Mausam / Vishleshan all disabled
        ↓
Tap Khet Jodo  →  add-land form
             Khasra / Gata Number   (text, placeholder "jaise: 1234")
             District / State       (select, 8 options, default Punjab)
             Khet ka Naam           (optional)
             Soil Profile Preview   pH 7.8 · Moisture 72% · Fertility 88%   ← updates with region
             [Cancel]  [Khet Bachao]
        ↓
Save  →  land written to localStorage, view jumps straight to dashboard
```

**Flow B — daily check.** Open app → my-lands → tap a land card → dashboard → read sensor cards → tap a card to expand its 7-point trend chart → scroll to Smart Suggestions → optionally open a module page → ask the assistant a question.

**Flow C — deep dive.** Dashboard → module card → full-screen page → "← Wapas" back to dashboard.

**Failure states observed:** the Replit dev server sleeps and the app disappears mid-session; on reload the active land is lost and the user lands back on `my-lands` even though the land still exists in storage. There is no loading state anywhere (data is synchronous), no error state, and no offline state.

---

# PHASE 4 — MAATI AI UX AUDIT

## KEEP

1. **The glassmorphic dark theme.** Indigo/violet gradients on near-black navy, blurred translucent cards. It looks expensive and it photographs well in a demo.
2. **The expanding SensorCard.** Tap a metric, the card unfolds into a trend chart with the optimal range in words. This is the best interaction in the app — progressive disclosure done properly.
3. **The empty state.** A headline, one sentence of guidance, one CTA, four capability pills. Most student projects ship a blank screen here.
4. **Hinglish as the default language.** Correct call for the actual user. `en`/`hi`/`hinglish` is a genuinely thoughtful trio.
5. **Khasra number as the land identifier.** Domain-correct, and it earns credibility with any Indian audience instantly.
6. **The module-card pattern.** Four coloured tiles on the dashboard that launch deep pages. Keeps the dashboard shallow and the depth discoverable.
7. **The IoT device fleet page.** Eight devices with IDs (`SNS-PH-001`), battery %, signal %, and a scrolling data log. This *feels* like hardware exists. Highest credibility-per-pixel in the whole app.

## IMPROVE

1. **Readability.** Large amounts of body text sit at `text-xs` in `#64748b` on a near-black background. That is roughly 4:1 contrast at 12px — under WCAG AA for a farmer squinting at a phone in a field. Raise body text to 14px minimum and lighten muted text to `#94a3b8`.
2. **The trend charts are not trends.** Because each point is independent noise, the "pH Trend" line is meaningless and can contradict the current reading. Replace with a random walk (Phase 12) and the same chart becomes honest.
3. **Numbers without units of action.** NPK is shown in mg/kg with a bar. It never says how much fertilizer to buy for *this* plot, because the app does not know the plot's area. Add area at land creation and the whole product changes.
4. **Language coverage is partial.** UI chrome is translated; AI responses, suggestion strings, crop reasons, and status labels are hardcoded English. A Hinglish user gets a half-translated app.
5. **Refresh is a lie.** The refresh button regenerates random numbers. Nothing was fetched. Once there is a real ingestion pipeline, this button becomes truthful.

## REDESIGN

1. **The dashboard's information hierarchy.** Current order: land header → 4 module cards → soil/weather tabs → 4 sensor cards → NPK bars → crops → AQI → suggestions → organic matter → 3 trend charts → AI chat. That is instrument-first. The farmer's first question is not "what is my pH", it is **"what do I do today"**. Smart Suggestions — the only actionable block on the screen — is buried past six other sections.
2. **`Dashboard.tsx` is 947 lines** and contains eleven components, the view router, the state machine, and the layout. It is one file away from unmaintainable, and Antigravity will struggle to edit it safely.
3. **No routing.** Refresh loses your place, back exits the app, nothing is linkable. Must be fixed before a live demo.
4. **`AIAnalysisPage` presents a full "Executive Summary / Soil Composition / Microbial Activity" report.** Microbial activity is not measured by any sensor in the PPT and is not derivable from the data model. Presenting it as analysis is the one place the app oversells. Either drop it or label it as a modelled estimate.

## REMOVE

1. **The `weather` tab inside the dashboard** as it stands — it duplicates what should be its own screen, and it is the known-broken area. Rebuild as a separate Climate screen (P1).
2. **The duplicate NPK block on the dashboard.** There is a whole NPK page; the dashboard should show one nutrient headline, not three full bars.
3. **`@tanstack/react-query`, Radix, and react-hook-form** — installed, wrapped, unused. Either use them or drop them. Dead dependencies confuse a coding agent about the intended stack.
4. **The Organic Matter card** on the dashboard. It is derived (`fertility × 0.06`), not measured, and it competes for attention with things the farmer can act on. Move it into the soil detail page.

## ADD

Ordered by how much the PPT depends on them: plot area and current crop at land creation · an "Action for today" block · irrigation · market and price · the explainability envelope · alerts · rotation · pest/disease risk · settings · a real LLM assistant that answers Hindi and Hinglish.


---

# PHASE 5 — THE NEW AGRISENSE EXPERIENCE

`[RECOMMENDATION]` The product identity is: **Maati AI's skin, AgriSense AI's brain.**

Keep the wordmark treatment, the glass surfaces, the indigo/violet gradient, the sensor card, the module tiles, the Hinglish default, the Khasra framing. Replace everything behind them.

Three changes turn the demo shell into the project:

**1. Land becomes Farm, and a Farm has area and a crop.**
Without area, no dose can be calculated in kilograms and no water volume in liters. Without a current crop, no nutrient target, no growth stage, no rotation, no price. Two extra form fields unlock six features.

**2. Readings become a time series with a real ingestion boundary.**
Sensor values stop being generated in the component and start arriving through `POST /api/ingest` — the same endpoint an ESP32 will POST to later. The prototype's simulator is just a client of that endpoint. This is the difference between a mock that must be thrown away and a mock that gets deleted in one line.

**3. Every AI output becomes a `Recommendation` object, never a bare string.**
`{ what, why[], basedOn[], confidence, action, severity }`. One card component renders all of them. This is the trust layer from Phase 10 and it is the feature that separates this from every other hackathon dashboard.

---

# PHASE 6 — INFORMATION ARCHITECTURE

```
AgriSense AI
│
├── /                          Farms (My Khets)
├── /farms/new                 Add Farm
│
└── /farm/:id
    ├── (index)                Dashboard          P0
    ├── /soil                  Soil Intelligence  P0
    ├── /crops                 Crop Planner       P0
    ├── /nutrients             Nutrients & Dosing P0
    ├── /irrigation            Irrigation         P0
    ├── /market                Market             P0
    ├── /sensors               IoT Devices        P0
    ├── /assistant             AI Assistant       P0
    ├── /rotation              Crop Rotation      P1
    ├── /risks                 Pest & Disease     P1
    └── /climate               Climate            P1
│
├── /alerts                    Alerts             P1
└── /settings                  Settings           P1
```

| Nav item | Why it exists | What the user does | Data it needs | Actions | Pri |
|---|---|---|---|---|---|
| Farms | Multi-plot is normal; a farmer has scattered parcels | Pick a plot, add one, delete one | farms + latest health score each | select, add, delete | P0 |
| Add Farm | Onboarding; everything downstream needs area and crop | Enter Khasra, region, area, crop | LOCATIONS seed | save | P0 |
| Dashboard | Answers "how is my farm and what do I do today" | Scan, then act | latest reading, top 3 recommendations, alerts | open any module, act on a recommendation | P0 |
| Soil Intelligence | Depth behind the health score | Inspect pH, moisture, fertility, OM, AQI, trends | 48h reading series | expand a metric, view treatment plan | P0 |
| Crop Planner | The "what should I grow" question from slide 3 | Compare crops on suitability and profit | soil + season + market + crop table | select a crop as planned | P0 |
| Nutrients | Slide 8's gram-level differentiator | See N/P/K vs target, get a dose in kg | reading + crop target + area | mark applied | P0 |
| Irrigation | Slide 3 pillar 07 | See whether to water, how much, when | moisture series + crop + area + forecast | log an irrigation | P0 |
| Market | Slide 3 pillar 08, the income thesis | See price, demand, revenue estimate | market table + crop + area + yield | compare crops | P0 |
| IoT Devices | Proves the field layer is real | See device fleet, battery, signal, log | devices + reading stream | none (read-only) | P0 |
| AI Assistant | The conversational layer, in the farmer's language | Ask anything about the farm | full farm context | ask, follow up | P0 |
| Rotation | Slide 3 pillar 05 | Plan next 3 seasons | crop history + NPK | accept a plan | P1 |
| Pest & Disease | Slide 3 pillar 06 | See risk before damage | temp, humidity, crop stage | acknowledge | P1 |
| Climate | Slide 3 pillar 04 | 7-day outlook tied to the plot | forecast (seeded) | none | P1 |
| Alerts | Everything urgent in one place | Triage | alerts table | acknowledge, act | P1 |
| Settings | Language, units, theme, device pairing | Configure | prefs | save | P1 |

**Navigation model.** Mobile keeps the 4-tab bottom bar — **Khet · Mitti · Salah (advice) · Bazaar (market)** — plus a "More" sheet for the rest. Desktop shows a left sidebar with the full list. Same routes, two shells.

---

# PHASE 7 — SCREEN SPECIFICATIONS

## 7.1 Farms (`/`)

| | |
|---|---|
| **Purpose** | Choose which plot to work on |
| **User** | Farmer, on open |
| **Entry** | App launch, logo tap, Khet tab |
| **Layout** | Header · title "Mere Khet" · farm cards in a 1/2/3-column grid · floating "+ Khet Jodo" |
| **Components** | `FarmCard` (nickname, region, soil type, Khasra chip, health ring, "N alerts" chip), `EmptyState`, `AddFarmFab` |
| **Data** | `GET /api/farms` → id, nickname, region, soilType, khasra, areaHa, currentCrop, healthScore, alertCount |
| **Actions** | Select → dashboard. Long-press/⋯ → delete with confirm |
| **Backend** | `GET /api/farms`, `DELETE /api/farms/:id` |
| **AI** | None |
| **Loading** | Three skeleton cards |
| **Empty** | Keep Maati's exact empty state — headline, one line, CTA, four capability pills |
| **Error** | "Khet load nahi ho paye" + Retry; if cached farms exist, show them with an offline chip |
| **Success** | New farm animates into the list |
| **Responsive** | 1 col mobile · 2 tablet · 3 desktop |

## 7.2 Add Farm (`/farms/new`)

Keep the existing form and **add two fields**. This is the highest-leverage change in the whole blueprint.

| Field | Type | Required | Note |
|---|---|---|---|
| Khasra / Gata Number | text | yes | Placeholder "jaise: 1234" — keep |
| District / State | select | yes | 8 seeded regions — keep |
| **Plot area** | number + unit toggle (bigha / acre / hectare) | **yes** | **NEW** — stored internally in hectares |
| **Current crop** | select + "khali hai" (fallow) option | **yes** | **NEW** |
| Khet ka naam | text | no | Keep |

Live "Soil Profile Preview" stays and gains a fourth tile: expected N/P/K target for the selected crop. Save writes the farm, seeds 48 hours of backdated readings so the dashboard is never empty, and routes to the dashboard.

**Validation.** Khasra: 1–20 chars, alphanumeric with `/` and `-`. Area: > 0, ≤ 1000 ha, warn above 50. Errors appear under the field, in the active language.

## 7.3 Dashboard (`/farm/:id`) — see Phase 8

## 7.4 Soil Intelligence (`/farm/:id/soil`)

Purpose: the depth behind the health score. Layout: health ring with its four contributing factors broken out · four `SensorCard`s (pH, moisture, fertility, temperature) that expand into 48-hour charts · organic matter and AQI as secondary tiles · a **Soil Treatment Plan** card (lime / gypsum / sulfur with a dose, only when pH is out of band) · a risk matrix. Data: `GET /api/farms/:id/soil`. AI: deterministic status + LLM-written one-paragraph plain-language summary. Empty: "Sensor data abhi nahi aaya" with the last known reading and its timestamp. Error: show the last cached reading and a stale badge — never a blank screen.

## 7.5 Crop Planner (`/farm/:id/crops`)

Top banner: the single recommended crop with suitability %, expected yield, expected revenue, and a "why" line. Below: a comparison grid of 6–8 crops, each a `RecommendationCard` with a suitability bar, water need (mm), NPK demand, season, duration, and estimated ₹/ha. Then a seasonal planting calendar (Kharif / Rabi / Zaid rows). Then a water-vs-profit table so the trade-off is visible. Action: "Ye crop chunein" sets `farm.plannedCrop`, which changes the nutrient targets, irrigation maths, and market page. **That state change is the demo's spine** — one tap visibly rewires three other screens.

## 7.6 Nutrients (`/farm/:id/nutrients`)

Three gauges (N, P, K in mg/kg) with the optimal band for the **planned crop** drawn on the gauge, not a generic band. A radar chart of the soil profile. Eight-week trend lines. Then the payload: a fertilizer plan in **kg for this plot**, not kg/ha — because area is now known. Each row: product, quantity, split schedule (basal / top-dress), timing, cost estimate, and the reason. "Mark as applied" writes an application record and drops the deficiency alert.

## 7.7 Irrigation (`/farm/:id/irrigation`)

A single verdict at the top: **Paani dein / Abhi nahi / 2 din baad**. Below it the water balance: current moisture %, the crop's field-capacity target, deficit in mm, plot area, and the resulting **liters**. Then recommended timing (early morning), method note (drip vs flood for that crop), and the rain caveat from the forecast. A "Paani diya" button logs the event, which raises the simulated moisture curve — visible feedback within seconds. This is the most demo-friendly screen in the app.

## 7.8 Market (`/farm/:id/market`)

Current mandi price and MSP for the planned crop, a 12-month price line, demand indicator, and a revenue estimator: `area × expected yield × price`, with the input cost from the nutrient plan subtracted to show estimated margin. An "Other crops on your soil" table ranks alternatives by estimated margin, not by suitability — this is the production-to-profit gap made visible.

## 7.9 IoT Devices (`/farm/:id/sensors`)

Keep Maati's page almost as-is; it is already the strongest credibility artifact. Network status bar (total / online / avg battery / signal), a grid of eight device cards with IDs, live values, battery, signal, last-seen, and a scrolling ingestion log. **Change:** values must come from the reading stream, not from a local interval, and one device should be deliberately seeded as `offline` so the degraded state is demonstrable.

## 7.10 AI Assistant (`/farm/:id/assistant`)

Full-screen chat with the farm's real context injected. Suggested prompts in the active language: "Kaun si fasal sabse achhi hai?", "Mitti kaise sudhare?", "Paani kab dena hai?", "Mandi bhav kya hai?". Streams the response. Every factual number in an answer comes from the deterministic engine and is passed to the LLM, never invented by it. If the LLM is unavailable, fall back to Maati's template responses and show a small "offline mode" chip — the demo never dies.

## 7.11 Rotation, Risks, Climate, Alerts, Settings (P1)

- **Rotation** — current crop, previous crops, and a proposed 3-season sequence, each step naming the soil benefit (e.g. legume to restore N) with the projected N recovery.
- **Risks** — risk cards per pest/disease with a level, the environmental drivers behind it, and a preventive action. Reuse Maati's existing risk-matrix layout from `AIAnalysisPage`.
- **Climate** — 7-day outlook, rainfall probability, and a "what this means for your field" line. Built fresh; nothing from the old Weather implementation is reused.
- **Alerts** — one list, grouped by severity, each row an actionable `RecommendationCard`.
- **Settings** — language, units (bigha/acre/hectare), theme, device pairing placeholder.

---

# PHASE 8 — THE DASHBOARD

The current dashboard answers "what are my numbers". The new one answers **"what do I do today"** in the first screenful.

## 8.1 Order, top to bottom

```
1  FARM IDENTITY BAR      nickname · region · soil type · Khasra chip · live/stale pill
2  FARM HEALTH            big score ring (0-100) + one-line verdict + delta vs last week
3  AAJ KA KAAM            ← THE ANCHOR. Top 1-3 recommendations, highest severity first.
   (Today's actions)         Each is a full RecommendationCard: what, why, confidence, action button.
4  LIVE FIELD STRIP       4 compact sensor tiles: pH · moisture · fertility · temp
                             each tappable → expands 24h sparkline. Moisture tile shows the
                             DRY-/DRY+/NOR/WET-/WET+ band label from the PPT's tester.
5  MODULE TILES           Soil · Crops · Nutrients · Irrigation · Market · Sensors
6  CROP & MONEY           planned crop · growth stage · expected yield · today's price ·
                             estimated revenue for this plot
7  ASK AGRISENSE          collapsed chat entry with 4 suggested questions
```

## 8.2 What each PPT-implied dashboard question maps to

| Farmer question | Where it is answered |
|---|---|
| How healthy is my farm? | Block 2, one number and one word |
| What should I do today? | Block 3, ranked, with reasons |
| What crop should I grow? | Block 6 headline, full answer in Crop Planner |
| Am I using too much water/fertilizer? | Block 3 surfaces over-application as a warning-severity card |
| What risks should I know about? | Block 3 danger-severity cards; detail in Risks |
| How can I increase income? | Block 6 revenue line, full answer in Market |

## 8.3 What is deliberately NOT on the dashboard

Full NPK bars (they live in Nutrients), organic matter, AQI detail, the 8-week charts, the risk matrix, and the microbial-activity section. Each of those has a home. The dashboard's job is triage, not display.

`[RECOMMENDATION]` Hard rule for Antigravity: **the dashboard must fit its first three blocks above the fold on a 390×844 phone.** If a new element does not help the farmer decide what to do in the next 24 hours, it does not go on the dashboard.

---

# PHASE 9 — AI ARCHITECTURE

## 9.1 The routing rule

| Layer | Use it for | Never use it for |
|---|---|---|
| **Deterministic (rules + formulas)** | Every number: doses, liters, scores, suitability, revenue, thresholds | Nothing — this is the default |
| **ML** | Yield prediction and pest-risk scoring **only if** real training data exists; otherwise a documented rule set | Anything a formula already answers |
| **LLM** | Explaining, translating, summarising, conversing, ranking with soft trade-offs | Arithmetic, dosing, unit conversion, any number shown in the UI |
| **External APIs** | Weather, mandi prices, land records | Anything the demo depends on running |
| **RAG** | Not used in the prototype | — |

`[RECOMMENDATION]` **The LLM never produces a number that reaches the screen.** The engine computes; the LLM narrates what the engine computed. This is what makes the app trustworthy and it is also what makes it cheap and fast.

**On RAG:** the crop knowledge base is roughly 8 crops × 15 attributes. That is a table lookup, not retrieval. Adding a vector store here would be architecture theatre. Revisit only when a real corpus exists (ICAR advisories, state agri-department PDFs), and say so explicitly in the report.

## 9.2 AI feature specifications

### 1. Crop Recommendation

**Input:** latest reading (pH, moisture, fertility, N, P, K), soil type, region, month/season, plot area, market prices, previous crop.
**Pre-processing:** average the last 24h of readings (never use a single sample); map month → Kharif/Rabi/Zaid; normalise each soil parameter to a 0–1 fit against the crop's tolerance band.
**Intelligence:** deterministic weighted score.

```
suitability = 0.30·pHFit + 0.25·moistureFit + 0.25·nutrientFit
            + 0.10·soilTypeFit + 0.10·seasonFit          → 0-100

profitScore = (expectedYield_t/ha × price_₹/t − inputCost_₹/ha) / area-normalised max

rank        = 0.6·suitability + 0.4·profitScore
```

Each `*Fit` is a triangular function: 1.0 inside the crop's optimal band, falling linearly to 0 at its absolute limits. Penalty: −15 if the same crop was grown last season (mono-cropping, slide 2).
**LLM's only job:** turn the top result's contributing factors into one sentence in the user's language.
**Output:**
```json
{ "crop": "Wheat", "suitability": 87, "rank": 82,
  "expectedYield": "3.8 t/ha", "expectedRevenue": 91200, "currency": "INR",
  "why": ["pH 7.1 is inside wheat's 6.0-7.5 band",
          "Nitrogen 78 mg/kg meets the 70 mg/kg requirement",
          "Rabi season starts in 3 weeks",
          "Mandi price is 8% above MSP"],
  "risks": ["Moisture 76% is above ideal for sowing — allow the field to drain"],
  "confidence": 0.87 }
```

### 2. Fertilizer Optimization

**Input:** N, P, K (mg/kg), pH, planned crop, soil type, area in hectares.
**Pre-processing:** 24h average; look up the crop's target NPK.
**Intelligence:** fully deterministic.

```
deficit_N (mg/kg)  = max(0, target_N − current_N)
kg_nutrient_per_ha = deficit_N × 2.24        # mg/kg → kg/ha over a 15 cm plough layer
product_kg_per_ha  = kg_nutrient_per_ha / nutrient_fraction   # urea 0.46, DAP 0.46 P₂O₅, MOP 0.60
plot_kg            = product_kg_per_ha × area_ha
grams_per_sqm      = product_kg_per_ha / 10                   # slide 3's "grams per sq. meter"
```
pH gate: if pH > 8.0, flag that phosphorus uptake is impaired and recommend gypsum before DAP. If pH < 5.5, recommend lime first and hold nitrogen.
**Output:** product name and grade, kg for this plot, g/m², split schedule (50% basal / 50% at tillering), timing, estimated cost, and the deficit that justified it. Also emit a **warning-severity** card when a nutrient is already above target — the "resource overuse" problem from slide 2 is as important as deficiency.

### 3. Irrigation

**Input:** moisture series (24h), crop, growth stage, soil type, area, rain probability (next 48h), last irrigation date.
**Intelligence:** deterministic water balance.

```
target      = fieldCapacity(soilType) × stageFactor(crop, stage)
deficit_pct = max(0, target − currentMoisture)
depth_mm    = deficit_pct / 100 × rootDepth_mm(crop, stage) × 0.55
liters      = depth_mm × area_ha × 10_000        # 1 mm over 1 ha = 10,000 L
```
Rules: if rain probability > 60% within 48h → defer and say so. If moisture > 80% → drainage warning instead. If last irrigation < 24h ago → suppress.
**Output:** verdict, liters for this plot, mm depth, recommended window (05:00–08:00 to cut evaporation), method note, and the reason chain.

### 4. Crop Rotation

**Input:** current crop, previous 1–3 crops, current NPK, soil type, season.
**Intelligence:** rules over a crop-family table. Never repeat a family two seasons running. After a heavy N feeder (rice, maize, wheat), prefer a legume (gram, moong, soybean) and credit +20 to +40 kg N/ha for biological fixation. After a legume, a cereal can use that credit. Deep-rooted crops follow shallow-rooted ones to break pans.
**Output:** three-season sequence, each step with its soil benefit, projected N recovery, and reason.

### 5. Pest & Disease Risk

**Input:** crop, growth stage, temperature, humidity (from the climate service), moisture, and the recent trend of each.
**Intelligence:** a rule table per crop-pest pair with an environmental window. Example: *wheat rust* — risk rises when temperature is 15–22°C **and** humidity > 80% for 3 consecutive days. Score 0–100 by how many conditions are met and for how long.
**Output:** risk level (Low/Medium/High), the specific pest or disease, the drivers that raised it, a preventive action, and a scouting instruction ("check the lower leaves on the north edge"). Confidence is explicitly rule-based, and the UI says so.

### 6. Market Intelligence

**Input:** crop, region, seeded price table, month, area, expected yield.
**Intelligence:** deterministic. `revenue = area × yield × price`; `margin = revenue − inputCost`. Demand is a seeded index with a seasonal curve. The LLM ranks close calls where the trade-off is qualitative ("higher margin but needs 3× the water").
**Output:** current price, MSP, 12-month trend, demand level, revenue and margin estimate, and the recommendation with its trade-off stated plainly.

---

# PHASE 10 — TRUST & EXPLAINABILITY

The single most important design decision in this document.

## 10.1 One envelope for every AI output

```ts
type Severity = "info" | "success" | "warning" | "danger";

interface Recommendation {
  id: string;
  domain: "crop" | "nutrient" | "irrigation" | "rotation" | "risk" | "market" | "soil";
  what: string;            // "Apply 34 kg urea"
  why: string[];           // 1-4 short reason strings
  basedOn: Evidence[];     // { label, value, unit, source, capturedAt }
  confidence: number;      // 0-1
  severity: Severity;
  action?: { label: string; route?: string; effect?: string };
  computedBy: "rules" | "model" | "llm-summary";
  validUntil: string;
}
```

`basedOn` is what makes it defensible: every recommendation carries the exact readings that produced it, with their timestamps and whether they came from a sensor, a derived calculation, or an external source.

## 10.2 The card the farmer sees

```
┌──────────────────────────────────────────────┐
│ 💧  PAANI DEIN — AAJ SHAAM                   │  what
│                                               │
│ 12,400 litres  ·  18 mm  ·  0.8 hectare       │  the number, with units
│                                               │
│ KYUN?                                         │  why
│ • Moisture 34% hai, wheat ko 55% chahiye      │
│ • Pichhle 3 din se lagatar gir raha hai       │
│ • Agle 48 ghante mein baarish ka chance 15%   │
│                                               │
│ KIS DATA SE?                                  │  basedOn
│ Moisture sensor SNS-MO-002 · 12 min pehle     │
│ Crop: Wheat, tillering stage                  │
│ Forecast: seeded data                         │
│                                               │
│ BHAROSA  ████████░░  82%                      │  confidence
│                                               │
│ [ Paani diya ]        [ Yaad dilao ]          │  action
└──────────────────────────────────────────────┘
```

## 10.3 Rules Antigravity must follow

1. No screen renders a recommendation as a plain string. Everything goes through `<RecommendationCard>`.
2. `why` is never empty. If the engine cannot explain it, the engine does not emit it.
3. Confidence is computed, not decorative: `base_confidence × data_freshness × completeness`. A reading older than 6 hours drops confidence and the card says "purana data".
4. Anything modelled rather than measured is labelled. Organic matter is derived. Microbial activity, if kept at all, is an estimate and must say so.
5. Sources are named. "Seeded demo data" is an honest label and it costs nothing — inventing a source costs credibility.

---

# PHASE 11 — REAL VS MOCK DATA

| Feature / data | Real now? | Prototype source | Future source |
|---|---|---|---|
| Soil pH | No | SIMULATED — random walk from region baseline | Gravity analog pH sensor → ESP32 |
| Soil moisture | No | SIMULATED, responds to irrigation events | Capacitive moisture sensor |
| Soil temperature | No | SIMULATED, diurnal sine curve | DS18B20 / probe |
| N, P, K | No | SIMULATED, slow drift + fertilizer-event steps | NPK RS485 probe |
| AQI | Partly | SIMULATED from regional baseline | MQ-135 / Winsen, or CPCB open data |
| Fertility index | — | DERIVED from N, P, K, organic matter | Same formula on real inputs |
| Organic matter | — | DERIVED (`fertility × 0.06`), labelled as estimate | Lab soil test |
| Farm health score | — | DERIVED from the four soil parameters | Same |
| Device battery / signal | No | SIMULATED, slow decay | ESP32 telemetry |
| Crop knowledge base | Yes | REAL, seeded table (ICAR/public agronomy ranges) | Same, expanded |
| Fertilizer products & grades | Yes | REAL, seeded (Urea 46-0-0, DAP 18-46-0, MOP 0-0-60) | Same |
| Mandi prices | No | SEEDED table with a 12-month seasonal curve | Agmarknet / e-NAM API |
| MSP | Yes | REAL published figures, seeded as constants | Government MSP release |
| Weather forecast | No | SEEDED per region, clearly labelled | IMD / ISRO / Google |
| Khasra number | Yes | REAL, entered by the user | Land-records API validation |
| Farm area | Yes | REAL, entered by the user | GPS boundary walk |
| Crop recommendation | — | DERIVED by the rules engine | ML on regional yield data |
| Fertilizer dose | — | DERIVED, deterministic | Same + lab calibration |
| Irrigation volume | — | DERIVED, deterministic | Same + live ET₀ |
| Pest risk | — | DERIVED from rules | Trained model |
| Assistant replies | Yes | LLM (Claude), with engine numbers injected | Same |
| Recommendation prose | Yes | LLM, one sentence per card | Same |

**Labelling rule.** Anything simulated or seeded carries a small "Demo data" chip in the UI. This is not a weakness in a demo — a panel that spots undisclosed fake data stops trusting everything, while a panel that sees it labelled trusts the architecture around it.

---

# PHASE 12 — MOCK IoT ARCHITECTURE

## 12.1 The boundary that makes the mock disposable

```
FUTURE                                  PROTOTYPE
┌──────────────┐                        ┌──────────────────┐
│ ESP32 + probes│                       │ Simulator service│
│ pH/moist/NPK  │                       │ (server-side)    │
└──────┬───────┘                        └────────┬─────────┘
       │ Wi-Fi                                   │ in-process
┌──────▼───────┐                                 │
│ Raspberry Pi │                                 │
│ gateway      │                                 │
└──────┬───────┘                                 │
       │ HTTPS                                   │
       └──────────────┬──────────────────────────┘
                      ▼
         POST /api/ingest        ← ONE ENDPOINT. Same payload either way.
                      ▼
              sensor_readings table
                      ▼
                  AI engine
                      ▼
         SSE /api/farms/:id/stream → dashboard
```

Deleting the mock later is one line: stop the simulator's `setInterval`. Nothing downstream changes.

## 12.2 Ingestion contract (fixed now, honoured by the ESP32 later)

```json
POST /api/ingest
X-Device-Token: dev_<farmId>_<deviceId>

{ "deviceId": "SNS-MO-002",
  "farmId": "f_9x2k",
  "capturedAt": "2026-08-11T09:14:02Z",
  "metrics": { "moisture": 41.2 },
  "battery": 87,
  "signal": 92 }
```
Server validates the token, range-checks each metric, rejects readings more than 10 minutes in the future, and appends a row. Out-of-range values are stored but flagged `suspect` — the UI then shows a sensor-fault state, which is itself a good demo moment.

## 12.3 Making the simulation behave like soil

Independent random noise is why Maati's trends are meaningless. Replace it with a **constrained random walk plus real physics-shaped drivers**:

```
moisture(t) = clamp(
    moisture(t-1)
    − evaporation(temp, cropStage, soilType)      # 0.4-1.2 %/hour, higher when hot
    − uptake(cropStage)                            # rises through vegetative growth
    + rainfall(t)                                  # from the seeded forecast
    + irrigationEvent(t)                           # +18-25% step when the user logs watering
    + noise(±0.3),
    5, 95)

temperature(t) = base + 6·sin(2π·(hour−6)/24) + noise(±0.4)     # diurnal
pH(t)          = pH(t-1) + drift(±0.01) + limeEvent(+0.15/day for 5 days)
N(t)           = N(t-1) − uptake(cropStage) + fertilizerEvent(step) + noise(±0.2)
```

Cadence: tick every 10 seconds in demo mode (so the panel sees movement), stamped as if 15 minutes apart. On farm creation, backfill 48 hours of history so charts and trends are populated immediately.

**The scripted demo moment.** Seed the demo farm's moisture near 44% and let evaporation carry it down. Within the first two minutes of the demo it crosses 40% → the irrigation rule fires → an "Aaj ka kaam" card appears on the dashboard **while the presenter is talking**. The presenter taps "Paani diya", the curve steps up, and the card resolves. That is the whole product in thirty seconds:

```
48% → 44% → 41% → 39%  ⚠ "Paani dein — 12,400 L"  → [Paani diya] → 58% ✓
```


---

# PHASE 13 — BACKEND ARCHITECTURE

## 13.1 Stack decision

| Layer | Choice | Why this and not the alternative |
|---|---|---|
| Frontend | **React 18 + TypeScript + Vite** | Already what Maati is. Changing it throws away the UI we are explicitly reusing. |
| Routing | **wouter** | Maati has none and needs it. wouter is ~1.5 kB and its API is a subset of react-router — Antigravity will not get lost in it. |
| Styling | **Tailwind, installed properly (PostCSS)** | Maati loads Tailwind from a CDN script, which is a dev-only pattern and breaks a production build. Same classes, real toolchain. |
| Charts | **chart.js + react-chartjs-2** | Already in use and already configured. No reason to churn. |
| Animation | **framer-motion** | Already in use, and it carries much of the perceived polish. |
| Server | **Node + Express + TypeScript** | Single language across the stack, so one `npm run dev` starts everything and Antigravity edits one type system. FastAPI would be the better choice if the AI layer were real ML with numpy/scikit — it is not; it is arithmetic and one LLM call. Python here would buy a second runtime, a second dependency manager, and a proxy config, for nothing. **State this trade-off in the report** — it is a defensible engineering judgement, not an oversight. |
| Database | **PostgreSQL** (Replit-managed or Neon), **SQLite fallback** | Time-series readings want indexed range queries. `localStorage` cannot survive a demo refresh. SQLite via the same Drizzle schema keeps the app running if the Postgres instance is unavailable — a real risk on a hackathon network. |
| ORM | **Drizzle** | Type-safe schema in TypeScript, generates SQL migrations, works on both Postgres and SQLite. |
| Realtime | **Server-Sent Events** | One-way server → client is exactly what a sensor feed is. WebSockets add reconnection and heartbeat complexity for a channel that never needs to talk back. SSE reconnects by itself. |
| Validation | **zod**, shared between client and server | One schema defines the ingestion contract, the API types, and the form validation. |
| LLM | **Anthropic Claude** via server-side call only | The key never reaches the browser. |

## 13.2 Server layout

```
server/
├── index.ts                 Express bootstrap, SSE registry, static serving
├── db/
│   ├── schema.ts            Drizzle tables
│   ├── seed.ts              8 regions, crops, fertilizers, prices, demo farm
│   └── client.ts            Postgres, with SQLite fallback
├── routes/
│   ├── farms.ts   sensors.ts   readings.ts   ingest.ts
│   ├── recommendations.ts   irrigation.ts   nutrients.ts
│   ├── crops.ts   market.ts   alerts.ts   assistant.ts
├── engine/                  ← THE PROJECT. Pure functions, no I/O, unit-testable.
│   ├── soilHealth.ts        health score, status bands
│   ├── cropScoring.ts       suitability + profit ranking
│   ├── fertilizer.ts        deficit → kg → g/m²
│   ├── irrigation.ts        water balance → litres
│   ├── rotation.ts          crop-family sequencing
│   ├── pestRisk.ts          environmental risk windows
│   ├── market.ts            revenue and margin
│   └── explain.ts           builds the Recommendation envelope
├── simulator/
│   ├── walk.ts              constrained random walk
│   ├── drivers.ts           evaporation, uptake, diurnal curve
│   └── runner.ts            tick loop → POST /api/ingest
└── llm/
    ├── client.ts            Anthropic SDK wrapper
    ├── prompts.ts           system prompts per language
    └── guard.ts             strips any number the LLM invented
```

`[RECOMMENDATION]` **`server/engine/` is the deliverable.** Every function there is pure — readings in, `Recommendation` out — so each one gets a unit test, and the whole agricultural logic can be demonstrated without a browser. It is also what an examiner should be shown when they ask "where is the intelligence".

---

# PHASE 14 — DATABASE SCHEMA

## 14.1 Tables

**`regions`** — seeded, replaces the hardcoded `LOCATIONS` object.

| Column | Type | Key | Null | Purpose |
|---|---|---|---|---|
| key | text | PK | no | `punjab`, `raipur`, … |
| name | text | | no | Display name |
| soil_type | text | | no | Alluvial, Red Laterite, … |
| region | text | | no | North India, … |
| base_ph / base_moisture / base_fertility | numeric | | no | Simulator baselines |
| base_n / base_p / base_k | numeric | | no | mg/kg baselines |
| base_temp / base_aqi | numeric | | no | Baselines |
| field_capacity | numeric | | no | % — for the irrigation maths |

**`farms`**

| Column | Type | Key | Null | Purpose |
|---|---|---|---|---|
| id | text | PK | no | |
| nickname | text | | yes | "Purvi Khet" |
| khasra | text | | no | Land parcel ID |
| region_key | text | FK → regions.key | no | |
| area_ha | numeric | | no | **NEW vs Maati.** Internal unit is hectares |
| area_unit_pref | text | | no | bigha / acre / hectare, for display |
| current_crop_id | text | FK → crops.id | yes | **NEW.** Null = fallow |
| planned_crop_id | text | FK → crops.id | yes | Set by the Crop Planner |
| crop_stage | text | | yes | sowing / vegetative / tillering / flowering / maturity |
| sown_at | timestamp | | yes | Drives stage progression |
| created_at | timestamp | | no | |

**`devices`**

| Column | Type | Key | Null | Purpose |
|---|---|---|---|---|
| id | text | PK | no | `SNS-MO-002` |
| farm_id | text | FK → farms.id | no | |
| kind | text | | no | ph / moisture / temperature / npk / aqi / ec / salinity / co2 |
| label | text | | no | |
| unit | text | | no | |
| status | text | | no | online / offline / fault |
| battery / signal | int | | no | 0-100 |
| last_seen | timestamp | | yes | |

**`sensor_readings`** — the time series. Index `(farm_id, metric, captured_at DESC)`.

| Column | Type | Key | Null | Purpose |
|---|---|---|---|---|
| id | bigserial | PK | no | |
| farm_id | text | FK | no | |
| device_id | text | FK | yes | Null for derived metrics |
| metric | text | | no | ph / moisture / fertility / temperature / n / p / k / aqi / organic_matter |
| value | numeric | | no | |
| unit | text | | no | |
| quality | text | | no | ok / suspect / interpolated |
| source | text | | no | sensor / simulated / derived / external |
| captured_at | timestamp | | no | |

**`crops`** — seeded knowledge base, ~10 rows.

| Column | Type | Purpose |
|---|---|---|
| id, name, name_hi, icon | text | Identity |
| family | text | cereal / legume / oilseed / fibre / vegetable — drives rotation |
| season | text | Kharif / Rabi / Zaid |
| duration_days | int | |
| ph_min, ph_opt_min, ph_opt_max, ph_max | numeric | Triangular fit function |
| moisture_min, moisture_opt, moisture_max | numeric | |
| target_n, target_p, target_k | numeric | mg/kg — drives dosing |
| water_mm | int | Season water need |
| root_depth_mm | int | Irrigation depth |
| yield_t_ha_min, yield_t_ha_max | numeric | |
| n_fixing | boolean | Legume credit for rotation |
| soil_types | text[] | Preferred soils |

**`fertilizers`** — seeded. `id, name, grade, n_frac, p_frac, k_frac, cost_per_kg, form`.

**`market_prices`** — seeded. `id, crop_id, region_key, month, price_per_quintal, msp_per_quintal, demand_index`.

**`recommendations`** — the persisted envelope from Phase 10. `id, farm_id, domain, what, why (jsonb), based_on (jsonb), confidence, severity, action (jsonb), computed_by, created_at, valid_until, status` (active / acted / dismissed / expired).

**`field_events`** — what the farmer did. `id, farm_id, kind (irrigation / fertilizer / sowing / harvest / treatment), payload (jsonb), occurred_at`. This closes the loop: an event feeds the simulator, which changes the readings, which changes the recommendations.

**`alerts`** — `id, farm_id, recommendation_id, severity, title, body, acknowledged_at, created_at`.

**`conversations`** — `id, farm_id, role, content, lang, created_at`.

## 14.2 Entity relationships

```
regions ──1:N──> farms ──1:N──> devices ──1:N──> sensor_readings
                   │                                     ▲
                   ├──1:N──> recommendations ──1:1──> alerts
                   ├──1:N──> field_events ───────────────┘ (events perturb readings)
                   ├──1:N──> conversations
                   └──N:1──> crops (current_crop_id, planned_crop_id)

crops ──1:N──> market_prices <──N:1── regions
```

Tables deliberately **not** included: `users` and `auth` (single-user demo; adding a login screen costs demo time and proves nothing), `soil_readings` separate from `sensor_readings` (one time series, distinguished by `metric`), `irrigation_plans` / `fertilizer_plans` / `rotation_plans` as separate tables (all are `recommendations` rows with a different `domain` — one table, one card component, one API shape).

---

# PHASE 15 — API CATALOG

All responses are `{ data, meta }` or `{ error: { code, message, hint } }`. Auth in the prototype is a single `X-Demo-Token` header, except `/api/ingest` which uses a per-device token.

### Farms

| Method | Endpoint | Purpose | Body / params | Response | DB | AI | On failure |
|---|---|---|---|---|---|---|---|
| GET | `/api/farms` | List farms with health | — | `[{id, nickname, khasra, region, soilType, areaHa, currentCrop, healthScore, alertCount}]` | farms + latest readings | none | 500 → client shows cached |
| POST | `/api/farms` | Create farm | `{khasra, regionKey, area, areaUnit, cropId?, nickname?}` | farm | insert + **backfill 48h readings** + create 8 devices | none | 400 with field-level errors |
| GET | `/api/farms/:id` | Farm detail | — | farm + latest reading per metric | join | none | 404 |
| PATCH | `/api/farms/:id` | Set planned crop, stage | `{plannedCropId?, cropStage?}` | farm | update + **recompute all recommendations** | rules | 400 |
| DELETE | `/api/farms/:id` | Remove | — | `{ok}` | cascade | none | 404 |

### Ingestion & readings

| Method | Endpoint | Purpose | Notes |
|---|---|---|---|
| POST | `/api/ingest` | **The hardware boundary.** Accepts one device payload | Validates token, range-checks, flags `suspect`, appends, triggers rule re-evaluation, pushes to SSE |
| GET | `/api/farms/:id/readings?metric=&from=&to=&bucket=` | Time series for charts | Returns bucketed averages; empty array is valid, not an error |
| GET | `/api/farms/:id/stream` | **SSE.** Live readings + new recommendations | Events: `reading`, `recommendation`, `alert`, `device` |
| GET | `/api/farms/:id/devices` | Device fleet | Includes one seeded-offline device |

### Intelligence

| Method | Endpoint | Purpose | Intelligence | On failure |
|---|---|---|---|---|
| GET | `/api/farms/:id/recommendations?domain=&severity=` | All active recommendations | rules engine | 200 with `[]` — never an error |
| GET | `/api/farms/:id/soil` | Health score + status + treatment plan | rules + LLM summary | LLM down → omit prose, keep numbers |
| GET | `/api/farms/:id/crops` | Ranked crop options | `cropScoring.ts` + market join | — |
| GET | `/api/farms/:id/nutrients` | NPK vs target + dose plan | `fertilizer.ts` | — |
| GET | `/api/farms/:id/irrigation` | Verdict + litres + timing | `irrigation.ts` | Forecast unavailable → compute without the rain rule, lower confidence, say so |
| GET | `/api/farms/:id/rotation` | 3-season plan | `rotation.ts` | — |
| GET | `/api/farms/:id/risks` | Pest/disease risk | `pestRisk.ts` | — |
| GET | `/api/farms/:id/market` | Prices, demand, revenue | `market.ts` | — |
| POST | `/api/farms/:id/events` | Log irrigation / fertilizer / sowing | insert + perturb simulator + resolve the matching recommendation | 400 |
| POST | `/api/recommendations/:id/act` | Mark acted or dismissed | update status | 404 |

### Assistant

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/farms/:id/assistant` | `{message, lang}` → streamed reply. Server assembles farm context + current engine outputs, sends to Claude with a system prompt that forbids inventing numbers, streams tokens back. On any LLM failure, falls back to the template responses and sets `meta.mode = "offline"`. |
| GET | `/api/farms/:id/conversations` | History |

---

# PHASE 16 — FRONTEND STRUCTURE

```
client/src/
├── main.tsx
├── App.tsx                       router + providers + language context
├── routes.tsx
├── lib/
│   ├── api.ts                    typed fetch wrapper
│   ├── stream.ts                 SSE hook with auto-reconnect
│   ├── units.ts                  bigha ⇄ acre ⇄ hectare
│   └── format.ts                 ₹, dates, numbers per locale
├── i18n/
│   ├── translations.ts           en / hi / hinglish  ← EXTEND Maati's, do not replace
│   └── useT.ts
├── components/
│   ├── ui/                       GlassCard · Chip · Button · Input · Select ·
│   │                             Skeleton · EmptyState · ErrorState · StatusBadge
│   ├── layout/                   AppHeader · BottomNav · Sidebar · PageShell
│   ├── farm/                     FarmCard · FarmHeader · HealthRing · AddFarmForm
│   ├── sensors/                  SensorCard · DeviceCard · LiveBadge · DataLog
│   ├── charts/                   TrendLine · NpkBars · RadarProfile · PriceLine
│   ├── recommendations/          RecommendationCard ← THE component
│   │                             ReasonList · EvidenceList · ConfidenceBar
│   └── assistant/                ChatPanel · MessageBubble · SuggestedPrompts
├── pages/
│   ├── Farms.tsx        AddFarm.tsx      Dashboard.tsx
│   ├── Soil.tsx         Crops.tsx        Nutrients.tsx
│   ├── Irrigation.tsx   Market.tsx       Sensors.tsx
│   ├── Assistant.tsx    Rotation.tsx     Risks.tsx
│   ├── Climate.tsx      Alerts.tsx       Settings.tsx
├── hooks/
│   ├── useFarm.ts   useReadings.ts   useRecommendations.ts   useLiveStream.ts
├── store/
│   └── prefs.ts                  language, theme, area unit
└── types/
    └── api.ts                    generated from the shared zod schemas
```

**Migration path from Maati.** `Dashboard.tsx` (947 lines) is split: `BrandLogo`, `AppHeader`, `BottomNav`, `GlassCard`, `Chip`, `SensorCard`, `MyLandsView`, `AddLandForm` each move to their own file with their existing implementations intact. `SoilDashboardContent` is rewritten to the Phase 8 hierarchy. `IoTSensorsPage` moves nearly unchanged, with its data source swapped from local `setInterval` to `useLiveStream`. `CropAdvisorPage` and `NPKMonitoringPage` keep their layouts and swap their computation for `/api/farms/:id/crops` and `/api/farms/:id/nutrients`. `AIAnalysisPage` is folded into `Soil.tsx` plus `Assistant.tsx`.

---

# PHASE 17 — DESIGN SYSTEM

Values marked **[O]** were read from Maati's source. Values marked **[R]** are proposed.

## 17.1 Colour

| Token | Value | Source |
|---|---|---|
| Primary (indigo) | `#6366f1` | **[O]** |
| Primary alt (violet) | `#8b5cf6` | **[O]** |
| Primary gradient | `linear-gradient(135deg, #6366f1, #8b5cf6)` | **[O]** |
| Accent light | `#818cf8` → `#c084fc` (logo text gradient) | **[O]** |
| Success / good | `#34d399` | **[O]** |
| Warning / medium | `#fbbf24` | **[O]** |
| Danger / low | `#f87171` | **[O]** |
| Info / alkaline / P | `#60a5fa` | **[O]** |
| Orange / temp / K | `#fb923c` | **[O]** |
| Purple / pH | `#a78bfa` | **[O]** |
| Hazardous | `#dc2626` | **[O]** |
| Surface, dark | `rgba(20,20,45,0.85)` | **[O]** |
| Surface, light | `rgba(255,255,255,0.9)` | **[O]** |
| Card border | `1px solid rgba(99,102,241,0.2)` | **[O]** |
| Text primary, dark | `#f1f5f9` | **[O]** |
| Text primary, light | `#1e293b` | **[O]** |
| Text muted | `#64748b` | **[O]** |
| **Text muted, revised** | `#94a3b8` on dark surfaces | **[R]** — contrast fix from the audit |
| Soil accent | `#84cc16` (lime) for crop/soil-health contexts | **[R]** — the palette is entirely indigo; one earth tone helps an agriculture product |

## 17.2 Other tokens

| Token | Value | Source |
|---|---|---|
| Backdrop | `blur(20px)` on cards, `blur(16px)` on tiles | **[O]** |
| Radius | tile `1rem` · card `1.5rem` · pill `9999px` · button `0.75rem` | **[O]** |
| Card padding | `1rem` mobile, `1.25rem` desktop | **[O]** |
| Section gap | `1.25rem` (`space-y-5`) | **[O]** |
| Header height | 56px fixed, top | **[O]** |
| Bottom nav | 64px fixed, mobile only | **[O]** |
| Content max width | `max-w-5xl` centred | **[O]** |
| Page padding | `pt-20 pb-28 px-4` | **[O]** |
| Font | system stack | **[O]** |
| Type scale | 12 / **14 base** / 16 / 18 / 24 / 32 / 48 | **[R]** — Maati's base is 12px, too small for field use |
| Shadow, elevated | `0 4px 12px rgba(99,102,241,0.3)` | **[O]** |
| Motion | `framer-motion`, 0.25s, `y: 16 → 0` on enter, stagger 0.05s | **[O]** |
| Breakpoints | 640 / 768 / 1024 / 1280 (Tailwind defaults) | **[O]** |
| Severity → colour | info `#60a5fa` · success `#34d399` · warning `#fbbf24` · danger `#f87171` | **[R]** |
| Focus ring | `2px solid #818cf8`, 2px offset | **[R]** — none observed; needed for accessibility |

## 17.3 Component conventions

Buttons: primary is the indigo gradient with white text; secondary is a translucent surface with a 1px indigo border; destructive is `#f87171` text on a transparent background until confirmation. Inputs sit on `rgba(255,255,255,0.06)` with the same border token. Every card that shows sensor-derived data carries a `LiveBadge` (green dot + "Live") or a `StaleBadge` (amber + relative time).

---

# PHASE 18 — DATA VISUALISATION

| Metric | Chart | X | Y | Unit | Range | Tooltip | Empty state |
|---|---|---|---|---|---|---|---|
| Farm health | Radial gauge | — | 0–100 | score | now | score + the 4 contributing factors | "Data aane ke baad score milega" |
| Moisture | Area line, with target band shaded | time | 0–100 | % | 24h / 7d | value, band label (DRY−/NOR/WET+), irrigation markers | "Koi reading nahi" + last-known |
| pH | Line, with 6.0–7.5 optimal band shaded | time | 4–9 | pH | 7d | value + status | same |
| Temperature | Line | time | auto | °C | 24h | value | same |
| N / P / K current | Horizontal bars with an optimal-band overlay | value | nutrient | mg/kg | now | current, target, deficit, resulting dose | "Crop chunein target ke liye" |
| N / P / K history | 3 small multiples | week | auto | mg/kg | 8w | value + any fertilizer event on that week | — |
| Soil profile | Radar (5 axes: pH, moisture, fertility, OM, NPK balance) | — | 0–100 normalised | — | now | per-axis value | — |
| Crop suitability | Horizontal progress bar per crop | 0–100 | crop | % | now | the fit breakdown | — |
| Crop margin comparison | Grouped bar: revenue vs input cost | crop | ₹ | ₹/plot | season | revenue, cost, margin | — |
| Mandi price | Line with an MSP reference line | month | ₹ | ₹/quintal | 12m | price, MSP, delta | "Price data nahi" |
| Water vs profit | Scatter | water mm | ₹ margin | — | season | crop name, both values | — |
| Device battery | Micro progress bar in the card | — | 0–100 | % | now | last seen | — |
| AQI | Segmented band indicator | — | 0–300+ | AQI | now | band label | — |

**Charts deliberately not used:** heat maps (no spatial data — a heat map over a single plot would be fabricated), pie charts (NPK is not a part-to-whole relationship; bars against targets are correct), and 3D anything.

---

# PHASE 19 — RESPONSIVE BEHAVIOUR

**Mobile (< 640px) — the farmer's view.** Bottom nav with 4 tabs plus More. One column throughout. Dashboard shows identity → health → **Aaj ka kaam** → sensor strip (2×2) → module tiles (2×2) → crop & money → chat entry. Charts collapse to 24h only. Numbers are large; secondary detail hides behind taps. The primary action on any recommendation card is a full-width button.

**Tablet (640–1024px).** Bottom nav persists. Two-column grid: recommendations left, sensor strip and module tiles right. Charts get 7-day ranges. Sensor cards go 4-across.

**Desktop (> 1024px) — the demo view.** Left sidebar replaces the bottom nav and shows all 12 destinations. Three-column dashboard: column 1 health + recommendations, column 2 live sensors + charts, column 3 crop, money, and the assistant docked open. Charts show full ranges with legends and axis labels. The IoT page shows the device grid and the ingestion log side by side, so the log visibly scrolls during the demo.

This is genuine reflow, not scaling: on mobile the assistant is a route, on desktop it is a docked panel; on mobile a recommendation is a card, on desktop the top recommendation is a banner with its evidence expanded by default.

---

# PHASE 20 — SECURITY & RELIABILITY (prototype-appropriate)

| Concern | Prototype minimum | Explicitly not doing |
|---|---|---|
| Auth | Single demo session, `X-Demo-Token` from an env var | No login, signup, password reset, or OAuth |
| Device auth | Per-device token on `/api/ingest`, checked against the devices table | No mTLS, no certificate provisioning |
| Secrets | `.env` server-side only; `.env.example` committed; **the Anthropic key never reaches the client** | No secret manager |
| Input validation | zod on every endpoint and every form; range-check all ingested metrics | No WAF |
| Rate limiting | 60 req/min per IP on `/api/assistant` only (it costs money) | Not on other routes |
| Authorization | Every farm-scoped query filters by `farmId` from the path | No roles or permissions |
| DB | Parameterised queries via Drizzle; least-privilege connection string | No row-level security |
| Errors | Typed error envelope; stack traces server-side only; user-facing messages in the active language | No error-tracking SaaS |
| Logging | Structured request log + an ingestion log; a rolling in-memory buffer surfaced on the IoT page | No log aggregation |
| Resilience | LLM failure → template fallback · DB failure → SQLite fallback · SSE drop → auto-reconnect with backoff · empty data → seeded backfill | No clustering or load balancing |

---

# PHASE 21 — ANTIGRAVITY BUILD PLAN

Each phase is independently demonstrable. Do not start a phase until the previous one's definition of done is met.

### PHASE 0 — Project audit
**Objective:** establish the baseline before changing anything.
**Do:** clone the existing `artifacts/soil-dashboard`; run it; confirm `Dashboard.tsx` is 947 lines and the view union is `my-lands | add-land | dashboard | iot | ai | crop | npk`; list every dependency in `package.json` and mark which are actually imported; **do not open, run, or modify the Weather panel**.
**Output:** a short audit note listing files to keep verbatim, files to split, and dead dependencies.
**Done when:** the app runs locally and the audit note exists.

### PHASE 1 — Foundation
**Create:** `server/` (Express + TS), `client/` (existing Vite app moved), root workspace scripts, `drizzle.config.ts`, `.env.example`, `db/schema.ts`, `db/seed.ts`.
**Modify:** `package.json` — install Tailwind properly via PostCSS and remove the CDN script tag; add `wouter`, `drizzle-orm`, `zod`, `express`; remove `@tanstack/react-query`, Radix and react-hook-form unless a later phase adopts them.
**Mock data:** seed 8 regions, 10 crops, 5 fertilizers, 12 months of prices.
**Done when:** `npm run dev` starts client and server together, `GET /api/health` returns ok, and the seeded regions come back from the database rather than a constant.

### PHASE 2 — Design system
**Create:** `components/ui/` with `GlassCard`, `Chip`, `Button`, `Input`, `Select`, `Skeleton`, `EmptyState`, `ErrorState`, `StatusBadge`, `ConfidenceBar`; `tailwind.config.ts` carrying the Phase 17 tokens.
**Modify:** replace inline `style={{}}` colour literals with tokens as each component is touched.
**Done when:** a `/dev/tokens` page renders every component in both themes and all three languages, and body text is 14px minimum.

### PHASE 3 — Application shell
**Create:** `App.tsx` with wouter routes, `AppHeader`, `BottomNav` (fixed routing, labelled disabled states), `Sidebar` for desktop, `PageShell`.
**Done when:** every route in Phase 6 exists and renders a placeholder; browser back works; a refresh keeps you on the same screen; the desktop sidebar and the mobile bottom nav both navigate correctly.

### PHASE 4 — Farms & onboarding
**Create:** `Farms.tsx`, `AddFarm.tsx`, `FarmCard`, `HealthRing`, `routes/farms.ts`, unit conversion helpers.
**Done when:** a farm can be created with **Khasra, region, area, and crop**; it persists to the database; 48 hours of readings and 8 devices are created with it; deleting works; and the empty state matches Maati's original.

### PHASE 5 — Ingestion & simulator
**Create:** `routes/ingest.ts`, `simulator/walk.ts`, `simulator/drivers.ts`, `simulator/runner.ts`, SSE endpoint, `useLiveStream` hook.
**Done when:** `POST /api/ingest` accepts the Phase 12 payload from curl; the simulator drives values through that same endpoint; moisture visibly declines over minutes rather than jumping randomly; and an open dashboard updates without a refresh.

### PHASE 6 — Engine + explainability
**Create:** all of `server/engine/`, the `Recommendation` type in shared zod schemas, `RecommendationCard`, `ReasonList`, `EvidenceList`.
**Done when:** every engine function has a unit test with a worked example; `GET /api/farms/:id/recommendations` returns envelopes with non-empty `why` and `basedOn`; and no card in the app renders a recommendation as a plain string.

### PHASE 7 — Dashboard
**Create:** `Dashboard.tsx` per Phase 8, `FarmHeader`, sensor strip, module tiles, crop & money block.
**Done when:** identity, health, and Aaj ka kaam fit above the fold at 390×844; the moisture tile shows the DRY−/NOR/WET+ band; and a recommendation appears live when a threshold is crossed.

### PHASE 8 — Soil & Nutrients
**Create:** `Soil.tsx`, `Nutrients.tsx`, treatment-plan card, dose plan.
**Modify:** port `NPKMonitoringPage`'s layout, swap its local computation for the API.
**Done when:** the dose is shown in kg for the actual plot area and in g/m², the optimal band shown is the planned crop's, and an over-application warning fires when a nutrient exceeds target.

### PHASE 9 — Crop Planner
**Create:** `Crops.tsx`, crop comparison grid, planting calendar, water-vs-profit table.
**Done when:** choosing a crop updates `farm.plannedCrop` and visibly changes the Nutrients, Irrigation, and Market screens.

### PHASE 10 — Irrigation
**Create:** `Irrigation.tsx`, `engine/irrigation.ts`, the "Paani diya" event.
**Done when:** the verdict shows litres for the plot, logging an irrigation steps the moisture curve up within one tick, and the corresponding recommendation resolves.

### PHASE 11 — Market
**Create:** `Market.tsx`, price chart, revenue and margin estimator.
**Done when:** revenue = area × yield × price is shown with its inputs visible, and alternative crops are ranked by margin.

### PHASE 12 — Assistant
**Create:** `routes/assistant.ts`, `llm/client.ts`, `llm/prompts.ts`, `llm/guard.ts`, `Assistant.tsx`, `ChatPanel`.
**Done when:** it answers in the active language including Hinglish; every number in a reply traces to an engine output; and killing the API key produces the template fallback with an "offline mode" chip rather than an error.

### PHASE 13 — IoT devices page
**Modify:** port `IoTSensorsPage`, swap its interval for the live stream, seed one offline device.
**Done when:** the fleet reflects real ingestion, the log scrolls as readings arrive, and the offline device renders its degraded state.

### PHASE 14 — Alerts, Rotation, Risks, Climate (P1)
**Done when:** each has a real engine function behind it and emits proper recommendation envelopes. Climate is built fresh and its data is labelled as seeded.

### PHASE 15 — Integration
**Done when:** the full demo journey in Phase 24 runs start to finish with no console errors and no dead ends.

### PHASE 16 — Polish
**Done when:** every screen has a loading skeleton, an empty state, and an error state; motion is consistent; all three languages are complete including engine-generated strings; and contrast passes AA at 14px.

### PHASE 17 — Demo hardening
**Do:** add a `?demo=1` seed that guarantees the scripted moisture-crossing moment; cache the last successful response for every screen; add a "Reset demo" control; **rehearse with the network disconnected**.
**Done when:** the whole demo runs with the LLM key removed and the network off, degrading visibly but never breaking.


---

# PHASE 22 — FILE STRUCTURE

```
agrisense-ai/
├── client/                    React + Vite + TS frontend
│   ├── src/                   (structure in Phase 16)
│   ├── index.html
│   └── vite.config.ts
├── server/                    Express + TS API
│   ├── index.ts
│   ├── routes/                one file per resource
│   ├── engine/                THE AGRICULTURAL LOGIC — pure, tested
│   ├── simulator/             mock IoT; deleted when hardware arrives
│   ├── llm/                   Claude client, prompts, number guard
│   └── db/                    schema, seed, client
├── shared/                    zod schemas + types used by BOTH sides
│   ├── schemas.ts
│   └── constants.ts
├── firmware/                  ESP32 sketch stub — NOT built, documents the contract
│   └── README.md
├── docs/
│   ├── ARCHITECTURE.md   API.md   DATA_STRATEGY.md   DEMO_SCRIPT.md
├── tests/
│   └── engine/                one spec per engine module
├── .env.example
├── drizzle.config.ts
├── package.json               workspace scripts
└── README.md
```

| Directory | Purpose |
|---|---|
| `client/` | Everything the farmer sees. Inherits Maati's visual language. |
| `server/engine/` | The project's intellectual content. Pure functions, no I/O, fully unit-tested. Show this folder when asked where the intelligence is. |
| `server/simulator/` | The only disposable code in the repo. Its deletion is the hardware migration. |
| `shared/` | One zod schema defines the ingestion contract, the API types, and form validation — client and server cannot drift. |
| `firmware/` | A README describing exactly what the ESP32 must POST. Proves the boundary is designed, not hand-waved, without spending prototype time on hardware. |
| `docs/` | What the evaluators read. `DATA_STRATEGY.md` is the honest real-vs-mock table from Phase 11. |

---

# PHASE 23 — FEATURE PRIORITY MATRIX

| Feature | Pri | Complexity | Demo impact | Depends on | Mock/Real |
|---|---|---|---|---|---|
| Farm CRUD with area + crop | P0 | Low | Medium | — | Real (user input) |
| Ingestion endpoint | P0 | Low | Low visually, **critical architecturally** | DB | Real contract |
| Simulator with realistic drift | P0 | Medium | **Very high** | Ingest | Mock |
| Live SSE stream | P0 | Medium | **Very high** | Ingest | Real transport |
| Recommendation envelope + card | P0 | Medium | **Very high** | Engine | Derived |
| Farm health score | P0 | Low | High | Readings | Derived |
| Crop recommendation | P0 | Medium | **Very high** | Crops, market | Derived |
| Fertilizer dosing (kg + g/m²) | P0 | Medium | **Very high** | Area, crop | Derived |
| Irrigation calculation + event loop | P0 | Medium | **Very high** | Moisture, area | Derived |
| Market revenue estimate | P0 | Low | High | Prices, area | Seeded + derived |
| IoT device fleet page | P0 | Low (port) | **Very high** | Devices | Mock |
| AI assistant (LLM) | P0 | Medium | High | Engine, API key | Real LLM |
| Dashboard triage layout | P0 | Medium | **Very high** | All P0 | — |
| Soil detail + treatment | P1 | Low | Medium | Engine | Derived |
| Alerts centre | P1 | Low | Medium | Recommendations | Derived |
| Crop rotation | P1 | Medium | Medium | Crop history | Derived |
| Pest/disease risk | P1 | Medium | Medium | Climate | Derived |
| Climate screen | P1 | Medium | Medium | Seeded forecast | Seeded |
| Settings | P1 | Low | Low | — | — |
| Multi-user auth | P2 | High | **Zero** | — | — |
| Real weather API | P2 | Medium | Low (seeded looks identical) | Key | Real |
| Real mandi API | P2 | High | Low | Agmarknet | Real |
| ML yield model | P2 | Very high | Low (rules explain better) | Training data | — |
| ESP32 firmware | P2 | High | Low in a web demo | Hardware | Real |
| Image disease diagnosis | P2 | Very high | Medium | Vision model | — |

## The ten highest-value features for the demo

1. **Live simulated sensor stream** — everything else stands on it, and movement on screen is what makes the system look alive.
2. **The Recommendation card with why / evidence / confidence** — the single thing that distinguishes this from every other dashboard.
3. **Irrigation with the litres figure and the "Paani diya" feedback loop** — the most complete cause-and-effect story in under a minute.
4. **Fertilizer dose in kg for the actual plot** — delivers slide 8's gram-level differentiator literally.
5. **Crop recommendation with reasons and expected revenue** — answers the headline question from slide 3.
6. **The dashboard's Aaj ka kaam block** — proves the product understands the farmer, not just the soil.
7. **The IoT device fleet page** — makes the hardware layer feel real without any hardware.
8. **The market revenue and margin estimate** — the production-to-profit thesis from slide 2, made concrete.
9. **The AI assistant answering in Hinglish** — the accessibility argument, demonstrated rather than claimed.
10. **The ingestion endpoint** — the answer to "how would this work with real sensors" is a curl command, not a paragraph.

---

# PHASE 24 — DEMO SCRIPT (8 minutes)

Preconditions: `?demo=1`, one farm seeded (Punjab, 0.8 ha, wheat at tillering) with 48 hours of history and moisture seeded at 44% and falling. One device seeded offline. Language set to Hinglish.

| # | Time | Action | Screen | Data shown | Intelligence | Story | Impact |
|---|---|---|---|---|---|---|---|
| 1 | 0:00 | Open app | Farms | One farm card: "Purvi Khet", Punjab, Alluvial, Khasra #1247, health 72, 1 alert | Health score from live readings | "This is Ramesh's plot. He identifies it the way the state does — by Khasra number." | Domain-correct from the first screen |
| 2 | 0:40 | Tap the farm | Dashboard | Health 72 "Good"; **Aaj ka kaam** shows two cards | Rules engine ranked them | "Before any numbers, the app tells him what to do today." | The product is decision-first, not data-first |
| 3 | 1:20 | Expand the top card | Dashboard | "Apply 34 kg urea" · why: N is 58 mg/kg vs wheat's 80 target · based on: NPK analyzer SNS-NP-004, 8 min ago · confidence 88% | Deterministic deficit maths, LLM phrasing | "Not 'add fertilizer'. Thirty-four kilograms, for this plot, because of this reading." | Slide 8's gram-level claim, delivered |
| 4 | 2:10 | Point at the moisture tile | Dashboard | 44% → 41%, band DRY+ | Simulator physics | "That's dropping while we talk — evaporation and crop uptake." | It's a live system, not a mockup |
| 5 | 2:40 | Open IoT Devices | Sensors | 8 devices, IDs, battery, signal; log scrolling; **one device offline** | Ingestion pipeline | "Eight sensors reporting. This one's offline — the app shows degraded state instead of pretending." | Honest engineering reads as competence |
| 6 | 3:30 | Show the ingestion contract (one slide or a curl) | — | `POST /api/ingest` payload | — | "The simulator posts to the same endpoint the ESP32 will. Swapping in hardware deletes one file." | Answers the "is this just a mock?" question head-on |
| 7 | 4:00 | Back to Dashboard | Dashboard | Moisture has crossed 40% — **a new card appears live: "Paani dein — 12,400 litres"** | Water-balance rule fired on ingest | "It just crossed the threshold. Nobody clicked anything." | The single strongest moment in the demo |
| 8 | 4:40 | Open Irrigation | Irrigation | Deficit 18 mm · 0.8 ha · 12,400 L · window 05:00–08:00 · rain chance 15% | Deterministic water balance | "Litres, not 'water your field'. And it checked the forecast first." | Precision + context |
| 9 | 5:10 | Tap "Paani diya" | Irrigation | Moisture steps 39% → 58%; the card resolves | Event → simulator → readings → rules | "He acts, the system sees it, the advice retires itself." | A closed loop, not a one-way display |
| 10 | 5:50 | Open Crop Planner | Crops | Wheat 87% suitable; alternatives ranked; water-vs-profit table | Suitability + profit ranking | "Next season: mustard scores lower on suitability but higher on margin, and needs a third of the water." | Slide 2's production-to-profit gap, quantified |
| 11 | 6:30 | Select mustard → open Market | Market | Mandi price, MSP line, revenue and margin for 0.8 ha | Revenue = area × yield × price | "Yield isn't income. This is income." | The project's actual thesis |
| 12 | 7:10 | Ask the assistant in Hinglish: "Mitti kaise sudhare?" | Assistant | Streamed reply naming his real pH, N, and the lime dose | LLM narrating engine outputs | "Every number in that answer came from the rules engine — the model explains, it doesn't calculate." | Trustworthy AI, in his language |
| 13 | 7:45 | Close on the dashboard | Dashboard | Alerts cleared, health up | — | "Sense, analyse, recommend, optimise." | The PPT's own tagline, demonstrated |

**Fallbacks:** if the network drops, everything except the assistant still runs (all computation is local to the server). If the LLM key fails, the assistant answers from templates with an offline chip — mention it rather than hiding it. If the moisture crossing has not triggered by step 7, `?demo=1` exposes a "force tick" control.

---

# PHASE 25 — FAILURE & EDGE STATES

| Condition | Where | Behaviour |
|---|---|---|
| No readings yet | Any data screen | "Sensor data abhi nahi aaya" + how long since the farm was created + a skeleton. Never a blank card. |
| Sensor offline | Devices, dashboard | Device card greys with a last-seen time; metrics using it show an amber stale badge; confidence on affected recommendations drops and the card says why. |
| All sensors offline | Dashboard | Banner: "Sensors se sampark toot gaya". Last known readings shown with their timestamp. Recommendations remain visible but marked "purane data par". |
| Reading out of range | Ingest | Stored with `quality: suspect`, excluded from averages, device flagged `fault`, an alert is raised. |
| SSE drops | Any live screen | Auto-reconnect with backoff; a "reconnecting" chip; on reconnect, backfill the gap via the readings endpoint. |
| Database unavailable | Server | Fall back to SQLite; log loudly; the UI shows a small "limited mode" chip. |
| LLM unavailable | Assistant, prose | Template fallback + offline chip. **All numbers still work** because the LLM never computed them. |
| Weather/forecast unavailable | Irrigation, risks | Compute without the rain rule; state the omission in the card's `why`; lower confidence. |
| Market data missing for a crop | Market, crops | Rank on suitability only; show "price data nahi" rather than a fabricated figure. |
| No crop selected | Nutrients, irrigation | Show generic bands with a prompt to choose a crop, and explain what selecting one unlocks. |
| Area missing | Any dose screen | Cannot happen — area is required at creation. If legacy data lacks it, prompt inline before computing. |
| Conflicting data (e.g. moisture 90% while an irrigation is recommended) | Engine | Contradiction guard: never emit two recommendations whose actions oppose each other. Higher severity wins; the other is suppressed with a logged reason. |
| Invalid Khasra | Add Farm | Field-level error in the active language; no server round-trip needed. |
| Duplicate farm (same Khasra + region) | Add Farm | Warn, but allow — plots are genuinely subdivided. |
| Demo reset mid-presentation | Anywhere | "Reset demo" restores the seeded state in under two seconds. |

---

# PHASE 26 — WHAT NOT TO BUILD

Antigravity should treat this list as binding.

**Do not build:**
- User accounts, login, signup, password reset, OAuth, roles, or permissions. Single-user demo.
- A real ML training pipeline. No notebooks, no model files, no scikit-learn. The rules engine explains itself better and a panel can audit it.
- A vector database or RAG layer. Ten crops in a table is a lookup, not retrieval.
- ESP32 or Raspberry Pi firmware. Ship the documented contract and a README stub only.
- Real weather, ISRO, Agmarknet, or land-record integrations. Seeded data, honestly labelled, is indistinguishable in a demo and cannot fail on stage.
- Payments, subscriptions, or any billing surface.
- A native mobile app. The responsive web app covers both audiences.
- Push notifications, SMS, or WhatsApp integration. An in-app alerts list is enough.
- Offline-first sync, service workers, or a PWA install flow.
- Docker, Kubernetes, CI/CD pipelines, or multi-environment infrastructure.
- Image upload or vision-based disease diagnosis.
- Multi-tenant anything.
- A redesign of the visual language. The glassmorphic theme is inherited from Maati deliberately — do not "modernise" it.
- Additional pages beyond the Phase 6 sitemap. If a new idea appears, it becomes a recommendation domain, not a new screen.

**Keep mocked:** all sensor values, weather, market prices, device telemetry, and crop-price history.

**Two guards against scope creep:** every new feature must map to a numbered PPT pillar or be rejected; and every new screen must displace something on the Phase 6 sitemap rather than extend it.

---

# PHASE 27 — FINAL SYSTEM ARCHITECTURE

```
                              FARMER (mobile)          PANEL (desktop)
                                    │                        │
                                    └───────────┬────────────┘
                                                ▼
                        ┌────────────────────────────────────────┐
                        │  WEB APP — React + TS + Vite            │
                        │  wouter routes · Tailwind tokens        │
                        │  RecommendationCard · SensorCard        │
                        │  chart.js · framer-motion · i18n(3)     │
                        └───────────────┬────────────────────────┘
                              REST      │      SSE (readings, recs, alerts)
                        ┌───────────────▼────────────────────────┐
                        │  API — Express + TS + zod               │
                        │  /farms /ingest /readings /stream       │
                        │  /crops /nutrients /irrigation /market  │
                        │  /recommendations /events /assistant    │
                        └───────────────┬────────────────────────┘
                                        ▼
                        ┌────────────────────────────────────────┐
                        │  ENGINE (pure, deterministic, tested)   │
                        │  soilHealth · cropScoring · fertilizer  │
                        │  irrigation · rotation · pestRisk       │
                        │  market  →  explain.ts builds every     │
                        │             Recommendation envelope     │
                        └───┬────────────────────────────┬───────┘
                            │                            │
                            ▼                            ▼
              ┌──────────────────────┐      ┌────────────────────────┐
              │  PostgreSQL          │      │  LLM (Claude)          │
              │  farms · devices     │      │  explanation · chat ·  │
              │  sensor_readings     │      │  translation ONLY.     │
              │  crops · fertilizers │      │  Never produces a      │
              │  market_prices       │      │  number.               │
              │  recommendations     │      └────────────────────────┘
              │  field_events·alerts │
              └──────────▲───────────┘
                         │
              POST /api/ingest   ← THE HARDWARE BOUNDARY
                         │
        ┌────────────────┴─────────────────┐
        │                                  │
  PROTOTYPE                           FUTURE
  Simulator service                   ESP32-WROOM-32 (pH, moisture, NPK, AQI)
  constrained random walk                     │ Wi-Fi
  + evaporation / uptake /                    ▼
    diurnal / event drivers            Raspberry Pi gateway
                                       aggregate · filter · upload
```

**Stream-by-stream, matching the PPT's three data streams:**

```
DATA 1  Soil/IoT   → /api/ingest → sensor_readings → engine → dashboard
DATA 2  Climate    → climate service (seeded) → engine (irrigation, pest risk) → dashboard
DATA 3  Market     → market service (seeded) → engine (crop ranking, revenue) → dashboard
LLM                → explanation, chat, translation layer only — sits beside the engine, never inside it
```

---

# AGRISENSE AI — PROTOTYPE SOURCE OF TRUTH

## A. Product statement

AgriSense AI is a precision-agriculture platform that turns live soil sensor data, climate signals, and market prices into specific, explained, and actionable farming decisions — the exact quantity of fertilizer, the exact volume of water, the most profitable crop — for a single identified plot of land, with the reasoning and the underlying readings shown alongside every recommendation.

## B. Target user

A smallholder farmer in India who identifies land by Khasra number, reads Hindi or Hinglish more comfortably than English, farms 0.5–5 hectares, and needs to know what to do this week — not what their soil pH is. Secondary audience: a technical evaluation panel that must see the full architecture in ten minutes on a laptop.

## C. Core user journey

Add a plot by Khasra number, region, area, and current crop → the system creates a simulated sensor array and backfills 48 hours of readings → the dashboard shows a farm health score and today's ranked actions → moisture drops below the crop's threshold and an irrigation recommendation appears live, showing 12,400 litres and the three readings that justified it → the farmer irrigates and logs it → the moisture curve rises and the recommendation resolves → they open the Crop Planner, see that next season's alternative earns a higher margin on a third of the water, select it → nutrient targets, irrigation maths, and market projections all update → they ask the assistant in Hinglish how to improve the soil and get an answer built from their own numbers.

## D. Final feature list

**P0** — Farm CRUD with area and crop · ingestion endpoint · realistic simulator · SSE live stream · recommendation envelope and card · farm health score · crop recommendation · fertilizer dosing in kg and g/m² · irrigation with litres and event feedback · market revenue and margin · IoT device fleet · AI assistant · triage dashboard.

**P1** — Soil detail with treatment plan · alerts centre · crop rotation · pest and disease risk · climate screen · settings.

**P2** — Auth · real external APIs · ML models · ESP32 firmware · image diagnosis · multi-tenancy.

## E. Final sitemap

`/` Farms · `/farms/new` · `/farm/:id` Dashboard · `/farm/:id/soil` · `/crops` · `/nutrients` · `/irrigation` · `/market` · `/sensors` · `/assistant` · `/rotation` (P1) · `/risks` (P1) · `/climate` (P1) · `/alerts` (P1) · `/settings` (P1)

## F. Final screen list

Farms · Add Farm · Dashboard · Soil Intelligence · Crop Planner · Nutrients · Irrigation · Market · IoT Devices · AI Assistant · Rotation · Risks · Climate · Alerts · Settings. **Fifteen screens, twelve of which are P0 or P1 with a real engine function behind them.**

## G. Final architecture

React + TS + Vite client (wouter, Tailwind tokens, chart.js, framer-motion) → Express + TS API (zod-validated) → pure deterministic engine → PostgreSQL with SQLite fallback. SSE for live readings. One ingestion endpoint as the hardware boundary. Claude used exclusively for explanation, chat, and translation — never for computation.

## H. Final database

`regions` · `farms` · `devices` · `sensor_readings` · `crops` · `fertilizers` · `market_prices` · `recommendations` · `field_events` · `alerts` · `conversations`. Eleven tables. No users table, no per-domain plan tables — every plan is a `recommendations` row distinguished by `domain`.

## I. Final API map

`GET/POST/PATCH/DELETE /api/farms[/:id]` · `POST /api/ingest` · `GET /api/farms/:id/readings` · `GET /api/farms/:id/stream` (SSE) · `GET /api/farms/:id/devices` · `GET /api/farms/:id/{soil,crops,nutrients,irrigation,rotation,risks,market,recommendations}` · `POST /api/farms/:id/events` · `POST /api/recommendations/:id/act` · `POST /api/farms/:id/assistant` · `GET /api/farms/:id/conversations`.

## J. Final frontend structure

`client/src/{components/{ui,layout,farm,sensors,charts,recommendations,assistant},pages,hooks,lib,i18n,store,types}` — Maati's `BrandLogo`, `AppHeader`, `GlassCard`, `Chip`, `SensorCard`, `MyLandsView`, and `IoTSensorsPage` are carried over; `Dashboard.tsx`'s 947 lines are decomposed; `SoilDashboardContent` is rewritten to the triage hierarchy.

## K. Final AI architecture

Deterministic rules produce every number and every `Recommendation` envelope (`what`, `why[]`, `basedOn[]`, `confidence`, `severity`, `action`, `computedBy`). The LLM receives those computed outputs and writes one sentence of explanation, handles conversation, and translates — with a server-side guard that strips any number it invents. No ML models, no RAG. The engine is a set of pure functions with unit tests, and it is the artifact to show when asked where the intelligence lives.

## L. Real vs mock data strategy

Real: Khasra, plot area, crop selection, crop agronomy table, fertilizer grades, MSP figures, LLM responses. Derived: fertility, organic matter, health score, every recommendation. Simulated: pH, moisture, temperature, NPK, AQI, device telemetry. Seeded: weather forecast, mandi prices, demand index. Future IoT: everything under "simulated", arriving through the unchanged `/api/ingest` contract. **Every simulated or seeded value carries a visible "Demo data" chip.**

## M. Antigravity implementation order

0 Audit → 1 Foundation → 2 Design system → 3 Shell → 4 Farms → 5 Ingestion & simulator → 6 Engine & explainability → 7 Dashboard → 8 Soil & Nutrients → 9 Crop Planner → 10 Irrigation → 11 Market → 12 Assistant → 13 IoT page → 14 P1 screens → 15 Integration → 16 Polish → 17 Demo hardening.

**Phases 5 and 6 are the project.** Everything before them is scaffolding and everything after them is presentation.

## N. Demo script

Thirteen beats, eight minutes, one continuous farmer narrative: farm list → dashboard triage → an explained fertilizer dose → live moisture decline → device fleet with an honest offline sensor → the ingestion contract → **an irrigation recommendation appearing unprompted on stage** → litres and timing → logging the irrigation and watching it resolve → next season's crop chosen on margin, not habit → the income figure → a Hinglish question answered from the farmer's own numbers → back to a cleared dashboard on the PPT's own tagline.

## O. Out-of-scope list

Auth · ML training · RAG · firmware · real weather/market/land-record APIs · payments · native apps · push/SMS/WhatsApp · offline sync/PWA · containers and CI/CD · image diagnosis · multi-tenancy · any visual redesign · any screen not on the Phase 6 sitemap.

---

# FINAL QUALITY CHECK

- [x] Entire PPT analyzed — all 12 slides, including the hardware photographs on 10–11
- [x] Maati AI inspected via Kapture — DOM, behaviour, localStorage, and served source files
- [x] Weather section NOT opened, clicked, or triggered
- [x] Existing UI separated from proposed UI throughout
- [x] Observations separated from inferences and recommendations by tag
- [x] Every PPT feature represented (F1–F14, all eight slide-3 pillars)
- [x] Every observed Maati feature mapped to keep / rework / redesign / remove
- [x] Sitemap created (Phase 6)
- [x] User flows reconstructed from the live app (Phase 3.6)
- [x] Screen specifications created (Phase 7)
- [x] Design system with observed-vs-recommended values (Phase 17)
- [x] Backend architecture with justified stack choices (Phase 13)
- [x] Database schema with columns, keys, and an ER map (Phase 14)
- [x] API catalog with failure behaviour (Phase 15)
- [x] AI architecture separating rules from LLM (Phase 9)
- [x] Mock IoT strategy with a disposable boundary (Phase 12)
- [x] Real vs mock data matrix (Phase 11)
- [x] Antigravity project structure (Phase 22)
- [x] Eighteen incremental build phases with definitions of done (Phase 21)
- [x] Feature priority matrix + top ten (Phase 23)
- [x] Eight-minute demo script with fallbacks (Phase 24)
- [x] Failure and edge states defined (Phase 25)
- [x] Scope creep controlled with a binding do-not-build list (Phase 26)
- [x] Final system architecture (Phase 27)
- [x] Source-of-truth specification (A–O)
