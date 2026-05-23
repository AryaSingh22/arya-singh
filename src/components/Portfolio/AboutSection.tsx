import { useInView } from 'react-intersection-observer';
import { Code, Database, Globe, Zap, GraduationCap } from 'lucide-react';
import { Card } from '@/components/ui/card';

const skills = [
  { name: 'Smart Contract Development', level: 95, icon: Code, color: 'text-amber-500' },
  { name: 'Gas Optimization', level: 92, icon: Database, color: 'text-amber-400' },
  { name: 'DeFi Protocols', level: 90, icon: Zap, color: 'text-emerald-500' },
  { name: 'Frontend Web3 (React/Next)', level: 88, icon: Globe, color: 'text-slate-400' },
];

export default function AboutSection() {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  return (
    <section id="about" className="py-24 bg-neutral-950 border-t border-border relative">
      {/* Blueprint grid overlay in background */}
      <div className="absolute inset-0 bg-neutral-950 opacity-30 mix-blend-overlay"
        style={{
          backgroundImage: 'radial-gradient(hsl(38 95% 50% / 0.04) 1px, transparent 0)',
          backgroundSize: '24px 24px'
        }}
      />

      <div className="container mx-auto px-6 relative z-10">
        <div ref={ref} className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-6">
              FOUNDRY <span className="text-forge">DEVELOPER CORE</span>
            </h2>
            <div className="w-24 h-[2px] bg-amber-500 mx-auto rounded-full"></div>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 items-stretch">
            {/* Bio info card */}
            <div className={`flex flex-col justify-between p-8 rounded-lg bg-neutral-900/30 border border-border/80 text-left hover:border-amber-500/20 transition-all duration-500 ${
              inView ? 'animate-slide-up' : 'opacity-0'
            }`}>
              <div>
                <h3 className="text-xl md:text-2xl font-bold text-white mb-4">
                  Solidity Engineer & Systems Architect
                </h3>
                <p className="text-slate-300 text-sm md:text-base leading-relaxed mb-6">
                  Currently pursuing a B.Tech in Computer Science at the **International Institute of Information
                  Technology (IIIT) Bhubaneswar** (2022-2026, CGPA: **8.2/10**). I specialize in compiling raw Solidity,
                  designing gas-optimized EVM memory patterns, and engineering zero-risk on-chain architectures.
                </p>
                <p className="text-slate-300 text-sm md:text-base leading-relaxed mb-8">
                  My stack spans decentralized exchanges (DEXs), automated market makers (AMMs), DAO voting contracts,
                  ERC-4337 account abstraction paymasters, secure flash loan systems, and off-ramping settlements.
                  I focus strictly on automated unit testing coverage, invariant auditing, and clean EVM implementations.
                </p>
              </div>

              <div>
                {/* Tech tags */}
                <h4 className="text-xs font-mono font-bold text-amber-500 mb-3 uppercase tracking-wider">
                  PRIMARY COMPILER LANGUAGES
                </h4>
                <div className="flex flex-wrap gap-2.5 select-none">
                  {['Solidity', 'TypeScript', 'JavaScript', 'Python', 'C++', 'Ethers.js', 'Hardhat', 'Foundry'].map((tech) => (
                    <span
                      key={tech}
                      className="px-3 py-1 text-xs font-mono font-semibold rounded bg-neutral-950 border border-border text-slate-300 hover:border-amber-500/20 transition-colors"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Skills & gauges panel */}
            <div className={`p-8 rounded-lg bg-neutral-900/30 border border-border/80 text-left hover:border-amber-500/20 transition-all duration-500 ${
              inView ? 'animate-slide-up [animation-delay:150ms]' : 'opacity-0'
            }`}>
              <h3 className="text-xl font-bold text-white mb-8">Consensus Audits & Security</h3>

              <div className="space-y-8">
                {skills.map((skill, index) => (
                  <div key={skill.name} className="group">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-neutral-950 border border-border rounded group-hover:border-amber-500/30 transition-colors">
                          <skill.icon className={`w-4 h-4 ${skill.color}`} />
                        </div>
                        <span className="font-mono text-xs font-bold text-slate-300">{skill.name}</span>
                      </div>
                      <span className="text-xs font-mono font-bold text-amber-500">{skill.level}%</span>
                    </div>

                    {/* Forge amber glowing progress bar */}
                    <div className="h-2 bg-neutral-950 border border-border rounded-full overflow-hidden relative">
                      <div
                        className="absolute top-0 bottom-0 left-0 bg-gradient-to-r from-amber-500 to-amber-600 rounded-full shadow-glow-amber transition-all duration-1000 ease-out"
                        style={{
                          width: inView ? `${skill.level}%` : '0%',
                          transitionDelay: `${index * 120}ms`
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Verified academic credentials section */}
              <div className="mt-8 pt-6 border-t border-border/60 flex items-start gap-4">
                <GraduationCap className="w-8 h-8 text-emerald-500 flex-shrink-0" />
                <div>
                  <span className="badge-verified mb-1 select-none font-mono text-[9px]">
                    ACADEMIC ACCREDITATION
                  </span>
                  <span className="text-xs font-bold text-white block">
                    B.Tech in Computer Science & Engineering
                  </span>
                  <span className="text-xs font-mono text-slate-400 block leading-relaxed mt-0.5">
                    IIIT Bhubaneswar (CGPA: 8.2/10) • Graduating 2026
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}