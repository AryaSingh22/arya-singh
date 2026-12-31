import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));
const read = (path) => readFileSync(join(root, path), "utf8");
const articles = JSON.parse(read("src/content/articles.json"));
const site = "https://arya-singh-phi.vercel.app";
const generate = (env) => execFileSync(process.execPath, [join(root, "scripts/generate-articles.mjs")], {
  env: { ...process.env, VERCEL_ENV: env },
});
const articlePath = (a) => `public/articles/${a.slug}/index.html`;
const escape = (text) => text.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
try {
  generate("production");
  const listing = read("public/articles/index.html");
  const sitemap = read("public/sitemap.xml");
  for (const a of articles) {
    const html = read(articlePath(a));
    const url = `${site}/articles/${a.slug}/`;
    assert.ok(html.includes(`<h1>${escape(a.title)}</h1>`));
    assert.ok(html.includes(`<p class="intro">${escape(a.intro)}</p>`));
    assert.ok(html.includes(`<link rel="canonical" href="${url}">`));
    assert.equal((html.match(/<script\b/g) || []).length, 1); // JSON-LD only
    const json = JSON.parse(html.match(/<script type="application\/ld\+json">([^]*?)<\/script>/)[1]);
    assert.equal(json["@type"], "BlogPosting");
    assert.equal(json.headline, a.title);
    assert.equal(json.author.name, a.author);
    assert.equal(json.url, url);
    assert.equal(json.datePublished, a.publishedDate || undefined);
    assert.ok(!html.includes('content="noindex,follow"'));
    assert.ok(listing.includes(`href="/articles/${a.slug}/"`));
    assert.ok(sitemap.includes(`<loc>${url}</loc>`));
    for (const [i, s] of a.sections.entries()) {
      const section = html.split(`<section aria-labelledby="section-${i+1}">`)[1].split("</section>")[0];
      assert.ok(section.includes(escape(s.heading)));
      for (const paragraph of s.paragraphs) assert.ok(section.includes(`<p>${escape(paragraph)}</p>`));
      assert.ok(section.indexOf("<figure>") > section.lastIndexOf("</p>"));
      assert.ok(section.includes(`alt="${escape(s.alt)}"`));
    }
    for (const [label, url] of a.sources) assert.ok(html.includes(`href="${escape(url)}">${escape(label)}</a>`));
  }
  assert.ok(read("public/robots.txt").includes(`Sitemap: ${site}/sitemap.xml`));
  generate("preview");
  assert.ok(read("public/articles/index.html").includes('content="noindex,follow"'));
  for (const a of articles) assert.ok(read(articlePath(a)).includes('content="noindex,follow"'));
  console.log("Article checks passed: content, image placement, links, metadata, sitemap, robots, and preview noindex.");
} finally {
  generate(process.env.VERCEL_ENV || "production");
}
