'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { LucideIcon } from 'lucide-react'
import { Button } from './button'

interface EmptyStateProps {
    icon: LucideIcon
    title: string
    description: string
    actionLabel?: string
    onAction?: () => void
    className?: string
    iconColor?: string
    iconBgColor?: string
}

export function EmptyState({
    icon: Icon,
    title,
    description,
    actionLabel,
    onAction,
    className,
    iconColor = 'text-[#0075de]',
    iconBgColor = 'bg-[#0075de]/10'
}: EmptyStateProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className={cn(
                "flex flex-col items-center justify-center rounded-[16px] border border-dashed border-[var(--hairline)] bg-[var(--bg-canvas-soft)] py-14 px-8 text-center",
                className
            )}
        >
            <div
                className={cn(
                    "w-14 h-14 rounded-[12px] flex items-center justify-center mb-4 border border-[var(--hairline)]",
                    iconBgColor
                )}
            >
                <Icon className={cn("w-6 h-6", iconColor)} strokeWidth={1.75} />
            </div>

            <h3 className="text-[17px] font-semibold tracking-title text-[var(--ink)] mb-1.5">
                {title}
            </h3>

            <p className="text-[14px] text-[var(--ink-muted)] max-w-sm mb-6 leading-relaxed">
                {description}
            </p>

            {actionLabel && onAction && (
                <Button onClick={onAction} variant="pill">
                    {actionLabel}
                </Button>
            )}
        </motion.div>
    )
}
