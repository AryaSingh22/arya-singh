import { useState } from "react";
import { Atmosphere } from "@/components/x/Atmosphere";
import { useReducedMotion } from "@/components/x/lib";
import { Hero } from "@/components/x/Hero";
import { Nav } from "@/components/x/Nav";
import { SmoothScroll } from "@/components/x/SmoothScroll";
import { About, Built, Contact, Stack, Upstream, Work } from "@/components/x/Sections";

const Index = () => {
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();
  return (
    <div className="relative isolate min-h-dvh overflow-x-clip">
      <a
        href="#upstream"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-16 focus:z-[90] focus:rounded focus:bg-bone focus:px-3 focus:py-2 focus:text-void"
      >
        Skip to content
      </a>
      <Atmosphere paused={paused || reduced} />
      <SmoothScroll />
      <Nav paused={paused} toggleMotion={reduced ? undefined : () => setPaused(!paused)} />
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
