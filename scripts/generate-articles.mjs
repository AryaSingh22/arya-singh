import { copyFileSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { analyticsBootstrap } from "./analytics.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const articles = JSON.parse(readFileSync(join(root, "src/content/articles.json"), "utf8"));
const site = "https://arya-singh-phi.vercel.app";
const indexUrl = "/articles/";
const email = "singharya2209@gmail.com";
const authorId = site + "/#arya-singh";
const websiteId = site + "/#website";
const escape = (str) => String(str).replace(/[&<>"']/g, (ch) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[ch]);
const safeJson = (value) => JSON.stringify(value).replace(/</g, "\\u003c");
const preview = process.env.VERCEL_ENV === "preview" || process.env.VERCEL_ENV === "development";
writeFileSync(join(root, "public/analytics.js"), analyticsBootstrap(process.env));
const dateLabel = (date) => new Intl.DateTimeFormat("en-US", {
  year: "numeric", month: "long", day: "numeric", timeZone: "UTC",
}).format(new Date(date + "T00:00:00Z"));
const shortDate = (date) => new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
}).format(new Date(date + "T00:00:00Z"));
// The same typefaces as the homepage, copied from the packages it uses.
mkdirSync(join(root, "public/fonts"), { recursive: true });
for (const [from, to] of [
  ["@fontsource/dela-gothic-one/files/dela-gothic-one-latin-400-normal.woff2", "dela-gothic-one.woff2"],
  ["@fontsource/zen-kaku-gothic-new/files/zen-kaku-gothic-new-latin-400-normal.woff2", "zen-kaku-gothic-new-400.woff2"],
  ["@fontsource/zen-kaku-gothic-new/files/zen-kaku-gothic-new-latin-500-normal.woff2", "zen-kaku-gothic-new-500.woff2"],
  ["@fontsource/zen-kaku-gothic-new/files/zen-kaku-gothic-new-latin-700-normal.woff2", "zen-kaku-gothic-new-700.woff2"],
  ["@fontsource-variable/m-plus-1-code/files/m-plus-1-code-latin-wght-normal.woff2", "m-plus-1-code.woff2"],
]) copyFileSync(join(root, "node_modules", from), join(root, "public/fonts", to));
const byline = (a) => `<p class="meta">By <a href="/">${escape(a.author)}</a>${a.originalDate
  ? ` · Originally published on <a href="${escape(a.originalUrl)}">LinkedIn</a>, <time datetime="${escape(a.originalDate)}">${dateLabel(a.originalDate)}</time>`
  : ""}${a.publishedDate
  ? ` · Published on this site <time datetime="${escape(a.publishedDate)}">${dateLabel(a.publishedDate)}</time>`
  : ""}${a.researchAsOf
  ? ` · Research as of <time datetime="${escape(a.researchAsOf)}">${dateLabel(a.researchAsOf)}</time>` : ""}</p>`;
const shell = ({title, description, canonical, image, imageAlt, imageWidth, imageHeight, type="website", schema, body, article = false}) =>
`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(title)}</title>
  <meta name="description" content="${escape(description)}">
  <meta name="author" content="Arya Singh">
  <meta name="theme-color" content="#0b1211">
  ${preview ? '<meta name="robots" content="noindex,follow">' : ""}
  <link rel="canonical" href="${escape(canonical)}">
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <link rel="preload" as="font" type="font/woff2" href="/fonts/dela-gothic-one.woff2" crossorigin>
  <link rel="stylesheet" href="/articles/articles.css">
  <meta property="og:title" content="${escape(title)}">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:type" content="${type}">
  <meta property="og:site_name" content="Arya Singh">
  <meta property="og:url" content="${escape(canonical)}">
  <meta property="og:image" content="${escape(image)}">
  <meta property="og:image:alt" content="${escape(imageAlt)}">
  ${imageWidth && imageHeight ? `<meta property="og:image:width" content="${imageWidth}"><meta property="og:image:height" content="${imageHeight}">` : ""}
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escape(title)}">
  <meta name="twitter:description" content="${escape(description)}">
  <meta name="twitter:image" content="${escape(image)}">
  <meta name="twitter:image:alt" content="${escape(imageAlt)}">
  ${schema ? `<script type="application/ld+json">${safeJson(schema)}</script>` : ""}
</head>
<body>
  <a class="skip" href="#content">Skip to content</a>
  <header class="site-header">
    <div class="wrap"><a class="brand" href="/">Arya Singh</a><nav aria-label="Main"><a href="/#open-source">Open source</a><a href="/#work">Work</a><a href="/#projects">Projects</a><a href="/articles/"${article ? "" : ' aria-current="page"'}>Articles</a><a href="/#contact">Contact</a></nav></div>
  </header>
  <main id="content" class="wrap">${body}</main>
  <footer class="wrap">
    <section class="contact" aria-labelledby="contact-title">
      <div><h2 id="contact-title">Working on something in this area?</h2><p>I’m Arya, a protocol and smart-contract engineer. I’m open to full-time roles and contract work.</p></div>
      <div class="actions"><a class="call" href="mailto:${email}?subject=${encodeURIComponent(article ? `About your article: ${title.replace(/ \| Arya Singh$/, "")}` : "Hello Arya")}">Email me</a><a class="call quiet" href="/#open-source">See my work</a></div>
    </section>
    <div class="foot"><a href="/">Portfolio</a><a href="https://github.com/AryaSingh22">GitHub</a><a href="https://www.linkedin.com/in/arya-singh-322757257/">LinkedIn</a><a href="https://x.com/ARYA_SINGH_BAIS">X</a></div>
  </footer>
  <script defer src="/analytics.js"></script>
</body>
</html>
`;
const slugPath = (a) => indexUrl + a.slug + "/";
const imgPath = (a, filename) => slugPath(a) + filename;
const coverTag = (a, attrs = "") => a.cover ? `<img src="${imgPath(a, a.cover)}" width="${a.coverWidth}" height="${a.coverHeight}" alt="${escape(a.coverAlt)}" decoding="async" ${attrs}>` : "";
const card = (a, { lead = false, level = 2 } = {}) => `<article class="article-card${lead ? " lead" : ""}">
  ${coverTag({ ...a, coverAlt: "" }, lead ? 'fetchpriority="high"' : 'loading="lazy"')}
  <div><p class="stamp"><time datetime="${escape(a.originalDate || a.publishedDate || "")}">${a.originalDate || a.publishedDate ? shortDate(a.originalDate || a.publishedDate) : ""}</time><span>${escape(a.category || "Engineering")}</span></p>
  <h${level} class="card-title"><a href="${slugPath(a)}">${escape(a.title)}</a></h${level}>
  <p class="summary">${escape(a.summary)}</p></div>
</article>`;
// The next two in the list, going back to the start after the last one.
const readNext = (a) => {
  if (a.relatedSlugs) {
    if (new Set(a.relatedSlugs).size !== a.relatedSlugs.length) throw Error("Duplicate related article");
    return a.relatedSlugs.map(slug => {
      const related = articles.find(other => other.slug === slug);
      if (!related || related === a) throw Error("Invalid related article: " + slug);
      return related;
    });
  }
  const group = articles.filter(other => !other.relatedSlugs);
  const at = group.indexOf(a);
  return [1, 2].map((step) => group[(at + step) % group.length]).filter((other, i, all) => other !== a && all.indexOf(other) === i);
};
for (const a of articles) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(a.slug)) throw Error("Invalid article slug");
  const filenames = [a.cover, ...(a.archived ? a.archiveImages : a.sections.map(s=>s.image))].filter(Boolean);
  for (const filename of filenames) {
    if (!/^[a-z0-9-]+\.(?:png|webp)$/.test(filename)) throw Error("Invalid image filename");
    readFileSync(join(root, "public", "articles", a.slug, filename));
  }
  const canonical = site + slugPath(a);
  const image = a.cover ? site + imgPath(a, a.cover) : site + "/og-image.png";
  const imageAlt = a.cover ? a.coverAlt : "Arya Singh portfolio";
  const schema = {"@context": "https://schema.org", "@type": "BlogPosting",
    headline: a.title, description: a.seo_description, inLanguage: "en",
    mainEntityOfPage: { "@type": "WebPage", "@id": canonical }, url: canonical,
    author: {"@type": "Person", "@id": authorId, name: a.author, url: site + "/"},
    publisher: {"@id": authorId}, isPartOf: {"@id": websiteId},
    image: filenames.length ? filenames.map(f => site + imgPath(a, f)) : [image],
    ...(a.publishedDate ? {datePublished: a.publishedDate} : {}),
    ...(a.originalDate ? {isBasedOn: a.originalUrl} : {}),
  };
  const imported = a.archived ? readFileSync(join(root,"src/content/article-bodies",a.slug+".html"),"utf8") : "";
  // Archived files are sanitized, reviewed static HTML, not dynamically fetched content.
  if (imported && /<(?:script|iframe|object|embed|style|svg|form)\b|\son\w+=|javascript:/i.test(imported)) throw Error("Unsafe imported article");
  const paragraphs = a.archived ? `<div class="archived-copy">${imported}</div>` : `
    <p class="intro">${escape(a.intro)}</p>
    ${a.sections.map((s,i) => `<section aria-labelledby="section-${i+1}"><h2 id="section-${i+1}">${escape(s.heading)}</h2>
      ${s.paragraphs.map((p) => `<p>${escape(p)}</p>`).join("\n      ")}
      ${s.code ? `<figure class="code-example"><pre><code>${escape(s.code)}</code></pre>${s.codeCaption ? `<figcaption>${escape(s.codeCaption)}</figcaption>` : ""}</figure>` : ""}
      ${s.image ? `<figure><img src="${imgPath(a,s.image)}" alt="${escape(s.alt)}" width="1400" height="650" loading="lazy" decoding="async"></figure>` : ""}
    </section>`).join("\n    ")}
    <section class="sources" aria-labelledby="sources-title"><h2 id="sources-title">Sources</h2><ol>${a.sources.map(([label,url]) => {
      if (new URL(url).protocol !== "https:") throw Error("Expected HTTPS source");
      return `<li><a href="${escape(url)}">${escape(label)}</a></li>`;
    }).join("")}</ol></section>`;
  const body = `<article class="article-detail">
    <a class="back" href="/articles/">← All articles</a>
    <header><p class="stamp"><span>${escape(a.category || "Engineering")}</span></p><h1>${escape(a.title)}</h1>${byline(a)}</header>
    ${a.archived ? '<p class="archive-note">Archived article: the original text is reproduced as published. News, figures and deadlines reflect its original publication date.</p>' : ""}
    ${a.cover ? `<figure class="cover">${coverTag(a,'fetchpriority="high"')}</figure>` : ""}
    ${paragraphs}
  </article>
  ${readNext(a).length ? `<section class="next" aria-labelledby="next-title"><h2 id="next-title">Read next</h2><div class="articles">${readNext(a).map((other) => card(other, { level: 3 })).join("\n")}</div></section>` : ""}`;
  const dir = join(root,"public","articles",a.slug);
  mkdirSync(dir,{recursive:true});
  writeFileSync(join(dir,"index.html"),shell({
    title: a.seo_title + " | Arya Singh", description: a.seo_description, canonical, image, imageAlt, imageWidth: a.coverWidth, imageHeight: a.coverHeight,
    type: "article", schema, body, article: true,
  }));
}
writeFileSync(join(root,"public","articles","index.html"),shell({
  title: "Articles | Arya Singh", description: "Articles by Arya Singh on AI security, mathematics, cryptography, and software engineering.",
  canonical: site + indexUrl, image: site + "/og-image.png", imageAlt: "Arya Singh portfolio",
  schema: {"@context": "https://schema.org", "@type": "CollectionPage", "@id": site + indexUrl, url: site + indexUrl, name: "Articles by Arya Singh", isPartOf: {"@id": websiteId}, author: {"@type": "Person", "@id": authorId, name: "Arya Singh", url: site + "/"}, mainEntity: {"@type": "ItemList", itemListElement: articles.map((a, i) => ({"@type": "ListItem", position: i + 1, url: site + slugPath(a), name: a.title}))}},
  body: `<h1 class="page-title">Articles</h1><p class="page-intro">I write about protocol engineering, AI security, cryptography and mathematics.</p><div class="articles">${articles.map((a, i) => card(a, { lead: i === 0 })).join("\n")}</div>`,
}));
writeFileSync(join(root,"public","sitemap.xml"),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${["/",indexUrl,...articles.map(slugPath)].map(p=>`  <url><loc>${site+p}</loc></url>`).join("\n")}\n</urlset>\n`);
