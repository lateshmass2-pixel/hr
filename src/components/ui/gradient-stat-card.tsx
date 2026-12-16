'use client'

import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ReactNode } from 'react'

type GradientVariant = 'pink' | 'peach' | 'blue' | 'mint' | 'indigo'

interface GradientStatCardProps {
    title: string
    value: number | string
    trend?: string
    trendDirection?: 'up' | 'down'
    icon?: ReactNode
    variant: GradientVariant
    href?: string
    subtitle?: string
}

const stickerStyles: Record<GradientVariant, { iconBg: string; iconColor: string; dot: string }> = {
    pink: {
        iconBg: 'bg-[#ff64c8]/15',
        iconColor: 'text-[#ff64c8]',
        dot: 'bg-[#ff64c8]',
    },
    peach: {
        iconBg: 'bg-[#dd5b00]/15',
        iconColor: 'text-[#dd5b00]',
        dot: 'bg-[#dd5b00]',
    },
    blue: {
        iconBg: 'bg-[#62aef0]/15',
        iconColor: 'text-[#0075de]',
        dot: 'bg-[#62aef0]',
    },
    mint: {
        iconBg: 'bg-[#2a9d99]/15',
        iconColor: 'text-[#2a9d99]',
        dot: 'bg-[#2a9d99]',
    },
    indigo: {
        iconBg: 'bg-[#d6b6f6]/25',
        iconColor: 'text-[#391c57] dark:text-[#d6b6f6]',
        dot: 'bg-[#d6b6f6]',
    },
}

export function GradientStatCard({
    title,
    value,
    trend,
    trendDirection = 'up',
    icon,
    variant,
    href,
    subtitle,
}: GradientStatCardProps) {
    const styles = stickerStyles[variant]
    const CardWrapper = href ? motion.a : motion.div

    return (
        <CardWrapper
            href={href}
            whileHover={{ y: -2 }}
            transition={{ duration: 0.15 }}
            className={cn(
                'notion-card-elevated p-5 block',
                href && 'cursor-pointer'
            )}
        >
            <div className="flex items-start justify-between mb-4">
                {icon && (
                    <div
                        className={cn(
                            'notion-sticker w-10 h-10 rounded-[8px] flex items-center justify-center',
                            styles.iconBg,
                            styles.iconColor
                        )}
                    >
                        {icon}
                    </div>
                )}

                {trend && (
                    <div
                        className={cn(
                            'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold border border-[var(--hairline)] bg-[var(--bg-canvas-soft)]',
                            trendDirection === 'up' ? 'text-[#1aae39]' : 'text-[#dd5b00]'
                        )}
                    >
                        {trendDirection === 'up' ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                        {trend}
                    </div>
                )}
            </div>

            <div className="text-[28px] font-bold text-[var(--ink)] tracking-heading-2 tabular-nums mb-0.5">
                {value}
            </div>

            <div className="flex items-center gap-1.5 text-[14px] font-medium text-[var(--ink-muted)]">
                <span className={cn('notion-sticker h-1.5 w-1.5 rounded-full', styles.dot)} />
                <span>{title}</span>
            </div>

            {subtitle && (
                <div className="text-xs text-[var(--ink-faint)] mt-1">
                    {subtitle}
                </div>
            )}
        </CardWrapper>
    )
}

export function SoftCard({
    children,
    className,
    hover = false,
    padding = 'md',
}: {
    children: ReactNode
    className?: string
    hover?: boolean
    padding?: 'sm' | 'md' | 'lg'
}) {
    const paddingClasses = {
        sm: 'p-4',
        md: 'p-6',
        lg: 'p-8',
    }

    return (
        <div
            className={cn(
                hover ? 'notion-card-elevated' : 'notion-card',
                paddingClasses[padding],
                className
            )}
        >
            {children}
        </div>
    )
}

export default GradientStatCard
