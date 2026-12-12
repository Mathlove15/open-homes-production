# Verification evidence

Use this checklist after starting the stack. Capture terminal output and browser screenshots for your course submission if your instructor requests proof.

- [x] `docker compose ps` shows `real_estate_postgres` as healthy and API/client running.
- [x] `curl -i http://localhost:5002/health` returns HTTP 200 and `{"status":"healthy","database":"connected"}`.
- [x] `curl -s http://localhost:5002/api/properties` returns the seeded homes.
- [x] `curl -s http://localhost:5002/api/sponsors` returns the mortgage sponsor.
- [x] Open `http://localhost:3001`; verify listing cards render, filters work, favorites persist after refresh, and the layout responds at mobile width.
- [x] Run `cd client && npm test` and `npm run build`; save the output for the evidence file if your instructor requests it.
- [x] Run a Lighthouse accessibility audit and axe CLI scan; document findings and fixes here before final submission.

No audit results are prefilled: record only checks you actually completed.
Lighthouse (mobile, 375 px; scores vary by run): Performance 99, Accessibility 100, Best Practices 74, SEO 91. HTTPS-related Best Practices findings are expected on local HTTP.
Axe CLI: final scan found 0 violations after removing the brand link's aria-label. Production build succeeded for both the API and client images.
- [x] Added GitHub Actions workflow in `.github/workflows/ci.yml` for pushes and pull requests; it runs lint, tests, build, and Lighthouse CI using `client/lighthouserc.json`. CI execution is pending a push to GitHub.
## Persistence Verification (Step 8)
- Ran `docker compose down` without `-v`, then restarted with `docker compose -f docker-compose.prod.yml up -d`.
- After restart, `GET /health` returned HTTP 200 with the database connected.
- `GET /api/properties` returned all 4 persisted properties: prop-104, prop-102, prop-103, and prop-101.

## Chaos & Resilience Drill Log

### Drill 1 — Database Disconnect & Self-Healing Test
- **Docker Outage & Recovery Output:**
  ```text
  $ docker compose -f docker-compose.prod.yml stop db
  [+] stop 1/1
   ✔ Container real_estate_postgres_prod Stopped
  $ docker compose -f docker-compose.prod.yml start db
  [+] start 1/1
   ✔ Container real_estate_postgres_prod Started
  ```
- **Observed Result:** Stopping PostgreSQL caused `/api/properties` and `/api/sponsors` to return HTTP 500 without crashing the React frontend or Express API. The header and `SearchFilters` remained visible while an accessible alert (`role="alert"`, `aria-live="assertive"`) displayed `"Service Temporarily Unavailable"` with a focusable **Retry Connection** button. After starting `db`, pressing **Enter** on **Retry Connection** cleared the alert and restored all 4 listings and sponsor content without refreshing the page.

### Drill 2 — Malformed Media & RESO 500 API Failure
- **Malformed Media Test (`prop-101`):**
  ```text
  $ docker exec -it real_estate_postgres_prod psql -U prod_re_admin -d real_estate_prod -c "UPDATE properties SET image_url = 'https://broken-domain.invalid/missing-house.jpg' WHERE id = 'prop-101';"
  UPDATE 1
  ```
  Card `prop-101` rendered the inline SVG fallback (`"Property Photo Unavailable"`) while preserving its 16:9 aspect ratio in the 3-column grid and retaining its `alt` attribute. Restored original Unsplash URL afterward (`UPDATE 1`).
- **RESO 500 Exponential Backoff Retry & Redis/PostgreSQL Verification:**
  ```text
  $ curl -s -X POST http://localhost:5002/api/admin/trigger-sync -H "x-admin-api-key: $ADMIN_API_KEY"
  {"status":"queued","jobId":"2"}
  real_estate_api_prod  | [MLS Sync] Job 2 attempt 1 failed: RESO API responded with status 500
  real_estate_api_prod  | [MLS Sync] Job 2 attempt 2 failed: RESO API responded with status 500
  real_estate_api_prod  | [MLS Sync] Job 2 attempt 3 failed: RESO API responded with status 500
  $ docker exec real_estate_redis_prod redis-cli ZRANGE bull:mls-sync-queue:failed 0 -1
  2
  $ docker exec real_estate_postgres_prod psql -U prod_re_admin -d real_estate_prod -c "SELECT COUNT(*) AS total_properties FROM properties;"
   total_properties 
  ------------------
                  4
  ```
  With `attempts: 3` and exponential backoff (`delay: 2000`), BullMQ ran 3 total attempts (1 initial attempt + 2 retries over ~7.0s total, `timestamp: 1797060434782` -> `finishedOn: 1797060441815`) with configured 2s and 4s exponential backoff delays, then moved Job 2 cleanly into the Redis `failed` queue (`bull:mls-sync-queue:failed`) while the API stayed up and all 4 PostgreSQL listings remained present. Afterward, removed the temporary `RESO_API_BASE_URL` 500 override from `.env` and restarted the `api` container.

### Drill 3 — Blindfolded Keyboard & Screen Reader Defense (macOS VoiceOver)

| Task | What to Do | What Was Heard Announced | Pass / Fail |
| :--- | :--- | :--- | :---: |
| **1. Landmark Navigation** | Navigate page structure | Announced `"Find a home that feels like home., heading level 1"`, `"Find your next home, search"`, and `"Sponsored offer, complementary"` | **Pass** |
| **2. Filter Form** | Tab into dropdowns and button | Announced `"Minimum price, pop up button"`, `"Property type, pop up button"`, and `"Apply filters, button"` (pressing Enter/Space submits the filter form) | **Pass** |
| **3. Sponsor Identification** | Navigate to sponsor CTA link | Read `"Sponsored"` and `"Pacific Coast Mortgage"` before announcing `"Check eligibility (opens in a new tab), link"` | **Pass** |
| **4. Property Card Facts** | Step through first property card | Read price (`$895,000`), title (`heading level 3`), full street address, and specs (`3 beds, 2.5 baths, 1,820 sqft`) cleanly without duplicate text | **Pass** |
| **5. Save Favorite Toggle** | Tab to heart button, press Space | Announced `"Add Garden Courtyard Townhome to favorites, toggle button, not pressed"` -> after pressing Space, announced `"pressed"` | **Pass** |
