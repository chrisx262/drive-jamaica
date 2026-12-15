# Nightly Summary — 2026-12-15

## ⛔ OWNER ACTION REQUIRED — 29 duplicate PRs, agent stuck in loop

The nightly agent has been stuck in the same loop since at least 2026-11-21 (25+ nights). Items 4–6 (community signs, dog chase, goat herds) are **fully implemented and build-verified** in PR #184, but that PR has never been merged. Each night the agent re-does the same work and opens another duplicate PR.

---

## What you need to do (5-minute fix)

### Step 1 — Merge the canonical implementation PR
**Merge PR #184: "Nightly: 2026-12-13 — Community signs + dog chase + goat herds (items 4–6)"**

This PR is correct, fully implemented, and build-verified. It contains:
- `data/communities.json` — 17 communities along the full route (7 flagged `needs_owner_review: true`)
- `src/recognition.ts` updated — community zone detection + HUD sign
- `src/dogs.ts` — 36 dogs across town sections, chase mechanic, narrator trigger
- `src/goats.ts` — 8 herds in Linstead–Moneague, crossing mechanic, collision scoring
- `data/narrator.json` updated — `dog.chase`, `goat.hit`, `community.enter` lines

### Step 2 — Close all other duplicate PRs
Close PRs: **#185, #183, #182, #181, #180, #179, #178, #177, #176, #175, #174, #173, #172, #171, #170, #169, #168, #167, #166, #165, #164, #163, #162, #161, #160, #159, #158, #157, #156**

That's 29 PRs. Each one is an identical re-implementation. Only #184 needs to be kept.

### Step 3 — Extend the backlog in the scheduled prompt
Once #184 is merged, the agent will see items 4–6 as done and look for items 7+. Add new backlog items to the scheduled prompt before the next nightly run, or the agent will stall again (the existing backlog ends at item 6).

Suggested next items (from GAME_SPEC.md):
- **Item 7: Kingston traffic NPCs** — gridlock on Windward Rd and Half Way Tree area
- **Item 8: Faith's Pen stop** — optional pull-over, narrator, tyre repair
- **Item 9: Landmark popups layer 3** — place the GAME_SPEC landmark list with one-line facts
- **Item 10: Multiplayer position sync** — WebSocket server scaffolding

---

## Owner review items from PR #184

Please verify these before merging (owner lived knowledge is authoritative):

| Community | Flag | Note |
|---|---|---|
| Rockfort | needs_owner_review | Along Windward Rd — confirm name/placement |
| Bournemouth | needs_owner_review | Along Windward Rd — confirm |
| Vineyard Town | needs_owner_review | Kingston inner — confirm route passes through |
| Cross Roads | needs_owner_review | Kingston junction — confirm |
| Spanish Town | needs_owner_review | Route placement uncertain |
| Ewarton | needs_owner_review | Small town north of Linstead — confirm on route |
| Alexandria | needs_owner_review | Descent toward Fern Gully — confirm name |

---

## Why this nightly run did not re-implement items 4–6

Re-implementing them again would create PR #186, adding to the problem rather than solving it. The code is already correct. The blocker is the merge queue, not the implementation.

---

## Build status of main
Main still has items 1–3 only. Items 4–6 are queued in PR #184.
