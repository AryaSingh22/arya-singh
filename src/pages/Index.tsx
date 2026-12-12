import { Atmosphere } from "@/components/x/Atmosphere";
import { Hero } from "@/components/x/Hero";
import { Nav } from "@/components/x/Nav";
import { SmoothScroll } from "@/components/x/SmoothScroll";
import { About, Built, Contact, Stack, Upstream, Work } from "@/components/x/Sections";

const Index = () => (
  <div className="relative isolate min-h-dvh overflow-x-clip">
    <a
      href="#upstream"
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-16 focus:z-[90] focus:rounded focus:bg-bone focus:px-3 focus:py-2 focus:text-void"
    >
      Skip to content
    </a>
    <Atmosphere />
    <SmoothScroll />
    <Nav />
    <main>
      <Hero />
      <Upstream />
      <Work />
      <Built />
      <About />
      <Stack />
    </main>
    <Contact />
  </div>
);

export default Index;
