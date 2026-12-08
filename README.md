# TRY HARD · Coding consistency
A small embeddable dashboard for GitHub (nijjukrr) and LeetCode (nijjju).
- Real public daily calendars, rolling 365 days, emerald/lime styling.
- Server-side data fetch; no browser CORS proxy and no token in source.
- GitHub parses public contribution HTML; LeetCode queries its public GraphQL calendar by year. These are unofficial public interfaces and can change or block requests. Missing records are not invented.
- Shared cache 15 minutes on successful requests; refresh button and periodic refresh while open.
## Deploy on Vercel
Import this repository, framework **Other**, root directory repository root, leave build/output overrides unset, deploy. Ensure the deployment is publicly accessible (no Vercel login requirement). Open the deployed root URL and verify both calendars. Use /api/activity to inspect errors if needed. In Notion use /embed with the verified deployed root URL, then resize the block. No API token is necessary for this implementation.
## Test
Run npm install and npm test. Tests use synthetic fixtures only; deployment must verify real upstream data.
