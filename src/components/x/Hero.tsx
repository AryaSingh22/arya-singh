import { profile } from "@/content/site";

export function Hero() {
  const [first, last] = profile.name.split(" ");
  return (
    <section id="top" aria-labelledby="name" className="hero">
      <h1 id="name" className="mb-[0.13em] font-display text-[clamp(64px,10.6vw,152px)] leading-[0.94] tracking-[-0.02em]">{first}<br />{last}</h1>
      <p className="text-xl font-bold text-gold">{profile.role}</p>
      <p className="max-w-[24em] text-pretty text-[clamp(21px,1.8vw,26px)] font-medium leading-[1.4]">{profile.headline}</p>
      <div className="flex flex-wrap items-center gap-3">
        <a href="#contact" className="call min-h-[52px] px-5 sm:px-[26px]">Work with me</a>
        <a href="#open-source" className="call-quiet min-h-[52px] px-5">See merged fixes</a>
      </div>
      <div className="flex flex-wrap items-center gap-x-6">
        <span>{profile.openTo}</span>
        {profile.links.slice(0, 2).map(({ label, href }) => <a key={label} href={href} target="_blank" rel="noreferrer" className="text-link">{label}</a>)}
      </div>
    </section>
  );
}
