'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { format, isValid } from 'date-fns'
import {
    CheckCircle2,
    Filter,
    Mail,
    MoreHorizontal,
    ShieldCheck,
    Users,
} from 'lucide-react'
import {
    Dialog,
    DialogContent,
    DialogTitle,
} from '@/components/ui/dialog'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import type { Employee, Project, Task, User } from '@/context/HemsContext'

interface ResolvedMember {
    id: string
    name: string
    email?: string
    position: string
    department: string
    phone?: string
    joiningDate?: string
    avatarUrl?: string
    status: string
    isLead: boolean
}

interface ProjectTeamModalProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    project: Project
    projectTasks: Task[]
    users: User[]
    employees: Employee[]
}

function getInitials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean)
    if (parts.length === 0) return '?'
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

function formatDateSafe(raw?: string): string | null {
    if (!raw) return null
    const d = new Date(raw)
    if (!isValid(d)) return null
    return format(d, 'MMM d, yyyy')
}

export function ProjectTeamModal({
    open,
    onOpenChange,
    project,
    projectTasks,
    users,
    employees,
}: ProjectTeamModalProps) {
    const [roleFilter, setRoleFilter] = useState<'ALL' | 'LEAD' | 'MEMBERS'>('ALL')

    const roster = useMemo<ResolvedMember[]>(() => {
        const ids = Array.from(
            new Set([project.teamLeadId, ...(project.memberIds || [])].filter(Boolean))
        )

        return ids.map((id) => {
            const emp = employees.find((e) => e.id === id || e.user_id === id)
            const usr = users.find((u) => u.id === id)
            const name = emp?.full_name || usr?.name || 'Team Member'
            return {
                id,
                name,
                email: emp?.email || usr?.email,
                position: emp?.position || usr?.jobTitle || 'Contributor',
                department: emp?.department || usr?.department || 'General',
                phone: emp?.phone || usr?.phone,
                joiningDate:
                    emp?.date_of_joining ||
                    usr?.dateOfJoining ||
                    emp?.created_at ||
                    usr?.createdAt,
                avatarUrl: emp?.avatar_url || usr?.avatar,
                status: emp?.status || usr?.status || 'Active',
                isLead: id === project.teamLeadId,
            }
        })
    }, [project.teamLeadId, project.memberIds, employees, users])

    const filteredRoster = useMemo(() => {
        if (roleFilter === 'LEAD') return roster.filter((m) => m.isLead)
        if (roleFilter === 'MEMBERS') return roster.filter((m) => !m.isLead)
        return roster
    }, [roster, roleFilter])

    const [selectedId, setSelectedId] = useState<string>('')

    useEffect(() => {
        if (!open) return
        if (filteredRoster.length > 0 && !filteredRoster.some((m) => m.id === selectedId)) {
            setSelectedId(filteredRoster[0].id)
        }
    }, [open, filteredRoster, selectedId])

    const selectedMember =
        filteredRoster.find((m) => m.id === selectedId) ?? filteredRoster[0] ?? null

    const selectedStats = useMemo(() => {
        if (!selectedMember) return { total: 0, completed: 0, open: 0 }
        const assigned = projectTasks.filter((t) => t.assigneeId === selectedMember.id)
        const completed = assigned.filter((t) => t.status === 'Done').length
        return {
            total: assigned.length,
            completed,
            open: assigned.length - completed,
        }
    }, [selectedMember, projectTasks])

    const joinedLabel = formatDateSafe(selectedMember?.joiningDate)

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[820px] w-[95vw] p-0 gap-0 overflow-hidden rounded-[16px] border border-[var(--hairline)] bg-[var(--bg-surface)] flex flex-col md:flex-row max-h-[84vh]">
                <DialogTitle className="sr-only">Team &amp; Client — {project.title}</DialogTitle>

                {/* Left Column: Team Roster Selector */}
                <aside className="w-full md:w-[250px] shrink-0 border-b md:border-b-0 md:border-r border-[var(--hairline)] bg-[var(--bg-canvas-soft)] p-5 flex flex-col gap-4 overflow-y-auto max-h-[220px] md:max-h-none">
                    {project.clientName && (
                        <div className="pb-3 border-b border-[var(--hairline)]">
                            <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--ink-faint)]">
                                Client
                            </p>
                            <p className="text-[14px] font-semibold text-[var(--ink)] mt-0.5 truncate">
                                {project.clientName}
                            </p>
                        </div>
                    )}

                    <div>
                        <p className="text-[12px] font-medium text-[var(--ink-muted)] mb-2.5">
                            Team Members ({filteredRoster.length})
                        </p>

                        {filteredRoster.length === 0 ? (
                            <p className="text-xs text-[var(--ink-faint)] py-3">
                                No members match this filter.
                            </p>
                        ) : (
                            <div className="space-y-1.5">
                                {filteredRoster.map((member) => {
                                    const isSelected = selectedMember?.id === member.id
                                    return (
                                        <button
                                            key={member.id}
                                            type="button"
                                            onClick={() => setSelectedId(member.id)}
                                            className={cn(
                                                'w-full flex items-center gap-2.5 p-2 rounded-[10px] text-left transition-all',
                                                isSelected
                                                    ? 'bg-[var(--bg-surface)] border border-[var(--hairline)] shadow-sm'
                                                    : 'border border-transparent hover:bg-[var(--bg-surface-hover)]'
                                            )}
                                        >
                                            <div className="w-9 h-9 rounded-full border border-[var(--hairline)] bg-[var(--bg-surface)] overflow-hidden flex items-center justify-center text-xs font-semibold text-[var(--ink)] shrink-0">
                                                {member.avatarUrl ? (
                                                    <img
                                                        src={member.avatarUrl}
                                                        alt={member.name}
                                                        className="w-full h-full object-cover"
                                                    />
                                                ) : (
                                                    <span>{getInitials(member.name)}</span>
                                                )}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="text-[13px] font-semibold text-[var(--ink)] truncate leading-tight">
                                                    {member.name}
                                                </p>
                                                <p className="text-[11.5px] text-[var(--ink-muted)] truncate mt-0.5">
                                                    {member.email || member.position}
                                                </p>
                                            </div>
                                        </button>
                                    )
                                })}
                            </div>
                        )}
                    </div>
                </aside>

                {/* Right Column: Members Assigned & Employee Spotlight Card */}
                <div className="flex-1 p-5 sm:p-6 pr-10 overflow-y-auto space-y-4">
                    <div className="flex flex-wrap items-center gap-3">
                        <h2 className="text-[15px] font-semibold text-[var(--ink)]">
                            Members Assigned
                        </h2>

                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button
                                    type="button"
                                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--hairline)] bg-[var(--bg-surface)] px-3 py-1 text-[12px] font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-hover)] transition-colors"
                                >
                                    <Filter size={12} />
                                    <span>
                                        {roleFilter === 'ALL'
                                            ? 'Filters'
                                            : roleFilter === 'LEAD'
                                                ? 'Lead only'
                                                : 'Members only'}
                                    </span>
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start" className="w-40">
                                <DropdownMenuItem onClick={() => setRoleFilter('ALL')} className="cursor-pointer">
                                    All ({roster.length})
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setRoleFilter('LEAD')} className="cursor-pointer">
                                    Team Lead
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setRoleFilter('MEMBERS')} className="cursor-pointer">
                                    Squad Members
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>

                    {selectedMember ? (
                        <div className="rounded-[16px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-5 shadow-notion-1 space-y-4">
                            {/* Top Identity Row */}
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex items-center gap-3 min-w-0">
                                    <div className="relative shrink-0">
                                        <div className="w-12 h-12 rounded-full border border-[var(--hairline)] bg-[var(--bg-canvas-soft)] overflow-hidden flex items-center justify-center text-sm font-semibold text-[var(--ink)]">
                                            {selectedMember.avatarUrl ? (
                                                <img
                                                    src={selectedMember.avatarUrl}
                                                    alt={selectedMember.name}
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <span>{getInitials(selectedMember.name)}</span>
                                            )}
                                        </div>
                                        <span
                                            className={cn(
                                                'absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[var(--bg-surface)]',
                                                selectedMember.isLead ? 'bg-[#ef4444]' : 'bg-[#1aae39]'
                                            )}
                                        />
                                    </div>
                                    <div className="min-w-0">
                                        <h3 className="text-[16px] font-semibold text-[var(--ink)] truncate leading-tight">
                                            {selectedMember.name}
                                        </h3>
                                        <p className="text-[12.5px] text-[var(--ink-muted)] truncate mt-0.5">
                                            {selectedMember.email || selectedMember.position}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex flex-col items-end gap-1 shrink-0">
                                    <div className="flex items-center gap-1.5">
                                        <span className="inline-flex items-center gap-1 rounded-full bg-[#e3f2df] text-[#2b6b2b] dark:bg-[#1aae39]/20 dark:text-[#4ade80] px-2.5 py-0.5 text-[11.5px] font-medium">
                                            <CheckCircle2 size={12} />
                                            {selectedMember.status}
                                        </span>

                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <button
                                                    type="button"
                                                    aria-label="Member options"
                                                    className="h-6 w-6 rounded-full bg-[var(--bg-canvas-soft)] border border-[var(--hairline)] flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)]"
                                                >
                                                    <MoreHorizontal size={13} />
                                                </button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end" className="w-44">
                                                <DropdownMenuItem asChild className="cursor-pointer">
                                                    <Link href={`/dashboard/work-intelligence/employee/${selectedMember.id}`}>
                                                        Work Intelligence
                                                    </Link>
                                                </DropdownMenuItem>
                                                {selectedMember.email && (
                                                    <DropdownMenuItem
                                                        onClick={() => {
                                                            navigator.clipboard?.writeText(selectedMember.email!)
                                                            toast.success('Email copied')
                                                        }}
                                                        className="cursor-pointer"
                                                    >
                                                        Copy email
                                                    </DropdownMenuItem>
                                                )}
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </div>

                                    {joinedLabel && (
                                        <span className="text-[11px] text-[var(--ink-muted)]">
                                            Joined: {joinedLabel}
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Pastel Role & Department Tags */}
                            <div className="flex flex-wrap gap-2">
                                <span className="inline-flex items-center rounded-[7px] bg-[#ede9fe] text-[#5b21b6] dark:bg-[#8b5cf6]/20 dark:text-[#c4b5fd] px-2.5 py-1 text-[12px] font-medium">
                                    {selectedMember.isLead ? 'Team Lead' : 'Project Member'}
                                </span>
                                <span className="inline-flex items-center rounded-[7px] bg-[#fef3c7] text-[#92400e] dark:bg-[#f59e0b]/20 dark:text-[#fcd34d] px-2.5 py-1 text-[12px] font-medium">
                                    {selectedMember.department}
                                </span>
                            </div>

                            {/* 5-Column Info Strip */}
                            <div className="rounded-[10px] bg-[var(--bg-canvas-soft)] border border-[var(--hairline)] p-3.5 grid grid-cols-2 sm:grid-cols-5 gap-3">
                                <div className="min-w-0">
                                    <p className="text-[11px] text-[var(--ink-faint)]">Position</p>
                                    <p className="text-[12.5px] font-medium text-[var(--ink)] mt-0.5 truncate">
                                        {selectedMember.position}
                                    </p>
                                </div>
                                <div className="min-w-0">
                                    <p className="text-[11px] text-[var(--ink-faint)]">Department</p>
                                    <p className="text-[12.5px] font-medium text-[var(--ink)] mt-0.5 truncate">
                                        {selectedMember.department}
                                    </p>
                                </div>
                                <div className="min-w-0">
                                    <p className="text-[11px] text-[var(--ink-faint)]">Project Tasks</p>
                                    <p className="text-[12.5px] font-medium text-[var(--ink)] mt-0.5 tabular-nums">
                                        {selectedStats.total} assigned
                                    </p>
                                </div>
                                <div className="min-w-0">
                                    <p className="text-[11px] text-[var(--ink-faint)]">Completed</p>
                                    <p className="text-[12.5px] font-medium text-[var(--ink)] mt-0.5 tabular-nums">
                                        {selectedStats.completed} done
                                    </p>
                                </div>
                                <div className="min-w-0">
                                    <p className="text-[11px] text-[var(--ink-faint)]">Status</p>
                                    <p className="text-[12.5px] font-medium text-[var(--ink)] mt-0.5 truncate">
                                        {selectedMember.status}
                                    </p>
                                </div>
                            </div>

                            {/* Quick Actions Footer */}
                            <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
                                <span className="text-[12px] text-[var(--ink-muted)]">
                                    Quick Actions
                                </span>
                                <div className="flex flex-wrap items-center gap-2">
                                    <Link
                                        href={`/dashboard/work-intelligence/employee/${selectedMember.id}`}
                                        className="inline-flex items-center gap-2 rounded-[8px] border border-[var(--hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-[12.5px] font-medium text-[var(--ink)] hover:bg-[var(--bg-surface-hover)] transition-colors"
                                    >
                                        <ShieldCheck size={13} className="text-[var(--ink-muted)]" />
                                        <span>Work Evidence</span>
                                    </Link>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (selectedMember.email) {
                                                window.location.href = `mailto:${selectedMember.email}`
                                            } else {
                                                toast.info(`No email recorded for ${selectedMember.name}`)
                                            }
                                        }}
                                        className="inline-flex items-center gap-2 rounded-[8px] border border-[var(--hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-[12.5px] font-medium text-[var(--ink)] hover:bg-[var(--bg-surface-hover)] transition-colors"
                                    >
                                        <Mail size={13} className="text-[var(--ink-muted)]" />
                                        <span>Contact</span>
                                        {selectedStats.open > 0 && (
                                            <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#ef4444] text-white text-[10.5px] font-semibold tabular-nums">
                                                {selectedStats.open}
                                            </span>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="rounded-[16px] border border-dashed border-[var(--hairline)] bg-[var(--bg-canvas-soft)] py-14 text-center space-y-2">
                            <Users size={24} className="mx-auto text-[var(--ink-faint)]" />
                            <p className="text-sm font-medium text-[var(--ink)]">No team members assigned</p>
                            <p className="text-xs text-[var(--ink-muted)]">
                                Assign a team lead or squad members to view their details here.
                            </p>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    )
}
