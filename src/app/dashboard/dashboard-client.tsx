'use client'

import { useMemo } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import {
    Users, Calendar, ArrowRight, Video, FileText,
    Megaphone, CheckCircle, FolderKanban, Briefcase, Zap,
    Clock, MoreHorizontal
} from 'lucide-react'
import { format, isAfter, startOfMonth } from 'date-fns'
import { ApprovalActions } from './leave/approval-actions'
import { useHems } from '@/context/HemsContext'
import { PageHero } from "@/components/layout/PageHero"
import { KpiCard } from '@/components/dashboard/widgets/KpiCard'
import { FunnelChart } from '@/components/dashboard/widgets/FunnelChart'
import { PageContainer } from '@/components/layout/PageContainer'
import { Button } from '@/components/ui/button'
import type { Employee } from '@/types/hems'

interface DashboardClientProps {
    teamMembers: number
    employees: Employee[]
    applicationsData: Array<{
        id: string
        status: string
        candidate_name?: string
        candidate_email?: string
        offer_role?: string
        position?: string
    }>
    pendingLeaveRequests: Array<{
        id: string
        type: string
        start_date: string
        profile?: { full_name?: string }
    }>
}

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.05 }
    }
}

const itemVariants = {
    hidden: { opacity: 0, y: 8 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.25 }
    }
}

// Notion sticker palette for avatar initials
const avatarColors = [
    '#0075de', '#2a9d99', '#dd5b00', '#391c57', '#523410', '#1aae39'
]

export default function DashboardClient({
    teamMembers,
    employees,
    applicationsData,
    pendingLeaveRequests,
}: DashboardClientProps) {
    const { announcements, projects, currentUser } = useHems()

    const funnelCounts = useMemo(() => ({
        applied: applicationsData.length,
        screening: applicationsData.filter(a => a.status === 'screening' || a.status === 'TEST_PENDING').length,
        interview: applicationsData.filter(a => a.status === 'interview' || a.status === 'INTERVIEW').length,
        offer: applicationsData.filter(a => a.status === 'offer').length,
        hired: applicationsData.filter(a => a.status === 'hired').length,
    }), [applicationsData])

    const hiringFunnelData = useMemo(() => [
        { name: 'Applied', value: funnelCounts.applied || 0 },
        { name: 'Screening', value: funnelCounts.screening || 0 },
        { name: 'Interview', value: funnelCounts.interview || 0 },
        { name: 'Offer', value: funnelCounts.offer || 0 },
    ], [funnelCounts])

    const newEmployeesThisMonth = useMemo(() => employees.filter(e =>
        e.created_at && isAfter(new Date(e.created_at), startOfMonth(new Date()))
    ).length, [employees])

    const interviewCandidates = useMemo(() => applicationsData
        .filter(a => a.status === 'INTERVIEW' || a.status === 'interview')
        .slice(0, 4)
        .map((app, i) => ({
            id: app.id,
            name: app.candidate_name || 'Candidate',
            initials: app.candidate_name
                ? app.candidate_name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase()
                : '??',
            role: app.offer_role || app.position || 'Role',
            color: avatarColors[i % avatarColors.length]
        })), [applicationsData])

    const pendingOffer = useMemo(() => applicationsData.find(a => a.status === 'offer'), [applicationsData])
    const activeProjectsCount = useMemo(() => projects.filter(p => p.status === 'ACTIVE').length, [projects])
    const openPositions = 12

    const stats = useMemo(() => ({
        totalEmployees: teamMembers,
        activeProjects: activeProjectsCount,
        openRoles: openPositions,
        pendingActions: pendingLeaveRequests.length + (pendingOffer ? 1 : 0)
    }), [teamMembers, activeProjectsCount, pendingLeaveRequests.length, pendingOffer])

    const hour = new Date().getHours()
    const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
    const firstName = currentUser?.name?.split(' ')[0] || 'there'

    return (
        <PageContainer>
            <motion.div
                className="space-y-7 pb-8"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
            >
                {/* Signature Deep Indigo Notion Night Hero Band */}
                <PageHero
                    variant="night"
                    eyebrow={`Workspace · ${firstName}`}
                    title={greeting}
                    subtitle="Here's your calm command center overview for today."
                    action={
                        <div className="flex items-center gap-2.5">
                            <Button asChild variant="secondary" size="sm" className="bg-white text-[#191918] border-none hover:bg-white/90">
                                <Link href="/dashboard/projects">View Projects</Link>
                            </Button>
                            <Button asChild variant="pill" size="sm">
                                <Link href="/dashboard/hiring">Open Hiring</Link>
                            </Button>
                        </div>
                    }
                />

                {/* 4 KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    <Link href="/dashboard/team" className="block outline-none focus-visible:ring-2 focus-visible:ring-[#0075de] rounded-[12px]">
                        <KpiCard
                            title="Total Employees"
                            value={stats.totalEmployees}
                            icon={<Users size={18} />}
                            color="sky"
                            trend={newEmployeesThisMonth > 0 ? `+${newEmployeesThisMonth}%` : "+2.4%"}
                            trendDirection="up"
                            delay={0.05}
                        />
                    </Link>

                    <Link href="/dashboard/projects" className="block outline-none focus-visible:ring-2 focus-visible:ring-[#0075de] rounded-[12px]">
                        <KpiCard
                            title="Active Projects"
                            value={stats.activeProjects}
                            icon={<FolderKanban size={18} />}
                            color="teal"
                            trend="+12%"
                            trendDirection="up"
                            delay={0.1}
                        />
                    </Link>

                    <Link href="/dashboard/leave" className="block outline-none focus-visible:ring-2 focus-visible:ring-[#0075de] rounded-[12px]">
                        <KpiCard
                            title="Pending Leaves"
                            value={pendingLeaveRequests.length}
                            icon={<Calendar size={18} />}
                            color="orange"
                            trend={pendingLeaveRequests.length > 2 ? "+4" : "-1"}
                            trendDirection={pendingLeaveRequests.length > 2 ? "up" : "down"}
                            delay={0.15}
                        />
                    </Link>

                    <Link href="/dashboard/hiring" className="block outline-none focus-visible:ring-2 focus-visible:ring-[#0075de] rounded-[12px]">
                        <KpiCard
                            title="Open Positions"
                            value={stats.openRoles}
                            icon={<Briefcase size={18} />}
                            color="purple"
                            trend="+3"
                            trendDirection="up"
                            delay={0.2}
                        />
                    </Link>
                </div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left Column (2/3 width) */}
                    <div className="lg:col-span-2 space-y-6">
                        <motion.div variants={itemVariants}>
                            <FunnelChart data={hiringFunnelData} />
                        </motion.div>

                        <motion.div variants={itemVariants}>
                            <div className="notion-card-elevated p-6">
                                <div className="flex items-center justify-between mb-5">
                                    <div>
                                        <h3 className="text-[18px] font-bold tracking-title text-[var(--ink)] flex items-center gap-2">
                                            <Video size={17} className="text-[#0075de]" />
                                            Interview Candidates
                                        </h3>
                                        <p className="text-sm text-[var(--ink-muted)]">Upcoming interviews this week</p>
                                    </div>
                                    <Button asChild variant="utility" size="sm">
                                        <Link href="/dashboard/hiring">
                                            View schedule <ArrowRight size={13} />
                                        </Link>
                                    </Button>
                                </div>

                                {interviewCandidates.length > 0 ? (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                                        {interviewCandidates.map((candidate) => (
                                            <div
                                                key={candidate.id}
                                                className="flex items-center gap-3.5 p-3.5 rounded-[10px] bg-[var(--bg-canvas-soft)] border border-[var(--hairline)] hover:bg-[var(--bg-surface)] hover:shadow-notion-1 transition-all cursor-pointer group"
                                            >
                                                <div
                                                    className="w-10 h-10 rounded-[8px] flex items-center justify-center text-white font-semibold text-sm shrink-0"
                                                    style={{ background: candidate.color }}
                                                >
                                                    {candidate.initials}
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <p className="font-semibold text-sm text-[var(--ink)] truncate">{candidate.name}</p>
                                                    <p className="text-xs text-[var(--ink-muted)] truncate">{candidate.role}</p>
                                                    <div className="mt-1.5 flex items-center gap-1.5">
                                                        <span className="inline-flex items-center rounded-full bg-[var(--bg-surface)] border border-[var(--hairline)] px-2 py-0.5 text-[10px] font-medium text-[var(--ink-muted)]">
                                                            <Clock size={10} className="mr-1" /> 2:00 PM
                                                        </span>
                                                        <span className="inline-flex items-center rounded-full bg-[#0075de]/10 px-2 py-0.5 text-[10px] font-semibold text-[#0075de]">
                                                            Technical
                                                        </span>
                                                    </div>
                                                </div>
                                                <Button size="icon" variant="ghost" className="h-8 w-8 text-[var(--ink-faint)]">
                                                    <MoreHorizontal size={16} />
                                                </Button>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-10 bg-[var(--bg-canvas-soft)] rounded-[12px] border border-dashed border-[var(--hairline)]">
                                        <Video className="w-9 h-9 text-[var(--ink-faint)] mx-auto mb-2.5" />
                                        <p className="text-sm text-[var(--ink-muted)] font-medium">No candidates in interview stage</p>
                                        <Button asChild variant="link" size="sm" className="mt-1">
                                            <Link href="/dashboard/hiring">Review hiring pipeline</Link>
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </div>

                    {/* Right Column (1/3 width) */}
                    <div className="space-y-6">
                        <motion.div variants={itemVariants}>
                            <div className="notion-card-elevated p-6">
                                <h3 className="text-[18px] font-bold tracking-title text-[var(--ink)] flex items-center gap-2 mb-5">
                                    <Zap size={17} className="text-[#dd5b00]" />
                                    Action Center
                                </h3>

                                <div className="space-y-3">
                                    {pendingOffer && (
                                        <div className="rounded-[10px] bg-[var(--bg-canvas-soft)] p-4 border border-[var(--hairline)]">
                                            <div className="flex items-start gap-3">
                                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-[var(--bg-surface)] border border-[var(--hairline)] text-[#0075de]">
                                                    <FileText size={16} />
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <p className="text-sm font-semibold text-[var(--ink)]">Sign Offer: {pendingOffer.candidate_name}</p>
                                                    <p className="text-xs text-[var(--ink-muted)] mt-0.5">Expires in 2 days</p>
                                                </div>
                                            </div>
                                            <div className="mt-3 flex gap-2">
                                                <Button size="sm" variant="pill" className="w-full h-8 text-xs">
                                                    Review
                                                </Button>
                                                <Button size="sm" variant="utility" className="w-full h-8 text-xs">
                                                    Remind
                                                </Button>
                                            </div>
                                        </div>
                                    )}

                                    {pendingLeaveRequests.length > 0 ? (
                                        pendingLeaveRequests.slice(0, 4).map((request: any) => (
                                            <div
                                                key={request.id}
                                                className="flex items-center gap-3 p-3 rounded-[10px] bg-[var(--bg-canvas-soft)] border border-[var(--hairline)] hover:bg-[var(--bg-surface)] transition-colors"
                                            >
                                                <div className="h-9 w-9 rounded-full bg-[#0075de]/10 text-[#0075de] flex items-center justify-center text-xs font-bold shrink-0">
                                                    {(request.profile?.full_name || 'U').charAt(0)}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-semibold text-[var(--ink)] truncate">
                                                        {request.profile?.full_name}
                                                    </p>
                                                    <p className="text-xs text-[var(--ink-muted)] truncate">
                                                        {request.type} • {format(new Date(request.start_date), 'MMM d')}
                                                    </p>
                                                </div>
                                                <div className="flex shrink-0">
                                                    <ApprovalActions requestId={request.id} compact />
                                                </div>
                                            </div>
                                        ))
                                    ) : !pendingOffer ? (
                                        <div className="text-center py-8">
                                            <CheckCircle className="w-8 h-8 text-[#1aae39] mx-auto mb-2 opacity-70" />
                                            <p className="text-sm text-[var(--ink-muted)]">All caught up!</p>
                                        </div>
                                    ) : null}
                                </div>
                            </div>
                        </motion.div>

                        <motion.div variants={itemVariants}>
                            <div className="notion-card-elevated p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-[18px] font-bold tracking-title text-[var(--ink)] flex items-center gap-2">
                                        <Megaphone size={17} className="text-[#ff64c8]" />
                                        Announcements
                                    </h3>
                                    <Link href="/dashboard/announcements" className="text-xs font-medium text-[#0075de] hover:underline">
                                        View all
                                    </Link>
                                </div>

                                <div className="space-y-3">
                                    {announcements.slice(0, 3).map((announcement) => (
                                        <div
                                            key={announcement.id}
                                            className="p-3.5 rounded-[10px] bg-[var(--bg-canvas-soft)] border border-[var(--hairline)] hover:bg-[var(--bg-surface-hover)] transition-colors"
                                        >
                                            <div className="flex justify-between items-center mb-1">
                                                <span className="text-[10px] font-semibold bg-[var(--bg-surface)] border border-[var(--hairline)] text-[#0075de] px-2 py-0.5 rounded-full uppercase tracking-wide">
                                                    {announcement.priority}
                                                </span>
                                                <span className="text-[11px] text-[var(--ink-faint)]">
                                                    {format(new Date(announcement.date), 'MMM d')}
                                                </span>
                                            </div>
                                            <h4 className="font-semibold text-sm line-clamp-1 text-[var(--ink)]">{announcement.title}</h4>
                                            <p className="text-xs text-[var(--ink-muted)] line-clamp-2 mt-0.5">{announcement.content}</p>
                                        </div>
                                    ))}
                                    {announcements.length === 0 && (
                                        <p className="text-sm text-[var(--ink-faint)] text-center py-6">No new announcements</p>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </motion.div>
        </PageContainer>
    )
}
