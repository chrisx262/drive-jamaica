# Nightly Build — 2026-12-03 (Escalation Notice)

## ⛔ OWNER ACTION REQUIRED — Nightly loop running since 2026-08-24

**This run produced no new code.** The nightly agent has accumulated **173 open PRs** over the past 3+ months implementing the same backlog items (4–6) over and over. Creating another duplicate is worse than stopping.

---

## What needs to happen (3 steps, in order)

### Step 1 — Merge PR #172 (the canonical implementation)

**PR #172 — nightly/2026-11-30 — "Community signs + dog chase + goat herds (items 4–6)"**

This is the most recent, complete, build-verified implementation of backlog items 4–6. It adds:

| File | What it does |
|---|---|
| `data/communities.json` | 14 communities along Airport→Ochi route, uncertain entries flagged `needs_owner_review: true` |
| `src/recognition.ts` | Recognition layer 2: community entry signs (green road-sign-style HUD) |
| `src/dogs.ts` | Dogs module — scatter in town segments, chase car within 15 wu, narrator fires on first chase |
| `src/goats.ts` | Goats module — herds cross on Linstead-Moneague stretch, hit detection + narrator scolding |
| `data/narrator.json` | Adds `community.enter`, `dog.chase`, `goat.hit` events |
| `src/main.ts` | Wires dogs and goats into the game loop |

Build is verified. Merge PR #172 into main.

### Step 2 — Close all other nightly PRs (duplicates)

After merging #172, close all of these (they are all stale duplicates):

**PRs to close**: #74–#171 and #173 (that's ~171 PRs to close — GitHub lets you bulk-close via the PR list filter)

Quick way to bulk-close via the GitHub UI:
1. Go to https://github.com/chrisx262/drive-jamaica/pulls
2. Filter by label or use the search `is:pr is:open` to select all
3. Mark as closed

Or via CLI (run on your machine):
```bash
# Close all nightly PRs except #172
for n in $(gh api "repos/chrisx262/drive-jamaica/pulls?per_page=100&state=open" --jq '.[].number' | grep -v '^172$'); do
  gh api -X PATCH repos/chrisx262/drive-jamaica/pulls/$n -f state=closed
done
# Repeat for page 2, 3, etc. if needed
```

### Step 3 — Provide new backlog items

After merge, the entire backlog (items 1–6) will be complete. The agent needs new tasks or it will stall again. Candidates from GAME_SPEC.md not yet implemented:

- **Scoring system** (distance, near-misses, swerves, tyre bursts, goat hits → end-screen)
- **Faith's Pen stop** (optional pull-over, jerk chicken, tyre repair)
- **Kingston traffic NPCs** (gridlock on Windward Rd + Half Way Tree)
- **Monster Truck transformation** (frustration meter fills in traffic)
- **School landmark signs** (Excelsior, Calabar, St. Andrew High etc. — owner placement authoritative)
- **Sound system** (narrator audio sprites, horn honk emote)

Add whichever items you want to the GAME_SPEC.md backlog section or reply in the PR with a prioritised list.

---

## Why the loop happened

The nightly prompt checks whether items 4–6 are on `main`. They are not (main is still at the CC0 asset integration commit). So every night the agent sees unfulfilled backlog items and faithfully implements them again. The fix is merging.

**Note on item 3 (Overpass scatter):** Per the nightly prompt, item 3 is marked "DONE — PR #3 open, awaiting owner merge." PR #3 (nightly/2026-06-14) should also be reviewed — it may have been superseded by later work but should be triaged.

---

## Build status (this run)

- Main branch: ✅ `npm run build` passes (tsc + vite, 543 kB bundle)
- No new code committed this run

---

## Open questions for owner (from communities.json in PR #172)

The following community entries are flagged `needs_owner_review: true` — please correct with your lived knowledge:

- Rockfort (between Harbour View and Kingston proper — exact boundary?)
- Ewarton (on the Bog Walk to Linstead leg — confirm this is on route)
- Angels (near Moneague — confirm community name and approximate location)
- Any communities missing from the full list that you know personally

---

*Next nightly run after merge will check items 1–6 as complete and stall until new backlog items are added.*
