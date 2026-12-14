# Public sites on Vercel

Both sites are Vercel projects in the `echain` scope.

| Site | URL | Project |
| --- | --- | --- |
| Dashboard | https://fraestate-dashboard.vercel.app | `fraestate-dashboard` |
| Landing page | https://fraestate-landing.vercel.app | `fraestate-landing` |

The dashboard pages are `/`, `/overview`, `/owners`, `/rent-runs` and
`/purchases`. Clean URLs are on, so `/overview.html` also works.

## What is uploaded

- `dashboard/`: the generated pages, made by `npm run dashboard`.
- `dashboard/vercel.json`: static config. No build step, no framework.
- `landing/index.html` and `landing/img/`: the landing page and its images.
- `landing/vercel.json`: static config. No build step, no framework.

`dashboard/` is ignored by git. Run `npm run dashboard` before a deploy, or the
upload holds an old page.

## Update the pages

1. `npm run rent -- <amount> <label>` if there is a new payout.
2. `npm run dashboard`.
3. Deploy the dashboard:
   `vercel deploy dashboard --prod --yes --project fraestate-dashboard --scope echain`
4. Deploy the landing page if it changed:
   `vercel deploy landing --prod --yes --project fraestate-landing --scope echain`

Each deploy is a snapshot. Vercel does not build the pages, so the live site does
not update by itself.

## Links between the sites

- The landing page links to `https://fraestate-dashboard.vercel.app` in six places.
- Every dashboard page links back to `https://fraestate-landing.vercel.app`.
- `scripts/dashboard.mjs` writes the landing link, so keep the two in step.
