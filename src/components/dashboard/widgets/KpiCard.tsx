'use client';

import { motion } from 'framer-motion';
import { KineticCounter } from '@/components/ui/kinetic-number';
import { ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface KpiCardProps {
    title: string;
    value: number | string;
    icon: React.ReactNode;
    trend?: string;
    trendDirection?: 'up' | 'down' | 'neutral';
    color?: 'sky' | 'purple' | 'pink' | 'orange' | 'teal' | 'green' | string;
    delay?: number;
}

const stickerAccentMap: Record<string, { bg: string; text: string; dot: string }> = {
    sky: { bg: 'bg-[#62aef0]/15', text: 'text-[#0075de]', dot: 'bg-[#62aef0]' },
    purple: { bg: 'bg-[#d6b6f6]/25', text: 'text-[#391c57] dark:text-[#d6b6f6]', dot: 'bg-[#d6b6f6]' },
    pink: { bg: 'bg-[#ff64c8]/15', text: 'text-[#ff64c8]', dot: 'bg-[#ff64c8]' },
    orange: { bg: 'bg-[#dd5b00]/15', text: 'text-[#dd5b00]', dot: 'bg-[#dd5b00]' },
    teal: { bg: 'bg-[#2a9d99]/15', text: 'text-[#2a9d99]', dot: 'bg-[#2a9d99]' },
    green: { bg: 'bg-[#1aae39]/15', text: 'text-[#1aae39]', dot: 'bg-[#1aae39]' },
};

export function KpiCard({
    title,
    value,
    icon,
    trend,
    trendDirection = 'neutral',
    color = 'sky',
    delay = 0,
}: KpiCardProps) {
    const accent = stickerAccentMap[color] ?? stickerAccentMap.sky;

    return (
        <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay, duration: 0.25 }}
            whileHover={{ y: -2, transition: { duration: 0.15 } }}
            className="notion-card-elevated p-5 group"
        >
            <div className="flex items-start justify-between gap-3">
                <div>
                    <div className="flex items-center gap-1.5">
                        <span className={cn("notion-sticker h-1.5 w-1.5 rounded-full", accent.dot)} />
                        <p className="text-[13px] font-medium text-[var(--ink-muted)]">{title}</p>
                    </div>
                    <div className="mt-2.5 flex items-baseline gap-2">
                        <span className="text-[28px] font-bold tracking-heading-2 text-[var(--ink)] tabular-nums">
                            {typeof value === 'number' ? <KineticCounter to={value} /> : value}
                        </span>
                    </div>
                </div>
                <div
                    className={cn(
                        "notion-sticker rounded-[8px] p-2.5 border border-[var(--hairline)] transition-colors",
                        accent.bg,
                        accent.text
                    )}
                >
                    {icon}
                </div>
            </div>

            <div className="mt-4 flex items-center gap-2">
                {trend && (
                    <div
                        className={cn(
                            "inline-flex items-center text-[11px] font-semibold px-2 py-0.5 rounded-full border border-[var(--hairline)] bg-[var(--bg-canvas-soft)]",
                            trendDirection === 'up'
                                ? "text-[#1aae39]"
                                : trendDirection === 'down'
                                    ? "text-[#dd5b00]"
                                    : "text-[var(--ink-muted)]"
                        )}
                    >
                        {trendDirection === 'up' && <ArrowUpRight size={12} className="mr-0.5" />}
                        {trendDirection === 'down' && <ArrowDownRight size={12} className="mr-0.5" />}
                        {trendDirection === 'neutral' && <Minus size={12} className="mr-0.5" />}
                        {trend}
                    </div>
                )}
                <span className="text-[12px] text-[var(--ink-faint)]">vs last month</span>
            </div>
        </motion.div>
    );
}
