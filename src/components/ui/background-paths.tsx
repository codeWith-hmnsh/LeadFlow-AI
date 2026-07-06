"use client";

import { motion } from "framer-motion";
import { GradientButton } from "@/components/ui/gradient-button";
import { Sparkles, ArrowRight } from "lucide-react";

function FloatingPaths({ position }: { position: number }) {
    // Reduced from 36 to 14 lines per position for clean, uncluttered aesthetics ("thoda kam")
    const paths = Array.from({ length: 14 }, (_, i) => ({
        id: i,
        d: `M-${380 - i * 5 * position} -${189 + i * 6}C-${380 - i * 5 * position
            } -${189 + i * 6} -${312 - i * 5 * position} ${216 - i * 6} ${152 - i * 5 * position
            } ${343 - i * 6}C${616 - i * 5 * position} ${470 - i * 6} ${684 - i * 5 * position
            } ${875 - i * 6} ${684 - i * 5 * position} ${875 - i * 6}`,
        color: `rgba(15,23,42,${0.1 + i * 0.03})`,
        width: 0.5 + i * 0.03,
    }));

    return (
        <div className="absolute inset-0 pointer-events-none">
            <svg
                className="w-full h-full text-slate-950 dark:text-white"
                viewBox="0 0 696 316"
                fill="none"
            >
                <title>Background Paths</title>
                {paths.map((path) => (
                    <motion.path
                        key={path.id}
                        d={path.d}
                        stroke="currentColor"
                        strokeWidth={path.width}
                        strokeOpacity={0.1 + path.id * 0.03}
                        initial={{ pathLength: 0.3, opacity: 0.6 }}
                        animate={{
                            pathLength: 1,
                            opacity: [0.3, 0.6, 0.3],
                            pathOffset: [0, 1, 0],
                        }}
                        transition={{
                            // Slowed down animation duration (45-70s) & deterministic math to fix SSR Hydration Error
                            duration: 45 + ((path.id * 5) % 25),
                            repeat: Number.POSITIVE_INFINITY,
                            ease: "linear",
                        }}
                    />
                ))}
            </svg>
        </div>
    );
}

export function BackgroundPaths({
    title = "Background Paths",
    buttonText = "Proceed to LeadFlow Engine",
    onLaunch,
}: {
    title?: string;
    buttonText?: string;
    onLaunch?: () => void;
}) {
    const words = title.split(" ");

    return (
        <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-black text-white">
            {/* Preserved original heropage X-crossing pattern but with fewer, slower lines */}
            <div className="absolute inset-0">
                <FloatingPaths position={1} />
                <FloatingPaths position={-1} />
            </div>

            <div className="relative z-10 container mx-auto px-4 md:px-6 text-center">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 2 }}
                    className="max-w-5xl mx-auto"
                >
                    {/* Glowing Top Pill Badge */}
                    <motion.div
                        initial={{ y: -20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-neutral-900/90 border border-neutral-700/80 shadow-2xl mb-8 backdrop-blur-md"
                    >
                        <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                        <span className="text-xs sm:text-sm font-extrabold tracking-widest uppercase text-neutral-200">
                            Next-Gen Lead Extraction • Powered by Gemini AI
                        </span>
                    </motion.div>

                    {/* Ultra-Premium Two-Line Metallic Typography */}
                    <h1 className="text-6xl sm:text-8xl md:text-9xl font-black mb-8 tracking-tighter leading-[0.9] select-none">
                        {/* First Line: Crisp Pure White with Glowing Drop Shadow */}
                        <div className="block text-white drop-shadow-[0_0_40px_rgba(255,255,255,0.4)] mb-2 sm:mb-4">
                            {words[0]?.split("").map((letter, letterIndex) => (
                                <motion.span
                                    key={`word0-${letterIndex}`}
                                    initial={{ y: 80, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    transition={{
                                        delay: letterIndex * 0.04,
                                        type: "spring",
                                        stiffness: 150,
                                        damping: 25,
                                    }}
                                    className="inline-block"
                                >
                                    {letter}
                                </motion.span>
                            ))}
                        </div>

                        {/* Second Line: Shimmering Metallic Platinum/Titanium Gradient */}
                        <div className="block text-transparent bg-clip-text bg-gradient-to-r from-white via-neutral-300 to-neutral-600 drop-shadow-xl">
                            {words.slice(1).join(" ").split("").map((letter, letterIndex) => (
                                <motion.span
                                    key={`word1-${letterIndex}`}
                                    initial={{ y: 80, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    transition={{
                                        delay: 0.3 + letterIndex * 0.03,
                                        type: "spring",
                                        stiffness: 150,
                                        damping: 25,
                                    }}
                                    className="inline-block"
                                >
                                    {letter === " " ? "\u00A0" : letter}
                                </motion.span>
                            ))}
                        </div>
                    </h1>

                    {/* Hero Action Button */}
                    <div className="flex justify-center mt-10">
                        <GradientButton
                            onClick={onLaunch}
                            className="px-10 py-5 text-lg sm:text-xl font-black shadow-2xl shadow-black/80 hover:scale-105 transition-transform duration-300"
                        >
                            <span className="flex items-center gap-3.5">
                                <Sparkles className="w-6 h-6 text-white/90 animate-pulse" />
                                <span>{buttonText}</span>
                                <ArrowRight className="w-6 h-6 opacity-90" />
                            </span>
                        </GradientButton>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
