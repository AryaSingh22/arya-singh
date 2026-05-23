import { Github, Linkedin, Twitter, Mail, Cpu } from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const socialLinks = [
    {
      icon: Github,
      href: 'https://github.com/AryaSingh22',
      label: 'GitHub'
    },
    {
      icon: Linkedin,
      href: 'https://www.linkedin.com/in/arya-singh-322757257/',
      label: 'LinkedIn'
    },
    {
      icon: Twitter,
      href: 'https://x.com/ARYA_SINGH_BAIS',
      label: 'Twitter'
    },
    {
      icon: Mail,
      href: 'mailto:singharya2209@gmail.com',
      label: 'Email'
    }
  ];

  const quickLinks = [
    { label: 'About', href: '#about' },
    { label: 'Experience', href: '#experience' },
    { label: 'Projects', href: '#projects' },
    { label: 'Gas Lab', href: '#gas-lab' },
    { label: 'Tech Stack', href: '#tech-stack' },
    { label: 'Contact', href: '#contact' }
  ];

  const scrollToSection = (href: string) => {
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="bg-neutral-950 border-t border-border select-none relative z-10">
      <div className="container mx-auto px-6 py-12">
        <div className="grid md:grid-cols-3 gap-8 mb-8 text-left">
          {/* Brand */}
          <div>
            <div className="text-2xl font-mono font-black text-white mb-4">
              AS<span className="text-amber-500">.sol</span>
            </div>
            <p className="text-slate-400 font-mono text-xs leading-relaxed mb-6">
              Solidity Engineer & Smart Contract Architect crafting gas-optimized execution layers, decentralized exchanges, paymasters, and on-chain security.
            </p>
            <div className="flex gap-4">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 bg-neutral-900 border border-border rounded hover:border-amber-500/30 transition-colors duration-300"
                  aria-label={social.label}
                >
                  <social.icon className="w-4 h-4 text-slate-300 hover:text-white" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-xs font-mono font-bold text-amber-500 uppercase tracking-wider mb-6">Ledger Directory</h3>
            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <button
                    onClick={() => scrollToSection(link.href)}
                    className="text-xs font-mono font-semibold text-slate-400 hover:text-white transition-colors duration-300"
                  >
                    {link.label.toUpperCase()}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-xs font-mono font-bold text-amber-500 uppercase tracking-wider mb-6">Node Config</h3>
            <div className="space-y-4 text-xs font-mono text-slate-400">
              <p>
                <span className="text-white font-bold block mb-1">EMAIL NODE</span>
                singharya2209@gmail.com
              </p>
              <p>
                <span className="text-white font-bold block mb-1">GEOLOCATION</span>
                Bhubaneswar, India
              </p>
              <p>
                <span className="badge-verified inline-flex mt-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse-subtle" />
                  Consensus: Active & Available
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-border pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-slate-500 text-xs font-mono">
            <p>
              © {currentYear} AS.sol. Compiled with Optimization flags.
            </p>
            <p className="flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-amber-500" />
              Engineered with Hardhat, Foundry, and React
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;