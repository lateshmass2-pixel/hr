'use client'

import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { AreaChart, Area, ResponsiveContainer } from 'recharts'
import { cn } from '@/lib/utils'
import Link from 'next/link'

interface ProStatCardProps {
    title: string
    value: number | string
    trend?: {
        value: number
        label: string
        isPositive?: boolean
    }
    sparklineData?: number[]
    icon: React.ReactNode
    iconGradient?: string
    href?: string
    badge?: string
    badgeColor?: 'emerald' | 'blue' | 'purple' | 'amber' | 'coral'
}

const badgeColors = {
    emerald: 'bg-[#1aae39]/10 text-[#1aae39] border-[#1aae39]/20',
    blue: 'bg-[#0075de]/10 text-[#0075de] border-[#0075de]/20',
    purple: 'bg-[#d6b6f6]/25 text-[#391c57] dark:text-[#d6b6f6] border-[#d6b6f6]/40',
    amber: 'bg-[#dd5b00]/10 text-[#dd5b00] border-[#dd5b00]/20',
    coral: 'bg-[#ff64c8]/10 text-[#ff64c8] border-[#ff64c8]/20'
}

export function ProStatCard({
    title,
    value,
    trend,
    sparklineData,
    icon,
    href,
    badge,
    badgeColor = 'blue'
}: ProStatCardProps) {
    const chartData = sparklineData?.map((v, i) => ({ value: v, index: i })) || []

    const CardContent = (
        <motion.div
            whileHover={{ y: -2 }}
            transition={{ duration: 0.15 }}
            className={cn(
                "relative overflow-hidden bg-[var(--bg-surface)] p-5 rounded-[12px] border border-[var(--hairline)]",
                "hover:shadow-notion-1 transition-all duration-200 cursor-pointer group h-full"
            )}
        >
            {sparklineData && sparklineData.length > 0 && (
                <div className="absolute bottom-0 left-0 right-0 h-14 opacity-15 group-hover:opacity-25 transition-opacity">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                            <defs>
                                <linearGradient id="notionSpark" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#0075de" stopOpacity={0.35} />
                                    <stop offset="100%" stopColor="#0075de" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <Area
                                type="monotone"
                                dataKey="value"
                                stroke="#0075de"
                                strokeWidth={1.75}
                                fill="url(#notionSpark)"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            )}

            <div className="flex justify-between items-start mb-3 relative z-10">
                <div className="w-10 h-10 rounded-[8px] flex items-center justify-center bg-[var(--bg-canvas-soft)] border border-[var(--hairline)] text-[#0075de]">
                    {icon}
                </div>

                {trend && (
                    <span className={cn(
                        "text-[11px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1 border",
                        trend.isPositive !== false
                            ? "bg-[#1aae39]/10 text-[#1aae39] border-[#1aae39]/20"
                            : "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20"
                    )}>
                        {trend.isPositive !== false ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                        {trend.label}
                    </span>
                )}

                {badge && !trend && (
                    <span className={cn(
                        "text-[11px] font-semibold px-2 py-0.5 rounded-full border",
                        badgeColors[badgeColor]
                    )}>
                        {badge}
                    </span>
                )}
            </div>

            <div className="text-[28px] font-bold tracking-heading-2 text-[var(--ink)] mt-2 relative z-10 tabular-nums">
                {value}
            </div>

            <div className="text-sm text-[var(--ink-muted)] relative z-10">
                {title}
            </div>
        </motion.div>
    )

    if (href) {
        return <Link href={href}>{CardContent}</Link>
    }

    return CardContent
}
