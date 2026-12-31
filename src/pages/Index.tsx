import { useState } from "react";
import { ArticlesPanel } from "@/components/x/ArticlesPanel";
import { CaseStudy } from "@/components/x/CaseStudy";
import { Contact } from "@/components/x/Contact";
import { Dragon } from "@/components/x/Dragon";
import { Header } from "@/components/x/Header";
import { Hero } from "@/components/x/Hero";
import { Approach, JobPanel, ListPanel, ProjectPanel, PullRequests, Row, SectionTitle, Tools } from "@/components/x/modules";
import { SmoothScroll } from "@/components/x/SmoothScroll";
import { StageContext, useStage } from "@/components/x/useStage";
import { firstTrial } from "@/content/cases";
import { approach, now, projects, work } from "@/content/site";

const pausedKey = "dragon-paused";
function wasPaused() {
  try {
    return localStorage.getItem(pausedKey) === "yes";
  } catch {
    return false;
  }
}

const Index = () => {
  const [trial, setTrial] = useState(firstTrial);
  const [playing, setPlaying] = useState(() => !wasPaused());
  const stage = useStage(!trial.fixed, trial.run, playing);
  const [job, ...jobs] = work, [first, second, ...others] = projects;

  const play = (on: boolean) => {
    setPlaying(on);
    try {
      localStorage.setItem(pausedKey, on ? "no" : "yes");
    } catch { /* Private windows may refuse. The choice still holds for this visit. */ }
  };

  return (
    <StageContext.Provider value={{ stage, playing }}>
      <div className="relative overflow-x-clip">
        <a href="#fixes" className="sr-only z-10 bg-gold px-4 py-3 font-bold text-ink focus:not-sr-only focus:absolute focus:left-4 focus:top-4">Skip to content</a>
        <SmoothScroll />
        <Header playing={playing} onPlay={play} />

        <main>
          <div className="relative">
            <Dragon scene="hero" eager calm={trial.fixed}
              stills={[{ src: "/dragon/hero-storm.webp", small: "/dragon/hero-storm-1200.webp" }]}
              calmStill={{ src: "/dragon/hero-calm.webp", small: "/dragon/hero-calm-1200.webp" }} />
            <div className="wrap stack">
              <Hero />
              <CaseStudy trial={trial} onTry={(id, fixed) => setTrial(({ run }) => ({ id, fixed, run: run + 1 }))} />
              <Row>
                <PullRequests span={7} min={520} count={6} />
                <ListPanel span={4} min={300} title="Right now" items={now} />
              </Row>

              <SectionTitle id="work">Work</SectionTitle>
              <Row>
                <JobPanel span={6} min={460} job={job} current />
                {jobs.map((past) => <JobPanel key={past.org} span={3} min={280} job={past} />)}
              </Row>
            </div>
          </div>

          <Dragon scene="band" stills={[{ src: "/dragon/band-back.webp" }, { src: "/dragon/band-front.webp", className: "front" }]} />

          <div className="wrap stack">
            <SectionTitle id="projects" className="">Projects</SectionTitle>
            <Row>
              <ProjectPanel span={7} min={480} project={first} large />
              <ProjectPanel span={4} min={320} project={second} />
            </Row>
            <Row>
              {others.map((project, i) => <ProjectPanel key={project.name} project={project} tone={i % 2 ? "paper" : "tint"} />)}
            </Row>
            <Row>
              <Approach span={6} min={460} text={approach} />
              <Tools span={6} min={460} />
            </Row>

            <SectionTitle id="articles">Articles</SectionTitle>
            <Row><ArticlesPanel /></Row>
          </div>
        </main>
        <Contact />
      </div>
    </StageContext.Provider>
  );
};

export default Index;
