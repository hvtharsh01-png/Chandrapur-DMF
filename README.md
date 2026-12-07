# District Mineral Foundation, Chandrapur — Monitoring & MIS

A Next.js + TypeScript portal for the **Chandrapur District Mineral Foundation Trust (DMFT)**, adapted from the
Chhattisgarh DMF portal (`hvtharsh01-png/CG-DMF`) and built on **real project data from the National DMF Portal**
(Ministry of Mines, GoI — <https://dmfindia.mines.gov.in>).

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000   (login: admin / dmf2026 — demo gate, client-side only)
npm run build        # static export in ./out  (deploy anywhere)
```

## What changed vs. the Chhattisgarh portal

Chhattisgarh's portal compares **33 districts**. Chandrapur is **one** DMF district, so the comparison unit becomes its
**15 blocks** (Chandrapur, Brahmapuri, Mul, Saoli, Warora, Chimur, Sindewahi, Bhadravati, Korpana, Ballarpur, Rajura,
Pombhurna, Nagbhid, Gondpipri, Jiwati). "Block" is the National DMF Portal's term for this level; in Maharashtra the same 15 units are called *talukas* (tehsils), and LGD lists them as sub-districts. In the code the record type is still called `District` — read it as *block*.
The district itself is the roll-up exported as `STATE` from `src/lib/data`.

| Route | What it shows (Chandrapur) |
|---|---|
| `/login` | Login with a Chandrapur boundary + block backdrop |
| `/` | **District Command Centre** — sanctioned / spent / completed / ongoing / not started / overdue, block delivery ranking, FY & sector charts |
| `/compliance` | PMKKKY 10 mandates · 23 checkpoints — computed where the portal allows, **pending** elsewhere; district + block matrix |
| `/districts` | **Blocks** — all 15, searchable and sortable |
| `/map` | Real block boundaries (LGD sub-districts) shaded by sanctioned / delivery score / spend / projects |
| `/funds` | Sanctioned vs spent by sector, block and **implementing agency**, FY trend, Chandrapur-in-Maharashtra context |
| `/works` | Four-gate tracker over the **39 largest real projects** (portal project IDs), with search & filters |
| `/interventions` | Flagship interventions (cancer care, roads, water, libraries, SHG livelihoods…) — real themes |
| `/beneficiaries`, `/outcomes`, `/field`, `/procurement` | Retained modules — see *Illustrative data* below |

## Financial-year filter
The dashboard, compliance, blocks, map, funds, works and beneficiaries pages follow a **Financial year** filter. Single-year
figures come from `src/lib/data/by-year.json` (aggregated from the same 9,415 portal records; the years add up to the all-years
totals). 2022-23 has no projects on the portal, so it is not listed.

## Funds collected
**₹2,500 Cr** is a figure supplied by the Foundation (`FUNDS_COLLECTED` in `src/lib/data/index.ts`). It is not published on the
National DMF Portal and has no year-wise split, so the year filter does not change it.

## Seal
`public/seal-maharashtra.svg` is an orange-only rendering of the supplied Seal of Maharashtra (original in `assets/`). The state
emblem is for authorised government use — confirm that authorisation before a public launch.

## Data provenance

### Real (National DMF Portal, snapshot 2 Dec 2026)
All **9,415 Chandrapur project records** were pulled from *State Wise Project Details → Maharashtra → Chandrapur* and
aggregated by block, sector, financial year, status, priority, area of intervention and agency. Totals reconcile with
the portal's own district row: **₹2,058.17 Cr sanctioned · 9,415 projects · 7,268 completed · 1,422 ongoing · 530 yet to
start · 195 cancelled**; spend ₹1,311.60 Cr. Everything real lives in **`src/lib/data/real.ts`**.

Derived from the real records: block delivery score (`perfScore` in `districts.ts`), 70/30 and affected-area shares,
"overdue" = ongoing projects past the duration the agency reported (444 ongoing projects report one; 280 are overdue).

### Not available from the national portal
* **DMF collection for Chandrapur** — the portal publishes only the Maharashtra total (₹8,135.16 Cr, 35 districts). The
  portal shows this honestly instead of inventing a district figure.
* **No projects are tagged to FY 2022-23** on the portal; the FY charts show a gap there.
* 10 projects (₹33.71 Cr) have no usable block tag → counted in district totals only ("Not tagged").

### Illustrative (placeholders — replace with real sources)
Antyodaya coverage, caste/gender shares, NFHS-style indicators, grievances, outcome targets, procurement cases, field-visit
photos/verification, and the "released / advance / UC pending" split. These keep the template's convention of being
clearly labelled illustrative. NFHS values are **not** NFHS-5 actuals — load the NFHS-5 Chandrapur fact sheet into
`src/lib/data/districts.ts`.

## Completing the compliance picture
Audit, annual report, perspective plan, endowment, Governing Council, disclosure etc. live in the Trust's records, not the
national portal. Enter each checkpoint's status in **`DMFT_INPUT`** (`src/lib/data/compliance.ts`) and the district row,
every block row and all scores update automatically.

## Refreshing the data
The portal's project list (`/DMF_project_detalis_list`) is a server-side DataTable that posts an AES-encrypted request to
`/project_detalis_list_table` (helpers `aesEncrypt` / `aesDecrypt` are on the page). To re-pull: open the list for
Maharashtra → Chandrapur in a browser, replay the table's own request with `length=500`, **ordered by `project_id`**
(the default sort is not unique, so paging by it silently drops and repeats rows), then re-aggregate and update `real.ts`.

## Known gaps / next steps
* **Block boundaries** come from the LGD sub-district layer (ramSeraph/indian_admin_boundaries), trimmed to Chandrapur's 15 blocks (~350 KB). Two names differ from the portal (LGD "Sawali" = Saoli, "Nagbhir" = Nagbhid) and are mapped by id in `public/geo/chandrapur_blocks.geojson`. The login backdrop still uses a coarser district outline.
* **Emblem**: see *Seal* above.
* **Auth** is a client-side demo gate (credentials are in the bundle) — replace with real SSO before going online.
* **Next.js 14.2.5** (the template's version) has published security advisories; upgrade to a patched 14.2.x before deploying.

Stack: Next.js 14 (App Router, static export) · TypeScript · Tailwind CSS · Highcharts · Leaflet · Framer Motion.
