# RatePadi

**[Open the demo](https://didagu.github.io/ratepadi-portfolio/)**

RatePadi is a Next.js and React portfolio demo for comparing EUR → NGN remittance quotes. All provider names, rates and fees are fictional. Enter a send amount from €10 to €10,000 to compare payouts from the same total budget.

## Run locally

Requires Node.js 22.12 or later and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. The first comparison is pre-rendered at €500. Further comparisons run in the browser with the same quote pipeline.

## How quotes are compared

The demo adapters produce two kinds of input. One supplies a rate and a fee, and the other supplies a payout and a fee in minor units. The normalizers validate both formats and produce a shared quote model. Fees come out of the send budget. The leaderboard sorts by amount received, keeps ties at the same rank and calculates the gap to the top quote. A quote with an unknown fee shows a before-fee estimate separately because its eventual payout is unknown. One failing adapter can leave the other results available.

The demo has one currency pair and no live integrations, transactions or sign-in.

## Verify and build

```sh
npm run verify
```

This runs lint, type checking, domain tests and a production build. The static site is generated in `out/`. Serve that directory over HTTP to preview the build.

For a GitHub Pages project site, set the repository prefix at build time and publish the contents of `out/`:

```sh
NEXT_PUBLIC_BASE_PATH=/your-repository-name npm run build
```

Leave the prefix empty for a root site or root custom domain. Publish the generated `_next/` directory. The export includes `.nojekyll` for branch-based Pages publishing. The build does not fetch fonts or require credentials.

Original code and documentation are © 2026 Dominic Idagu, all rights reserved. See [LICENSE](LICENSE) and [Third-party notices](THIRD_PARTY_NOTICES.md).
