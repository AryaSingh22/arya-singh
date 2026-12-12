import { useState } from "react";
import { Atmosphere } from "@/components/x/Atmosphere";
import { useReducedMotion } from "@/components/x/lib";
import { Hero } from "@/components/x/Hero";
import { Nav } from "@/components/x/Nav";
import { SmoothScroll } from "@/components/x/SmoothScroll";
import { About, Built, Contact, Stack, Upstream, Work } from "@/components/x/Sections";

// Respect the OS setting unless the visitor chooses a different setting here.
const motionKey = "portfolio:scene";

function scenePreference() {
  const query = new URLSearchParams(window.location.search).get("motion");
  if (query === "on" || query === "off") return query;
  try { return localStorage.getItem(motionKey); } catch { return null; }
}

const Index = () => {
  const [preference, setPreference] = useState(scenePreference);
  const reduced = useReducedMotion();
  const paused = preference === "off" || (preference !== "on" && reduced);

  function toggleMotion() {
    const next = paused ? "on" : "off";
    setPreference(next);
    try { localStorage.setItem(motionKey, next); } catch { /* Session-only choice. */ }
    const url = new URL(window.location.href);
    if (url.searchParams.has("motion")) {
      url.searchParams.delete("motion");
      history.replaceState(history.state, "", url);
    }
  }
  return (
    <div className="relative isolate min-h-dvh overflow-x-clip">
      <a
        href="#upstream"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-16 focus:z-[90] focus:rounded focus:bg-bone focus:px-3 focus:py-2 focus:text-void"
      >
        Skip to content
      </a>
      <Atmosphere paused={paused} />
      <SmoothScroll />
      <Nav paused={paused} toggleMotion={toggleMotion} />
      <main>
        <Hero paused={paused} />
        <Upstream />
        <Work />
        <Built />
        <About />
        <Stack />
      </main>
      <Contact />
    </div>
  );
};

export default Index;
