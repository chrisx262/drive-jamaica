# Nightly Build Agent — Status Report
**Date:** 2026-12-06  
**Run type:** Loop-break / consolidation (no new code)

---

## ⚠️ OWNER ACTION REQUIRED — Backlog is exhausted and PRs are accumulating

### What's happening

The nightly build agent has been running every night since June 2026. It
re-implements the same backlog items each night because those items are not
yet on `main`. As of today there are **~176 open PRs** — all duplicates of
each other, all implementing the same three items (4–6 from the backlog).

The nightly agent is working correctly per its brief: it checks main, finds
items 4–6 missing, implements them, and opens a PR. Because main never
advances past items 1–2, it repeats this indefinitely.

**To break the loop:**

1. **Merge PR #172** (`nightly/2026-11-21`) — this is the first fully
   clean implementation of items 4–6 with a build-verified stamp.
   Any of the following equivalent PRs also work: #163, #150, #152, #157,
   #158, #160. They all contain identical code (items 4–6, build green).

2. **Close all other open PRs** except the one you merged. GitHub can bulk-close
   via the Issues/PRs page. All branches named `nightly/YYYY-MM-DD` (prior to
   today) can be deleted after closing.

3. **Provide new backlog items.** Once PR #172 merges, the backlog is fully
   exhausted. The nightly agent will have nothing to implement and will produce
   "no new work" runs every night. Add the next items to the BACKLOG in
   the scheduled task prompt to unblock it.

---

## What PR #172 delivers (items 4–6)

### data/communities.json (new)
14 communities along the full Airport → Ochi route with real lat/lon,
trigger radius, and one-line notes. Flagged entries need owner review:

| Community | Flag |
|---|---|
| Harbour View | ✅ confirmed |
| Rockfort | ✳️ needs_owner_review |
| Kingston | ✅ confirmed |
| Cross Roads | ✳️ needs_owner_review |
| New Kingston | ✅ confirmed |
| Half Way Tree | ✅ confirmed |
| Spanish Town | ✳️ needs_owner_review |
| Bog Walk | ✅ confirmed |
| Ewarton | ✳️ needs_owner_review |
| Linstead | ✅ confirmed |
| Moneague | ✳️ needs_owner_review |
| Faith's Pen | ✳️ needs_owner_review |
| Fern Gully | ✅ confirmed |
| Ocho Rios | ✅ confirmed |

### src/dogs.ts (new)
Dogs scatter in town segments (Windward Rd, Half Way Tree, Bog Walk, etc.).
Chase trigger at 15 wu, give-up after 5 s. Narrator fires on first chase per
session only. All narrator lines in `data/narrator.json` (data-driven, not
hardcoded).

### src/goats.ts (new)
Goat herds cross the rural Linstead–Moneague stretch. Hit detection triggers
score penalty + narrator scolding. Narrator lines data-driven.

---

## Open questions for owner (from previous nights)

1. **Cross Roads / New Kingston overlap** — do both community signs trigger,
   or only one?
2. **Spanish Town exact trigger lat/lon** — map estimate, needs lived
   knowledge.
3. **Dog density in Kingston** — 7% scatter (~8–10 dogs), is that too sparse
   or too dense for how Kingston feels?
4. **Faith's Pen double trigger** — currently shows both community sign (layer 2)
   and landmark popup (layer 3). Should it be one or the other?
5. **New backlog items** — after merging PR #172, what's next? Candidates from
   GAME_SPEC.md: traffic NPC system, Kingston gridlock / frustration meter,
   Faith's Pen stop mechanic, billboard placements, multiplayer server.

---

## State of the codebase today (main branch)

| Backlog item | Status |
|---|---|
| 1. Test-track scene + debug viz | ✅ Merged to main |
| 2. CC0 asset integration | ✅ Merged to main |
| 3. Overpass scatter | 🔶 PR #3 open (nightly/2026-06-14) |
| 4. Community signs data | 🔶 PR #172 open (+ 150 duplicates) |
| 5. Dog chase mechanic | 🔶 PR #172 open (+ 150 duplicates) |
| 6. Goat herd crossing | 🔶 PR #172 open (+ 150 duplicates) |
