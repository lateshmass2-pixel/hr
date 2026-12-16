"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Check, MoreVertical, Trash2, Eye, Hourglass, FolderKanban } from "lucide-react"
import { cn } from "@/lib/utils"
import { useHems } from "@/context/HemsContext"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import Link from "next/link"

interface ProjectCardProps {
    project: any
    employees: any[]
    users?: any[]
    onDelete?: (id: string) => void
}

export function ProjectCard({ project, employees, users = [], onDelete }: ProjectCardProps) {
    const { tasks } = useHems()
    const [isExpanded, setIsExpanded] = useState(false)

    const projectTasks = tasks.filter(t => t.projectId === project.id)
    const completedTasks = projectTasks.filter(t => t.status === 'Done').length
    const totalTasks = projectTasks.length
    const calculateProgress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

    const allStaff = [...users, ...employees.filter(e => !users.some(u => u.id === e.id))]
    const members = allStaff.filter(e => project.memberIds?.includes(e.id))
    const lead = allStaff.find(e => e.id === project.teamLeadId)

    return (
        <motion.div
            layout
            onClick={() => setIsExpanded(!isExpanded)}
            className={cn(
                "notion-card-elevated p-5 cursor-pointer overflow-hidden relative group",
                isExpanded ? "row-span-2 ring-2 ring-[#0075de]/25 border-[#0075de]" : ""
            )}
            initial={{ borderRadius: 12 }}
        >
            {/* Header Row */}
            <div className="flex justify-between items-start mb-4 gap-2">
                <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 flex items-center justify-center rounded-[8px] bg-[var(--bg-canvas-soft)] border border-[var(--hairline)] text-[#0075de] shrink-0">
                        <FolderKanban size={18} strokeWidth={1.75} />
                    </div>
                    <h3 className="font-semibold text-[16px] text-[var(--ink)] tracking-tight truncate">
                        {project.title}
                    </h3>
                </div>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button
                            className="p-1 hover:bg-[var(--bg-surface-hover)] rounded-[5px] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <MoreVertical size={17} />
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-40">
                        <Link href={`/dashboard/projects/${project.id}`}>
                            <DropdownMenuItem className="cursor-pointer font-medium">
                                <Eye size={15} className="mr-2 text-[#0075de]" /> View Details
                            </DropdownMenuItem>
                        </Link>
                        {onDelete && (
                            <DropdownMenuItem
                                className="cursor-pointer text-red-600 dark:text-red-400 font-medium focus:bg-red-500/10"
                                onClick={(e) => {
                                    e.stopPropagation()
                                    onDelete(project.id)
                                }}
                            >
                                <Trash2 size={15} className="mr-2" /> Delete
                            </DropdownMenuItem>
                        )}
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            <AnimatePresence mode="wait">
                {isExpanded && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mb-5"
                    >
                        <div className="flex items-center justify-between mb-4 border border-[var(--hairline)] rounded-full px-3.5 py-1.5 bg-[var(--bg-canvas-soft)]">
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-4 rounded-full border border-[#0075de] flex items-center justify-center bg-[var(--bg-surface)]">
                                    <Check size={10} className="text-[#0075de]" strokeWidth={3} />
                                </div>
                                <span className="text-xs font-semibold text-[var(--ink)]">{completedTasks} of {totalTasks}</span>
                            </div>
                            <div className="flex items-center gap-2.5 flex-1 mx-3">
                                <div className="flex-1 h-1.5 bg-[var(--hairline)] rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-[#0075de] rounded-full"
                                        style={{ width: `${calculateProgress}%` }}
                                    />
                                </div>
                                <span className="text-xs font-bold text-[var(--ink)] tabular-nums">{calculateProgress}%</span>
                            </div>
                        </div>

                        <div className="space-y-3 pl-4 relative">
                            <div className="absolute left-[21px] top-2 bottom-3 w-[1px] bg-[var(--hairline)]" />

                            {totalTasks === 0 ? (
                                <p className="text-[var(--ink-faint)] text-xs italic pl-6">No tasks yet.</p>
                            ) : (
                                projectTasks.slice(0, 5).map((task) => (
                                    <div key={task.id} className="relative flex items-center gap-2.5">
                                        <div className="w-2.5 h-2.5 rounded-full border-2 border-[#0075de] bg-[var(--bg-surface)] z-10 ml-[1px]" />
                                        <span className="font-medium text-[var(--ink-secondary)] text-xs truncate">{task.title}</span>
                                    </div>
                                ))
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {!isExpanded && (
                <div className="flex items-center gap-3 mb-5">
                    <div className="flex-1 h-1.5 bg-[var(--bg-canvas-soft)] rounded-full overflow-hidden border border-[var(--hairline)]">
                        <div
                            className="h-full bg-[#0075de] rounded-full"
                            style={{ width: `${calculateProgress}%` }}
                        />
                    </div>
                    <span className="font-bold text-sm text-[var(--ink)] tabular-nums">{calculateProgress}%</span>
                </div>
            )}

            <div className="flex items-center justify-between pt-3 border-t border-[var(--hairline)]">
                <div className="flex items-center gap-1.5">
                    <Hourglass size={14} className="text-[var(--ink-muted)]" />
                    <span className="font-medium text-[var(--ink-muted)] text-xs">
                        {totalTasks === completedTasks && totalTasks > 0 ? "Completed" : "In Progress"}
                    </span>
                </div>

                {isExpanded ? (
                    <div className="flex gap-1.5 overflow-x-auto max-w-[55%]">
                        {lead && (
                            <div className="flex items-center gap-1.5 border border-[var(--hairline)] rounded-full px-2 py-0.5 bg-[var(--bg-canvas-soft)] shrink-0">
                                <div className="w-4 h-4 rounded-full bg-[#0075de] text-white flex items-center justify-center text-[9px] font-bold">
                                    {(lead.full_name || lead.name || "?").charAt(0)}
                                </div>
                                <span className="text-[11px] font-medium truncate max-w-[60px] text-[var(--ink)]">{lead.full_name || lead.name}</span>
                            </div>
                        )}
                        {members.slice(0, 2).map(m => (
                            <div key={m.id} className="flex items-center gap-1.5 border border-[var(--hairline)] rounded-full px-2 py-0.5 bg-[var(--bg-surface)] shrink-0">
                                <div className="w-4 h-4 rounded-full bg-[var(--bg-canvas-soft)] flex items-center justify-center text-[9px] text-[var(--ink)] font-bold">
                                    {(m.full_name || m.name || "?").charAt(0)}
                                </div>
                                <span className="text-[11px] font-medium truncate max-w-[60px] text-[var(--ink-secondary)]">{m.full_name || m.name}</span>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="flex -space-x-2">
                        {lead && (
                            <div className="w-7 h-7 rounded-full border-2 border-[var(--bg-surface)] bg-[#0075de] text-white flex items-center justify-center text-[10px] font-bold z-30">
                                {(lead.full_name || lead.name || "?").charAt(0)}
                            </div>
                        )}
                        {members.slice(0, 3).map((m, i) => (
                            <div key={m.id} className={cn(
                                "w-7 h-7 rounded-full border-2 border-[var(--bg-surface)] flex items-center justify-center text-[10px] font-bold",
                                i === 0 ? "bg-[#213183] text-white z-20" : "bg-[var(--bg-canvas-soft)] text-[var(--ink)] z-10"
                            )}>
                                {(m.full_name || m.name || "?").charAt(0)}
                            </div>
                        ))}
                        {(members.length > 3) && (
                            <div className="w-7 h-7 rounded-full border-2 border-[var(--bg-surface)] bg-[var(--bg-canvas-soft)] text-[var(--ink-muted)] flex items-center justify-center text-[10px] font-bold z-0">
                                +{members.length - 3}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </motion.div>
    )
}
