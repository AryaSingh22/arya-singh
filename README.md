# Arya Singh

[Portfolio](https://arya-singh-phi.vercel.app/) · [GitHub](https://github.com/AryaSingh22)

Protocol and smart-contract engineering across Cosmos SDK, Solana and the EVM.

![A faceted jade sky serpent from the portfolio](public/work/serpent.webp)

Work appears before Projects. Each project opens a detail dialog with its media, technical summary and links.

The background dragon approaches, hovers and returns across the screen on a 36-second loop. The pause control stops both dragons and the clouds. Reduced motion starts with a still dragon and clouds. Use Play scene to opt into animation. The header control remembers the choice in this browser. Append `?motion=on` to preview the moving scene without changing the saved preference. The flight path and head projection live in `src/components/x/flight.ts`, with the cloud artwork in `Atmosphere.tsx`.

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

- Edit `src/content/site.ts` for the profile, projects, work history and upstream pull requests. The list is curated. Check GitHub before setting `merged: true`.
- The first nine pull requests appear on the serpent. Each scale is a native link. The arrows below the model browse the same links and summaries.
- The React Three Fiber scene loads separately. The model lives in `src/components/x/serpentMesh.ts`. The spine and link coordinates share the 520 × 420 frame in `dragon.ts`.
- When changing the silhouette, refresh `public/work/serpent.webp` from a transparent render of the resting mesh without the link overlays. The site uses that frame during loading, with reduced motion, and without WebGL 2.
- Keep project screenshots, recordings and posters under `public/work/`. The project diagrams live in `src/components/x/ProjectMedia.tsx`.
