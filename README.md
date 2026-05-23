# EquiGrid — Community Energy Equity Dashboard

Full-stack hackathon MVP for the Seneca Energy Hackathon theme: Community Energy, Equity and Sustainability.

## What it does
EquiGrid helps utilities and municipalities identify which communities need energy support most. It calculates an Energy Equity Score using affordability, outage vulnerability, heat risk, housing efficiency, and clean energy access gaps. It then recommends actions like rebates, retrofits, grid upgrades, cooling centres, EV chargers, and resilience hubs.

## Tech Stack
- Frontend: React + Vite
- Map: ArcGIS JavaScript SDK via `@arcgis/core`
- Backend: Node.js + Express
- Data: Mock community dataset in JSON for fast hackathon demo

## Run locally

```bash
npm run install:all
npm run dev
```

Frontend: http://localhost:5173  
Backend: http://localhost:5050

## Demo flow
1. Open the dashboard.
2. Show the map and colour-coded priority communities.
3. Click a community to show the risk breakdown.
4. Show recommendations and impact estimate.
5. Explain that this helps decision-makers turn data into fair action.

## Energy Equity Score Formula

Score = income risk × 0.30 + outage risk × 0.25 + heat risk × 0.20 + housing risk × 0.15 + clean energy gap × 0.10

Priority levels:
- 80–100: Critical Priority
- 65–79: High Priority
- 50–64: Moderate Priority
- Below 50: Low Priority

## Pitch sentence
EquiGrid is a full-stack energy equity dashboard that uses maps, community data, and risk scoring to help utilities and cities prioritize energy support, grid upgrades, and climate resilience investments where they are needed most.
