# Match data and testing upgrade

1. Move match history into a shared JSON file. Preserve the existing history,
   links, formatting, and ordering, and add structured competition, home and
   away teams, scores, match status, and playoff outcome details.
2. Replace the hardcoded regular-season, playoff, and U.S. Open Cup statistics
   with calculations from completed JSON matches. Exclude friendlies and the
   fictional historical entries. Apply consistent rules for wins, draws,
   extra time, and shootouts.
3. Render the match history and latest completed result from the shared data.
   Generate year filters from the data, including the currently inaccessible
   1868 entry, and preserve the existing presentation.
4. Add Cypress end-to-end tests for data integrity, calculated statistics,
   latest results, navigation, and filtering. Verify representative totals
   independently and cover extra time and shootouts.
5. Document how to update the data and run tests, then run Cypress, lint, and
   the production build.

The [Wikipedia match table](https://en.wikipedia.org/wiki/LIPAFC#Matches)
provides a reference for cross-checking. It differs from existing entries and
may not include the latest displayed match; resolve discrepancies against match
reports rather than silently replacing data.

JSON is portable and works with the existing Vite setup. A TypeScript data module
is an alternative with stronger compile-time checking; CSV is less suitable for
the varied notes and links.
