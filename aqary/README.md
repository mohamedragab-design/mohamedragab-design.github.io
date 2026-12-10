# Aqary World — عقاري وورلد

Real-estate app for Egypt and the world. Live: https://mohamedragab-design.github.io/aqary/

## Layout
- `index.html`, `app.js`, `style.css` — the app (single page, no build step).
  - `app.js` = a 267-byte config header (`SB`, `KEY` Supabase URL + anon key) followed by `main.js`. **Edit `main.js`, then rebuild:**
    `head -c 267 app.js > /tmp/a0 && (cat /tmp/a0; echo; cat main.js) > app.js`
- `main.js` — the real source.
- `data/units.json` — fallback copy of the rental feed (the app reads Supabase first).
- `scripts/` — data + deploy scripts (see below).
- `apk/` — Android WebView wrapper source (`MainActivity.java`, manifest, res, `build.sh`).
- `supabase/functions/aq-market/index.ts` — edge function that refreshes data (`?job=uk|osm|dubai|sa|ajar`).
- `download/` — published APKs.

## Data sources (all public / permitted, no scraping)
| Source | What | How |
|---|---|---|
| أجّر ajar-eg.com | 933 real rental units, Cairo/Giza/Alex/Dakahlia | public keyless JSON API `/api/public/units`; terms allow use with attribution + unit link |
| Vistora vistoraeg.com | 600 new projects (off-plan) | WordPress REST `/wp-json/wp/v2/pcm_property`; name + price + link only, no copied text |
| HM Land Registry | UK average sale prices by area (monthly) | `publicdata.landregistry.gov.uk/market-trend-data/house-price-index-data/Average-prices-YYYY-MM.csv` |
| OpenStreetMap / Nominatim | estate agencies | one-off seed; Overpass is blocked from the agent network |

Blocked / refused: Dubizzle, OLX, Aqarmap, Property Finder EG, Nawy, Bayut (no public API, 401/403/503), Dubai Pulse + Saudi open data (timeouts), idealista (official API needs an approved key, ES/IT/PT only). **Nothing is scraped.**

## Database (Supabase project `ggfszanqfmipjusvmyta`)
Tables: `aq_units` (external rental units), `aq_projects` (projects), `aq_market` (price stats), `aq_agencies`, `aq_sources` (one row per source: rows/status/last_run), plus `aq_listings`, `aq_users`, `aq_deals`, `aq_settings`.
RLS on, public read. Write only with the service role.

### Scheduled refresh (server-side, no GitHub Actions)
pg_cron jobs (all call the `aq-market` edge function via `net.http_post`):
- `aq-market-uk` — `20 4 * * *`
- `aq-market-osm` — `50 4 * * *`
- `aq-units-ajar` — `25 */3 * * *`
Verify by reading `aq_sources.last_run` + row counts, not by the job's green status.

## Scripts
- `scripts/fetch_units.py` — Ajar → `data/units.json` (fallback feed).
- `scripts/ajar_ingest.py` — Ajar → `aq_units` (bulk upsert via the Supabase SQL API).
- `scripts/vista_ingest.py`, `scripts/vista_img.py` — Vistora → `aq_projects`.
- `scripts/push.py` — upload this folder to `aqary/` in the repo (blobs → commit → ref).
- `scripts/pushapk.py` — upload a built APK to `aqary/download/`.

Secrets are read from the agent vault at runtime; none are stored here.

## Build the APK
```
cd apk
SDK=/path/to/android-sdk JKS=/path/to/aqary.jks JKS_PASS=... ./build.sh 1.6 7
```
- Package `com.aqaryworld.app`, minSdk 23, targetSdk 34.
- The WebView bundles `assets/` and loads them locally; it exposes a JS bridge `AQ.openSite(url, name)` that opens a second in-app WebView with a title bar, back arrow and "open in browser" fallback.
- **Signing key:** the keystore and its password are NOT in this repo (they would let anyone sign updates). They live in the agent workspace at `/tmp/aq/aqary.jks` and `/tmp/aq/ks.pw`. If they are lost, a new key means users must uninstall the old app first.

## Current state / open items
- Egypt rentals: live, 933 units, filters work per governorate + type.
- New projects: live, 600 projects.
- UK market prices: live (2026-09, 1,978 rows / 405 areas).
- Dubai + Saudi: no reachable source.
- **Sale listings (Egypt): no permitted source found yet.** Portals have no public API. Options put to the user: (a) user/agency-posted listings only, (b) idealista API for the world section, (c) wait for a portal agreement.
- Commission screen is a trial UI: no collection, no payment.
