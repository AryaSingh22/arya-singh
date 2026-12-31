import articles from "@/content/articles.json";
import { SectionTitle } from "./modules";

type Article = (typeof articles)[number];

const formatDate = (value: string) => new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
}).format(new Date(value + "T00:00:00Z"));

/** One article: its cover, its title and a line on what it covers. The whole panel is the link. */
function ArticleCard({ article, lead }: { article: Article; lead?: boolean }) {
  const { slug, title, summary, category, cover, coverWidth, coverHeight } = article;
  const date = article.originalDate || article.publishedDate;
  return (
    <article className={`article-card ${lead ? "lead" : ""}`}>
      <img src={`/articles/${slug}/${cover}`} alt="" width={coverWidth} height={coverHeight} loading="lazy" decoding="async" />
      <div className="flex min-w-0 flex-col gap-1.5">
        <p className="flex flex-wrap gap-x-4 font-mono text-[13px] text-mute">
          {date && <time dateTime={date}>{formatDate(date)}</time>}
          <span>{category}</span>
        </p>
        <h3 className={`text-pretty ${lead ? "font-display text-[24px] leading-[1.2] sm:text-[32px]" : "text-lg font-bold leading-[1.3]"}`}>
          <a href={`/articles/${slug}/`}>{title}</a>
        </h3>
        <p className={lead ? "text-lg" : "text-base leading-[1.45] text-mute"}>{summary}</p>
      </div>
    </article>
  );
}

/** The newest article large, the next four under it. */
export function Articles() {
  const [lead, ...others] = articles;
  return (
    <>
      <SectionTitle id="articles" intro="I write about AI security, cryptography and mathematics, and what they change for engineers.">Articles</SectionTitle>
      <div className="articles">
        <ArticleCard article={lead} lead />
        {others.slice(0, 4).map((article) => <ArticleCard key={article.slug} article={article} />)}
      </div>
      <a href="/articles/" className="text-link text-paper">All articles</a>
    </>
  );
}
