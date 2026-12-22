# Arya Singh

[Portfolio](https://arya-singh-phi.vercel.app/) · [GitHub](https://github.com/AryaSingh22)

Protocol and smart-contract engineering across Cosmos SDK, Solana and the EVM.

![The dragon roaring over storm clouds, from the top of the portfolio](public/dragon/hero-storm.webp)

The page is a set of paper panels on a night sky, with one inked dragon flying behind and between them. Near the top, visitors can crash one of three real cases and then apply the merged fix. The dragon answers: he roars and dives while it's crashing, and settles once it's fixed.

## Run locally

Use Node 22.15 or later in the Node 22 series. The Vercel install configuration uses legacy peer resolution.

```sh
npm ci --legacy-peer-deps
npm run dev
```

## Check a change

```sh
npx tsc --noEmit -p tsconfig.app.json
npm run lint
npm run build
npm run preview
```

## Update the site

- Edit `src/content/site.ts` for the profile, projects, work history and pull requests. Check each pull request on GitHub and set its `status` to `merged`, `open` or `closed`. The page shows the first six.
- Edit `src/content/cases.ts` for the crash-and-fix cases. Each one replays a merged pull request, so keep the code true to its diff.
- Add or move panels in `src/pages/Index.tsx`. The blocks are in `src/components/x/modules.tsx`. A `Row` holds any mix of them. `span` sets a panel's share of the row, and `min` is the width in pixels below which it wraps.
- Keep project screenshots, recordings and posters under `public/work/`. The project diagrams live in `src/components/x/ProjectMedia.tsx`.

## The dragon

Everything he does is set in `src/components/x/sets.ts`: where the moon and clouds sit in each scene, and each flight as a list of places with a speed. Places are in the pixels of that scene's still picture.

- `pilot.ts` flies him along those places, and his body follows wherever his head has been.
- `sculpt.ts` builds his shape in code, and `beast.ts` bends and inks him.
- `clouds.ts` paints the clouds. `forge.ts` runs that and the sculpting in a worker.
- `stage.ts` draws the sky, clouds and dragon off screen and hands each finished frame to the page. Only scenes on screen are drawn, and it draws fewer pixels if a device can't keep up.

The live scenes load after the page. Until then, in browsers without WebGL 2 or OffscreenCanvas, or when a visitor pauses him, the still pictures in `public/dragon/` stand in. If you change how a scene opens, export new stills to match. He also appears in `public/og-image.png`.

He moves for everyone, and the button in the header pauses him. For visitors who ask for less motion he flies slower, nothing shakes or flashes, and he only comes up close after they press Crash it.
