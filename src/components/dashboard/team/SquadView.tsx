'use client'

import { useHems } from '@/context/HemsContext'
import { motion } from 'framer-motion'
import { Users, Crown, MessageSquare, Sparkles, Search, Filter } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { PageHero } from '@/components/layout/PageHero'
import { useState } from 'react'

export function SquadView() {
    const {
        currentUser,
        projects,
        users,
        employees
    } = useHems()

    const [searchTerm, setSearchTerm] = useState("")

    const associatedProjects = projects.filter(p =>
        p.teamLeadId === currentUser.id ||
        p.memberIds?.includes(currentUser.id)
    )

    const allMemberIds = Array.from(new Set(
        associatedProjects.flatMap(p => [p.teamLeadId, ...(p.memberIds || [])])
    )).filter(id => id !== currentUser.id)

    const squadMembers = allMemberIds.map(id => {
        const profile = users.find(u => u.id === id) || employees.find(e => e.id === id)
        const name = (profile as any)?.full_name || (profile as any)?.name || 'Team Member'
        const avatar = (profile as any)?.avatar || (profile as any)?.avatar_url
        const jobTitle = (profile as any)?.position || (profile as any)?.jobTitle || 'Contributor'
        const department = (profile as any)?.department || 'Engineering'
        const isLeadOfSharedProject = associatedProjects.some(p => p.teamLeadId === id)

        return {
            id,
            name,
            avatar,
            jobTitle,
            department,
            isLead: isLeadOfSharedProject,
            status: (profile as any)?.status || 'Active'
        }
    })
    .filter(m => m.name.toLowerCase().includes(searchTerm.toLowerCase()) || m.jobTitle.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => (a.isLead === b.isLead) ? 0 : a.isLead ? -1 : 1)

    return (
        <div className="space-y-7 pb-12">
            <PageHero
                eyebrow="People"
                title="Your Working Squad"
                subtitle={`Collaborate with your teammates across ${associatedProjects.length} active projects.`}
                action={
                    <div className="flex items-center gap-2 bg-[var(--bg-surface)] border border-[var(--hairline)] text-[#0075de] px-3.5 py-1.5 rounded-full text-xs font-semibold">
                        <Users size={14} />
                        {squadMembers.length} Active Teammates
                    </div>
                }
            />

            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div className="relative w-full md:w-80">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-faint)]" size={16} />
                    <input
                        type="text"
                        placeholder="Search teammates..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="notion-input pl-9"
                    />
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="utility" size="sm">
                        <Filter size={14} /> Filter
                    </Button>
                    <Button variant="pill" size="sm">
                        <Sparkles size={14} /> Insights
                    </Button>
                </div>
            </div>

            {squadMembers.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                    {squadMembers.map((member) => (
                        <motion.div key={member.id} whileHover={{ y: -2 }} transition={{ duration: 0.15 }}>
                            <Card className="p-5 flex flex-col items-center text-center" elevated>
                                <div className="relative mb-3.5">
                                    <div className="w-16 h-16 rounded-full overflow-hidden border border-[var(--hairline)]">
                                        {member.avatar ? (
                                            <img src={member.avatar} className="w-full h-full object-cover" alt="" />
                                        ) : (
                                            <div className="w-full h-full bg-[#0075de]/10 text-[#0075de] flex items-center justify-center font-bold text-xl uppercase">
                                                {member.name.substring(0, 1)}
                                            </div>
                                        )}
                                    </div>
                                    <div className={cn(
                                        "absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-[var(--bg-surface)]",
                                        member.status === 'Active' ? "bg-[#1aae39]" : "bg-[var(--ink-faint)]"
                                    )} />
                                    {member.isLead && (
                                        <div className="absolute -top-1 -right-1 bg-[#dd5b00] text-white p-1 rounded-full border-2 border-[var(--bg-surface)]">
                                            <Crown size={10} />
                                        </div>
                                    )}
                                </div>

                                <h4 className="font-semibold text-[var(--ink)] text-base mb-1">
                                    {member.name}
                                </h4>
                                <span className="text-[11px] font-semibold text-[#0075de] bg-[#0075de]/10 px-2.5 py-0.5 rounded-full">
                                    {member.jobTitle}
                                </span>
                                <span className="text-[11px] text-[var(--ink-muted)] mt-1">
                                    {member.department}
                                </span>

                                <div className="grid grid-cols-2 gap-2 w-full pt-4 mt-4 border-t border-[var(--hairline)]">
                                    <Button size="sm" variant="utility" className="text-xs">
                                        <MessageSquare size={13} /> Chat
                                    </Button>
                                    <Button size="sm" variant="ghost" className="text-xs">
                                        Profile
                                    </Button>
                                </div>
                            </Card>
                        </motion.div>
                    ))}
                </div>
            ) : (
                <div className="py-16 text-center rounded-[16px] border border-dashed border-[var(--hairline)] bg-[var(--bg-canvas-soft)]">
                    <Users className="text-[var(--ink-faint)] mx-auto mb-3" size={32} />
                    <h3 className="text-base font-semibold text-[var(--ink)]">Squad Not Found</h3>
                    <p className="text-xs text-[var(--ink-muted)] max-w-sm mx-auto mt-1">
                        {searchTerm ? "No specific teammate matches your search criteria." : "You haven't been assigned to any project squads yet."}
                    </p>
                </div>
            )}
        </div>
    )
}
