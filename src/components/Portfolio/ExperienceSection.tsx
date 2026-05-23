import { useEffect, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import { Card } from '@/components/ui/card';
import { Calendar, Hash, Zap, Cpu } from 'lucide-react';

const experiences = [
  {
    id: 1,
    title: 'Blockchain Intern',
    company: 'KrizPay',
    location: 'Remote',
    period: 'Sep 2025 – Present',
    blockHeight: '24,902',
    txHash: '0x8f2c9e7a...b4d1',
    gasUsed: '21,000 (Gasless MVP)',
    type: 'Internship',
    description: 'Developed the complete MVP for KrizPay\'s fiat-to-crypto off-ramp with instant payment settlement solutions.',
    achievements: [
      'Built raw Solidity smart contracts for off-ramping, achieving minimal runtime gas profiles.',
      'Developed stablecoin-to-INR conversion flows with secure, decentralized state-machine safeguards.',
      'Implemented front-end Web3 interaction adapters using Ethers.js and React hooks for clean payment experiences.'
    ],
    technologies: ['Solidity', 'Web3.js', 'Ethers.js', 'React.js', 'Payment APIs', 'Hardhat']
  },
  {
    id: 2,
    title: 'Blockchain Developer',
    company: 'Celestial Edge',
    location: 'Remote',
    period: 'Jul 2025 – Sep 2025',
    blockHeight: '23,412',
    txHash: '0x3a4b7f1d...9e8c',
    gasUsed: '1,420,500 (DEX Deployment)',
    type: 'Part-time',
    description: 'Designed and deployed the core smart contract layers for a decentralized exchange (DEX).',
    achievements: [
      'Engineered core AMM liquidity pool logic from scratch with absolute reentrancy protection.',
      'Designed custom gas-efficient mathematical libraries for token swaps, reducing deployment overhead by 18%.',
      'Deployed multi-chain smart contracts with Hardhat and audited interactions using Slither static analysis.'
    ],
    technologies: ['Solidity', 'Hardhat', 'AMM', 'DeFi Math', 'Slither', 'OpenZeppelin']
  },
  {
    id: 3,
    title: 'Computer Science & Engineering',
    company: 'IIIT Bhubaneswar',
    location: 'Bhubaneswar, India',
    period: '2022 - 2026',
    blockHeight: '18,244',
    txHash: '0x1c8d5a2f...3e0a',
    gasUsed: '0 (Genesis Block)',
    type: 'Education',
    description: 'Pursuing B.Tech in Computer Science and Engineering (CGPA: 8.2/10), specializing in smart contract compiler structures and algorithmic security.',
    achievements: [
      'Excelled in smart contract security courses, data structures, and distributed operating networks.',
      'Won local college blockchain hackathons for gas-optimized decentralized voting contracts.',
      'Conducted independent research on zero-knowledge execution scaling layers.'
    ],
    technologies: ['Solidity', 'JavaScript', 'Python', 'C++', 'Data Structures', 'Cryptography']
  }
];

function OnChainBlockCard({ exp, index }: { exp: typeof experiences[0], index: number }) {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1
  });
  const [confirmations, setConfirmations] = useState(0);

  useEffect(() => {
    if (inView) {
      let current = 0;
      const interval = setInterval(() => {
        if (current < 6) {
          current++;
          setConfirmations(current);
        } else {
          clearInterval(interval);
        }
      }, 120);
      return () => clearInterval(interval);
    }
  }, [inView]);

  return (
    <div
      ref={ref}
      className={`relative grid md:grid-cols-12 gap-8 items-start ${
        inView ? 'animate-slide-up' : 'opacity-0'
      }`}
      style={{ animationDelay: `${index * 150}ms` }}
    >
      {/* Sidebar Technical Block Hash (Desktop) */}
      <div className="hidden md:flex md:col-span-3 flex-col items-end gap-2 text-right pt-2 select-none">
        <span className="font-mono text-xs text-amber-500/80 font-bold block">
          BLOCK #{exp.blockHeight}
        </span>
        <span className="font-mono text-[10px] text-muted-foreground block truncate max-w-full">
          {exp.txHash}
        </span>
        <span className="text-[10px] bg-neutral-900 border border-border px-2 py-0.5 rounded font-mono text-slate-400">
          GAS: {exp.gasUsed}
        </span>
      </div>

      {/* Center Timeline Indicator */}
      <div className="absolute left-4 md:left-auto md:col-span-1 flex flex-col items-center justify-start h-full pt-2">
        <div className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors duration-500 ${
          confirmations >= 6 
            ? 'border-emerald-500 bg-emerald-950/40 text-emerald-400 shadow-glow-emerald' 
            : 'border-amber-500/60 bg-amber-950/20 text-amber-400'
        }`}>
          {confirmations >= 6 ? '✓' : confirmations}
        </div>
        <div className="w-[1px] flex-1 bg-dashed border-l border-dashed border-border/80 my-4 min-h-[120px]" />
      </div>

      {/* Main Ledger card details */}
      <div className="ml-12 md:ml-0 md:col-span-8">
        <Card className="card-blueprint p-6 md:p-8 hover:shadow-glow-amber transition-all duration-500">
          
          {/* Mobile Metadata tags */}
          <div className="md:hidden flex flex-wrap gap-2.5 mb-4 select-none">
            <span className="text-[10px] font-mono font-bold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
              BLOCK #{exp.blockHeight}
            </span>
            <span className="text-[10px] font-mono text-slate-400 bg-neutral-900 px-2 py-0.5 rounded border border-border">
              GAS: {exp.gasUsed}
            </span>
          </div>

          {/* Header */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2 mb-2.5">
                <span className="badge-verified font-mono">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse-subtle" />
                  {confirmations >= 6 ? '6+ Confirmations (Verified)' : `Indexing (${confirmations}/6)`}
                </span>
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {exp.period}
                </span>
              </div>
              <h3 className="text-xl md:text-2xl font-bold text-white">
                {exp.title}
              </h3>
              <span className="text-amber-500/90 font-semibold text-sm">
                {exp.company} — <span className="text-muted-foreground font-normal">{exp.location}</span>
              </span>
            </div>
            <span className="self-start lg:self-center px-3 py-1 rounded text-xs font-mono bg-neutral-950 border border-border text-slate-400">
              {exp.type.toUpperCase()}
            </span>
          </div>

          {/* Description */}
          <p className="text-slate-300 text-sm md:text-base leading-relaxed mb-6 text-left">
            {exp.description}
          </p>

          {/* Key Achievements */}
          <div className="mb-6 text-left">
            <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-amber-500" />
              DEPLOYMENT LOGS
            </h4>
            <ul className="space-y-3">
              {exp.achievements.map((achievement, i) => (
                <li key={i} className="text-slate-300 text-xs md:text-sm flex items-start gap-2.5">
                  <span className="text-amber-500 font-mono mt-0.5">▷</span>
                  <span>{achievement}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Technologies */}
          <div className="text-left border-t border-border/50 pt-5">
            <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-emerald-500" />
              STACK INTEGRATIONS
            </h4>
            <div className="flex flex-wrap gap-2">
              {exp.technologies.map((tech) => (
                <span
                  key={tech}
                  className="px-3 py-1 text-xs font-mono font-semibold rounded bg-neutral-950 border border-border text-slate-300 hover:border-amber-500/30 transition-colors"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

        </Card>
      </div>
    </div>
  );
}

export default function ExperienceSection() {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  return (
    <section id="experience" className="py-24 bg-neutral-950 border-t border-border relative">
      <div className="container mx-auto px-6">
        <div ref={ref} className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-6">
              ON-CHAIN <span className="text-forge">LEDGER TIMELINE</span>
            </h2>
            <div className="w-24 h-[2px] bg-amber-500 mx-auto rounded-full mb-6"></div>
            <p className="text-slate-300 text-lg max-w-2xl mx-auto">
              My engineering journey indexed as verified transactions. Scroll through blocks to watch EVM consensus and status audits.
            </p>
          </div>

          {/* Timeline Wrapper */}
          <div className="relative space-y-16">
            {experiences.map((exp, index) => (
              <OnChainBlockCard key={exp.id} exp={exp} index={index} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}