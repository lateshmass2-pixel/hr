'use client'

import type { Project } from '@/types/hems'
import Link from 'next/link'
import {
    Clock, ArrowRight, CheckCircle2,
    Calendar, AlertCircle, Wallet, CalendarDays, BriefcaseMedical, Wrench
} from 'lucide-react'
import { useHems } from '@/context/HemsContext'
import { format, isPast, isToday, addDays } from 'date-fns'
import { cn } from '@/lib/utils'
import { TaskVelocityChart } from './TaskVelocityChart'
import { PageContainer } from '@/components/layout/PageContainer'
import { PageHero } from '@/components/layout/PageHero'
import { Card } from '@/components/ui/card'
import { KpiCard } from '@/components/dashboard/widgets/KpiCard'
import { SquadSection } from './widgets/SquadSection'

export function PersonalDashboard() {
    const {
        currentUser,
        getProjectsAsMember,
        getMyTasks,
        projects
    } = useHems()

    const projectsAsMember = getProjectsAsMember()
    const myTasks = getMyTasks()

    const tasksDueSoon = myTasks
        .filter(t => t.status !== 'Done' && t.dueDate)
        .filter(t => {
            const due = new Date(t.dueDate!)
            return isPast(due) || due <= addDays(new Date(), 7)
        })
        .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime())

    const completedTasks = myTasks.filter(t => t.status === 'Done').length
    const pendingTasks = myTasks.filter(t => t.status !== 'Done').length
    const overdueTasks = myTasks.filter(t => t.dueDate && isPast(new Date(t.dueDate)) && t.status !== 'Done').length

    return (
        <PageContainer>
            <PageHero
                variant="night"
                eyebrow={currentUser.jobTitle || 'Workspace Member'}
                title="Welcome Back"
                subtitle={`${currentUser.jobTitle || 'Core Engineering'} • ${pendingTasks} tasks pending in your queue`}
                action={
                    <div className="flex items-center gap-2.5">
                        <div className="flex items-center gap-1.5 bg-white/15 text-white px-3.5 py-1.5 rounded-full text-xs font-semibold">
                            <CheckCircle2 size={14} className="text-[#1aae39]" />
                            {completedTasks} Completed
                        </div>
                        {overdueTasks > 0 && (
                            <div className="flex items-center gap-1.5 bg-[#dd5b00] text-white px-3.5 py-1.5 rounded-full text-xs font-semibold">
                                <AlertCircle size={14} />
                                {overdueTasks} Overdue
                            </div>
                        )}
                    </div>
                }
            />

            <div className="space-y-7">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    <KpiCard
                        title="Remaining Leave"
                        value={14}
                        icon={<BriefcaseMedical size={18} />}
                        color="teal"
                        trend="-2 approved"
                        trendDirection="up"
                    />
                    <KpiCard
                        title="My Active Projects"
                        value={projectsAsMember.length}
                        icon={<Wrench size={18} />}
                        color="sky"
                        trend="On track"
                        trendDirection="up"
                    />
                    <KpiCard
                        title="Upcoming Holidays"
                        value={3}
                        icon={<CalendarDays size={18} />}
                        color="purple"
                        trend="Next: Holiday"
                        trendDirection="up"
                    />
                    <KpiCard
                        title="Next Payday"
                        value="End of Mo"
                        icon={<Wallet size={18} />}
                        color="orange"
                        trend="Scheduled"
                        trendDirection="up"
                    />
                </div>

                <TaskVelocityChart completedTasks={completedTasks} pendingTasks={pendingTasks} />

                {projectsAsMember.length > 0 && (
                    <section className="space-y-4">
                        <div className="flex items-center gap-2">
                            <Wrench className="w-4 h-4 text-[#0075de]" />
                            <h2 className="text-lg font-bold tracking-title text-[var(--ink)]">Projects I&apos;m Working On</h2>
                            <span className="bg-[var(--bg-surface)] border border-[var(--hairline)] text-[#0075de] px-2 py-0.5 rounded-full text-xs font-semibold">
                                {projectsAsMember.length}
                            </span>
                        </div>
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {projectsAsMember.map(project => (
                                <ProjectCard key={project.id} project={project} />
                            ))}
                        </div>
                    </section>
                )}

                <section className="space-y-4">
                    <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-[#0075de]" />
                        <h2 className="text-lg font-bold tracking-title text-[var(--ink)]">My Personal To-Do</h2>
                        <span className="bg-[var(--bg-surface)] border border-[var(--hairline)] text-[#0075de] px-2 py-0.5 rounded-full text-xs font-semibold">
                            {tasksDueSoon.length}
                        </span>
                    </div>

                    <Card noPadding className="overflow-hidden">
                        {tasksDueSoon.length > 0 ? (
                            <div className="divide-y divide-[var(--hairline)]">
                                {tasksDueSoon.slice(0, 5).map(task => {
                                    const project = projects.find(p => p.id === task.projectId)
                                    const isOverdue = task.dueDate && isPast(new Date(task.dueDate))
                                    const isDueToday = task.dueDate && isToday(new Date(task.dueDate))

                                    return (
                                        <Link
                                            key={task.id}
                                            href={`/dashboard/projects/${task.projectId}`}
                                            className="flex items-center gap-4 p-4 hover:bg-[var(--bg-surface-hover)] transition-colors group"
                                        >
                                            <div className={cn(
                                                "w-1 h-10 rounded-full",
                                                task.priority === "High" ? "bg-[#dd5b00]" :
                                                    task.priority === "Medium" ? "bg-[#0075de]" : "bg-[var(--hairline)]"
                                            )} />

                                            <div className="flex-1 min-w-0">
                                                <h4 className="font-semibold text-[var(--ink)] text-sm truncate group-hover:text-[#0075de] transition-colors">
                                                    {task.title}
                                                </h4>
                                                <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                                                    {project?.title} • {task.status}
                                                </p>
                                            </div>

                                            <div className={cn(
                                                "flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border border-[var(--hairline)]",
                                                isOverdue ? "bg-red-500/10 text-red-600 dark:text-red-400" :
                                                    isDueToday ? "bg-[#dd5b00]/10 text-[#dd5b00]" :
                                                        "bg-[var(--bg-canvas-soft)] text-[var(--ink-secondary)]"
                                            )}>
                                                <Calendar size={12} />
                                                {task.dueDate && format(new Date(task.dueDate), "MMM d")}
                                            </div>

                                            <ArrowRight className="w-4 h-4 text-[var(--ink-faint)] opacity-0 group-hover:opacity-100 transition-opacity" />
                                        </Link>
                                    )
                                })}
                            </div>
                        ) : (
                            <div className="p-8 text-center bg-[var(--bg-canvas-soft)]">
                                <div className="w-12 h-12 bg-[var(--bg-surface)] border border-[var(--hairline)] rounded-[12px] flex items-center justify-center mx-auto mb-3 text-[#1aae39]">
                                    <CheckCircle2 className="w-6 h-6" />
                                </div>
                                <h3 className="font-semibold text-[var(--ink)]">All caught up!</h3>
                                <p className="text-sm text-[var(--ink-muted)]">No urgent tasks due soon</p>
                            </div>
                        )}
                    </Card>
                </section>

                <SquadSection className="pt-2" />
            </div>
        </PageContainer>
    )
}

function ProjectCard({ project }: { project: Project }) {
    const { users, tasks } = useHems()
    const projectTasks = tasks.filter(t => t.projectId === project.id)
    const completedTasks = projectTasks.filter(t => t.status === 'Done').length
    const lead = users.find(u => u.id === project.teamLeadId)

    return (
        <Link href={`/dashboard/projects/${project.id}`}>
            <Card className="p-5 h-full flex flex-col justify-between group" elevated>
                <div>
                    <div className="flex items-start justify-between mb-3">
                        <span className={cn(
                            "px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wide border border-[var(--hairline)]",
                            project.status === 'ACTIVE' ? "bg-[#0075de]/10 text-[#0075de]" :
                                project.status === 'COMPLETED' ? "bg-[#1aae39]/10 text-[#1aae39]" :
                                    "bg-[var(--bg-canvas-soft)] text-[var(--ink-muted)]"
                        )}>
                            {project.status}
                        </span>
                    </div>

                    <h3 className="font-semibold text-[var(--ink)] group-hover:text-[#0075de] transition-colors mb-1">
                        {project.title}
                    </h3>
                    <p className="text-xs text-[var(--ink-muted)] line-clamp-2 mb-4">
                        {project.description}
                    </p>
                </div>

                <div>
                    <div className="space-y-1.5 mb-4">
                        <div className="flex justify-between text-xs">
                            <span className="text-[var(--ink-muted)]">Progress</span>
                            <span className="font-semibold text-[var(--ink)]">{completedTasks}/{projectTasks.length} tasks</span>
                        </div>
                        <div className="h-1.5 bg-[var(--bg-canvas-soft)] rounded-full overflow-hidden">
                            <div
                                className="h-full bg-[#0075de] rounded-full transition-all"
                                style={{ width: `${projectTasks.length > 0 ? (completedTasks / projectTasks.length) * 100 : 0}%` }}
                            />
                        </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[var(--hairline)]">
                        <div className="flex items-center gap-2">
                            {lead?.avatar ? (
                                <img src={lead.avatar} className="w-6 h-6 rounded-full object-cover" alt="" />
                            ) : (
                                <div className="w-6 h-6 rounded-full bg-[var(--bg-canvas-soft)] border border-[var(--hairline)] flex items-center justify-center text-[10px] font-bold text-[var(--ink)]">
                                    {((lead as any)?.full_name || lead?.name || "??").substring(0, 2).toUpperCase()}
                                </div>
                            )}
                            <span className="text-xs text-[var(--ink-muted)] truncate max-w-[100px]">{(lead as any)?.full_name || lead?.name}</span>
                        </div>
                        <div className="flex items-center gap-1 text-xs text-[var(--ink-faint)]">
                            <Calendar size={12} />
                            {project.deadline ? format(new Date(project.deadline), "MMM d") : 'No Date'}
                        </div>
                    </div>
                </div>
            </Card>
        </Link>
    )
}
