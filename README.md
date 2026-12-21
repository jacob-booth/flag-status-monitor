# Flag Status Monitor

Flag Status Monitor shows whether the United States flag is flying at full-staff or half-staff, the reason for that position, and the sources used to decide it.

**Live site:** [jacob-booth.github.io/flag-status-monitor](https://jacob-booth.github.io/flag-status-monitor/)

![Flag Status Monitor showing the current staff position, source, and flag](public/assets/demo.gif)

[![CI](https://github.com/jacob-booth/flag-status-monitor/actions/workflows/ci.yml/badge.svg)](https://github.com/jacob-booth/flag-status-monitor/actions/workflows/ci.yml)
[![Deploy](https://github.com/jacob-booth/flag-status-monitor/actions/workflows/deploy.yml/badge.svg)](https://github.com/jacob-booth/flag-status-monitor/actions/workflows/deploy.yml)
[![Production Health](https://github.com/jacob-booth/flag-status-monitor/actions/workflows/status-health.yml/badge.svg)](https://github.com/jacob-booth/flag-status-monitor/actions/workflows/status-health.yml)
[![Flag Status](https://img.shields.io/endpoint?url=https://jacob-booth.github.io/flag-status-monitor/badge.json)](https://jacob-booth.github.io/flag-status-monitor/)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

## What it does

The U.S. flag is lowered to half-staff for specific occasions, often by presidential proclamation and sometimes with little public notice. This site answers the practical question first: is the flag at half-staff right now?

It then shows:

- the stated reason and the primary source
- when that status began, and when an active order ends
- how recently the sources were checked
- each source’s result, including sources that did not respond
- a sourced history of federal orders
- Flag Code guidance for display and handling

The same page can switch from the federal status to a state selection. State results come from HalfStaff.org and are labeled as a provider signal, not as a federal verification.

The site is an installable progressive web app. After the first visit it can be added to a home screen and can reopen from cache when the network is unavailable. It is not affiliated with any government agency.

## How the status is kept current

The repository has been public since **January 31, 2025**. A scheduled GitHub Actions checker has been publishing status updates since **January 31, 2026**. Since **July 12, 2026**, that checker is scheduled every 15 minutes.

Each run:

1. Reads reviewed, time-bounded orders.
2. Checks the verified schedule and recent White House proclamations.
3. Looks for a strict nationwide breaking-order report.
4. Reads HalfStaff.org.
5. Writes `public/api/status.json` and updates history only from verified records.
6. Commits when the published data changed, then deploys that revision to GitHub Pages.

A half-staff order is kept only while it has a future expiration. If sources fail, the checker keeps the last successful payload instead of inventing a new status. Unchanged checks publish an hourly heartbeat. The page marks that heartbeat as delayed after 6 hours and stale after 8 hours.

GitHub’s scheduler is best-effort, so a run can start later than the cron time. The timestamp on the page is the check that actually completed.

A separate health workflow compares the live `status.json` and history count with `main`, and fails if the repository copy is more than 8 hours old.

## How a status is decided

Sources are not treated as equal.

| Priority | Source                                         | Role                                                                               |
| -------- | ---------------------------------------------- | ---------------------------------------------------------------------------------- |
| 1        | Reviewed orders in `src/api/known_orders.json` | Time-bounded orders accepted after review                                          |
| 2        | Verified schedule                              | Official observances already on the calendar                                       |
| 3        | White House proclamations                      | Recent presidential actions                                                        |
| 4        | Breaking reports                               | Used only when the report is nationwide and explicit                               |
| 5        | HalfStaff.org                                  | Provider signal; a “none” response is not treated as proof of full-staff by itself |

Full-staff requires a negative provider signal after the higher-priority checks are clear. Overlapping orders are counted once per calendar day in the history totals.

History on the site is the published record in `public/api/history.json`, backfilled to December 2024. The browser does not invent history entries from refreshes.

## Running it

The published site is static. Local frontend work does not need a backend.

```bash
git clone https://github.com/jacob-booth/flag-status-monitor.git
cd flag-status-monitor
npm install
npm run dev
```

The dev server is at `http://localhost:3000` and serves `public/api/*.json` directly.

```bash
npm run build
npm run preview
npm test
npm run lint
npm run format
python3 -m unittest discover -s tests -v
```

`server.py` is an optional local mock API. It is not used by the published site.

## Implementation

- **Frontend:** JavaScript modules, no UI framework. Vite builds a static bundle with a relative base path so the same output works on GitHub Pages.
- **Status resolver:** Python. It writes auditable JSON rather than serving requests at runtime.
- **Hosting:** GitHub Pages. There is no application server and no database.
- **Offline:** `public/sw.js` caches responses as they are requested, so hashed build files do not depend on a precache list.
- **Tests:** Vitest for date, history, storage, flag geometry, and seasonal windows. `unittest` covers order parsing, expiry, source outages, and history integrity.
- **CI:** lint, format, unit tests, and a production build on every pull request.

The flag on the page follows Executive Order 10834 proportions: 13 stripes and 50 stars in the official 6-and-5 row pattern.

## Limits

- This is an independent monitor, not an official notice. The linked source is the authority.
- Browser notifications work while the page is open. There is no background Web Push yet.
- State views depend on HalfStaff.org and are not independently verified here.
- Scheduled checks depend on GitHub Actions availability.

## License

[MIT](LICENSE) © Jacob Booth. Status data comes from public sources.
