import { ShieldCheck, Github, Twitter, Linkedin, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
    return (
        <footer className="relative mt-20 border-t border-white/5 bg-black/20 backdrop-blur-xl">
            {/* Gradient Line at Top */}
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-accent-indigo/50 to-transparent" />

            <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12 md:gap-8">
                    {/* Brand Section */}
                    <div className="md:col-span-1">
                        <Link to="/" className="flex items-center space-x-2 mb-6 group">
                            <div className="relative">
                                <div className="p-2 rounded-xl bg-gradient-to-br from-brand-accent-indigo to-brand-accent-cyan">
                                    <ShieldCheck className="w-5 h-5 text-white" />
                                </div>
                                <div className="absolute inset-0 p-2 rounded-xl bg-gradient-to-br from-brand-accent-indigo to-brand-accent-cyan blur-lg opacity-0 group-hover:opacity-50 transition-opacity" />
                            </div>
                            <span className="text-xl font-heading font-black tracking-tighter text-white">
                                TruthVerify
                            </span>
                        </Link>
                        <p className="text-gray-500 text-sm leading-relaxed mb-6">
                            Pioneering digital integrity through advanced AI analysis.
                            Verified authenticity for a trustworthy future.
                        </p>

                        {/* Social Links */}
                        <div className="flex items-center space-x-3">
                            <SocialLink href="#" icon={Twitter} label="Twitter" />
                            <SocialLink href="#" icon={Github} label="GitHub" />
                            <SocialLink href="#" icon={Linkedin} label="LinkedIn" />
                            <SocialLink href="#" icon={Mail} label="Email" />
                        </div>
                    </div>

                    {/* Links Sections */}
                    <FooterCol
                        title="Product"
                        links={[
                            { label: 'Features', href: '#' },
                            { label: 'API', href: '#' },
                            { label: 'Pricing', href: '#' },
                            { label: 'Documentation', href: '#' },
                        ]}
                    />
                    <FooterCol
                        title="Company"
                        links={[
                            { label: 'About', href: '/about' },
                            { label: 'Blog', href: '#' },
                            { label: 'Careers', href: '#' },
                            { label: 'Contact', href: '#' },
                        ]}
                    />
                    <FooterCol
                        title="Legal"
                        links={[
                            { label: 'Privacy Policy', href: '#' },
                            { label: 'Terms of Service', href: '#' },
                            { label: 'Security', href: '#' },
                            { label: 'Cookie Policy', href: '#' },
                        ]}
                    />
                </div>

                {/* Bottom Bar */}
                <div className="mt-16 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-600">
                        © 2026 TruthVerify Inc. All rights reserved.
                    </div>

                    <div className="flex items-center space-x-2 text-[10px] font-bold uppercase tracking-[0.15em] text-gray-600">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span>All Systems Operational</span>
                    </div>
                </div>
            </div>
        </footer>
    );
}

function SocialLink({ href, icon: Icon, label }: { href: string; icon: any; label: string }) {
    return (
        <a
            href={href}
            aria-label={label}
            className="group p-2.5 rounded-xl bg-white/5 border border-white/5 text-gray-500 hover:text-white hover:bg-white/10 hover:border-brand-accent-indigo/30 transition-all duration-300"
        >
            <Icon className="w-4 h-4" />
        </a>
    );
}

function FooterCol({ title, links }: { title: string; links: { label: string; href: string }[] }) {
    return (
        <div>
            <h6 className="text-[11px] font-black uppercase tracking-[0.2em] text-gray-400 mb-5">
                {title}
            </h6>
            <ul className="space-y-3">
                {links.map((link) => (
                    <li key={link.label}>
                        <a
                            href={link.href}
                            className="text-sm text-gray-500 hover:text-brand-accent-cyan transition-colors relative group"
                        >
                            <span>{link.label}</span>
                            <span className="absolute -bottom-0.5 left-0 w-0 h-px bg-brand-accent-cyan group-hover:w-full transition-all duration-300" />
                        </a>
                    </li>
                ))}
            </ul>
        </div>
    );
}
