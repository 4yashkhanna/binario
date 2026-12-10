# Binario — Technology Constraints & Architecture

**Binario** (Italian for "platform") is a slow-travel brand for crossing Europe by train.
Domain: Travel & Tourism. Team: Varshita Pinnamaneni, Tanvee Goenka, Hitanshi Jain, Yash Khanna.

---

## 1. Stack mandated by the brief → what we chose

| Layer | Brief | Our implementation | Why |
|---|---|---|---|
| Framework | Angular, SPA | Angular 19, standalone components, single route + in-page anchors | One page, no reloads; each section is an isolated component |
| Layout | HTML, CSS, Bootstrap, div-based | Bootstrap 5 **grid + utilities only** (no Bootstrap JS/components) | Avoids two competing component systems; grid gives free responsiveness |
| Components | Angular Material **or** PrimeNG | **PrimeNG** | Richer travel inputs out of the box (AutoComplete, range DatePicker, InputNumber, Carousel, Dialog, Toast); theme preset maps 1:1 to our Figma tokens |
| Backend | .NET (C#) | ASP.NET Core 9 Minimal API + EF Core + SQLite | Tiny, single file DB, no server to pay for; hides API keys from the browser |
| Hosting | — | Angular → Netlify, API → Render (free Docker), code → GitHub | All free tiers |

**Why not Magic UI?** Magic UI is React + Tailwind only. The brief fixes Angular for this domain, so we chose PrimeNG and
recreated the "polish" (blur-in, marquee, shimmer) with a few lines of plain CSS.

## 2. How the stack shaped the design

- **12-column grid, Bootstrap breakpoints** (576 / 768 / 992 / 1200 / 1400). Every Figma frame uses the same grid, so a
  Figma column = a `col-*` div.
- **Only PrimeNG controls in forms.** We didn't design a control PrimeNG can't render. Search bar = `p-autocomplete` ×2 +
  `p-datepicker selectionMode="range"` + `p-inputnumber`. Contact = `p-dialog`. Feedback = `p-toast`.
- **Design tokens once, used twice.** Figma variables (colour, type, radius) → CSS custom properties → PrimeNG theme preset.
- **SPA behaviour.** Nav links scroll to sections; Contact Us opens an inline modal (no page change), as the brief requires.
- **Live data is shown as "chips" of information** (weather, rate, country), because free APIs give small, reliable facts —
  not real bookings.

## 3. Data: what's live, what's ours, what's simulated

| Data | Source | Key? | Notes |
|---|---|---|---|
| Weather per stop | Open-Meteo | none | Free, no limits for a demo |
| EUR → CHF/GBP/CZK/HUF… | Frankfurter (ECB) | none | Updated daily |
| Country, flag, currency | REST Countries | none | |
| Map | Leaflet + CARTO light tiles (OpenStreetMap data) | none | Custom-styled to match the palette |
| Curated rail journeys, prices | **Our SQLite DB** (seeded) | — | Realistic but fictional |
| Enquiries, contact messages | **Our SQLite DB** via .NET API | — | Really stored |
| Booking / payment | Simulated | — | No free API books real trains; Amadeus' free tier closed July 2026 |

Fallback: if the API is asleep (Render free tier) the frontend shows bundled journey data, so the page never breaks.

## 4. Architecture

```
Browser (Angular SPA on Netlify)
 ├─ GET  open-meteo / frankfurter / restcountries   (direct, keyless)
 └─ HTTPS → .NET API (Render)
            ├─ GET  /api/journeys        → SQLite Journeys + Stops
            ├─ POST /api/enquiries       → validates, saves
            └─ POST /api/contact         → validates, saves
```

**Database**
- `Journey` (Id, Slug, Name, Tagline, Days, PriceFrom, Season, Image)
- `Stop` (Id, JourneyId, City, Country, Lat, Lng, Order)
- `Enquiry` (Id, From, To, StartDate, EndDate, Travellers, Name, Email, Phone, CreatedAt)
- `ContactMessage` (Id, Name, Email, Phone, Message, CreatedAt)

Validation happens **twice**: in the browser (instant feedback) and in the API (never trust the client).

## 5. Performance / code optimisation decisions

- Standalone components, only the PrimeNG modules actually used are imported (tree-shaken).
- Below-the-fold sections (map, essentials, stories) load with Angular `@defer (on viewport)` — Leaflet isn't downloaded
  until you scroll to the map.
- Images: local WebP, `loading="lazy"`, explicit width/height (no layout shift); hero uses `fetchpriority="high"`.
- 2 Google fonts with `display=swap`; no icon font beyond PrimeIcons.
- No state library, no extra HTTP wrappers — Angular `HttpClient` + signals.
- API: one `Program.cs`, no controllers/repositories layers for 3 endpoints.

## 6. Constraints & trade-offs we accepted

| Constraint | Effect |
|---|---|
| No free real-time booking API | Booking is an **enquiry**, not instant checkout |
| Render free tier sleeps after 15 min | First request ~30 s; we warm it up before presenting + bundled fallback |
| Bootstrap + PrimeNG overlap | Use Bootstrap only for grid/spacing; PrimeNG for all interactive components |
| Public tile/API fair-use limits | Cache rates/weather per session; no polling |
