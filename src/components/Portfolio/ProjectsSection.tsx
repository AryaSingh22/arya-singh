import { useInView } from 'react-intersection-observer';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ExternalLink, Github, FileCheck, Gauge } from 'lucide-react';
import project1 from '@/assets/project-1.jpg';
import project2 from '@/assets/project-2.jpg';
import daoDashboard from '@/assets/dao-dashboard.png';

const projects = [
  {
    id: 1,
    title: 'SubZero Protocol – Gasless Payments',
    description: 'Built a multi-chain payment and subscription framework utilizing ERC-4337-based gasless transactions. Direct ERC-20 paymaster settlement reduces user friction to absolute zero.',
    image: project1,
    gasScore: 'Grade A+',
    auditStatus: 'SECURE (Slither Passed)',
    technologies: ['Solidity', 'ERC-4337', 'Paymasters', 'Account Abstraction', 'Hardhat'],
    liveUrl: 'https://github.com/AryaSingh22',
    githubUrl: 'https://github.com/AryaSingh22',
    featured: true,
    status: 'Open Source'
  },
  {
    id: 2,
    title: 'Decentralized Escrow Contract',
    description: 'Highly optimized escrow pool featuring dynamic 3-party dispute resolution, minimal state storage footprint, and strict security assertions. Prevents front-running.',
    image: project2,
    gasScore: '21,000 gas (Standard)',
    auditStatus: 'SECURE (Audited)',
    technologies: ['Solidity', 'State Machine', 'Storage Caching', 'Hardhat', 'ReentrancyGuard'],
    liveUrl: 'https://github.com/AryaSingh22',
    githubUrl: 'https://github.com/AryaSingh22',
    featured: true,
    status: 'Open Source'
  },
  {
    id: 3,
    title: 'DAO Governance Contract',
    description: 'Custom token-weighted voting protocol with milestone-based grant streams and multi-sig treasury protection, designed without external dependencies.',
    image: daoDashboard,
    gasScore: 'Grade A',
    auditStatus: 'Vulnerability-Free',
    technologies: ['Solidity', 'DAO Governance', 'Multi-sig Treasury', 'EVM Voting'],
    liveUrl: 'https://github.com/AryaSingh22',
    githubUrl: 'https://github.com/AryaSingh22',
    featured: false,
    status: 'Experimental'
  },
  {
    id: 4,
    title: 'DeFi Flash Loan Contract',
    description: 'Raw flash lending pool with contract repayment validation and strict reentrancy guards. Built to demonstrate secure flash swap executions.',
    image: project1,
    gasScore: 'Highly Optimized',
    auditStatus: 'Passed static checks',
    technologies: ['Solidity', 'Flash Loans', 'DeFi Arbitrage', 'Foundry'],
    liveUrl: 'https://github.com/AryaSingh22',
    githubUrl: 'https://github.com/AryaSingh22',
    featured: false,
    status: 'Prototype'
  }
];

export default function ProjectsSection() {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  return (
    <section id="projects" className="py-24 bg-neutral-950 border-t border-border relative">
      <div className="container mx-auto px-6">
        <div ref={ref} className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-6">
              FEATURED <span className="text-forge">ON-CHAIN BUILDS</span>
            </h2>
            <div className="w-24 h-[2px] bg-amber-500 mx-auto rounded-full mb-6"></div>
            <p className="text-slate-300 text-lg max-w-2xl mx-auto">
              Production-ready blockchain architectures optimized for gas conservation and built with strict security auditing paradigms.
            </p>
          </div>

          {/* Projects Grid */}
          <div className="grid gap-8 lg:gap-12">
            {projects.map((project, index) => (
              <div
                key={project.id}
                className={`${inView ? 'animate-slide-up' : 'opacity-0'}`}
                style={{ animationDelay: `${index * 150}ms` }}
              >
                <Card className={`card-blueprint overflow-hidden border-border bg-neutral-900/30 hover:shadow-glow-amber ${
                  project.featured ? 'lg:grid lg:grid-cols-12' : ''
                }`}>

                  {/* Visual blueprint technical display */}
                  <div className={`relative group overflow-hidden ${
                    project.featured ? 'lg:col-span-5' : 'h-64'
                  }`}>
                    {/* Architectural visual overlay */}
                    <div className="absolute top-2 left-2 z-20 text-[9px] font-mono text-amber-500/70 select-none bg-neutral-950/80 px-2 py-0.5 border border-border/80">
                      GRID_LOC [X: {80 + index * 10} / Y: 142]
                    </div>
                    <img
                      src={project.image}
                      alt={project.title}
                      className="w-full h-full min-h-[250px] object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-neutral-950/40 mix-blend-color group-hover:bg-transparent transition-colors duration-300" />
                    
                    {/* Hover technical grid details overlay */}
                    <div className="absolute inset-0 border border-amber-500/0 group-hover:border-amber-500/20 transition-all duration-300" />
                  </div>

                  {/* Project Info details */}
                  <div className={`p-8 lg:p-10 flex flex-col justify-between text-left ${
                    project.featured ? 'lg:col-span-7' : ''
                  }`}>
                    <div>
                      {/* Top tags */}
                      <div className="flex flex-wrap gap-2.5 mb-4 items-center">
                        <span className={`px-2.5 py-0.5 text-xs font-mono font-bold rounded ${
                          project.status === 'Open Source'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                            : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                        }`}>
                          {project.status.toUpperCase()}
                        </span>
                        
                        {/* Audit status tag */}
                        <span className="badge-verified text-[10px] font-mono">
                          <FileCheck className="w-3.5 h-3.5" />
                          {project.auditStatus}
                        </span>
                      </div>

                      <h3 className="text-2xl md:text-3xl font-extrabold text-white mb-4">
                        {project.title}
                      </h3>

                      <p className="text-slate-300 text-sm md:text-base leading-relaxed mb-6">
                        {project.description}
                      </p>

                      {/* Gas / Performance score panel */}
                      <div className="bg-neutral-950/80 border border-border p-4 rounded-md mb-6 grid grid-cols-2 gap-4">
                        <div className="flex items-center gap-2">
                          <Gauge className="w-4 h-4 text-amber-500" />
                          <div>
                            <span className="text-[10px] font-mono text-muted-foreground block leading-none">GAS SCORE</span>
                            <span className="text-xs font-bold text-white font-mono">{project.gasScore}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 border-l border-border pl-4">
                          <FileCheck className="w-4 h-4 text-emerald-500" />
                          <div>
                            <span className="text-[10px] font-mono text-muted-foreground block leading-none">COMPILER TARGET</span>
                            <span className="text-xs font-bold text-white font-mono">0.8.24 (Optimize)</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Footer tools & buttons */}
                    <div>
                      {/* Technologies badges */}
                      <div className="flex flex-wrap gap-2 mb-6">
                        {project.technologies.map((tech) => (
                          <span
                            key={tech}
                            className="px-2.5 py-1 text-xs font-mono rounded bg-neutral-950 border border-border text-slate-300 hover:border-amber-500/20 transition-colors"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      {/* Action buttons */}
                      <div className="flex flex-wrap gap-4 select-none">
                        <Button
                          className="btn-forge text-xs md:text-sm"
                          onClick={() => window.open(project.liveUrl, '_blank')}
                        >
                          <ExternalLink className="w-4 h-4 mr-2" />
                          View Contract
                        </Button>
                        <Button
                          variant="outline"
                          className="btn-blueprint text-xs md:text-sm"
                          onClick={() => window.open(project.githubUrl, '_blank')}
                        >
                          <Github className="w-4 h-4 mr-2" />
                          Source Code
                        </Button>
                      </div>
                    </div>
                  </div>

                </Card>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}