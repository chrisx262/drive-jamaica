# Nightly Run — 2026-12-10

## ⚠️ OWNER ACTION REQUIRED — 180 stale PRs

The nightly agent has been blocked at backlog items 4–6 since 2026-07-05
(~158 nights). Every run produces a fresh PR for the same items because
**main has not been updated**. This PR is the 181st attempt.

---

## Status of each backlog item

| # | Item | Status |
|---|------|--------|
| 1 | Test-track scene + debug visualizations | ✅ **Merged to main** |
| 2 | CC0 asset integration (coconut/mango/breadfruit/ackee trees) | ✅ **Merged to main** |
| 3 | Overpass scatter (building + tree runtime scatter from OSM) | 🔴 Done in PR #3 and PR #4 — **needs merge** |
| 4 | Community signs data + recognition layer 2 | 🔴 Done — **this PR** |
| 5 | Dog chase mechanic (src/dogs.ts) | 🔴 Done — **this PR** |
| 6 | Goat herd crossing (src/goats.ts) | 🔴 Done — **this PR** |

---

## What was done in this PR

Cherry-picked the verified implementation from nightly/2026-12-08:

**`data/communities.json`** — 15 communities along the full Airport→Ochi route,
each with lat/lon and trigger radius. Entries the owner should verify against
their lived knowledge are flagged `needs_owner_review: true`:
- Rockfort, Vineyard Town, Rollington Town (inner Kingston — exact boundary positions)
- Angels (small community between Linstead and Moneague — confirm it's on the route)
- Moneague (position on the A1 — confirm before Faith's Pen)

**`src/recognition.ts`** (updated) — adds the layer-2 community sign HUD element
(highway-green style, like a Jamaican district sign) alongside the existing road
callout (layer 1) and landmark popup (layer 3). Narrator fires `community.enter`
on entry.

**`src/dogs.ts`** — Dogs module. Roadside dogs scattered through urban/town
segments. `dogChase()` runs each frame, checks proximity to player, fires the
`dog.chase` narrator event once per session on first close pass. Public API
mirrors potholes.ts.

**`src/goats.ts`** — Goats module. Herds of 2–5 goats scattered across the road
on country segments (Linstead–Moneague, Bog Walk, River Road). Hitting a herd
removes it and fires `goat.hit` narrator event with score penalty.

**`data/narrator.json`** (updated) — adds `community.enter`, `dog.chase`, and
`goat.hit` events (3 lines each, data-driven, patois).

Build: **tsc --noEmit ✅  vite build ✅** (549 kB bundle, unchanged from baseline).

---

## How to clear the backlog of stale PRs

Suggested steps (10 minutes):

1. **Close all nightly PRs except #3 and this one (#181).**
   You can bulk-close via GitHub's PR list filter: filter by `nightly/` head
   branch, select all, close with comment "superseded by #181".

2. **Merge PR #3** (nightly/2026-06-14 — Overpass scatter). It branches cleanly
   off the commit just before CC0 assets; rebase it onto main first if GitHub
   flags a conflict.

3. **Merge this PR** (nightly/2026-12-10 — items 4–6). It branches off current
   main and will be a clean fast-forward after step 2.

4. After both merges, **delete all stale `nightly/` branches** (GitHub has a
   bulk-delete option in the branch list).

---

## Open questions for the owner's lived knowledge

The owner's knowledge is authoritative over map data for these:

- **Rockfort / Vineyard Town / Rollington Town** — are these the right community
  names and sequence driving west along Windward Road toward Kingston? Or does the
  road pass through different named areas?
- **Spanish Town on this route** — the game compresses distance (~30%). Does the
  route actually thread through Spanish Town or does it bypass it onto the A1 via
  the Caymanas stretch? Affects whether the Spanish Town community sign fires.
- **Angels** — is this community visible/named on the Linstead–Moneague leg,
  or is it the wrong side of the hill?
- **Moneague position** — lat 18.2630, lon -77.0900 — does this feel right as
  the community sign trigger position approaching from Linstead?

---

## Next backlog item (after items 4–6 land on main)

The backlog is exhausted. Owner to supply new items, or promote V1 stretch
goals from GAME_SPEC.md:
- Kingston NPC traffic + monster truck transformation
- Faith's Pen stop mechanic
- Dunn's River Falls bath finale
- Scoring system
- Billboard system (stable IDs)
- Ambient multiplayer WS server
