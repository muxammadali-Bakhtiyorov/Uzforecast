# UzForecast

**Real-time meteorological telemetry, ECMWF synoptic mapping, and historical climatology analysis for Uzbekistan and Central Asia.**

UzForecast is a fast, zero-API-key weather forecasting dashboard built with React 19, TypeScript, Tailwind CSS v4, and Recharts. It combines live Open-Meteo forecasts, global geocoding search, synchronized multi-panel meteograms, an interactive ECMWF synoptic viewer, and ERA5 historical climatology with full **English (`EN`)**, **Russian (`RU`)**, and **Uzbek Latin (`UZ`)** localization.

---

## Features

- **Live Dashboard**
  - **6-Card KPI Strip**: Current temperature (with daily high/low & WMO condition), feels-like temperature & delta, relative humidity & dew point, precipitation/snowfall & snow depth, 10m wind speed & compass bearing, and sea-level pressure with cloud cover.
  - **Synchronized 3-Panel Hourly Meteogram**:
    1. *Temperature 2m, Apparent Temperature & Dew Point* with interactive series toggles and a dashed freezing reference line (`0°C` / `32°F`).
    2. *Relative Humidity & Precipitation Probability* on a fixed `0–100%` scale.
    3. *Hourly Rain, Snowfall & Snow Depth* with grouped precipitation bars on the left axis and a step-line snow depth curve (`cm`, converted from Open-Meteo meters) on the right axis.
  - **Time Ranges**: Switch instantly between `24H`, `72H`, `7 Days`, and `10 Days`.
  - **10-Day Daily Outlook**: Compact min/max temperature range bars alongside daily rain and snowfall totals.
- **Synoptic Map (ECMWF)**
  - Full-width embedded ECMWF atmospheric map centered on the selected city over Uzbekistan & Central Asia (`38°–48°N, 55°–75°E`).
  - Layer switcher for **Rain & Thunder**, **Temperature**, **Pressure (MSL)**, **Wind Stream**, and **500 hPa Geopotential Height**.
  - Built-in loading skeleton, timeout fallback card with a **Reload map** action, and direct external link.
- **Historical & Analysis (ERA5 Climatology)**
  - Compare live observations directly against historical monthly means (`2021–2025`) from the Open-Meteo ERA5 Archive API.
  - **3-Panel Monthly Climatology Charts**: Mean thermal profile, mean relative humidity (`0–100%`), and dual-axis monthly rain vs. snowfall totals.
  - **Summary Statistics Table**: Count, Mean, Median, Min, Max, and Std Dev across all 7 hourly variables with tabular numerals and a sticky first column for mobile scrolling.
  - **One-Click CSV Export**: Download either the 10-day hourly forecast or the full loaded hourly archive dataset with localized column headers.
- **Multi-Language Support (`EN | RU | UZ`)**
  - Full translation of navigation tabs, city presets, KPI cards, chart titles, axes, legends, tooltips, WMO weather descriptions, wind bearings, historical tables, CSV headers, loading indicators, and error states.
  - Instant switching with zero extra network refetches, persisted in `localStorage`.
- **Responsive & Accessible**
  - Crisp light/dark theme toggle (Tailwind CSS v4 `@custom-variant dark`) and `°C` / `°F` (`km/h` / `mph`) unit switching.
  - Mobile-first layout optimized for phone viewports (`320px+`) with horizontal scrollable city presets and map layer tabs, comfortable chart heights, and touch-friendly controls.
  - `AbortController` + request ID guards cancel stale fetches during rapid city or year switching.

---

## Color System

All KPI cards, chart series, legends, and summary table markers follow one consistent meteorological palette:

| Variable | Color | Hex |
| :--- | :--- | :--- |
| Temperature 2m | Sky Blue | `#0ea5e9` |
| Apparent Temperature (Feels Like) | Vivid Orange | `#f97316` |
| Dew Point 2m | Emerald Green | `#10b981` |
| Relative Humidity | Indigo | `#6366f1` |
| Rain | Cyan | `#06b6d4` |
| Snowfall | Amber | `#f59e0b` |
| Snow Depth | Red | `#ef4444` |

---

## Preset Locations

| City (EN) | City (RU) | City (UZ) | Coordinates |
| :--- | :--- | :--- | :--- |
| Tashkent | Ташкент | Toshkent | `41.30°N 69.08°E` |
| Samarkand | Самарканд | Samarqand | `39.65°N 66.96°E` |
| Bukhara | Бухара | Buxoro | `39.77°N 64.42°E` |
| Shahrisabz | Шахрисабз | Shahrisabz | `38.98°N 66.82°E` |
| Fergana | Фергана | Farg‘ona | `40.38°N 71.79°E` |
| Nukus | Нукус | Nukus | `42.46°N 59.61°E` |

You can also search any city worldwide using the debounced geocoding search bar.

---

## Data Sources (No API Keys Required)

- **Live & 10-Day Forecast**: [Open-Meteo Forecast API](https://api.open-meteo.com/v1/forecast)
- **City Search**: [Open-Meteo Geocoding API](https://geocoding-api.open-meteo.com/v1/search)
- **Historical Climatology**: [Open-Meteo ERA5 Archive API](https://archive-api.open-meteo.com/v1/archive)
- **Synoptic Map**: ECMWF atmospheric layers embedded via [Windy](https://www.windy.com/)

---

## Tech Stack

- **UI**: React 19, TypeScript, Lucide Icons
- **Styling**: Tailwind CSS v4 (`Plus Jakarta Sans` + `JetBrains Mono` with `tabular-nums`)
- **Charts**: Recharts 3 (synchronized `syncId` time-series charts)
- **Build Tool**: Vite 8

---

## Project Structure

```text
├── index.html                        # Entry point, metadata & font imports
├── vite.config.ts                    # Vite config with pre-bundled dependencies
├── src/
│   ├── main.tsx                      # React root mount
│   ├── index.css                     # Tailwind v4 theme tokens & dark variant
│   ├── i18n.ts                       # Centralized EN / RU / UZ translation dictionary
│   ├── App.tsx                       # App shell, state persistence & forecast loader
│   ├── types/
│   │   └── weather.ts                # Strict TypeScript interfaces
│   ├── services/
│   │   └── openMeteo.ts              # Open-Meteo Forecast, Geocoding & Archive clients
│   ├── utils/
│   │   ├── weather.ts                # Presets, unit conversions, WMO codes & CSV export
│   │   └── stats.ts                  # Monthly climatology aggregation & summary stats
│   └── components/
│       ├── Header.tsx                # Navigation, EN/RU/UZ, °C/°F & theme switcher
│       ├── LocationBar.tsx           # Preset cities, geocoding search & station info
│       ├── KpiStrip.tsx              # 6-card current conditions strip
│       ├── LiveDashboard.tsx         # Synchronized 3-panel meteogram & 10-day outlook
│       ├── SynopticMap.tsx           # Full-width ECMWF embed with fallback card
│       ├── HistoricalAnalysis.tsx    # ERA5 monthly charts & statistics table
│       ├── WeatherIcon.tsx           # WMO weather code icon mapper
│       └── ErrorBanner.tsx           # Accessible error banner with retry button
```

---

## Local Development

```bash
# Install dependencies
npm install

# Start the development server (port 3000)
npm run dev

# Type-check with TypeScript
npm run lint

# Build for production
npm run build

# Preview production build
npm run preview
```

---

## License

Apache-2.0
