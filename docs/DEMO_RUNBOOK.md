# AgriSense AI — Demo Runbook

This document provides step-by-step operational instructions for running the **AgriSense AI** precision agriculture platform live demo.

---

## 🚀 1. How to Start the App

Execute the following command from the project root:

```bash
npm run dev
```

This single command launches both the backend Express API server and the Vite React frontend concurrently:
- **Client (Frontend UI):** [http://localhost:3000/](http://localhost:3000/)
- **Server (Backend API):** [http://localhost:5000/](http://localhost:5000/)

### Direct Seeded Demo Link
To seed the clean demo state with Punjab wheat plot **Purvi Khet** (`Khasra Kh. 1247`), open:

👉 **[http://localhost:3000/?demo=1](http://localhost:3000/?demo=1)**

---

## 🌾 2. The 13-Beat Demo Walkthrough

| Beat # | Screen / Route | Action / What to Click | What to Say (Script Narrative) | Verified Working |
|---|---|---|---|---|
| **Beat 1** | Lands View (`/`) | Open `http://localhost:3000/?demo=1`. Observe land card "Purvi Khet" in Punjab (`Khasra Kh. 1247`, 0.8 ha, Wheat). | *"Farmers in Punjab produce record yields but suffer declining net income. Here is Purvi Khet, a 0.8-hectare plot in Punjab identified by official Khasra Kh. 1247."* | ✅ Working |
| **Beat 2** | Dashboard (`/farm/f_demo_punjab`) | Tap **Purvi Khet**. See the Triage Hierarchy (Soil Vitality Index HealthRing, Aaj Ka Kaam, Live Field Strip). | *"Upon tapping the plot, AgriSense AI presents a clear triage dashboard. Instead of showing raw data graphs, it puts actionable decisions at the top."* | ✅ Working |
| **Beat 3** | Recommendation Envelope | Expand top card: *"Apply 34 kg Urea (46-0-0)"*. Click **Why** & **Evidence**. | *"Every decision comes in a standardized recommendation envelope. It tells the farmer WHAT to do, WHY based on NPK sensors, and exact dose in kg for their 0.8 ha plot."* | ✅ Working |
| **Beat 4** | Live Field Strip | Point at Moisture tile (`44%`, falling `DRY+` status). Observe live stream status chip. | *"The live field strip tracks soil pH, moisture, NPK fertility, and temperature. Moisture is currently 44% and dropping toward the water stress threshold."* | ✅ Working |
| **Beat 5** | IoT Fleet (`/farm/f_demo_punjab/sensors`) | Click **IoT Hardware Fleet** in sidebar. See 8 sensors, battery, signal, and scrolling telemetry log. Point to offline device `SNS-CO-008`. | *"AgriSense monitors an 8-device IoT sensor fleet. Notice SNS-CO-008 is degraded/offline due to low battery (12%), cleanly surfaced without breaking system operation."* | ✅ Working |
| **Beat 6** | Hardware Ingestion Boundary | Inspect scrolling log receiving real-time `POST /api/ingest` SSE stream events every 10s. | *"Telemetry flows through an industrial hardware ingestion boundary. Simulated random walks push live sensor telemetry directly to connected clients via Server-Sent Events."* | ✅ Working |
| **Beat 7** | Live Trigger | Return to Dashboard. Wait as moisture crosses 40% (or trigger SSE tick). Unprompted card appears: *"Paani dein — Day 1: 3.0 Ghante Pump (11.3 mm)"*. | *"Without refreshing, the SSE stream detects moisture crossing the 40% stress boundary. Instantly, an unprompted irrigation action card appears."* | ✅ Working |
| **Beat 8** | Smart Irrigation (`/farm/f_demo_punjab/irrigation`) | Click **Smart Irrigation**. See 60 mm single-event absorption cap, 480,000 L volume, 16.0 total pump hours, and 6-morning schedule. | *"The Smart Irrigation engine caps single-event depth at 60 mm to match soil absorption capacity. It translates 480,000 Litres into 16 pump hours split across 6 morning sessions."* | ✅ Working |
| **Beat 9** | Perturbation Loop | Click **"Paani diya" (Log Irrigation)** button. | *"When the farmer logs 'Paani diya', the system steps soil moisture up +20% live, perturbing the simulation curve and resolving the active recommendation card."* | ✅ Working |
| **Beat 10** | Crop Planner (`/farm/f_demo_punjab/crops`) | Click **AI Crop Planner**. Click **"Ye crop chunein"** on Mustard or Soybean. | *"The AI Crop Planner ranks alternative crops by soil fit and net profit margin. Selecting a new crop updates farm.plannedCrop dynamically across the platform."* | ✅ Working |
| **Beat 11** | Cross-Module Rewiring | Navigate to **Nutrients** & **Market**. Confirm NPK target overlays and revenue metrics reflect the new planned crop. | *"Notice how selecting a new crop immediately rewires Nutrients, Irrigation, and Market screens to match the target crop's specific NPK and price benchmarks."* | ✅ Working |
| **Beat 12** | AI Assistant (`/farm/f_demo_punjab/assistant`) | Click **AI Assistant**. Tap suggested prompt: *"Kaun si fasal sabse achhi hai?"*. | *"The farmer asks a natural question in Hinglish. AgriSense AI responds using pure engine numbers (pH 7.8, 87% fit, 3.8 t/ha yield), never inventing arbitrary values."* | ✅ Working |
| **Beat 13** | Clean Exit & Reset | Tap **"Reset Demo"** in top header or Settings page. State restores to initial 44% moisture. | *"Tapping Reset Demo restores the initial Punjab wheat plot, moisture decline, and active IoT sensors for the next live presentation."* | ✅ Working |

---

## 🌐 3. Offline & Network Fallback Behavior

- **No API Key / Offline Mode:** If `ANTHROPIC_API_KEY` is not present in `.env` or network fails, the AI Assistant degrades gracefully to deterministic template responses with a prominent **`Offline Mode (Engine Fallback)`** status chip. The app never crashes or returns 500 errors.
- **Rule 7 Compliance:** All numbers shown in LLM responses originate strictly from the deterministic engine functions (`server/engine/`). A server-side guard (`server/llm/guard.ts`) audits and sanitizes all generated text.

---

## 📑 4. Sitemap & Route Verification (All 15 Routes)

Every route in the platform implements Loading Skeletons, Empty States, and Error Fallbacks per Blueprint Phase 25:

1. `/` — My Lands View (`Farms.tsx`)
2. `/farms/new` — Add New Farm Plot (`AddFarm.tsx`)
3. `/farm/:id` — Dashboard Triage (`Dashboard.tsx`)
4. `/farm/:id/soil` — Soil Intelligence (`Soil.tsx`)
5. `/farm/:id/crops` — AI Crop Planner (`Crops.tsx`)
6. `/farm/:id/nutrients` — Nutrients & Dosing (`Nutrients.tsx`)
7. `/farm/:id/irrigation` — Smart Irrigation (`Irrigation.tsx`)
8. `/farm/:id/market` — Market Intelligence (`Market.tsx`)
9. `/farm/:id/sensors` — IoT Hardware Fleet (`Sensors.tsx`)
10. `/farm/:id/assistant` — AI Assistant Chat (`Assistant.tsx`)
11. `/farm/:id/rotation` — Crop Rotation Planner (`Rotation.tsx`)
12. `/farm/:id/risks` — Pest & Disease Risk (`Risks.tsx`)
13. `/farm/:id/climate` — Climate Outlook (`Climate.tsx`)
14. `/alerts` — Alerts Centre Triage (`Alerts.tsx`)
15. `/settings` — Settings & Demo Controls (`Settings.tsx`)
