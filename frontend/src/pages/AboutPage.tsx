import { motion } from 'framer-motion';
import { Target, Users, Shield, Cpu, Globe, Search, Sparkles, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AboutPage() {
    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-20">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="text-center mb-20">
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-brand-accent-indigo/10 border border-brand-accent-indigo/20 text-brand-accent-indigo text-[10px] font-black uppercase tracking-widest mb-6"
                    >
                        <Target className="w-3 h-3" />
                        <span>Our Objective</span>
                    </motion.div>

                    <motion.h1
                        className="text-5xl md:text-7xl font-black font-heading mb-8"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                    >
                        The Mission for <br />
                        <span className="text-gradient-animated">Digital Integrity.</span>
                    </motion.h1>

                    <motion.p
                        className="text-xl text-gray-500 leading-relaxed font-medium max-w-2xl mx-auto"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        TruthVerify is an advanced AI initiative dedicated to restoring trust
                        in the digital landscape by identifying misinformation at its source.
                    </motion.p>
                </div>

                {/* Core Pillars */}
                <div className="grid md:grid-cols-2 gap-6 mb-20">
                    {[
                        {
                            icon: Cpu,
                            title: "AI-First Hybrid Analysis",
                            description: "We combine state-of-the-art Large Language Models with specialized computer vision to analyze cross-media misinformation.",
                            delay: 0
                        },
                        {
                            icon: Globe,
                            title: "Real-time Web Verification",
                            description: "Our engine cross-references information across the entire live web, academic journals, and historical databases.",
                            delay: 0.1
                        },
                        {
                            icon: Shield,
                            title: "Bias Neutrality",
                            description: "Developed with strict ethical AI guidelines to ensure objective, data-driven verification without political or social bias.",
                            delay: 0.2
                        },
                        {
                            icon: Search,
                            title: "Deep-Trace Evidence",
                            description: "We don't just give a verdict; we provide a granular breakdown of citations and logical markers for every analysis.",
                            delay: 0.3
                        }
                    ].map((feature, index) => (
                        <motion.div
                            key={feature.title}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: feature.delay }}
                        >
                            <FeatureCard {...feature} />
                        </motion.div>
                    ))}
                </div>

                {/* Philosophy Section */}
                <motion.div
                    className="card-premium p-10 md:p-16 text-center relative overflow-hidden"
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                >
                    <div className="relative z-10">
                        <div className="inline-flex p-4 rounded-2xl bg-brand-accent-indigo/10 border border-brand-accent-indigo/20 mb-8">
                            <Users className="w-10 h-10 text-brand-accent-indigo" />
                        </div>
                        <h2 className="text-3xl md:text-4xl font-heading font-bold mb-6">
                            Built for the <span className="text-gradient">Next Generation</span>
                        </h2>
                        <p className="text-gray-400 leading-relaxed max-w-2xl mx-auto text-lg mb-8">
                            "Misinformation is the leading threat to global stability. Our goal is to empower individuals
                            with the tools required to navigate the information age with clarity and confidence."
                        </p>
                        <Link to="/" className="btn-modern inline-flex items-center gap-2 group">
                            <Sparkles className="w-4 h-4" />
                            <span>Try TruthVerify Now</span>
                            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </Link>
                    </div>

                    {/* Background Glows */}
                    <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-brand-accent-indigo/10 blur-[100px] rounded-full" />
                    <div className="absolute -top-20 -left-20 w-48 h-48 bg-brand-accent-cyan/5 blur-[80px] rounded-full" />
                </motion.div>

                {/* Stats Section */}
                <motion.div
                    className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-20"
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                >
                    {[
                        { value: "99.2%", label: "Accuracy Rate" },
                        { value: "1M+", label: "Verifications" },
                        { value: "<3s", label: "Avg. Response" },
                        { value: "50+", label: "Data Sources" }
                    ].map((stat, index) => (
                        <motion.div
                            key={stat.label}
                            className="text-center p-6 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-brand-accent-indigo/20 transition-colors"
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1 }}
                        >
                            <div className="text-3xl md:text-4xl font-heading font-bold text-gradient mb-2">{stat.value}</div>
                            <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">{stat.label}</div>
                        </motion.div>
                    ))}
                </motion.div>
            </div>
        </div>
    );
}

function FeatureCard({ icon: Icon, title, description }: any) {
    return (
        <div className="group card-glass p-8 hover:border-brand-accent-indigo/30 transition-all duration-300 hover:bg-white/[0.05]">
            <div className="relative w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center mb-6 group-hover:bg-brand-accent-indigo/20 transition-all duration-300 border border-white/5 group-hover:border-brand-accent-indigo/30">
                <Icon className="w-7 h-7 text-brand-accent-cyan group-hover:text-brand-accent-indigo transition-colors" />
                {/* Icon glow on hover */}
                <div className="absolute inset-0 rounded-2xl bg-brand-accent-indigo/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <h4 className="text-lg font-heading font-bold mb-3 text-white group-hover:text-gradient transition-all duration-300">
                {title}
            </h4>
            <p className="text-sm text-gray-500 leading-relaxed group-hover:text-gray-400 transition-colors">
                {description}
            </p>
        </div>
    );
}
