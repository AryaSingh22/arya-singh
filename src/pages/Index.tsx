import { sections } from "@/content/site";
import { Sidebar } from "@/components/site/Sidebar";
import { useActiveSection } from "@/components/site/hooks";
import { About, Built, Colophon, Contact, Now, Stack, UpstreamSection, Work } from "@/components/site/Sections";

const ids = sections.map((s) => s.id);

const Index = () => {
  const active = useActiveSection(ids);
  return (
    <div className="grain min-h-dvh">
      <a
        href="#about"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded focus:bg-ink focus:px-3 focus:py-2 focus:text-paper"
      >
        Skip to content
      </a>
      <div className="mx-auto max-w-screen-xl px-6 md:px-12 lg:px-20">
        <div className="lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
          <div className="pt-16 lg:pt-0">
            <Sidebar active={active} />
          </div>
          <main className="pt-8 lg:pt-12">
            <About />
            <Now />
            <Work />
            <UpstreamSection />
            <Built />
            <Stack />
            <Contact />
            <Colophon />
          </main>
        </div>
      </div>
    </div>
  );
};

export default Index;
