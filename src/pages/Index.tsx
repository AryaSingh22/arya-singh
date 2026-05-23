import Navigation from '@/components/Portfolio/Navigation';
import ThreeDHero from '@/components/Portfolio/ThreeDHero';
import AboutSection from '@/components/Portfolio/AboutSection';
import ProjectsSection from '@/components/Portfolio/ProjectsSection';
import GasOptimizationLab from '@/components/Portfolio/GasOptimizationLab';
import TechStackSection from '@/components/Portfolio/TechStackSection';
import ExperienceSection from '@/components/Portfolio/ExperienceSection';
import ContactSection from '@/components/Portfolio/ContactSection';
import Footer from '@/components/Portfolio/Footer';

const Index = () => {
  return (
    <div className="min-h-screen bg-neutral-950">
      <Navigation />
      <main>
        <section id="hero">
          <ThreeDHero
            title="Arya Singh"
            subtitle="EVM Smart Contract Architect"
            description="Specializing in raw Solidity engineering, hyper gas-optimized EVM memory compilation, and rigorous automated security testing protocols. Deployed across DeFi protocols, decentralized exchanges, and paymaster account abstractions."
          />
        </section>
        <AboutSection />
        <ExperienceSection />
        <ProjectsSection />
        <GasOptimizationLab />
        <TechStackSection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
