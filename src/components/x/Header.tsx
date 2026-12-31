import { Pause, Play } from "lucide-react";
import { profile } from "@/content/site";

const links = [["open-source", "Open source"], ["work", "Work"], ["projects", "Projects"], ["articles", "Articles"], ["contact", "Contact"]];

export function Header({ playing, onPlay }: { playing: boolean; onPlay: (on: boolean) => void }) {
  const Icon = playing ? Pause : Play;
  return (
    <header className="relative z-[3] bg-night">
      <div className="wrap flex flex-wrap items-center gap-x-6 py-2.5">
        <a href="#top" className="mr-auto flex min-h-11 items-center font-display text-lg no-underline">{profile.name}</a>
        <nav aria-label="Main" className="order-last flex w-full justify-between gap-x-2 text-[clamp(13px,3.85vw,15px)] sm:order-none sm:w-auto sm:gap-x-6 sm:text-[17px]">
          {links.map(([id, label]) => (
            <a key={id} href={`#${id}`} className="flex min-h-11 items-center whitespace-nowrap font-medium underline-offset-4 hover:underline">{label}</a>
          ))}
        </nav>
        <button type="button" onClick={() => onPlay(!playing)} aria-label={playing ? "Pause the dragon" : "Play the dragon"}
          title={playing ? "Pause the dragon" : "Play the dragon"} className="-mr-3.5 grid h-11 w-11 place-items-center hover:text-gold">
          <Icon size={18} aria-hidden />
        </button>
      </div>
    </header>
  );
}
