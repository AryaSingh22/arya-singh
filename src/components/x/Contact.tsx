import { useEffect, useState } from "react";
import { enquiries, profile } from "@/content/site";
import { Dragon } from "./Dragon";

const mailto = (subject: string, body: string) =>
  `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\n/g, "\r\n"))}`;

/** For anyone whose browser doesn't open an email app. */
function CopyEmail() {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), 2500);
    return () => clearTimeout(timer);
  }, [state]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setState("copied");
    } catch {
      setState("failed");
    }
  };
  return (
    <button type="button" className="text-link" onClick={copy}>
      <span aria-live="polite">{state === "copied" ? "Copied" : state === "failed" ? "Couldn’t copy, select it instead" : "Copy address"}</span>
    </button>
  );
}

export function Contact() {
  return (
    <footer id="contact" aria-labelledby="contact-title" className="relative mt-3.5">
      <Dragon scene="contact" stills={[{ src: "/dragon/contact.webp", small: "/dragon/contact-1200.webp" }]} />
      <div className="wrap contact">
        <h2 id="contact-title" className="font-display text-[clamp(38px,4.6vw,66px)] leading-[1.05] tracking-[-0.01em]">Something<br />crashing?</h2>
        <p className="max-w-[24em] text-pretty text-[clamp(19px,1.6vw,22px)] font-medium leading-[1.45]">Tell me what you’re building or who you’re looking for. Email reaches me directly.</p>
        <div className="flex w-full max-w-[660px] flex-wrap gap-3.5">
          {enquiries.map(({ title, text, action, subject, body }) => (
            <section key={title} className="panel panel-paper !gap-3 [--min:270px]">
              <h3 className="text-balance font-display text-2xl leading-[1.15]">{title}</h3>
              <p className="text-pretty">{text}</p>
              <a href={mailto(subject, body)} className="call mt-auto min-h-[52px] justify-center px-4 text-center hover:!bg-ink hover:!text-paper">{action}</a>
            </section>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-x-6">
          <a href={`mailto:${profile.email}`} className="text-link text-lg [overflow-wrap:anywhere]">{profile.email}</a>
          <CopyEmail />
        </div>
        <div className="flex flex-wrap gap-x-7">
          {profile.links.map(({ label, href }) => <a key={label} href={href} target="_blank" rel="noreferrer" className="text-link">{label}</a>)}
        </div>
      </div>
    </footer>
  );
}
