'use client'

import { motion, type HTMLMotionProps } from 'framer-motion'
import { cn } from '@/lib/utils'
import { ReactNode } from 'react'

type GlassVariant = 'default' | 'solid' | 'strip' | 'hover'

interface GlassCardProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
    children: ReactNode
    variant?: GlassVariant
    padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl'
    className?: string
    interactive?: boolean
}

const variantClasses: Record<GlassVariant, string> = {
    default: 'notion-card',
    solid: 'notion-card-elevated',
    strip: 'notion-card',
    hover: 'notion-card-elevated',
}

const paddingClasses = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
    xl: 'p-10',
}

export function GlassCard({
    children,
    variant = 'default',
    padding = 'md',
    className,
    interactive = false,
    ...motionProps
}: GlassCardProps) {
    return (
        <motion.div
            whileHover={interactive ? { y: -2 } : undefined}
            transition={{ duration: 0.15 }}
            className={cn(
                variantClasses[variant],
                paddingClasses[padding],
                interactive && 'cursor-pointer',
                className
            )}
            {...motionProps}
        >
            {children}
        </motion.div>
    )
}

export function GlassStrip({
    children,
    className,
    ...motionProps
}: {
    children: ReactNode
    className?: string
    expanded?: boolean
} & Omit<HTMLMotionProps<'div'>, 'children'>) {
    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className={cn('notion-card p-4', className)}
            {...motionProps}
        >
            {children}
        </motion.div>
    )
}

export function SoftStatCard({
    icon,
    value,
    label,
    trend,
    onClick,
}: {
    icon: ReactNode
    value: number | string
    label: string
    trend?: string
    onClick?: () => void
}) {
    return (
        <GlassCard
            variant="solid"
            padding="lg"
            interactive={!!onClick}
            onClick={onClick}
            className="flex flex-col gap-3"
        >
            <div className="w-10 h-10 rounded-[8px] bg-[var(--bg-canvas-soft)] border border-[var(--hairline)] flex items-center justify-center text-[#0075de]">
                {icon}
            </div>
            <div>
                <div className="text-2xl font-bold text-[var(--ink)]">{value}</div>
                <div className="text-sm text-[var(--ink-muted)]">{label}</div>
            </div>
            {trend && (
                <span className="text-xs font-medium text-[#0075de]">
                    {trend}
                </span>
            )}
        </GlassCard>
    )
}

export default GlassCard
