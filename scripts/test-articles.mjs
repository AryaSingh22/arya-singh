import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { analyticsBootstrap } from "./analytics.mjs";
import { runInNewContext } from "node:vm";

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
  const assertTracking = (html) => assert.equal((html.match(/<script defer src="\/analytics\.js"><\/script>/g) || []).length, 1);
  assertTracking(listing);
  assertTracking(read("index.html"));
  const testBootstrap = (env, host = "arya-singh-phi.vercel.app") => {
    const scripts = [];
    const window = {};
    const document = {
      querySelector: () => scripts[0],
      createElement: () => ({ dataset: {} }),
      head: { appendChild: (script) => scripts.push(script) },
    };
    const context = { location: { protocol: "https:", hostname: host }, document, window };
    const code = analyticsBootstrap(env);
    runInNewContext(code, context);
    runInNewContext(code, context);
    return scripts.map(s => s.src);
  };
  assert.deepEqual(testBootstrap({ VERCEL_ENV: "production" }), ["/_vercel/insights/script.js"]);
  assert.deepEqual(testBootstrap({ VERCEL_ENV: "production", VERCEL_OBSERVABILITY_CLIENT_CONFIG: '{"analytics":{"scriptSrc":"/a1b2c3/script.js"}}' }), ["/a1b2c3/script.js"]);
  assert.deepEqual(testBootstrap({ VERCEL_ENV: "production", VERCEL_OBSERVABILITY_CLIENT_CONFIG: '{"analytics":{"scriptSrc":"//example.org/script.js"}}' }), ["/_vercel/insights/script.js"]);
  assert.deepEqual(testBootstrap({ VERCEL_ENV: "preview" }), []);
  assert.deepEqual(testBootstrap({ VERCEL_ENV: "production" }, "localhost"), []);
  const sitemap = read("public/sitemap.xml");
  const homepage = read("index.html");
  const graph = JSON.parse(homepage.match(/<script type="application\/ld\+json">([^]*?)<\/script>/)[1])["@graph"];
  const person = graph.find(x => x["@type"] === "Person");
  assert.equal(person.name, "Arya Singh");
  assert.equal(person["@id"],site + "/#arya-singh");
  assert.deepEqual(person.sameAs, ["https://github.com/AryaSingh22","https://www.linkedin.com/in/arya-singh-322757257/","https://x.com/ARYA_SINGH_BAIS"]);
  assert.equal(graph.find(x => x["@type"] === "ProfilePage").mainEntity["@id"],person["@id"]);
  const collection = JSON.parse(listing.match(/<script type="application\/ld\+json">([^]*?)<\/script>/)[1]);
  assert.equal(collection["@type"], "CollectionPage");
  assert.equal(collection.mainEntity.itemListElement.length,articles.length);
  assert.equal(new Set(articles.map(a=>a.slug)).size, articles.length);
  const originalSlugs = ["ai-mathematics-lean-alpoge", "agentic-ai-security-oversight", "p256-ai-cryptography-post-quantum", "mi6-recursive-self-improving-ai", "rsa-2048-ai-cryptanalysis-lattices"];
  const caseSlugs = ["nearcore-state-sync-error-handling", "cosmos-evm-first-transaction-restart-panic"];
  for (const slug of [...originalSlugs, ...caseSlugs]) assert.ok(articles.some(a => a.slug === slug));
  assert.equal(articles.length, 7);
  assert.equal((sitemap.match(/<loc>/g) || []).length, articles.length + 2);
  for (const a of articles) {
    const html = read(articlePath(a));
    const url = `${site}/articles/${a.slug}/`;
    assert.ok(html.includes(`<h1>${escape(a.title)}</h1>`));
    assert.ok(html.includes(`<link rel="canonical" href="${url}">`));
    assertTracking(html);
    assert.equal((html.match(/<script\b/g) || []).length, 2); // JSON-LD and our analytics bootstrap only
    const json = JSON.parse(html.match(/<script type="application\/ld\+json">([^]*?)<\/script>/)[1]);
    assert.equal(json["@type"], "BlogPosting");
    assert.equal(json.headline, a.title);
    assert.equal(json.author.name, a.author);
    assert.equal(json.author["@id"], site + "/#arya-singh");
    assert.equal(json.isPartOf["@id"], site + "/#website");
    assert.equal(json.url, url);
    assert.equal(json.datePublished, a.publishedDate || undefined);
    assert.ok(!html.includes('content="noindex,follow"'));
    assert.ok(listing.includes(`href="/articles/${a.slug}/"`));
    assert.ok(listing.includes(escape(a.summary)));
    assert.ok(listing.includes(`src="/articles/${a.slug}/${a.cover}"`)); // thumbnail
    assert.ok(html.includes('href="mailto:singharya2209@gmail.com?subject='));
    const next = html.split('id="next-title"')[1];
    const linked = articles.filter((b) => next.includes(`href="/articles/${b.slug}/"`)).map((b) => b.slug);
    assert.equal(linked.length, 2);
    assert.ok(!linked.includes(a.slug));
    if (a.relatedSlugs) assert.deepEqual(new Set(linked), new Set(a.relatedSlugs));
    assert.ok(sitemap.includes(`<loc>${url}</loc>`));
    if (a.archived) {
      const original = read(`src/content/article-bodies/${a.slug}.html`);
      assert.ok(html.includes(original));
      assert.ok(html.includes("Archived article:"));
      assert.ok(html.includes(`href="${escape(a.originalUrl)}"`));
      assert.ok(html.includes(`datetime="${a.originalDate}"`));
      assert.ok(html.includes(`datetime="${a.publishedDate}"`));
      assert.equal(json.isBasedOn,a.originalUrl);
      for (const filename of a.archiveImages) {
        assert.ok(original.includes(`src="/articles/${a.slug}/${filename}"`));
        assert.ok(readFileSync(join(root,"public","articles",a.slug,filename)).length>0);
      }
    } else {
      assert.ok(html.includes(`<p class="intro">${escape(a.intro)}</p>`));
      for (const [i, s] of a.sections.entries()) {
        const section = html.split(`<section aria-labelledby="section-${i+1}">`)[1].split("</section>")[0];
        assert.ok(section.includes(escape(s.heading)));
        for (const paragraph of s.paragraphs) assert.ok(section.includes(`<p>${escape(paragraph)}</p>`));
        if (s.image) {
          assert.ok(section.indexOf("<figure>") > section.lastIndexOf("</p>"));
          assert.ok(section.includes(`alt="${escape(s.alt)}"`));
        }
        if (s.code) {
          assert.ok(section.includes(`<pre><code>${escape(s.code)}</code></pre>`));
          assert.ok(section.includes(escape(s.codeCaption)));
        }
      }
      for (const [label, url] of a.sources) assert.ok(html.includes(`href="${escape(url)}">${escape(label)}</a>`));
    }
  }
  for (const [, file] of read("public/articles/articles.css").matchAll(/url\("(\/fonts\/[^"]+)"\)/g)) assert.ok(readFileSync(join(root, "public", file)).length > 0);
  const robots=read("public/robots.txt");
  assert.ok(robots.includes(`Sitemap: ${site}/sitemap.xml`));
  for(const bot of ["Googlebot","Bingbot","OAI-SearchBot"])assert.ok(robots.includes(`User-agent: ${bot}\nAllow: /`));
  generate("preview");
  assert.equal(read("public/analytics.js"), "// Analytics disabled outside production.\n");
  assert.ok(read("public/articles/index.html").includes('content="noindex,follow"'));
  for (const a of articles) assert.ok(read(articlePath(a)).includes('content="noindex,follow"'));
  console.log("All seven article checks passed: original content, image placement, links, metadata, dates, sitemap, robots, and preview noindex.");
} finally {
  generate(process.env.VERCEL_ENV || "production");
}
