# Public dashboard site

Site ID: `7c1d2b84-3a6f-4f0e-9a25-5d8b41c6e913`

| Environment | URL |
| --- | --- |
| Production (published) | https://fraestate-dashboard-hobuzq.freebuff.site |
| Preview | https://fraestate-dashboard-hobuzq-preview.freebuff.site |

## What is uploaded

- `site/worker.js`: a passthrough to the static assets.
- `dashboard/`: the generated page, made by `npm run dashboard`.
- `site.manifest.json`: the deploy manifest. Paths are relative to the project root.

`dashboard/` is ignored by git. Run `npm run dashboard` before a deploy, or the
upload holds an old page.

## Update the page

1. `npm run rent -- <amount> <label>` if there is a new payout.
2. `npm run dashboard`.
3. Deploy to production with the same manifest, then check `sites inspect`
   says `published: true`.

Each publish is a snapshot. The page is not built on the server, so it does not
update by itself.
