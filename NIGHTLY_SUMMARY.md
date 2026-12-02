# Nightly Summary: 2026-12-02

## ⛔ ACTION REQUIRED — Nightly agent stuck in loop for 6+ weeks

### What happened

The nightly agent has been stuck in a loop since at least **2026-10-18**. It correctly completed backlog items 4-6 (community signs, dog chase, goat herds) the first time, but because those PRs were never merged to `main`, every subsequent nightly run detects "items 4-6 not done" and creates another duplicate PR.

As of tonight there are **30 open nightly PRs**, all doing the same work.

### What you need to do

1. **Merge PR #172** (`nightly/2026-11-30`) — this is the most recent verified build of items 4-6. It is complete and build-verified. It adds:
   - `data/communities.json` — 14 communities along the full Airport→Ochi route, with `needs_owner_review: true` flags on entries the agent was uncertain about
   - `src/dogs.ts` — dog-chase mechanic (town segments, barking, narrator trigger)
   - `src/goats.ts` — goat herd crossing (Linstead–Moneague, score penalty, narrator scolding)
   - `src/recognition.ts` — updated with recognition layer 2 (community entry signs)
   - `data/narrator.json` — new narrator lines for dogs, goats, community entries
   - `src/main.ts` — wired up all three modules

2. **Close PRs #3–#171** (or bulk-close all nightly PRs except #172). They are all duplicates.

3. **Review `data/communities.json`** for entries marked `"needs_owner_review": true`. Your lived knowledge of the route is authoritative — the agent flagged uncertain entries rather than guessing.

### Why no new work tonight

Creating a 31st copy of the same work would waste resources and make the PR pile worse. The backlog items 4-6 are **done** — they just need a merge. Tonight's branch exists only to surface this message.

### Next backlog items (after merge)

The backlog in the scheduled prompt ends at item 6. Once the merge happens, the owner should add new items to the backlog or the nightly agent will correctly report "backlog exhausted" and stop. Candidates per GAME_SPEC.md:

- **Dog city smarts**: Kingston dogs look both ways before crossing (see GAME_SPEC.md)
- **Monster truck frustration meter**: traffic fills a meter → monster truck transform + narrator "BIG TRUCK TING!"
- **Faith's Pen stop interaction**: pull-over at cookshops → tyre repair + narrator celebration
- **NPC traffic system**: Kingston gridlock, density as gameplay feature
- **Cow herder event**: man with cows blocking a country road
- **Off-road mountain moment**: wrong turn on Moneague/Mount Rosser stretch
- **Dunn's River bath finale**: end-of-run cinematic

### Build status

No new code was written tonight. The build on `main` is green (last verified on the most recent merge commit). PR #172 is also build-verified per its PR title.
