import { useInView } from 'react-intersection-observer';
import {
  SiReact,
  SiNodedotjs,
  SiTypescript,
  SiPython,
  SiSolidity,
  SiEthereum,
  SiNextdotjs,
  SiTailwindcss,
  SiDocker
} from 'react-icons/si';
import { CircularStats } from './StatsGraph';

const techStacks = [
  {
    category: 'EVM Languages',
    technologies: [
      { name: 'Solidity', icon: SiSolidity, color: 'text-amber-500' },
      { name: 'JavaScript', icon: SiReact, color: 'text-yellow-500' },
      { name: 'TypeScript', icon: SiTypescript, color: 'text-blue-500' },
      { name: 'Python', icon: SiPython, color: 'text-green-500' },
    ]
  },
  {
    category: 'Compiler & Auditing Tools',
    technologies: [
      { name: 'Hardhat', icon: SiEthereum, color: 'text-amber-600' },
      { name: 'Foundry', icon: SiSolidity, color: 'text-amber-400' },
      { name: 'Slither', icon: SiSolidity, color: 'text-red-500' },
      { name: 'OpenZeppelin', icon: SiEthereum, color: 'text-emerald-500' },
    ]
  },
  {
    category: 'DApp & Web Frameworks',
    technologies: [
      { name: 'React.js', icon: SiReact, color: 'text-cyan-500' },
      { name: 'Next.js', icon: SiNextdotjs, color: 'text-white' },
      { name: 'Tailwind CSS', icon: SiTailwindcss, color: 'text-teal-400' },
      { name: 'Ethers.js', icon: SiEthereum, color: 'text-purple-500' },
    ]
  },
  {
    category: 'Environments',
    technologies: [
      { name: 'Ethereum', icon: SiEthereum, color: 'text-indigo-400' },
      { name: 'Polygon', icon: SiEthereum, color: 'text-purple-400' },
      { name: 'IPFS / Node', icon: SiNodedotjs, color: 'text-green-500' },
      { name: 'Docker Nodes', icon: SiDocker, color: 'text-blue-400' },
    ]
  }
];

const proficiencyStats = [
  { name: 'Solidity & EVM', value: 95, color: '#f59e0b' },      // Forge Amber
  { name: 'Smart Contracts', value: 92, color: '#fbbf24' },     // Solder Gold
  { name: 'Web3 / DeFi', value: 88, color: '#10b981' },         // Verified Emerald
  { name: 'React & Next.js', value: 90, color: '#6b7280' },     // Raw Slate
];

export default function TechStackSection() {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  return (
    <section id="tech-stack" className="py-24 bg-neutral-950 border-t border-border relative">
      {/* Blueprint grid overlay */}
      <div className="absolute inset-0 bg-neutral-950 opacity-30 mix-blend-overlay"
        style={{
          backgroundImage: 'radial-gradient(hsl(38 95% 50% / 0.04) 1px, transparent 0)',
          backgroundSize: '24px 24px'
        }}
      />

      <div className="container mx-auto px-6 relative z-10">
        <div ref={ref} className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-6">
              COMPILER <span className="text-forge">TECHNICAL STACK</span>
            </h2>
            <div className="w-24 h-[2px] bg-amber-500 mx-auto rounded-full mb-6"></div>
            <p className="text-slate-300 text-lg max-w-2xl mx-auto">
              The languages, smart contract compilation systems, and front-end integration adapters I use to build complete on-chain solutions.
            </p>
          </div>

          {/* Proficiency Stats circular gauges */}
          <div className="mb-20">
            <CircularStats stats={proficiencyStats} />
          </div>

          {/* Group categories grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {techStacks.map((stack, stackIndex) => (
              <div
                key={stack.category}
                className={`${inView ? 'animate-slide-up' : 'opacity-0'}`}
                style={{ animationDelay: `${stackIndex * 150}ms` }}
              >
                <div className="card-blueprint p-6 h-full border-border bg-neutral-900/40 hover:shadow-glow-amber">
                  <h3 className="text-sm font-mono tracking-widest text-amber-500 mb-6 text-center font-bold">
                    {stack.category.toUpperCase()}
                  </h3>

                  <div className="space-y-4">
                    {stack.technologies.map((tech, techIndex) => (
                      <div
                        key={tech.name}
                        className="group flex items-center gap-4 p-3 bg-neutral-950/60 border border-border/80 rounded hover:border-amber-500/30 transition-all duration-300"
                        style={{
                          animationDelay: `${(stackIndex * stack.technologies.length + techIndex) * 100}ms`
                        }}
                      >
                        <div className="relative">
                          <tech.icon
                            className={`w-6 h-6 ${tech.color} group-hover:scale-105 transition-transform duration-300`}
                          />
                        </div>
                        <span className="font-mono text-xs font-semibold text-slate-300 group-hover:text-white transition-colors">
                          {tech.name}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}