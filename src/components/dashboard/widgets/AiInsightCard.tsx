'use client';

import { motion } from 'framer-motion';
import { Sparkles, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface AiInsightCardProps {
    insight: string;
    trend?: string;
    actionLabel?: string;
    onAction?: () => void;
}

export function AiInsightCard({ insight, trend, actionLabel = "View details", onAction }: AiInsightCardProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="notion-card-elevated p-5"
        >
            <div className="flex items-start gap-3.5">
                <div className="notion-sticker relative flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-[#d6b6f6]/30 text-[#391c57] dark:text-[#d6b6f6] border border-[var(--hairline)]">
                    <Sparkles size={17} />
                </div>

                <div className="flex-1">
                    <h4 className="flex items-center gap-2 text-sm font-semibold text-[var(--ink)]">
                        AI Insight
                        <span className="rounded-full bg-[var(--bg-canvas-soft)] border border-[var(--hairline)] px-2 py-0.5 text-[11px] font-semibold text-[#0075de]">
                            Beta
                        </span>
                    </h4>

                    <p className="mt-1.5 text-sm text-[var(--ink-secondary)] leading-relaxed">
                        {insight}
                    </p>

                    {trend && (
                        <p className="mt-1 text-xs text-[var(--ink-muted)]">
                            {trend}
                        </p>
                    )}

                    {onAction && (
                        <div className="mt-3">
                            <Button
                                variant="link"
                                size="sm"
                                className="h-7 p-0 text-xs font-medium group/btn"
                                onClick={onAction}
                            >
                                <span className="mr-1">{actionLabel}</span>
                                <ArrowRight size={13} className="transition-transform group-hover/btn:translate-x-0.5" />
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </motion.div>
    );
}
