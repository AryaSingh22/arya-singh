import { useState } from "react";
import { Hero } from "@/components/x/Hero";
import { Loader } from "@/components/x/Loader";
import { Nav } from "@/components/x/Nav";
import { SmoothScroll } from "@/components/x/SmoothScroll";
import { About, Built, Contact, NowStrip, Stack, UpstreamSection, Work } from "@/components/x/Sections";

function skipIntro() {
  try {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
    if (sessionStorage.getItem("intro")) return true;
    sessionStorage.setItem("intro", "1");
  } catch {
    /* storage blocked: just play it */
  }
  return false;
}

const Index = () => {
  const [skip] = useState(skipIntro);
  const [ready, setReady] = useState(skip);
  return (
    <div className="grain relative min-h-dvh overflow-x-clip">
      <a
        href="#about"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-24 focus:z-[90] focus:rounded focus:bg-signal focus:px-3 focus:py-2 focus:text-void"
      >
        Skip to content
      </a>
      <SmoothScroll />
      {!skip && <Loader onDone={() => setReady(true)} />}
      <Nav />
      <main>
        <Hero ready={ready} />
        <About />
        <NowStrip />
        <UpstreamSection />
        <Built />
        <Work />
        <Stack />
      </main>
      <Contact />
    </div>
  );
};

export default Index;
