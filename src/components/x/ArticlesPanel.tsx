import articles from "@/content/articles.json";
import { Panel } from "./modules";

const formatDate = (value: string) => new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
}).format(new Date(value + "T00:00:00Z"));

export function ArticlesPanel() {
  return (
    <Panel span={4} min={300} tone="tint">
      <h2 id="articles" className="text-balance font-display text-[30px] leading-[1.15]">Articles</h2>
      <ul className="min-w-0">
        {articles.map((article) => {
          const date = article.originalDate || article.publishedDate;
          return (
            <li key={article.slug} className="border-t-2 border-ink pb-4 pt-3 lg:grid lg:grid-cols-[80px_minmax(0,1fr)] lg:gap-3 lg:py-5 xl:grid-cols-[104px_minmax(0,1fr)] xl:gap-4">
              <img
                src={`/articles/${article.slug}/${article.cover}`}
                alt=""
                loading="lazy"
                decoding="async"
                className="hidden aspect-video w-full self-start border border-ink bg-paper object-contain lg:block lg:mt-1"
              />
              <div className="min-w-0">
                {date && <time dateTime={date} className="font-mono text-xs text-mute">{formatDate(date)}</time>}
                <h3 className="mt-1 text-pretty text-lg font-bold leading-[1.3]">
                  <a href={`/articles/${article.slug}/`} className="underline decoration-1 underline-offset-4 hover:decoration-2 lg:no-underline lg:hover:underline lg:focus-visible:underline">{article.title} <span aria-hidden="true">↗</span></a>
                </h3>
                <p className="mt-1.5 text-sm leading-[1.45] text-mute">{article.summary}</p>
              </div>
            </li>
          );
        })}
      </ul>
      <a href="/articles/" className="text-link mt-auto">All articles</a>
    </Panel>
  );
}
