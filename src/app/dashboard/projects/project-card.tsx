"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { format, isValid } from "date-fns"
import {
    Calendar,
    CircleDollarSign,
    Code2,
    Eye,
    FolderKanban,
    Layers,
    MessageSquareText,
    MoreHorizontal,
    Trash2,
} from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { useHems, Project } from "@/context/HemsContext"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface ProjectCardProps {
    project: Project
    employees?: any[]
    users?: any[]
    onDelete?: (id: string) => void
}

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
    ACTIVE: {
        label: "Active",
        className: "bg-[#ccf5cc] text-[#238636] dark:bg-[#1aae39]/20 dark:text-[#4ade80]",
    },
    COMPLETED: {
        label: "Completed",
        className: "bg-[#dbeafe] text-[#1d4ed8] dark:bg-[#0075de]/20 dark:text-[#62aeff]",
    },
    ON_HOLD: {
        label: "On Hold",
        className: "bg-[#fef3c7] text-[#b45309] dark:bg-[#dd5b00]/20 dark:text-[#fb923c]",
    },
    ARCHIVED: {
        label: "Archived",
        className: "bg-[var(--bg-canvas-soft)] text-[var(--ink-muted)]",
    },
}

function formatSafeDate(raw?: string, pattern = "dd MMM, yyyy"): string | null {
    if (!raw) return null
    const parsed = new Date(raw)
    if (!isValid(parsed)) return null
    return format(parsed, pattern)
}

function getInitials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean)
    if (parts.length === 0) return ""
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

function FigmaMark() {
    return (
        <svg viewBox="0 0 38 57" className="h-4 w-4 shrink-0" aria-hidden="true">
            <path d="M19 28.5A9.5 9.5 0 1 1 28.5 19 9.5 9.5 0 0 1 19 28.5Z" fill="#1ABCFE" />
            <path d="M9.5 47.5A9.5 9.5 0 0 1 19 38v9.5a9.5 9.5 0 0 1-9.5 0Z" fill="#0ACF83" />
            <path d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19Z" fill="#FF7262" />
            <path d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5Z" fill="#F24E1E" />
            <path d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5Z" fill="#A259FF" />
        </svg>
    )
}

export function ProjectCard({ project, employees: employeesProp, users: usersProp, onDelete }: ProjectCardProps) {
    const { tasks, employees: ctxEmployees, users: ctxUsers } = useHems()
    const [imageFailed, setImageFailed] = useState(false)

    const employees = employeesProp ?? ctxEmployees
    const users = usersProp ?? ctxUsers

    const projectTasks = tasks.filter((t) => t.projectId === project.id)
    const completedTasks = projectTasks.filter((t) => t.status === "Done").length
    const totalTasks = projectTasks.length
    const openTasks = totalTasks - completedTasks

    const allStaff = [...users, ...employees.filter((e) => !users.some((u) => u.id === e.id))]
    const lead = allStaff.find((e) => e.id === project.teamLeadId)

    const leadName: string | undefined = lead ? (lead.full_name || lead.name) : undefined
    const headerName = project.clientName || leadName
    const headerInitials = headerName ? getInitials(headerName) : null

    const createdLabel = formatSafeDate(project.createdAt, "dd MMM, yyyy")
    const dueLabel = formatSafeDate(project.deadline, "d MMMM, yyyy")
    const statusBadge = STATUS_CONFIG[project.status] ?? STATUS_CONFIG.ACTIVE
    const tags = (project.tags ?? []).filter(Boolean)
    const isFigma = Boolean(project.tools && project.tools.toLowerCase().includes("figma"))

    return (
        <motion.article
            layout
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="group relative flex flex-col rounded-[20px] border border-[#ebebea] dark:border-[var(--hairline)] bg-white dark:bg-[var(--bg-surface)] p-4 shadow-[0_1px_4px_rgba(0,0,0,0.04)] transition-all duration-200 hover:shadow-[0_6px_20px_rgba(0,0,0,0.06)]"
        >
            {/* Header Row: Avatar + Name & Date | Status Pill + Menu */}
            <div className="flex items-center justify-between gap-3 mb-3.5">
                <div className="flex items-center gap-2.5 min-w-0">
                    <div className="h-10 w-10 rounded-full bg-[#111111] dark:bg-[#2c2c2a] text-white flex items-center justify-center text-[11px] font-semibold tracking-wider shrink-0">
                        {headerInitials ? (
                            <span>{headerInitials}</span>
                        ) : (
                            <FolderKanban size={16} strokeWidth={1.75} />
                        )}
                    </div>
                    <div className="min-w-0">
                        <p className="text-[14px] font-medium text-[#18181b] dark:text-[var(--ink)] leading-[1.25] truncate">
                            {headerName || "Internal"}
                        </p>
                        {createdLabel && (
                            <p className="text-[12.5px] text-[#71717a] dark:text-[var(--ink-muted)] leading-[1.25] mt-0.5">
                                {createdLabel}
                            </p>
                        )}
                    </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                    <span
                        className={cn(
                            "inline-flex items-center rounded-[6px] px-2.5 py-1 text-[12px] font-medium leading-none",
                            statusBadge.className
                        )}
                    >
                        {statusBadge.label}
                    </span>

                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button
                                type="button"
                                aria-label="Project options"
                                className="p-1 rounded-[6px] text-[#52525b] dark:text-[var(--ink-muted)] hover:bg-black/[0.04] dark:hover:bg-white/[0.06] hover:text-[#18181b] dark:hover:text-[var(--ink)] transition-colors"
                            >
                                <MoreHorizontal size={17} />
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-44">
                            <Link href={`/dashboard/projects/${project.id}`}>
                                <DropdownMenuItem className="cursor-pointer font-medium">
                                    <Eye size={15} className="mr-2 text-[#0075de]" /> View Details
                                </DropdownMenuItem>
                            </Link>
                            <Link href={`/dashboard/projects/${project.id}/workspace`}>
                                <DropdownMenuItem className="cursor-pointer font-medium">
                                    <Code2 size={15} className="mr-2 text-[var(--ink-muted)]" /> Open Workspace
                                </DropdownMenuItem>
                            </Link>
                            {onDelete && (
                                <DropdownMenuItem
                                    className="cursor-pointer text-red-600 dark:text-red-400 font-medium focus:bg-red-500/10"
                                    onClick={() => onDelete(project.id)}
                                >
                                    <Trash2 size={15} className="mr-2" /> Delete
                                </DropdownMenuItem>
                            )}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>

            {/* Cover Image / Real Preview Slot */}
            <Link
                href={`/dashboard/projects/${project.id}`}
                className="mb-3.5 block overflow-hidden rounded-[12px] border border-[#ececea] dark:border-[var(--hairline)] bg-[#f5f5f4] dark:bg-[var(--bg-canvas-soft)] aspect-[16/10]"
            >
                {project.coverImageUrl && !imageFailed ? (
                    <img
                        src={project.coverImageUrl}
                        alt={project.title}
                        onError={() => setImageFailed(true)}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                ) : (
                    <div className="h-full w-full p-4 flex flex-col justify-between">
                        <div className="flex items-center justify-between text-[#71717a] dark:text-[var(--ink-faint)]">
                            <FolderKanban size={18} strokeWidth={1.6} />
                            {totalTasks > 0 && (
                                <span className="text-[11px] font-medium tabular-nums">
                                    {Math.round((completedTasks / totalTasks) * 100)}%
                                </span>
                            )}
                        </div>
                        {project.description ? (
                            <p className="text-[13px] text-[#52525b] dark:text-[var(--ink-muted)] leading-relaxed line-clamp-3">
                                {project.description}
                            </p>
                        ) : (
                            <div className="my-auto flex items-center justify-center text-[#a1a1aa] dark:text-[var(--ink-faint)]">
                                <span className="text-xs font-medium tracking-wide uppercase">
                                    {statusBadge.label}
                                </span>
                            </div>
                        )}
                        <div className="h-1 w-full rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden">
                            <div
                                className="h-full rounded-full bg-[#18181b] dark:bg-[#0075de] transition-all"
                                style={{
                                    width: `${totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0}%`,
                                }}
                            />
                        </div>
                    </div>
                )}
            </Link>

            {/* Title */}
            <Link href={`/dashboard/projects/${project.id}`} className="mb-3 block group/title">
                <h3 className="text-[20px] font-bold leading-[1.22] tracking-[-0.02em] text-[#18181b] dark:text-[var(--ink)] group-hover/title:text-[#0075de] transition-colors line-clamp-2">
                    {project.title}
                </h3>
            </Link>

            {/* Category Tags */}
            {tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-3.5">
                    {tags.map((tag) => (
                        <span
                            key={tag}
                            className="inline-flex items-center rounded-full border border-[#d4d4d8] dark:border-[var(--hairline)] bg-white dark:bg-[var(--bg-surface)] px-3 py-1 text-[12px] font-normal text-[#3f3f46] dark:text-[var(--ink-secondary)] leading-none"
                        >
                            {tag}
                        </span>
                    ))}
                </div>
            )}

            {/* Metadata Stack */}
            <div className="space-y-2.5 text-[13.5px] text-[#3f3f46] dark:text-[var(--ink-secondary)]">
                {project.tools && (
                    <div className="flex items-center gap-2.5 min-w-0 leading-none">
                        {isFigma ? (
                            <FigmaMark />
                        ) : (
                            <Layers size={16} className="text-[#0075de] shrink-0" strokeWidth={1.75} />
                        )}
                        <span className="truncate">{project.tools}</span>
                    </div>
                )}

                {project.budget && (
                    <div className="flex items-center gap-2.5 min-w-0 leading-none">
                        <CircleDollarSign size={16} className="text-[#52525b] dark:text-[var(--ink-muted)] shrink-0" strokeWidth={1.75} />
                        <span className="truncate tabular-nums">{project.budget}</span>
                    </div>
                )}

                {dueLabel && (
                    <div className="flex items-center gap-2.5 min-w-0 leading-none">
                        <Calendar size={16} className="text-[#52525b] dark:text-[var(--ink-muted)] shrink-0" strokeWidth={1.75} />
                        <span className="truncate">Due {dueLabel}</span>
                    </div>
                )}

                <Link
                    href={`/dashboard/projects/${project.id}`}
                    className="flex items-center gap-2.5 min-w-0 leading-none hover:text-[#18181b] dark:hover:text-[var(--ink)] transition-colors"
                >
                    <span className="relative inline-flex shrink-0">
                        <MessageSquareText size={16} className="text-[#52525b] dark:text-[var(--ink-muted)]" strokeWidth={1.75} />
                        {openTasks > 0 && (
                            <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-[#ef4444] ring-2 ring-white dark:ring-[var(--bg-surface)]" />
                        )}
                    </span>
                    <span className="truncate tabular-nums">
                        {openTasks > 0
                            ? `${openTasks} Active ${openTasks === 1 ? "Task" : "Tasks"}`
                            : totalTasks > 0
                                ? `${totalTasks} ${totalTasks === 1 ? "Task" : "Tasks"} Completed`
                                : "0 Tasks"}
                    </span>
                </Link>
            </div>
        </motion.article>
    )
}
