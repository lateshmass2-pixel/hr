'use client'

import { useHems } from '@/context/HemsContext'
import { motion } from 'framer-motion'
import { Users, MessageSquare, Sparkles, Search, Filter, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useState } from 'react'
import { toast } from 'sonner'
import { TeamMemberCard } from './TeamMemberCard'

export function SquadView() {
    const {
        currentUser,
        projects,
        users,
        employees,
    } = useHems()

    const [searchTerm, setSearchTerm] = useState('')

    const associatedProjects = projects.filter(
        (p) => p.teamLeadId === currentUser.id || p.memberIds?.includes(currentUser.id)
    )

    const allMemberIds = Array.from(
        new Set(associatedProjects.flatMap((p) => [p.teamLeadId, ...(p.memberIds || [])]))
    ).filter((id) => id !== currentUser.id)

    const squadMembers = allMemberIds
        .map((id) => {
            const empMatch = employees.find((e) => e.id === id || e.user_id === id)
            const userMatch = users.find((u) => u.id === id)
            const name = empMatch?.full_name || userMatch?.name || 'Team Member'
            const avatar = empMatch?.avatar_url || userMatch?.avatar
            const jobTitle = empMatch?.position || userMatch?.jobTitle || 'Contributor'
            const department = empMatch?.department || userMatch?.department || 'General'
            const email = empMatch?.email || userMatch?.email
            const phone = empMatch?.phone || userMatch?.phone
            const joiningDate =
                empMatch?.date_of_joining ||
                userMatch?.dateOfJoining ||
                empMatch?.created_at ||
                userMatch?.createdAt
            const isLeadOfSharedProject = associatedProjects.some((p) => p.teamLeadId === id)

            return {
                id,
                name,
                avatar,
                jobTitle,
                department,
                email,
                phone,
                joiningDate,
                isLead: isLeadOfSharedProject,
                status: empMatch?.status || userMatch?.status || 'Active',
            }
        })
        .filter(
            (m) =>
                m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                m.jobTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
                m.department.toLowerCase().includes(searchTerm.toLowerCase())
        )
        .sort((a, b) => (a.isLead === b.isLead ? 0 : a.isLead ? -1 : 1))

    return (
        <div className="space-y-7 pb-12">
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
                            <TeamMemberCard
                                name={member.name}
                                position={member.jobTitle}
                                department={member.department}
                                joiningDate={member.joiningDate}
                                email={member.email}
                                phone={member.phone}
                                avatarUrl={member.avatar}
                                status={member.status}
                                isLead={member.isLead}
                                actions={[
                                    {
                                        label: 'Chat / Email',
                                        icon: <MessageSquare size={14} />,
                                        onClick: () => {
                                            if (member.email) window.location.href = `mailto:${member.email}`
                                            else toast.info(`No contact email set for ${member.name}`)
                                        },
                                    },
                                    {
                                        label: 'Work Evidence',
                                        icon: <User size={14} />,
                                        onClick: () => {
                                            window.location.href = `/dashboard/work-intelligence/employee/${member.id}`
                                        },
                                    },
                                ]}
                            />
                        </motion.div>
                    ))}
                </div>
            ) : (
                <div className="py-16 text-center rounded-[16px] border border-dashed border-[var(--hairline)] bg-[var(--bg-canvas-soft)]">
                    <Users className="text-[var(--ink-faint)] mx-auto mb-3" size={32} />
                    <h3 className="text-base font-semibold text-[var(--ink)]">Squad Not Found</h3>
                    <p className="text-xs text-[var(--ink-muted)] max-w-sm mx-auto mt-1">
                        {searchTerm
                            ? 'No specific teammate matches your search criteria.'
                            : "You haven't been assigned to any project squads yet."}
                    </p>
                </div>
            )}
        </div>
    )
}
