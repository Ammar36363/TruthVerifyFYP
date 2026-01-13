import { motion } from 'framer-motion';
import { Target, ShieldCheck, AlertCircle, XCircle, Sparkles } from 'lucide-react';

interface PerformanceMeterProps {
    score: number;
    verdict: 'real' | 'fake' | 'uncertain';
}

export default function PerformanceMeter({ score, verdict }: PerformanceMeterProps) {
    const radius = 80;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (score / 100) * circumference;

    const getStatusConfig = () => {
        if (verdict === 'fake') return {
            color: '#ef4444',
            bgColor: 'rgba(239, 68, 68, 0.1)',
            borderColor: 'rgba(239, 68, 68, 0.3)',
            label: 'Misinformation Detected',
            icon: XCircle,
        };
        if (verdict === 'uncertain') return {
            color: '#f59e0b',
            bgColor: 'rgba(245, 158, 11, 0.1)',
            borderColor: 'rgba(245, 158, 11, 0.3)',
            label: 'Verification Uncertain',
            icon: AlertCircle,
        };
        return {
            color: '#10b981',
            bgColor: 'rgba(16, 185, 129, 0.1)',
            borderColor: 'rgba(16, 185, 129, 0.3)',
            label: 'Authentic Content',
            icon: ShieldCheck,
        };
    };

    const config = getStatusConfig();
    const StatusIcon = config.icon;

    return (
        <div className="relative flex flex-col items-center justify-center py-12">
            {/* Animated Background Glow */}
            <motion.div
                className="absolute w-72 h-72 rounded-full pointer-events-none"
                style={{
                    background: `radial-gradient(circle, ${config.color}15 0%, transparent 70%)`,
                }}
                animate={{
                    scale: [1, 1.1, 1],
                    opacity: [0.5, 0.8, 0.5],
                }}
                transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: 'easeInOut',
                }}
            />

            <div className="relative w-64 h-64">
                {/* Outer Decorative Ring */}
                <svg className="absolute inset-0 w-full h-full -rotate-90">
                    <circle
                        cx="128"
                        cy="128"
                        r="100"
                        stroke="currentColor"
                        strokeWidth="1"
                        fill="transparent"
                        className="text-white/5"
                        strokeDasharray="4 8"
                    />
                </svg>

                {/* Main Ring Container */}
                <svg className="w-full h-full -rotate-90">
                    {/* Background Ring */}
                    <circle
                        cx="128"
                        cy="128"
                        r={radius}
                        stroke="currentColor"
                        strokeWidth="12"
                        fill="transparent"
                        className="text-white/5"
                    />

                    {/* Glow Layer */}
                    <motion.circle
                        cx="128"
                        cy="128"
                        r={radius}
                        stroke={config.color}
                        strokeWidth="16"
                        fill="transparent"
                        strokeDasharray={circumference}
                        initial={{ strokeDashoffset: circumference }}
                        animate={{ strokeDashoffset: offset }}
                        transition={{ duration: 1.5, ease: "easeOut" }}
                        strokeLinecap="round"
                        style={{ filter: `blur(8px)` }}
                        opacity={0.5}
                    />

                    {/* Progress Ring */}
                    <motion.circle
                        cx="128"
                        cy="128"
                        r={radius}
                        stroke={config.color}
                        strokeWidth="12"
                        fill="transparent"
                        strokeDasharray={circumference}
                        initial={{ strokeDashoffset: circumference }}
                        animate={{ strokeDashoffset: offset }}
                        transition={{ duration: 1.5, ease: "easeOut" }}
                        strokeLinecap="round"
                    />

                    {/* Animated Dot at End */}
                    <motion.circle
                        cx="128"
                        cy="128"
                        r="6"
                        fill={config.color}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1.5 }}
                        style={{
                            transformOrigin: '128px 128px',
                            transform: `rotate(${(score / 100) * 360}deg) translateY(-${radius}px)`,
                        }}
                    />
                </svg>

                {/* Center Content */}
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.5, type: 'spring', stiffness: 200 }}
                        className="flex flex-col items-center"
                    >
                        {/* Score Display */}
                        <div className="relative">
                            <span
                                className="text-6xl font-heading font-bold text-white"
                                style={{ textShadow: `0 0 40px ${config.color}40` }}
                            >
                                {Math.round(score)}
                            </span>
                            <span className="text-2xl text-gray-500 ml-1">%</span>
                        </div>

                        {/* Confidence Label */}
                        <motion.div
                            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 mt-2"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.8 }}
                        >
                            <Target className="w-3 h-3 text-brand-accent-cyan" />
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Confidence</span>
                        </motion.div>
                    </motion.div>
                </div>
            </div>

            {/* Verdict Badge */}
            <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 1, type: 'spring', stiffness: 200 }}
                className="mt-8 relative"
            >
                {/* Badge Glow */}
                <div
                    className="absolute inset-0 rounded-2xl blur-xl opacity-50"
                    style={{ background: config.bgColor }}
                />

                {/* Badge Content */}
                <div
                    className="relative flex items-center space-x-4 px-8 py-4 rounded-2xl border backdrop-blur-xl"
                    style={{
                        background: config.bgColor,
                        borderColor: config.borderColor,
                    }}
                >
                    <motion.div
                        className="p-2.5 rounded-xl"
                        style={{ background: `${config.color}20` }}
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                    >
                        <StatusIcon className="w-6 h-6" style={{ color: config.color }} />
                    </motion.div>
                    <div>
                        <div className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] mb-0.5">
                            Platform Verdict
                        </div>
                        <div
                            className="text-xl font-heading font-bold"
                            style={{
                                color: config.color,
                                textShadow: `0 0 30px ${config.color}40`,
                            }}
                        >
                            {config.label}
                        </div>
                    </div>
                    <Sparkles
                        className="w-5 h-5 opacity-30 ml-2"
                        style={{ color: config.color }}
                    />
                </div>
            </motion.div>
        </div>
    );
}
