# Project Status — Crown of Ashes (v1.1.0)

- **Branch / Release Target:** `dev-b` -> `main` (`v1.1.0`)
- **Narrative Scope:** 8 Acts, 40 non-ending scenes, 13 total endings (including 2 secret endings: `end_dawn` and `end_usurper`), and a 3-chapter full-screen illustrated Prologue.
- **Assets & Budget:** 22/22 assets passing `node scripts/check_assets.js --strict` (`< 150 KB` WebP budget and valid dimensions).
- **Automated Verification:** `npm test` (`check:syntax` + `validate.js` + `16/16` route simulation), `npm run analyze` (6,912 runs across 64 starting builds), and `node scripts/check_assets.js --strict` all green.
