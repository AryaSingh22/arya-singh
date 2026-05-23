import { useState } from 'react';
import { useInView } from 'react-intersection-observer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Send, Mail, Phone, MapPin, Github, Linkedin, Twitter } from 'lucide-react';

const ContactSection = () => {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Simulate form submission
    await new Promise(resolve => setTimeout(resolve, 1500));

    toast({
      title: "Message Transmitted!",
      description: "Compiler output: SUCCESS. I will get back to you shortly.",
    });

    setFormData({ name: '', email: '', subject: '', message: '' });
    setIsSubmitting(false);
  };

  const contactInfo = [
    {
      icon: Mail,
      label: 'Email',
      value: 'singharya2209@gmail.com',
      href: 'mailto:singharya2209@gmail.com'
    },
    {
      icon: Phone,
      label: 'Phone',
      value: '+91 9580155086',
      href: 'tel:+919580155086'
    },
    {
      icon: MapPin,
      label: 'Location',
      value: 'Bhubaneswar, India',
      href: null
    }
  ];

  const socialLinks = [
    {
      icon: Github,
      label: 'GitHub',
      href: 'https://github.com/AryaSingh22',
      color: 'hover:text-amber-500 hover:border-amber-500/40'
    },
    {
      icon: Linkedin,
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/in/arya-singh-322757257/',
      color: 'hover:text-emerald-500 hover:border-emerald-500/40'
    },
    {
      icon: Twitter,
      label: 'Twitter',
      href: 'https://x.com/ARYA_SINGH_BAIS',
      color: 'hover:text-amber-500 hover:border-amber-500/40'
    }
  ];

  return (
    <section id="contact" className="py-24 bg-neutral-950 border-t border-border relative">
      <div className="container mx-auto px-6">
        <div ref={ref} className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-6">
              INITIALIZE <span className="text-forge">CONTACT NODE</span>
            </h2>
            <div className="w-24 h-[2px] bg-amber-500 mx-auto rounded-full mb-6"></div>
            <p className="text-slate-300 text-lg max-w-2xl mx-auto">
              Ready to construct custom EVM solutions, optimize gas structures, or perform invariant testing audits? Ping my connection node below.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 items-start text-left">
            {/* Contact Form */}
            <div className={`${inView ? 'animate-slide-up' : 'opacity-0'}`}>
              <Card className="card-blueprint p-8 bg-neutral-900/30">
                <h3 className="text-xl font-bold text-white mb-6">Transmit Transaction</h3>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="name" className="block text-xs font-mono font-bold text-slate-300 mb-2">
                        NAME
                      </label>
                      <Input
                        id="name"
                        name="name"
                        type="text"
                        value={formData.name}
                        onChange={handleInputChange}
                        className="bg-neutral-950 border-border text-slate-300 focus:border-amber-500/40 focus:ring-0 placeholder:text-muted-foreground/50 rounded"
                        placeholder="John Doe"
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="email" className="block text-xs font-mono font-bold text-slate-300 mb-2">
                        EMAIL
                      </label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className="bg-neutral-950 border-border text-slate-300 focus:border-amber-500/40 focus:ring-0 placeholder:text-muted-foreground/50 rounded"
                        placeholder="john@example.com"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="subject" className="block text-xs font-mono font-bold text-slate-300 mb-2">
                      SUBJECT
                    </label>
                    <Input
                      id="subject"
                      name="subject"
                      type="text"
                      value={formData.subject}
                      onChange={handleInputChange}
                      className="bg-neutral-950 border-border text-slate-300 focus:border-amber-500/40 focus:ring-0 placeholder:text-muted-foreground/50 rounded"
                      placeholder="Escrow Gas Optimization Proposal"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="message" className="block text-xs font-mono font-bold text-slate-300 mb-2">
                      PAYLOAD MESSAGE
                    </label>
                    <Textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleInputChange}
                      className="bg-neutral-950 border-border text-slate-300 focus:border-amber-500/40 focus:ring-0 placeholder:text-muted-foreground/50 rounded resize-none"
                      placeholder="Specify your DApp constraints, contract specifications, or hackathon scope..."
                      rows={5}
                      required
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full btn-forge shadow-glow-amber font-mono text-xs select-none"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-background border-t-transparent rounded-full animate-spin mr-2" />
                        TRANSMITTING PAYLOAD...
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5 mr-2" />
                        TRANSMIT TRANSACTION
                      </>
                    )}
                  </Button>
                </form>
              </Card>
            </div>

            {/* Contact Info & Social */}
            <div className={`space-y-8 ${inView ? 'animate-slide-up [animation-delay:150ms]' : 'opacity-0'}`}>
              {/* Contact Information */}
              <Card className="card-blueprint p-8 bg-neutral-900/30">
                <h3 className="text-xl font-bold text-white mb-6">Directory Nodes</h3>

                <div className="space-y-6">
                  {contactInfo.map((info) => (
                    <div key={info.label} className="flex items-center gap-4 group">
                      <div className="p-3 bg-neutral-950 border border-border rounded group-hover:border-amber-500/30 transition-colors">
                        <info.icon className="w-5 h-5 text-amber-500" />
                      </div>
                      <div>
                        <p className="text-[10px] font-mono text-muted-foreground leading-none mb-1">{info.label.toUpperCase()}</p>
                        {info.href ? (
                          <a
                            href={info.href}
                            className="text-sm font-mono text-slate-300 hover:text-white transition-colors"
                          >
                            {info.value}
                          </a>
                        ) : (
                          <p className="text-sm font-mono text-slate-300">{info.value}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Social Links */}
              <Card className="card-blueprint p-8 bg-neutral-900/30">
                <h3 className="text-xl font-bold text-white mb-6">Social Nodes</h3>

                <div className="flex gap-4">
                  {socialLinks.map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`p-4 bg-neutral-950 border border-border rounded transition-all duration-300 hover:scale-105 flex items-center justify-center ${social.color}`}
                      aria-label={social.label}
                    >
                      <social.icon className="w-5 h-5" />
                    </a>
                  ))}
                </div>

                <div className="mt-6 p-4 bg-neutral-950 border border-border rounded">
                  <p className="text-slate-400 font-mono text-xs leading-relaxed">
                    ⚙️ STATUS: Open for Freelance, secure audits, and direct gas-optimization contracts. Let's compile success.
                  </p>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;