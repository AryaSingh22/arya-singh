import { profile } from "@/content/site";

export function Hero() {
  const [first, last] = profile.name.split(" ");
  return (
    <section id="top" aria-labelledby="name" className="hero">
      <h1 id="name" className="mb-[0.13em] font-display text-[clamp(64px,10.6vw,152px)] leading-[0.94] tracking-[-0.02em]">{first}<br />{last}</h1>
      <p className="text-xl font-bold text-gold">{profile.role}</p>
      <p className="max-w-[19em] text-pretty text-[clamp(22px,2vw,28px)] font-medium leading-[1.4]">{profile.headline}</p>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <a href={`mailto:${profile.email}`} className="call min-h-[52px] px-[26px]">Email me</a>
        <a href={profile.links[0].href} target="_blank" rel="noreferrer" className="text-link">{profile.links[0].label}</a>
        <span>Open to protocol roles</span>
      </div>
    </section>
  );
}
