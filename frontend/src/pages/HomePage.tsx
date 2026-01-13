import { motion } from 'framer-motion';
import { Shield, Zap, CheckCircle, ArrowRight, Play, Sparkles, Brain, Lock } from 'lucide-react';
import VerificationForm from '../components/home/VerificationForm';

export default function HomePage() {
    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
            {/* Hero Section */}
            <section className="text-center py-20 md:py-32 relative overflow-hidden">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="relative z-10"
                >
                    {/* Badge */}
                    <motion.div
                        className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-brand-accent-indigo/10 border border-brand-accent-indigo/20 text-brand-accent-indigo text-xs font-bold uppercase tracking-widest mb-8"
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <Sparkles className="w-3 h-3" />
                        <span>Powered by Advanced AI Analysis</span>
                    </motion.div>

                    {/* Main Heading */}
                    <h1 className="text-6xl md:text-8xl font-black font-heading mb-8 leading-[0.9] tracking-tight">
                        Verify the{' '}
                        <span className="text-gradient-animated">Truth</span>
                        <br />
                        <span className="text-white/90">in Real-time.</span>
                    </h1>

                    <p className="text-xl text-gray-500 mb-12 max-w-2xl mx-auto leading-relaxed font-medium">
                        Analyze text, images, audio, and video with surgical precision.
                        Detect misinformation before it spreads.
                    </p>

                    {/* CTA Buttons */}
                    <div className="flex flex-col sm:flex-row justify-center gap-4 mb-20">
                        <motion.a
                            href="#verify-section"
                            className="btn-modern group"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            <span className="flex items-center justify-center">
                                Start Verification
                                <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                            </span>
                        </motion.a>
                        <motion.button
                            className="btn-outline-modern flex items-center justify-center group"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            <Play className="w-4 h-4 mr-2 fill-current group-hover:scale-110 transition-transform" />
                            Watch Demo
                        </motion.button>
                    </div>

                    {/* Trust Indicators */}
                    <motion.div
                        className="flex flex-wrap justify-center gap-6 text-gray-600 text-sm"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 }}
                    >
                        <div className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-emerald-500" />
                            <span>99.2% Accuracy</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Lock className="w-4 h-4 text-brand-accent-cyan" />
                            <span>Bank-level Security</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Zap className="w-4 h-4 text-amber-500" />
                            <span>Real-time Analysis</span>
                        </div>
                    </motion.div>
                </motion.div>
            </section>

            {/* Verification Form Section */}
            <section id="verify-section" className="max-w-4xl mx-auto mb-32 scroll-mt-24">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-100px" }}
                    transition={{ duration: 0.6 }}
                >
                    <div className="text-center mb-10">
                        <div className="inline-flex items-center gap-2 text-brand-accent-cyan text-xs font-bold uppercase tracking-[0.3em] mb-4">
                            <Brain className="w-4 h-4" />
                            <span>AI Engine</span>
                        </div>
                        <h2 className="text-4xl font-heading font-bold mb-4">
                            Verification <span className="text-gradient">Engine</span>
                        </h2>
                        <p className="text-gray-500 max-w-xl mx-auto">
                            Upload your source and let our AI cross-reference across billions of pages in seconds.
                        </p>
                    </div>
                    <VerificationForm />
                </motion.div>
            </section>

            {/* How It Works Section */}
            <section id="how-it-works" className="py-24 relative">
                {/* Section Divider */}
                <div className="section-divider mb-20" />

                <div className="text-center mb-20">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <h6 className="text-brand-accent-cyan font-black uppercase tracking-[0.3em] text-xs mb-4">
                            Workflow
                        </h6>
                        <h2 className="text-5xl font-heading font-bold text-white">
                            How TruthVerify works
                        </h2>
                    </motion.div>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                    {[
                        {
                            number: "01",
                            icon: Shield,
                            title: "Input Source",
                            description: "Paste raw text, URLs, or upload multimedia files for deep analysis.",
                            color: "indigo"
                        },
                        {
                            number: "02",
                            icon: Zap,
                            title: "AI Processing",
                            description: "Advanced LLMs and computer vision models dissect context and metadata.",
                            color: "cyan"
                        },
                        {
                            number: "03",
                            icon: CheckCircle,
                            title: "Get Result",
                            description: "Receive a comprehensive verdict with confidence scores and cited sources.",
                            color: "emerald"
                        }
                    ].map((step, index) => (
                        <motion.div
                            key={step.number}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.15 }}
                        >
                            <WorkStep {...step} />
                        </motion.div>
                    ))}
                </div>
            </section>
        </div>
    );
}

function WorkStep({ number, icon: Icon, title, description, color }: any) {
    const colorMap: any = {
        indigo: {
            text: 'text-indigo-400',
            bg: 'bg-indigo-500/10',
            border: 'border-indigo-500/20',
            glow: 'group-hover:shadow-[0_0_30px_rgba(99,102,241,0.15)]'
        },
        cyan: {
            text: 'text-cyan-400',
            bg: 'bg-cyan-500/10',
            border: 'border-cyan-500/20',
            glow: 'group-hover:shadow-[0_0_30px_rgba(34,211,238,0.15)]'
        },
        emerald: {
            text: 'text-emerald-400',
            bg: 'bg-emerald-500/10',
            border: 'border-emerald-500/20',
            glow: 'group-hover:shadow-[0_0_30px_rgba(16,185,129,0.15)]'
        }
    };

    const colors = colorMap[color];

    return (
        <div className={`group card-glass p-8 relative overflow-hidden transition-all duration-500 hover:bg-white/[0.05] hover:border-white/[0.15] ${colors.glow}`}>
            {/* Large Background Number */}
            <div className="absolute -right-4 -top-8 text-9xl font-black text-white/[0.02] group-hover:text-white/[0.05] transition-colors duration-500 select-none">
                {number}
            </div>

            {/* Icon */}
            <div className={`relative w-14 h-14 rounded-2xl flex items-center justify-center mb-8 border ${colors.bg} ${colors.border} group-hover:scale-110 transition-transform duration-300`}>
                <Icon className={`w-7 h-7 ${colors.text}`} />
                {/* Icon Glow */}
                <div className={`absolute inset-0 rounded-2xl ${colors.bg} blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
            </div>

            {/* Content */}
            <h4 className="text-xl font-heading font-bold mb-4 text-white group-hover:text-gradient transition-all duration-300">
                {title}
            </h4>
            <p className="text-gray-500 leading-relaxed text-sm group-hover:text-gray-400 transition-colors">
                {description}
            </p>
        </div>
    );
}
