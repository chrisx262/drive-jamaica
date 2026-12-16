# Nightly Build Summary — 2026-12-16

## Status: OWNER ACTION REQUIRED — 182 duplicate PRs accumulated

The nightly agent has been stuck in a loop since mid-November 2026 (at least since Nov 21).
**Items 4–6 are fully implemented and verified** in PR #184, but that PR has never been merged,
so the agent keeps redoing the same work each night.

Today's run did NOT create another duplicate. Instead it documents the situation clearly.

---

## What's been done (waiting for your merge)

### PR #3 — Overpass scatter pipeline + runtime building/tree scatter
- Branch: `nightly/2026-06-14`
- Status: open, awaiting merge
- Implements: Backlog item 3 — OSM Overpass scatter for buildings and vegetation

### PR #184 — Community signs + dog chase + goat herds (items 4–6)
- Branch: `nightly/2026-12-13`
- Status: open, awaiting merge
- Implements:
  - **Item 4**: `data/communities.json` — 30+ communities along the full route with lat/lon,
    recognition layer 2 community signs wired into `src/recognition.ts`
  - **Item 5**: `src/dogs.ts` — dog chase mechanic (dogs appear in towns, chase + bark within range,
    narrator line fires on first chase per session), using `makeDog()` from `src/animals.ts`
  - **Item 6**: `src/goats.ts` — goat herd crossing (Linstead–Moneague stretch, score penalty +
    narrator scolding on hit), using `makeGoat()` from `src/animals.ts`
- Build verified ✅

---

## 182 open duplicate PRs to close

Auto mode blocked the agent from closing these programmatically. You can close them all with
this shell command (run from your local checkout with `gh` installed):

```bash
# Close all open PRs EXCEPT #3 and #184
gh api repos/chrisx262/drive-jamaica/pulls?state=open\&per_page=100\&page=1 --jq '.[].number' > /tmp/prs.txt
gh api repos/chrisx262/drive-jamaica/pulls?state=open\&per_page=100\&page=2 --jq '.[].number' >> /tmp/prs.txt
grep -vE '^(3|184)$' /tmp/prs.txt | while read n; do
  gh pr close "$n" --comment "Closing duplicate — see PR #184 for the canonical implementation." 2>/dev/null
  echo "Closed $n"
done
```

Or close them manually in the GitHub UI: keep only PRs #3 and #184, close everything else.

---

## Steps to unblock the agent

1. **Close** the 182 duplicate PRs (command above, or manually)
2. **Merge PR #3** — Overpass scatter (backlog item 3)
3. **Merge PR #184** — community signs + dogs + goats (backlog items 4–6)
4. After both are merged the next nightly run will find `main` updated and move to the next
   backlog item (there are no items 7+ yet — the owner should add new backlog items after reviewing
   the V1 scope and deciding what to build next)

---

## Open questions for the owner

- **communities.json entries marked `needs_owner_review: true`**: the agent flagged several
  community names and placements it was uncertain about from map data alone. Your lived knowledge
  should override these. Please review before merging PR #184.
- **Backlog items 7+**: once items 1–6 are on main, what comes next? Candidates from GAME_SPEC.md:
  Kingston NPC traffic, Monster Truck transformation, Faith's Pen stop, Dunn's River bath finale,
  cow-herder event, landmark popups layer, road callouts layer, multiplayer WebSocket server.
- **Voice talent**: narrator lines are data-driven and ready; sourcing the voice talent is still open.

---

## Next nightly run

If the duplicate PRs and PR #184 are merged before the next run fires, the agent will pick up the
next unimplemented backlog item. If nothing has changed, the agent will not create another
duplicate PR — it will update this file and re-escalate.
