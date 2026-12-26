'use client'

import { format, isValid } from 'date-fns'
import { Crown, MoreHorizontal } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

export interface TeamMemberAction {
    label: string
    icon?: React.ReactNode
    onClick: () => void
}

export interface TeamMemberCardProps {
    name: string
    position: string
    department?: string
    joiningDate?: string
    email?: string
    phone?: string
    avatarUrl?: string
    status?: string
    isLead?: boolean
    actions?: TeamMemberAction[]
}

function getInitials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean)
    if (parts.length === 0) return '?'
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

function formatJoiningDate(raw?: string): string {
    if (!raw) return '—'
    const parsed = new Date(raw)
    if (!isValid(parsed)) return '—'
    return format(parsed, 'MMMM d, yyyy')
}

export function TeamMemberCard({
    name,
    position,
    department,
    joiningDate,
    email,
    phone,
    avatarUrl,
    status = 'Active',
    isLead = false,
    actions,
}: TeamMemberCardProps) {
    const normalizedStatus = status.trim().toLowerCase()
    const statusLabel =
        normalizedStatus === 'inactive'
            ? 'Inactive'
            : normalizedStatus === 'onboarding'
                ? 'Onboarding'
                : 'Active'

    const joiningLabel = formatJoiningDate(joiningDate)

    return (
        <div className="rounded-[14px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-5 shadow-notion-1 hover:shadow-notion-2 transition-all duration-200 flex flex-col justify-between">
            <div>
                {/* Top Row: Circular Avatar & Status Pill (+ Optional Menu) */}
                <div className="flex items-start justify-between gap-3">
                    <div className="relative shrink-0">
                        <div className="w-14 h-14 rounded-full border border-[var(--hairline)] bg-[var(--bg-canvas-soft)] overflow-hidden flex items-center justify-center text-base font-semibold text-[var(--ink)]">
                            {avatarUrl ? (
                                <img
                                    src={avatarUrl}
                                    alt={name}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <span>{getInitials(name)}</span>
                            )}
                        </div>
                        {isLead && (
                            <span
                                title="Team Lead"
                                className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#dd5b00] text-white border-2 border-[var(--bg-surface)] flex items-center justify-center"
                            >
                                <Crown size={10} />
                            </span>
                        )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                        <span
                            className={cn(
                                'inline-flex items-center rounded-full px-3 py-1 text-[12px] font-medium leading-none',
                                statusLabel === 'Active' &&
                                    'bg-[#e3f2df] text-[#2b6b2b] dark:bg-[#1aae39]/20 dark:text-[#4ade80]',
                                statusLabel === 'Onboarding' &&
                                    'bg-[#0075de]/12 text-[#0075de] dark:text-[#62aeff]',
                                statusLabel === 'Inactive' &&
                                    'bg-[var(--bg-canvas-soft)] text-[var(--ink-muted)]'
                            )}
                        >
                            {statusLabel}
                        </span>

                        {actions && actions.length > 0 && (
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <button
                                        type="button"
                                        aria-label={`Actions for ${name}`}
                                        className="p-1 rounded-[6px] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--bg-surface-hover)] transition-colors"
                                    >
                                        <MoreHorizontal size={15} />
                                    </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-40">
                                    {actions.map((action) => (
                                        <DropdownMenuItem
                                            key={action.label}
                                            onClick={action.onClick}
                                            className="cursor-pointer text-[13px]"
                                        >
                                            {action.icon && (
                                                <span className="mr-2 text-[var(--ink-muted)]">
                                                    {action.icon}
                                                </span>
                                            )}
                                            <span>{action.label}</span>
                                        </DropdownMenuItem>
                                    ))}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        )}
                    </div>
                </div>

                {/* Name & Position */}
                <div className="mt-4">
                    <h4 className="text-[18px] font-semibold tracking-[-0.015em] text-[var(--ink)] leading-snug truncate">
                        {name}
                    </h4>
                    <p className="text-[13.5px] text-[var(--ink-muted)] mt-0.5 truncate">
                        {position}
                    </p>
                </div>

                {/* Department & Joining Grid */}
                <div className="grid grid-cols-2 gap-4 mt-5">
                    <div className="min-w-0">
                        <p className="text-[11.5px] text-[var(--ink-faint)]">Department</p>
                        <p className="text-[13.5px] font-medium text-[var(--ink)] mt-0.5 truncate">
                            {department || 'General'}
                        </p>
                    </div>
                    <div className="min-w-0">
                        <p className="text-[11.5px] text-[var(--ink-faint)]">Joining</p>
                        <p className="text-[13.5px] font-medium text-[var(--ink)] mt-0.5 truncate">
                            {joiningLabel}
                        </p>
                    </div>
                </div>
            </div>

            {/* Contact Lines */}
            {(email || phone) && (
                <div className="mt-5 space-y-1 text-[13.5px] text-[var(--ink-secondary)]">
                    {email && (
                        <a
                            href={`mailto:${email}`}
                            className="block truncate hover:text-[#0075de] transition-colors"
                        >
                            {email}
                        </a>
                    )}
                    {phone && (
                        <a
                            href={`tel:${phone}`}
                            className="block truncate tabular-nums hover:text-[#0075de] transition-colors"
                        >
                            {phone}
                        </a>
                    )}
                </div>
            )}
        </div>
    )
}
