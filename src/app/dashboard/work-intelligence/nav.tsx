'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const MANAGER_ITEMS = [
    { href: '/dashboard/work-intelligence', label: 'Overview' },
    { href: '/dashboard/work-intelligence/daily', label: 'Daily Work' },
    { href: '/dashboard/work-intelligence/git-activity', label: 'Git Activity' },
    { href: '/dashboard/work-intelligence/timeline', label: 'Work Timeline' },
    { href: '/dashboard/work-intelligence/authenticity', label: 'Authenticity' },
    { href: '/dashboard/work-intelligence/ai-automation', label: 'AI & Automation' },
    { href: '/dashboard/work-intelligence/anomalies', label: 'Anomalies' },
]

const EMPLOYEE_ITEMS = [
    { href: '/dashboard/work-intelligence', label: 'Overview' },
    { href: '/dashboard/work-intelligence/daily', label: 'Daily Work' },
    { href: '/dashboard/work-intelligence/git-activity', label: 'Project Git Activity' },
]

export function WorkIntelligenceNav({ manager = true }: { manager?: boolean }) {
    const pathname = usePathname()
    const visibleItems = manager ? MANAGER_ITEMS : EMPLOYEE_ITEMS

    return (
        <nav className="flex flex-wrap gap-1 rounded-[8px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-1 text-xs" aria-label="Work Intelligence sections">
            {visibleItems.map((item) => {
                const active = pathname === item.href
                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                            'px-3 py-1.5 rounded-[5px] font-medium transition-colors',
                            active
                                ? 'bg-[#0075de] text-white'
                                : 'text-[var(--ink-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--ink)]'
                        )}
                    >
                        {item.label}
                    </Link>
                )
            })}
        </nav>
    )
}
