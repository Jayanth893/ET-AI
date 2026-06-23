# SafeMind AI Factory Safety Heatmap Implementation Checklist

- [x] Re-architect `src/components/SafetyHeatmap.tsx` to implement:
  - [x] Military-grade radar visualization framework (gridlines, coordinates, crosshairs)
  - [x] 5-zone plant map (Boiler Area, Control Room, Warehouse, Turbine Hall, Utility Area)
  - [x] Color-coding mapping system (Low, Medium, High, Critical)
  - [x] Live worker locations, active permit boundaries, and hazard plume indicators
  - [x] Interactive layer controls (checkboxes) and sidebar detail panel
- [x] Connect state variables dynamically from the simulation
- [x] Verify build and linter compliance (`npm run build` / `npm run lint`)
