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
npm run articles:test
npm run lint
npm run build
npm run preview
```

## Update the site

- Edit `src/content/site.ts` for the profile, projects, work history and pull requests. Check each pull request on GitHub and set its `status` to `merged`, `open` or `closed`. The page counts the merged ones and lists them, then the open ones.
- `featured` in the same file holds the contributions shown in full. Quote a maintainer word for word from the pull request, leave out review bots, and only write a result that the pull request, its tests or a release shows. `expertise` fills the three panels under the hero, and `enquiries` the two at the end of the page.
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

## Articles and organic discoverability

- Edit `src/content/articles.json`, newest article first; place its cover and section images in `public/articles/<slug>/`. The homepage shows the newest one large and the next four under it, each with its cover, date and one-line `summary`. The article pages use the same fonts as the homepage, which the generator copies into `public/fonts/`, and end with two more articles and a way to get in touch. Archived LinkedIn article bodies live as sanitized static HTML under `src/content/article-bodies/<slug>.html`; use the original publication date and source URL, and keep time-sensitive claims in their historical context. The generator runs at dev/build time and creates static, crawlable HTML detail/index pages (including links, per-page metadata and BlogPosting structured data) and `sitemap.xml`. No database, paid services or client JavaScript are required to read an article.
- Set `publishedDate` only to the actual date published on this portfolio (ISO YYYY-MM-DD); leave it null before first publication. For previously published LinkedIn articles separately retain `originalDate` and `originalUrl`. The clearly labeled research cutoff is not the publication date. Vercel preview/development builds emit a noindex meta tag on article pages; verify the deployed preview's indexing protection. Production uses the existing canonical domain and omits preview noindex.
- After an approved production deployment, verify direct links, the public sitemap and robots.txt. In [Google Search Console](https://search.google.com/search-console), add the existing canonical URL-prefix property `https://arya-singh-phi.vercel.app/` if not already present and verify ownership using an authorized method. Submit `sitemap.xml`, inspect the homepage, article listing and article URL, and request indexing where available. Use [Rich Results Test](https://search.google.com/test/rich-results) to validate the article markup. Track Search Console clicks/impressions and indexing; indexing, rich results, placement in AI answers and ranking are not guaranteed. For Bing, verify the same site in [Bing Webmaster Tools](https://www.bing.com/webmasters/) and submit the same sitemap; optionally use IndexNow for future changes. Googlebot, Bingbot and OAI-SearchBot can crawl public content under robots.txt. No hosting migration, paid GCP/ads, or special AI indexing file is required.

Google's guidance: [sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap), [article structured data](https://developers.google.com/search/docs/appearance/structured-data/article), and [AI search visibility](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide).
