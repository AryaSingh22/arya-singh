import { useState } from "react";
import { featured, prUrl, upstream, type Contribution, type Upstream } from "@/content/site";
import { Panel, Row, SectionTitle, TextLink, Title } from "./modules";

const merged = upstream.filter(({ status }) => status === "merged");
const projects = new Set(merged.map(({ repo }) => repo)).size;
const isFeatured = ({ repo, pr }: Upstream) => featured.some(({ prs }) => prs.some((one) => one.repo === repo && one.pr === pr));
const alsoMerged = merged.filter((request) => !isFeatured(request));
const inReview = upstream.filter(({ status }) => status === "open");

/** What a maintainer said, in a speech balloon pointing at their name. */
function Said({ quote, href, large }: { quote: NonNullable<Contribution["quote"]>; href: string; large?: boolean }) {
  return (
    <figure className="mt-auto pt-2">
      <blockquote className={`border-2 border-ink bg-white px-5 py-4 text-pretty font-bold leading-[1.35] ${large ? "text-[22px] sm:text-[26px]" : "text-xl"}`}>
        “{quote.text}”
      </blockquote>
      <svg aria-hidden viewBox="0 0 34 20" className="relative -mt-0.5 ml-7 block h-5 w-[34px]">
        <path d="M1 0L5 18L31 0" fill="#fff" stroke="hsl(var(--ink))" strokeWidth="2" strokeLinejoin="round" />
        <path d="M2.4 0H28.4" stroke="#fff" strokeWidth="4" />
      </svg>
      <figcaption>
        <a href={href} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1 font-bold underline decoration-1 underline-offset-4 hover:decoration-[3px]">{quote.by}</a>, who {quote.role}
      </figcaption>
    </figure>
  );
}

function FeaturedPanel({ work, large, ...size }: { work: Contribution; large?: boolean; span?: number; min?: number }) {
  const { prs, merged: when, title, what, result, resultLinks, quote, approved } = work;
  return (
    <Panel {...size} tone={large ? "paper" : "tint"}>
      <div>
        <p className="flex items-center gap-x-4">
          <span className="status" data-status="merged">Merged</span>
          <span className="font-mono text-sm text-mute">{when}</span>
        </p>
        <p className="-mb-2 mt-1 flex flex-wrap gap-x-5">
          {prs.map((one) => (
            <a key={one.pr} href={prUrl(one)} target="_blank" rel="noreferrer"
              className="inline-flex min-h-11 items-center font-mono text-sm font-medium underline underline-offset-[3px] [overflow-wrap:anywhere] hover:decoration-2">{one.repo} #{one.pr}</a>
          ))}
        </p>
      </div>
      <h3 className={`text-balance font-display leading-[1.15] ${large ? "text-[28px] sm:text-[34px]" : "text-[26px]"}`}>{title}</h3>
      <p className={`max-w-[56ch] text-pretty ${large ? "text-lg" : ""}`}>{what}</p>
      <div className="border-t-2 border-ink pt-3">
        <h4 className="font-bold">Result</h4>
        <p className="max-w-[56ch] text-pretty">
          {result}
          {resultLinks?.map(({ label, href }) => (
            <a key={href} href={href} target="_blank" rel="noreferrer" className="ml-2 inline-block py-1 font-mono text-sm font-medium underline underline-offset-[3px] hover:decoration-2">{label}</a>
          ))}
        </p>
      </div>
      {quote && <Said quote={quote} href={prUrl(prs[0])} large={large} />}
      {approved && <p className="mt-auto pt-2 font-bold">{approved}</p>}
    </Panel>
  );
}

const short = 4;

/** A few pull requests, with a button for the rest. */
function Requests({ title, requests, search, ...size }: { title: string; requests: Upstream[]; search: string; span?: number; min?: number }) {
  const [all, setAll] = useState(false);
  const more = requests.length - short;
  return (
    <Panel {...size}>
      <Title>{title}</Title>
      <table className="requests" aria-label={title}>
        <thead><tr><th scope="col">Pull request</th><th scope="col">What it does</th></tr></thead>
        <tbody>
          {(all ? requests : requests.slice(0, short)).map((request) => (
            <tr key={request.repo + request.pr}>
              <th scope="row"><a href={prUrl(request)} target="_blank" rel="noreferrer">{request.repo} #{request.pr}</a></th>
              <td>{request.what}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-auto flex flex-wrap gap-x-6">
        {more > 0 && (
          <button type="button" className="text-link" aria-expanded={all} onClick={() => setAll(!all)}>{all ? "Show fewer" : `Show ${more} more`}</button>
        )}
        <TextLink href={`https://github.com/search?q=${encodeURIComponent(`author:AryaSingh22 type:pr -user:AryaSingh22 ${search}`)}&type=pullrequests`} label={`${title}, on GitHub`}>See all on GitHub</TextLink>
      </div>
    </Panel>
  );
}

/** Merged work first, with what changed and what the maintainers said. Then the shorter lists. */
export function OpenSource() {
  const [first, second, ...others] = featured;
  return (
    <>
      <SectionTitle id="open-source" intro={`${merged.length} of my pull requests are merged, across ${projects} projects. These are the ones I’d show you first.`}>Open source</SectionTitle>
      <Row>
        <FeaturedPanel span={6} min={460} work={first} large />
        <FeaturedPanel span={6} min={460} work={second} large />
      </Row>
      <Row>
        {others.map((work) => <FeaturedPanel key={work.title} span={4} min={330} work={work} />)}
      </Row>
      <Row>
        <Requests span={6} min={460} title="Also merged" requests={alsoMerged} search="is:merged" />
        <Requests span={6} min={460} title="In review" requests={inReview} search="is:open" />
      </Row>
    </>
  );
}
