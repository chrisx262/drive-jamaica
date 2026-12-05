# Nightly Summary — 2026-12-05

## ⛔ OWNER ACTION REQUIRED — LOOP BROKEN, NO NEW CODE

**This nightly run deliberately produced no new code.** Creating another duplicate PR would
make the problem worse. This summary exists to give you a clear view of what's accumulated
and exactly what to do.

---

## Situation

Since PR #2 merged on 2026-06-14, **173 pull requests have accumulated without a single merge.**
The nightly agent detected the loop on 2026-10-18 and began escalating — but the escalation
PRs themselves added to the noise. As of today (2026-12-05) there are **173 open PRs** (#3–#175).

The agent has been blocked from advancing the backlog because it checks main for completed work,
finds nothing merged, and re-implements the same items nightly.

---

## What main has right now

Items merged to main (complete):
- ✅ Item 1 — Test-track scene + debug overlays (PR #1)
- ✅ Item 2 — CC0 asset integration / trees wired along route (PR #2)

Nothing else is in main. Items 3–6 from the backlog, plus many V1 features built proactively
(see below), all exist only in open PRs.

---

## Recommended merges (priority order)

### Merge these to unblock the backlog

| PR  | What it adds                              | Notes                          |
|-----|-------------------------------------------|--------------------------------|
| #3  | Overpass scatter pipeline (item 3)        | First and cleanest version     |
| #172| communities.json + dogs.ts + goats.ts (items 4–6) | Most recent verified build |

After merging #3 and #172, the nightly agent will see items 3–6 as done and move on to whatever
comes next. Close all other PRs that implement the same things.

### Proactive features built beyond the backlog (review before merging)

These were built by the agent in V1 scope but were never approved. Review and decide:

| First PR | Feature                        | Last dup PR |
|----------|-------------------------------|-------------|
| #5       | Community signs / recognition  | #172 (included) |
| #9       | NPC traffic system             | #41 (combined) |
| #10      | Scoring system                 | #120 (dup) |
| #11      | Faith's Pen stop mechanic      | #35 (dup)  |
| #12      | Billboard system (19 placements, stable IDs) | #38 (dup) |
| #13      | Cow herder event               | #34, #42 (dups) |
| #14      | Monster Truck transformation   | #41 (combined) |
| #15      | Off-road mountain moment       | #46 (dup)  |
| #16      | Mobile touch controls          | #49 (dup)  |
| #17      | Tyre shop stops                | #48 (dup)  |
| #18      | Ambient multiplayer (WebSocket)| —          |
| #19      | Vehicle upgrade system         | —          |
| #20      | Narrator expansion (60+ lines) | —          |
| #22      | Narrator audio sprite infra    | —          |
| #23      | WS server + Fly.io deploy infra| —          |
| #24      | Downtown prominence signposts  | —          |
| #26      | Bamboo trees (Fern Gully)      | —          |
| #31      | Route progress bar             | —          |
| #43      | Dunn's River Falls bath finale | —          |
| #44      | Street-sign road callout HUD   | —          |

**Owner note:** PRs #18, #23 (multiplayer server infra) and #19 (vehicle upgrades) may be
worth reviewing even though they're slightly ahead of the current backlog.

---

## Escalation PRs to close (pure noise, no code)

These PRs contain no new code — they're just warning banners. Close them:

#82, #139, #146, #147, #151, #153, #159, #164, #165, #166, #167, #168, #170, #173, #174, #175

---

## Open questions for owner (live knowledge needed)

These were raised in earlier PRs and never answered:

1. **Community names** in `data/communities.json` — several entries are marked
   `"needs_owner_review": true` because they were inferred from map data, not lived knowledge.
   See PR #172 for the full list.

2. **Narrator voice talent** — no progress; still open from GAME_SPEC.md.

3. **Route through Kingston** — the curated path threading past Half Way Tree is in route.json
   but owner hasn't confirmed the exact street sequence through town.

---

## What happens after you merge

Once #3 and #172 are merged to main, the nightly agent will:
- See items 1–6 as complete
- Move to the next backlog item (currently none listed — the owner should add items 7+)
- Stop duplicating

**Please add the next backlog items to the BACKLOG section of the nightly prompt** so the
agent has new work to do. Suggested candidates from GAME_SPEC.md:
- Scoring system (implemented in #10 — could be a quick merge-and-done)
- Billboard system (implemented in #12)
- NPC Kingston traffic (implemented in #9)
- Faith's Pen stop (implemented in #11)

---

## Build status

`npm run build` on main: ✅ GREEN (tsc + vite, 543 KB bundle)

---

## Nightly agent notes

- No code was changed in this run. The branch contains only this summary file.
- The agent will keep opening duplicate PRs every night until the backlog clears.
- To stop the agent entirely: remove or disable the scheduled task.
