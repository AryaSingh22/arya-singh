import articles from "@/content/articles.json";
import { Panel } from "./modules";

export function ArticlesPanel() {
  const article = articles[0];
  if (!article) return null;
  const href = `/articles/${article.slug}/`;
  return (
    <Panel tone="paper" min={280}>
      <div className="grid items-center gap-5 md:grid-cols-[minmax(180px,1fr)_2fr]">
        <img src={`${href}cover.png`} alt={article.coverAlt} width={1400} height={650} loading="lazy" decoding="async" className="w-full ring-2 ring-ink" />
        <div className="min-w-0">
          <p className="font-mono text-sm text-mute">Latest article</p>
          <h3 className="mt-2 text-balance font-display text-[24px] leading-[1.25] sm:text-[30px]">
            <a href={href} className="underline-offset-4 hover:underline">{article.title}</a>
          </h3>
          <p className="mt-3 max-w-[65ch] text-pretty">{article.seo_description}</p>
          <div className="mt-2 flex flex-wrap gap-x-6">
            <a href={href} className="text-link">Read article</a>
            <a href="/articles/" className="text-link">All articles</a>
          </div>
        </div>
      </div>
    </Panel>
  );
}
