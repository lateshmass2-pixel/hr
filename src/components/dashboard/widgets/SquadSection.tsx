'use client'

import { useMemo } from 'react'
import { useHems } from '@/context/HemsContext'
import { motion } from 'framer-motion'
import { Users, Crown, MessageSquare, MoreHorizontal, Sparkles, UserPlus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import type { Project, User, Employee } from '@/types/hems'

export function SquadSection({ className }: { className?: string }) {
    const {
        currentUser,
        projects,
        users,
        employees,
    } = useHems()

    const associatedProjects = useMemo(() => projects.filter((p: Project) =>
        p.teamLeadId === currentUser.id ||
        p.memberIds?.includes(currentUser.id)
    ), [projects, currentUser.id])

    const allMemberIds = useMemo(() => Array.from(new Set(
        associatedProjects.flatMap((p: Project) => [p.teamLeadId, ...(p.memberIds || [])])
    )).filter(id => id !== currentUser.id), [associatedProjects, currentUser.id])

    const squadMembers = useMemo(() => allMemberIds.map(id => {
        const profile = users.find((u: User) => u.id === id) || employees.find((e: Employee) => e.id === id)
        const name = (profile as any)?.full_name || (profile as any)?.name || 'Team Member'
        const avatar = (profile as any)?.avatar || (profile as any)?.avatar_url
        const jobTitle = (profile as any)?.position || (profile as any)?.jobTitle || 'Contributor'
        const isLeadOfSharedProject = associatedProjects.some((p: Project) => p.teamLeadId === id)

        return {
            id,
            name,
            avatar,
            jobTitle,
            isLead: isLeadOfSharedProject,
            status: (profile as any)?.status || 'Active'
        }
    }).sort((a, b) => (a.isLead === b.isLead) ? 0 : a.isLead ? -1 : 1), [allMemberIds, users, employees, associatedProjects])

    if (associatedProjects.length === 0) {
        return (
            <Card className={cn("p-10 text-center bg-[var(--bg-canvas-soft)] border-dashed", className)}>
                <div className="w-12 h-12 bg-[var(--bg-surface)] border border-[var(--hairline)] rounded-[12px] flex items-center justify-center mx-auto mb-3 text-[#0075de]">
                    <UserPlus className="w-6 h-6" />
                </div>
                <h3 className="text-base font-semibold text-[var(--ink)]">No Squad Assigned</h3>
                <p className="text-sm text-[var(--ink-muted)] max-w-sm mx-auto mt-1">
                    You haven&apos;t been added to any project squads yet. Once assigned, your teammates will appear here.
                </p>
            </Card>
        )
    }

    return (
        <section className={cn("space-y-4", className)}>
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-[8px] bg-[var(--bg-surface)] border border-[var(--hairline)] flex items-center justify-center text-[#0075de]">
                        <Users size={16} />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold tracking-title text-[var(--ink)]">Your Working Squad</h2>
                        <p className="text-xs text-[var(--ink-muted)]">Collaborators across {associatedProjects.length} projects</p>
                    </div>
                </div>
                <Button variant="utility" size="sm">
                    <Sparkles size={13} className="text-[#0075de]" /> Team Insights
                </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {squadMembers.map((member) => (
                    <motion.div key={member.id} whileHover={{ y: -2 }} transition={{ duration: 0.15 }}>
                        <Card className="p-4" elevated>
                            <div className="flex items-center gap-3 mb-3.5">
                                <div className="relative">
                                    {member.avatar ? (
                                        <img src={member.avatar} className="w-10 h-10 rounded-full object-cover border border-[var(--hairline)]" alt="" />
                                    ) : (
                                        <div className="w-10 h-10 rounded-full bg-[var(--bg-canvas-soft)] border border-[var(--hairline)] text-[var(--ink)] flex items-center justify-center font-semibold text-sm">
                                            {member.name.substring(0, 1)}
                                        </div>
                                    )}
                                    <div className={cn(
                                        "absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-[var(--bg-surface)]",
                                        member.status === 'Active' ? "bg-[#1aae39]" : "bg-[var(--ink-faint)]"
                                    )} />
                                </div>

                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-1.5">
                                        <h4 className="font-semibold text-[var(--ink)] truncate text-sm">
                                            {member.name}
                                        </h4>
                                        {member.isLead && <Crown size={12} className="text-[#dd5b00] flex-shrink-0" />}
                                    </div>
                                    <p className="text-[11px] text-[var(--ink-muted)] truncate">
                                        {member.jobTitle}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center justify-between pt-2.5 border-t border-[var(--hairline)]">
                                <Button size="sm" variant="ghost" className="h-7 px-2 text-xs text-[#0075de]">
                                    <MessageSquare size={12} />
                                    Chat
                                </Button>
                                <Button size="icon" variant="ghost" className="h-7 w-7 text-[var(--ink-faint)]">
                                    <MoreHorizontal size={14} />
                                </Button>
                            </div>
                        </Card>
                    </motion.div>
                ))}
            </div>
        </section>
    )
}
