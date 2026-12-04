# Nightly Run Summary — 2026-12-04

## Status: OWNER ACTION REQUIRED — no new code tonight

The nightly agent has been generating duplicate PRs since mid-October because
backlog items 4–6 keep appearing "not done" on main, even though they were
correctly implemented months ago and are waiting in unmerged PRs.

**172 open PRs** currently exist on the repo. This run did NOT create another
duplicate implementation.

---

## What needs to happen (owner action)

### Step 1 — Merge ONE PR for items 4–6

**Recommended: merge PR #172** (`nightly/2026-11-30`)

PR #172 is the most recent verified implementation and contains:
- `data/communities.json` — 14 communities along the full route with lat/lon
- `src/recognition.ts` — updated Layer 2 community signs (green HUD popup)
- `src/dogs.ts` — dog chase mechanic in town segments
- `src/goats.ts` — goat herd crossing on Linstead–Moneague stretch
- `data/narrator.json` — entries for community entry, dog chase, goat hit events

Build was verified green in that PR. All items flagged `needs_owner_review: true`
in communities.json need your lived knowledge to confirm trigger lat/lon.

### Step 2 — Close the duplicate PRs

After merging #172, the ~170 remaining PRs (#2 through #174 excluding #172 and
the two open CC0/Overpass PRs) can be bulk-closed. Each is a re-implementation
of the same items 4–6 with identical content; none adds new work.

PRs to keep open (not duplicates):
- **#172** — merge this one for items 4–6
- Any open PR for Overpass scatter (item 3) — check if it predates #172

PRs to close (all duplicates of items 4–6):
- #2 through #171 and #173, #174

GitHub bulk-close: select all in the PR list UI and close, or use:
```
gh api repos/chrisx262/drive-jamaica/pulls?state=open&per_page=100 \
  | jq '.[].number' | while read n; do gh pr close $n; done
```
(Run after merging #172 so it isn't closed.)

---

## Why this happened

The scheduled prompt says "work the FIRST backlog item that is not yet done."
Items 4–6 never land on main because the PRs are unmerged, so every night the
agent sees them as "not done" and rebuilds them. This is correct behaviour per
the brief — the fix is on the merge side.

---

## main build status

`npm run build` on main as of this run: **PASSING** (clean TypeScript + Vite).

---

## Next backlog item (after the merge)

All six backlog items will be done once #172 merges. The next items are from
GAME_SPEC.md and have not been scheduled:

7. **Kingston traffic NPC system** — gridlock in Windward Rd / Half Way Tree
   area; NPC cars that the player must navigate around.
8. **Cow herder event** — man with cows blocking a country road; player must
   swerve.
9. **Monster truck transformation** — frustration meter → monster truck crush
   in traffic.
10. **Faith's Pen stop** — optional pull-over; eating repairs tyre damage.

---

## Open questions needing owner's lived knowledge

From the communities data in PR #172:
- Rockfort: confirm exact trigger position (entering from Windward Rd heading west)
- Cross Roads: confirm sign placement (busy intersection — which approach?)
- Spanish Town: included but not strictly on the scenic route — keep or drop?
- Ewarton: on route but small; confirm it deserves a sign
- Moneague: confirm trigger radius — small village, easy to overshoot
- Faith's Pen: confirm sign is at the cookshop strip, not the hill approach
