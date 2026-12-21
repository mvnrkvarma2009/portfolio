# Nagendra Varma Mudunuri · Aperture

My portfolio combines a scroll-controlled optical iris with interactive studies of ShatterCraft Studio, Sift and AI Memory. The black-shirt portrait sits in a separate layer above a twelve-blade WebGL mechanism. A CSS shutter takes over if WebGL 2 is unavailable.

## Run locally

Use Node.js 24 and npm. From the repository root run

```sh
npm ci
npm run dev
```

## Verify the release

```sh
npm run typecheck
npm run build
node tests/pages.mjs
node standalone.mjs
node tests/interaction.mjs
node tests/fallback.mjs
node tests/scroll.mjs
```

The browser tests use Playwright Core and an installed Chrome. Set CHROME_PATH to the executable if it is outside the default Windows location. The Pages check also detects Chrome at /usr/bin/google-chrome. Leave ports 4919 and 4921 available. The tests write local screenshots to .checks. Frame timing is diagnostic and depends on hardware.

## GitHub Pages

1. Put the contents of this project at the repository root on the main branch. Include the hidden .github directory.
2. In Settings → Pages, choose GitHub Actions as the build and deployment source.
3. Run Portfolio Pages from the Actions tab or push to main. Open the deployment URL after the deploy job succeeds.

Pull requests run verification only. The main branch publishes dist. Relative asset URLs support a repository subdirectory. The workflow uses the Pages environment and short-lived GitHub permissions. No personal access token or repository secret is needed.

## Editing

- Update the project links, email, galleries and film chapters in src/data/portfolio.ts. Keep the PDF, index.html metadata and profile URLs in sync.
- Hero.tsx drives the timeline. Iris.tsx and src/shaders implement the mechanism. Inspector.tsx provides manual control. Respect reduced motion and keyboard interaction when editing.
- Handoff.tsx sorts text locally using a small English example corpus. Users can review and export the result.
- Run npm run preview after building to inspect the production site. The service worker caches same-origin assets and supports MP4 byte ranges. The first hosted visit needs a connection.
- Run node standalone.mjs for a separate offline HTML build. External demos and social links still need internet access.

Generated builds, local screenshots, older design experiments and the private working guide are excluded from Git.
