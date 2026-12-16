'use client';

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface PageHeroProps {
    title: string;
    subtitle?: string;
    action?: React.ReactNode;
    className?: string;
    /** Use 'night' only for the signature Deep Indigo (#213183) Notion hero moment; default 'paper' keeps the calm document rhythm */
    variant?: 'paper' | 'night';
    eyebrow?: string;
}

export function PageHero({
    title,
    subtitle,
    action,
    className,
    variant = 'paper',
    eyebrow,
}: PageHeroProps) {
    const isNight = variant === 'night';

    return (
        <div
            className={cn(
                "relative flex flex-col md:flex-row md:items-center justify-between gap-4 overflow-hidden transition-colors",
                isNight
                    ? "rounded-[16px] bg-[#213183] p-7 md:p-8 text-white shadow-notion-1"
                    : "pb-5 border-b border-[var(--hairline)]",
                className
            )}
        >
            {/* Subtle decorative Notion sticker constellation dots on Night band */}
            {isNight && (
                <>
                    <div className="notion-sticker pointer-events-none absolute top-4 right-16 h-2 w-2 rounded-full bg-[#62aef0]/70" />
                    <div className="notion-sticker pointer-events-none absolute bottom-5 right-32 h-2.5 w-2.5 rounded-full bg-[#ff64c8]/60" />
                    <div className="notion-sticker pointer-events-none absolute top-10 right-44 h-1.5 w-1.5 rounded-full bg-[#d6b6f6]/70" />
                    <div className="notion-sticker pointer-events-none absolute bottom-4 left-1/2 h-2 w-2 rounded-full bg-[#2a9d99]/60" />
                </>
            )}

            <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className="relative z-10 space-y-1.5"
            >
                {eyebrow && (
                    <span
                        className={cn(
                            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[12px] font-semibold tracking-[0.125px]",
                            isNight
                                ? "bg-white/15 text-white"
                                : "bg-[var(--bg-surface)] border border-[var(--hairline)] text-[#0075de]"
                        )}
                    >
                        <span className="notion-sticker h-1.5 w-1.5 rounded-full bg-[#0075de]" />
                        {eyebrow}
                    </span>
                )}
                <h1
                    className={cn(
                        "font-bold tracking-heading-1",
                        isNight
                            ? "text-2xl md:text-[34px] leading-[1.1] text-white"
                            : "text-2xl md:text-[30px] leading-[1.15] text-[var(--ink)]"
                    )}
                >
                    {title}
                </h1>
                {subtitle && (
                    <p
                        className={cn(
                            "text-[15px] leading-[1.45] max-w-2xl",
                            isNight ? "text-white/80" : "text-[var(--ink-muted)]"
                        )}
                    >
                        {subtitle}
                    </p>
                )}
            </motion.div>

            {action && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.25, delay: 0.05 }}
                    className="relative z-10 flex-shrink-0 flex items-center gap-2"
                >
                    {action}
                </motion.div>
            )}
        </div>
    );
}
