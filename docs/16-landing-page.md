# 16. Landing page

## 16.1 What it is

The landing page is the marketing home for Fraestate. It sells the idea: own a part of a
flat in Dar es Salaam from 10,000 TZS. It links to the demo dashboard for the live numbers.

## 16.2 Where it lives

- Folder: `landing/`
- File: `landing/index.html`
- Worker: `landing/worker.js` (static passthrough)
- Manifest: `landing.manifest.json`

The demo dashboard stays in `dashboard/` and `site/`. The landing page does not replace it.

## 16.3 Design

The page mixes three styles:

- **Material UI** for cards, elevation, rounded corners and the grid.
- **Apple website** for the large hero, the white space and the short copy.
- **Snippe** (snippe.sh) for the Tanzanian fintech feel, the local currency and the
  trust stats.

Colours: blue primary `#155eef`, green accent `#027a48`, grey text. System font stack.

Mobile: under 720 px the nav collapses to a hamburger menu. Cards, grids and the hero
stack to one column.

## 16.4 Sections

1. Nav with links to How it works, The flat, Pricing and the demo dashboard.
2. Hero: "Own a part of a flat. From 10,000 TZS." plus a card with the demo flat numbers.
3. How it works: buy a unit, earn rent, track it.
4. The flat: the Sinza demo numbers and a link to the public dashboard.
5. Why this needs a stablecoin rail: four short benefits.
6. Pricing: SaaS and AI as a service.
7. Call to action: open the demo or read the docs.
8. Footer with a testnet disclaimer.

## 16.5 Preview

Open `landing/index.html` in a browser. No build step is needed.

To serve it locally:

```bash
cd landing && python3 -m http.server 8080
```

Then open http://127.0.0.1:8080.

## 16.6 Deploy

The landing page is a new site. Create it with the Sites tool, then deploy with
`landing.manifest.json`. Deploy to preview first. Publish to production only after review.

Open question: should the landing page and the dashboard share one site under different
paths? For now they are separate.