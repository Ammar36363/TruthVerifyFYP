import { motion } from 'framer-motion';

interface AnimatedBackgroundProps {
    variant?: 'default' | 'dense' | 'minimal';
    showOrbs?: boolean;
}

export default function AnimatedBackground({
    variant = 'default',
    showOrbs = true
}: AnimatedBackgroundProps) {
    const gridClass = variant === 'dense'
        ? 'bg-grid-pattern-dense'
        : variant === 'minimal'
            ? ''
            : 'bg-grid-pattern';

    return (
        <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
            {/* Grid Pattern */}
            <div className={`absolute inset-0 ${gridClass}`} />

            {/* Gradient Orbs */}
            {showOrbs && (
                <>
                    {/* Primary Indigo Orb */}
                    <motion.div
                        className="absolute w-[600px] h-[600px] rounded-full"
                        style={{
                            background: 'radial-gradient(circle, rgba(99, 102, 241, 0.15) 0%, transparent 70%)',
                            top: '10%',
                            left: '20%',
                        }}
                        animate={{
                            x: [0, 50, 0],
                            y: [0, 30, 0],
                            scale: [1, 1.1, 1],
                        }}
                        transition={{
                            duration: 20,
                            repeat: Infinity,
                            ease: 'easeInOut',
                        }}
                    />

                    {/* Secondary Cyan Orb */}
                    <motion.div
                        className="absolute w-[500px] h-[500px] rounded-full"
                        style={{
                            background: 'radial-gradient(circle, rgba(34, 211, 238, 0.1) 0%, transparent 70%)',
                            top: '50%',
                            right: '10%',
                        }}
                        animate={{
                            x: [0, -40, 0],
                            y: [0, 50, 0],
                            scale: [1, 1.15, 1],
                        }}
                        transition={{
                            duration: 25,
                            repeat: Infinity,
                            ease: 'easeInOut',
                            delay: 2,
                        }}
                    />

                    {/* Tertiary Purple Orb */}
                    <motion.div
                        className="absolute w-[400px] h-[400px] rounded-full"
                        style={{
                            background: 'radial-gradient(circle, rgba(168, 85, 247, 0.08) 0%, transparent 70%)',
                            bottom: '10%',
                            left: '30%',
                        }}
                        animate={{
                            x: [0, 60, 0],
                            y: [0, -40, 0],
                            scale: [1, 1.2, 1],
                        }}
                        transition={{
                            duration: 22,
                            repeat: Infinity,
                            ease: 'easeInOut',
                            delay: 5,
                        }}
                    />
                </>
            )}

            {/* Subtle Noise Overlay */}
            <div
                className="absolute inset-0 opacity-[0.015]"
                style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
                }}
            />

            {/* Vignette Effect */}
            <div
                className="absolute inset-0"
                style={{
                    background: 'radial-gradient(ellipse at center, transparent 0%, rgba(3, 7, 18, 0.4) 100%)',
                }}
            />
        </div>
    );
}
