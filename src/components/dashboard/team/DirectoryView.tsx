'use client'

import { useState, useMemo } from "react"
import {
    Search, Plus, MoreHorizontal,
    Users, UserCheck, UserPlus,
    FolderKanban, Crown, Mail, Briefcase,
    MessageSquare, LayoutGrid, ArrowRight
} from "lucide-react"
import { useHems } from "@/context/HemsContext"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import { PageHero } from "@/components/layout/PageHero"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { motion, AnimatePresence } from "framer-motion"

export function DirectoryView() {
    const { employees, projects, addEmployee, users, data } = useHems()
    const [searchTerm, setSearchTerm] = useState("")
    const [viewMode, setViewMode] = useState<"projects" | "available">("projects")

    const { squads, talentPool, assignedCount } = useMemo(() => {
        const activeProjects = projects.filter(p => p.status === 'ACTIVE')

        const normalize = (p: any) => ({
            id: p.id,
            full_name: p.full_name || p.name || 'Unknown',
            position: p.position || p.jobTitle || 'Resource',
            department: p.department || 'Operations',
            email: p.email || '',
            avatar: p.avatar || p.avatar_url,
            status: p.status || 'Active'
        })

        const allAssignedIds = new Set<string>()
        activeProjects.forEach(p => {
            if (p.teamLeadId) allAssignedIds.add(p.teamLeadId)
            if (Array.isArray(p.memberIds)) {
                p.memberIds.forEach(id => id && allAssignedIds.add(id))
            }
        })

        const projectSquads = activeProjects.map(project => {
            const rawLead = users.find(u => u.id === project.teamLeadId) || employees.find(e => e.id === project.teamLeadId)
            const lead = rawLead ? normalize(rawLead) : null

            const members = (project.memberIds || []).map(id => {
                const raw = users.find(u => u.id === id) || employees.find(e => e.id === id)
                return raw ? normalize(raw) : null
            }).filter(Boolean)

            return {
                ...project,
                lead,
                members
            }
        })

        return {
            squads: projectSquads,
            talentPool: users.filter(u => u.globalRole !== 'HR_ADMIN').map(normalize),
            assignedCount: allAssignedIds.size
        }
    }, [data, employees, projects, users])

    const { filteredSquads, filteredAvailable } = useMemo(() => {
        const query = searchTerm.toLowerCase()

        return {
            filteredSquads: squads.filter(s =>
                s.title.toLowerCase().includes(query) ||
                (s.lead as any)?.full_name?.toLowerCase().includes(query) ||
                s.members.some((m: any) => m.full_name.toLowerCase().includes(query))
            ),
            filteredAvailable: talentPool.filter(e =>
                e.full_name.toLowerCase().includes(query) ||
                e.position.toLowerCase().includes(query) ||
                e.department.toLowerCase().includes(query)
            )
        }
    }, [squads, talentPool, searchTerm])

    const StatCard = ({ title, value, icon: Icon, tint }: any) => (
        <Card className="flex items-center justify-between p-5" elevated>
            <div>
                <p className="text-[12px] font-semibold uppercase tracking-[0.125px] text-[var(--ink-muted)]">{title}</p>
                <h3 className="text-[28px] font-bold tracking-heading-2 text-[var(--ink)] mt-1 tabular-nums">{value}</h3>
            </div>
            <div className={cn("notion-sticker w-10 h-10 rounded-[8px] border border-[var(--hairline)] flex items-center justify-center", tint)}>
                <Icon size={18} />
            </div>
        </Card>
    )

    return (
        <div className="space-y-7 pb-12">
            <PageHero
                eyebrow="People"
                title="Team Directory & Squads"
                subtitle="Manage project allocations and monitor employee deployment across the organization."
                action={
                    <Button
                        variant="pill"
                        onClick={() => {
                            addEmployee({
                                full_name: "New Specialist",
                                email: `specialist.${Date.now()}@company.com`,
                                position: "Technical Architect",
                                department: "Engineering",
                                status: "Active",
                                created_at: new Date().toISOString(),
                            })
                        }}
                    >
                        <Plus size={16} />
                        Add Talent
                    </Button>
                }
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <StatCard title="Active Squads" value={squads.length} icon={FolderKanban} tint="bg-[#62aef0]/15 text-[#0075de]" />
                <StatCard title="Assigned Personnel" value={assignedCount} icon={UserCheck} tint="bg-[#2a9d99]/15 text-[#2a9d99]" />
                <StatCard title="Total Workforce" value={talentPool.length} icon={UserPlus} tint="bg-[#d6b6f6]/25 text-[#391c57] dark:text-[#d6b6f6]" />
            </div>

            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div className="inline-flex p-1 bg-[var(--bg-surface)] border border-[var(--hairline)] rounded-[8px] w-full md:w-auto">
                    <button
                        onClick={() => setViewMode("projects")}
                        className={cn(
                            "flex-1 md:flex-none px-4 py-1.5 rounded-[5px] text-sm font-medium transition-all flex items-center justify-center gap-2",
                            viewMode === "projects"
                                ? "bg-[#0075de] text-white"
                                : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                        )}
                    >
                        <LayoutGrid size={15} />
                        Active Squads
                    </button>
                    <button
                        onClick={() => setViewMode("available")}
                        className={cn(
                            "flex-1 md:flex-none px-4 py-1.5 rounded-[5px] text-sm font-medium transition-all flex items-center justify-center gap-2",
                            viewMode === "available"
                                ? "bg-[#0075de] text-white"
                                : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                        )}
                    >
                        <Users size={15} />
                        Talent Pool
                    </button>
                </div>

                <div className="relative w-full md:w-80">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-faint)]" size={16} />
                    <input
                        type="text"
                        placeholder={viewMode === 'projects' ? "Search squads or members..." : "Search talent..."}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="notion-input pl-9"
                    />
                </div>
            </div>

            <AnimatePresence mode="wait">
                {viewMode === "projects" ? (
                    <motion.div
                        key="squads"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className="grid grid-cols-1 lg:grid-cols-2 gap-6"
                    >
                        {filteredSquads.map((squad) => (
                            <Card key={squad.id} className="p-6" elevated>
                                <div className="flex items-start justify-between mb-6">
                                    <div>
                                        <div className="flex items-center gap-2 mb-1.5">
                                            <span className="px-2.5 py-0.5 bg-[#0075de]/10 text-[#0075de] text-[11px] font-semibold rounded-full">
                                                Active Squad
                                            </span>
                                            <span className="text-[11px] text-[var(--ink-faint)] font-mono">
                                                #{squad.id.substring(0, 6)}
                                            </span>
                                        </div>
                                        <h3 className="text-lg font-bold text-[var(--ink)]">{squad.title}</h3>
                                        <p className="text-[var(--ink-muted)] text-xs mt-0.5">{squad.description || 'Workspace Initiative'}</p>
                                    </div>
                                    <Button variant="ghost" size="icon" className="h-8 w-8">
                                        <MoreHorizontal size={16} />
                                    </Button>
                                </div>

                                <div className="space-y-5">
                                    <div className="bg-[var(--bg-canvas-soft)] p-4 rounded-[10px] border border-[var(--hairline)]">
                                        <div className="flex items-center gap-3.5">
                                            <div className="relative">
                                                <div className="w-11 h-11 rounded-[8px] bg-[#0075de] text-white flex items-center justify-center font-bold text-base">
                                                    {(squad.lead as any)?.full_name?.[0] || '?'}
                                                </div>
                                                <div className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-[#dd5b00] rounded-full flex items-center justify-center border-2 border-[var(--bg-surface)] text-white">
                                                    <Crown size={10} />
                                                </div>
                                            </div>
                                            <div>
                                                <div className="text-[10px] font-semibold text-[#0075de] uppercase tracking-wider">Team Lead</div>
                                                <div className="font-semibold text-sm text-[var(--ink)]">{(squad.lead as any)?.full_name || 'Unassigned'}</div>
                                                <div className="text-xs text-[var(--ink-muted)]">{(squad.lead as any)?.position || 'Lead Architect'}</div>
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <h4 className="text-[11px] font-semibold text-[var(--ink-faint)] uppercase tracking-[0.125px] mb-3">
                                            Squad Members ({squad.members.length})
                                        </h4>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                            {squad.members.map((member: any) => (
                                                <div key={member.id} className="flex items-center gap-2.5 p-2.5 bg-[var(--bg-canvas-soft)] border border-[var(--hairline)] rounded-[8px] group/member">
                                                    <div className="w-8 h-8 rounded-[6px] bg-[var(--bg-surface)] border border-[var(--hairline)] text-[var(--ink)] flex items-center justify-center font-semibold text-xs shrink-0">
                                                        {member.full_name?.[0] || 'M'}
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <div className="font-medium text-[var(--ink)] text-xs truncate">{member.full_name}</div>
                                                        <div className="text-[11px] text-[var(--ink-muted)] truncate">{member.position}</div>
                                                    </div>
                                                    <button className="p-1 text-[var(--ink-faint)] hover:text-[#0075de] opacity-0 group-hover/member:opacity-100 transition-opacity">
                                                        <Mail size={13} />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="pt-3 flex items-center justify-between border-t border-[var(--hairline)]">
                                        <span className="text-xs text-[var(--ink-muted)]">
                                            {squad.members.length + (squad.lead ? 1 : 0)} total members
                                        </span>
                                        <Button variant="link" size="sm" className="h-7 p-0 text-xs">
                                            View Performance <ArrowRight size={13} className="ml-1" />
                                        </Button>
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </motion.div>
                ) : (
                    <motion.div
                        key="available"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
                    >
                        {filteredAvailable.map((e) => (
                            <Card key={e.id} className="p-5 flex flex-col justify-between" elevated>
                                <div>
                                    <div className="flex items-center gap-3.5 mb-4">
                                        <div className="w-11 h-11 rounded-[8px] bg-[#0075de]/10 border border-[var(--hairline)] flex items-center justify-center text-[#0075de] font-bold text-base">
                                            {e.full_name[0]}
                                        </div>
                                        <div className="min-w-0">
                                            <h4 className="font-semibold text-sm text-[var(--ink)] truncate">{e.full_name}</h4>
                                            <p className="text-[11px] text-[var(--ink-muted)] font-medium uppercase tracking-wider mt-0.5">{e.department}</p>
                                        </div>
                                    </div>

                                    <div className="space-y-2 mb-5">
                                        <div className="flex items-center gap-2.5 text-xs text-[var(--ink-secondary)] bg-[var(--bg-canvas-soft)] px-2.5 py-2 rounded-[6px] border border-[var(--hairline)]">
                                            <Briefcase size={13} className="text-[#0075de] shrink-0" />
                                            <span className="truncate">{e.position}</span>
                                        </div>
                                        <div className="flex items-center gap-2.5 text-xs text-[var(--ink-secondary)] bg-[var(--bg-canvas-soft)] px-2.5 py-2 rounded-[6px] border border-[var(--hairline)]">
                                            <Mail size={13} className="text-[#0075de] shrink-0" />
                                            <span className="truncate">{e.email}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <Button
                                        variant="pill"
                                        size="sm"
                                        className="flex-1 text-xs"
                                        onClick={() => {
                                            window.scrollTo({ top: 0, behavior: 'smooth' })
                                            toast.info(`Ready to deploy ${e.full_name} to a project.`)
                                        }}
                                    >
                                        <Plus size={14} /> Deploy
                                    </Button>
                                    <Button variant="utility" size="icon" className="h-8 w-8">
                                        <MessageSquare size={14} />
                                    </Button>
                                </div>
                            </Card>
                        ))}

                        {filteredAvailable.length === 0 && (
                            <div className="col-span-full py-16 text-center rounded-[16px] border border-dashed border-[var(--hairline)] bg-[var(--bg-canvas-soft)]">
                                <UserCheck size={32} className="text-[var(--ink-faint)] mx-auto mb-3" />
                                <h3 className="text-base font-semibold text-[var(--ink)]">No Talent Found</h3>
                                <p className="text-xs text-[var(--ink-muted)] mt-1">Try adjusting your search query.</p>
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}
