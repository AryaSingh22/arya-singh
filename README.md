# Arya Singh

[Portfolio](https://arya-singh-phi.vercel.app/) · [GitHub](https://github.com/AryaSingh22)

Protocol and smart-contract engineering across Cosmos SDK, Solana and the EVM.

![The green dragon from the portfolio](public/work/serpent.webp)

Work appears before Projects. Each project opens a detail dialog with its media, technical summary and links.

A storm dragon flies behind the page over a moonlit sea of cloud. He changes mood from pass to pass: chill, distant, furious, or hunting, when he comes straight at the screen. He keeps his distance and fades back while someone is reading the middle of the page. The dragons and clouds animate automatically. The sky, the clouds and the moods live in `src/components/x/storm.ts`. Each mood is a list of stops with its own speed, so edit `runs` and `order` there to change how he flies.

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

- Edit `src/content/site.ts` for the profile, projects, work history and upstream pull requests. The list is curated. Check each pull request on GitHub and set its `status` to `merged`, `open` or `closed`.
- Update the career timeline in `src/content/milestones.ts`. Keep it in chronological order. The dragon scales and the complete timeline use the same entries.
- Both dragons share one model, built in code by `src/components/x/sculpt.ts` and bent and drawn by `beast.ts` in flat cel colours with an ink outline. His colours are in `coats` there. `forge.ts` builds it in a worker, along with the cloud noise from `vapour.ts`. The hero scene loads separately, and its spine and link coordinates share the 520 × 420 frame in `dragon.ts`.
- When changing the silhouette, refresh `public/work/serpent.webp` from a transparent render of the resting mesh without the link overlays. The site uses that frame while loading and without WebGL 2. The dragon also appears in `public/og-image.png`.
- Keep project screenshots, recordings and posters under `public/work/`. The project diagrams live in `src/components/x/ProjectMedia.tsx`.
