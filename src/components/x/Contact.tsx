import { profile } from "@/content/site";
import { Dragon } from "./Dragon";

export function Contact() {
  return (
    <footer id="contact" aria-labelledby="contact-title" className="relative mt-3.5">
      <Dragon scene="contact" stills={[{ src: "/dragon/contact.webp", small: "/dragon/contact-1200.webp" }]} />
      <div className="wrap contact">
        <h2 id="contact-title" className="font-display text-[clamp(38px,4.6vw,66px)] leading-[1.05] tracking-[-0.01em]">Something<br />crashing?</h2>
        <p className="max-w-[21em] text-balance text-[22px] font-medium leading-[1.45]">Working on a chain, a protocol or something with cryptography in it? I’d like to hear about it.</p>
        <a href={`mailto:${profile.email}`} className="call min-h-[60px] px-[26px] py-2 text-xl [overflow-wrap:anywhere]">{profile.email}</a>
        <div className="flex flex-wrap gap-x-7">
          {profile.links.map(({ label, href }) => <a key={label} href={href} target="_blank" rel="noreferrer" className="text-link">{label}</a>)}
        </div>
      </div>
    </footer>
  );
}
