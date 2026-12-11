# LIPAFC

A simple site to show standings and history of the Louisville-Indianapolis Proximity Association Football Contest.

## Run/Build

Dev: `npm run dev`
Lint: `npm run lint`
Build: `npm run build`

End-to-end tests (starts and stops Vite): `npm run test:e2e`

For interactive Cypress, start `npm run dev` in one terminal and run
`npm run test:e2e:open` in another.

Prettier check only: `npx prettier . --check`
Prettier w/fix: `npx prettier . --w`

## Match data

Edit `src/data/matches.json` when adding or correcting a match. Both match
history and the latest result use this file. Each entry has display labels,
including the filter `year`, and a `kind`: `regular`, `playoff`, `cup`,
`friendly`, or `historical`. The last kind is for the site's fictional
classical history and is excluded from competitive records.

Use an ISO `date` (`YYYY-MM-DD`) and a `status` of `completed` or `scheduled`
for modern matches. Completed matches need numeric `indyGoals` and
`louisvilleGoals`. Competitive completed matches also need `home` (`indy` or
`louisville`), `result` (`indy`, `louisville`, or `draw`), and `decidedBy`
(`regulation`, `extra-time`, or `penalties`). For a shootout, the goals are
the tied match score, not the shootout tally; set `result` to the shootout
winner. Playoffs additionally require `wentToExtraTime` and may have a `round`.
Optional `dateUrl` links the history date; `latestUrl` overrides it in the
latest-results panel.

Statistics count completed competitive matches through the current local date.
Records are wins-losses-draws from each team's perspective, using the final
outcome after extra time or a shootout. Extra-time and shootout records are
subsets of playoff matches; a shootout may be in both subsets. The latest result
also excludes future and scheduled matches. The history defaults to the current
year if present, or the newest modern year otherwise.

The legacy score labels for October 13, 2018 and September 16, 2020 have been
preserved even though their displayed ordering conflicts with the listed winner
and home team. Their structured scores follow the recorded winner and home
team, consistent with the [Wikipedia match table](https://en.wikipedia.org/wiki/LIPAFC#Matches).
Verify against match reports before changing these labels.

[![Netlify Status](https://api.netlify.com/api/v1/badges/0572f89a-39d5-4c70-bfb9-debd15e2cf2f/deploy-status)](https://app.netlify.com/sites/lipafc/deploys)
