'use client'

import type { Project, Task } from '@/types/hems'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
    Crown, Users, CheckCircle2, ArrowRight,
    Timer, BarChart3, ShieldCheck, ExternalLink, Check
} from 'lucide-react'
import { useHems } from '@/context/HemsContext'
import { PageContainer } from '@/components/layout/PageContainer'
import { PageHero } from '@/components/layout/PageHero'
import { Card } from '@/components/ui/card'
import { KpiCard } from '@/components/dashboard/widgets/KpiCard'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { useState } from 'react'
import { SquadSection } from './widgets/SquadSection'

export function TeamLeadDashboard() {
    const {
        getProjectsAsLeader,
        tasks,
    } = useHems()

    const ledProjects = getProjectsAsLeader()
    const ledProjectIds = ledProjects.map(p => p.id)

    const pendingReviews = tasks.filter(t =>
        ledProjectIds.includes(t.projectId) &&
        t.verificationStatus === 'Pending'
    )

    const squadMembers = Array.from(new Set(
        ledProjects.flatMap(p => p.memberIds || [])
    )).length

    const totalProgress = ledProjects.length > 0
        ? ledProjects.reduce((acc, p) => {
            const pTasks = tasks.filter(t => t.projectId === p.id)
            const completed = pTasks.filter(t => t.status === 'Done').length
            return acc + (pTasks.length > 0 ? (completed / pTasks.length) * 100 : 0)
        }, 0) / ledProjects.length
        : 0

    return (
        <PageContainer>
            <PageHero
                variant="night"
                eyebrow="Team Lead"
                title={`Good ${new Date().getHours() < 12 ? 'morning' : 'afternoon'}, Lead`}
                subtitle={`You are overseeing ${ledProjects.length} ${ledProjects.length === 1 ? 'project' : 'projects'} and ${squadMembers} squad members.`}
                action={
                    <div className="flex items-center gap-2 bg-white/15 text-white px-4 py-1.5 rounded-full text-xs font-semibold">
                        <ShieldCheck size={14} className="text-[#62aef0]" />
                        {pendingReviews.length} Reviews Pending
                    </div>
                }
            />

            <div className="space-y-7">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    <KpiCard title="Squad Strength" value={squadMembers} icon={<Users size={18} />} color="sky" trend="Active Members" trendDirection="up" />
                    <KpiCard title="Action Items" value={pendingReviews.length} icon={<Timer size={18} />} color="orange" trend={pendingReviews.length > 0 ? "Needs Review" : "Clear"} trendDirection={pendingReviews.length > 0 ? "down" : "up"} />
                    <KpiCard title="Squad Velocity" value={`${Math.round(totalProgress)}%`} icon={<BarChart3 size={18} />} color="teal" trend="Avg. Progress" trendDirection="up" />
                    <KpiCard title="Lead Projects" value={ledProjects.length} icon={<Crown size={18} />} color="purple" trend="Active" trendDirection="up" />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-bold tracking-title text-[var(--ink)] flex items-center gap-2">
                                <ShieldCheck size={18} className="text-[#0075de]" />
                                Centralized Review Hub
                            </h2>
                            <Link href="/dashboard/projects" className="text-xs font-medium text-[#0075de] hover:underline flex items-center gap-1">
                                View Boards <ArrowRight size={13} />
                            </Link>
                        </div>

                        <div className="space-y-3">
                            {pendingReviews.length > 0 ? (
                                pendingReviews.map(task => (
                                    <ReviewCard key={task.id} task={task} />
                                ))
                            ) : (
                                <Card className="p-10 text-center bg-[var(--bg-canvas-soft)] border-dashed">
                                    <div className="w-12 h-12 bg-[var(--bg-surface)] border border-[var(--hairline)] rounded-[12px] flex items-center justify-center mx-auto mb-3 text-[#1aae39]">
                                        <CheckCircle2 className="w-6 h-6" />
                                    </div>
                                    <h3 className="text-base font-semibold text-[var(--ink)]">Zero Pending Reviews</h3>
                                    <p className="text-sm text-[var(--ink-muted)] max-w-sm mx-auto mt-1">
                                        Your verification queue is completely empty. Your team is on track.
                                    </p>
                                </Card>
                            )}
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-lg font-bold tracking-title text-[var(--ink)] flex items-center gap-2">
                            <Crown size={18} className="text-[#dd5b00]" />
                            Projects Overseen
                        </h2>
                        <div className="space-y-3">
                            {ledProjects.map(project => (
                                <MiniProjectStats key={project.id} project={project} />
                            ))}
                        </div>
                    </div>
                </div>

                <div className="border-t border-[var(--hairline)] pt-7">
                    <SquadSection />
                </div>
            </div>
        </PageContainer>
    )
}

function ReviewCard({ task }: { task: Task }) {
    const { projects, verifyTask, users } = useHems()
    const project = projects.find(p => p.id === task.projectId)
    const assignee = users.find(u => u.id === task.assigneeId)
    const [submitting, setSubmitting] = useState(false)

    const handleVerify = async (status: 'Approved' | 'Rejected') => {
        setSubmitting(true)
        try {
            await verifyTask(task.id, status === 'Approved')
            toast.success(`Task ${status.toLowerCase()} successfully`)
        } catch {
            toast.error("Failed to update status")
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <motion.div layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="p-5 relative overflow-hidden" elevated>
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#dd5b00]" />

                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 space-y-2.5">
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] font-semibold bg-[#dd5b00]/10 text-[#dd5b00] px-2 py-0.5 rounded-full uppercase tracking-wide">
                                Needs Verification
                            </span>
                            <span className="text-xs text-[var(--ink-muted)] font-medium">
                                {project?.title}
                            </span>
                        </div>

                        <h3 className="font-semibold text-[var(--ink)]">{task.title}</h3>

                        <div className="flex items-center gap-4 pt-1">
                            <div className="flex items-center gap-2">
                                <div className="w-5 h-5 rounded-full bg-[var(--bg-canvas-soft)] border border-[var(--hairline)] flex items-center justify-center text-[9px] font-bold text-[var(--ink)]">
                                    {((assignee as any)?.full_name || assignee?.name || "??").substring(0, 2).toUpperCase()}
                                </div>
                                <span className="text-xs font-medium text-[var(--ink-muted)]">
                                    {(assignee as any)?.full_name || assignee?.name || 'Unassigned'}
                                </span>
                            </div>

                            {task.proofUrl && (
                                <a
                                    href={task.proofUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-1 text-xs font-medium text-[#0075de] hover:underline"
                                >
                                    <ExternalLink size={12} />
                                    View Proof
                                </a>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-2 md:border-l border-[var(--hairline)] md:pl-4">
                        <Button
                            size="sm"
                            variant="utility"
                            disabled={submitting}
                            className="text-red-600 dark:text-red-400"
                            onClick={() => handleVerify('Rejected')}
                        >
                            Reject
                        </Button>
                        <Button
                            size="sm"
                            variant="pill"
                            disabled={submitting}
                            onClick={() => handleVerify('Approved')}
                        >
                            <Check size={14} /> Approve
                        </Button>
                    </div>
                </div>
            </Card>
        </motion.div>
    )
}

function MiniProjectStats({ project }: { project: Project }) {
    const { tasks } = useHems()
    const projectTasks = tasks.filter(t => t.projectId === project.id)
    const completed = projectTasks.filter(t => t.status === 'Done').length
    const progress = projectTasks.length > 0 ? (completed / projectTasks.length) * 100 : 0

    return (
        <Link href={`/dashboard/projects/${project.id}`} className="block">
            <Card className="p-4 group" elevated>
                <div className="flex justify-between items-start mb-2">
                    <h4 className="font-semibold text-sm text-[var(--ink)] group-hover:text-[#0075de] truncate flex-1 pr-2">
                        {project.title}
                    </h4>
                    <span className="text-[11px] font-semibold text-[#0075de] bg-[#0075de]/10 px-2 py-0.5 rounded-full">
                        {Math.round(progress)}%
                    </span>
                </div>

                <div className="h-1.5 bg-[var(--bg-canvas-soft)] rounded-full overflow-hidden mb-2">
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        className="h-full bg-[#0075de] rounded-full"
                    />
                </div>

                <div className="flex justify-between items-center text-[11px] text-[var(--ink-muted)]">
                    <span>{completed}/{projectTasks.length} Done</span>
                    <span className="flex items-center gap-1 group-hover:text-[#0075de] transition-colors">
                        Open <ArrowRight size={10} />
                    </span>
                </div>
            </Card>
        </Link>
    )
}
