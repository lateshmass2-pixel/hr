import { getSession } from '@/lib/auth/session'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { PageContainer } from '@/components/layout/PageContainer'
import { PageHero } from '@/components/layout/PageHero'
import {
    getWorkIntelligenceOverview,
    getEmployeeGitSummaries,
    getTodayActivityFeed,
} from '@/lib/work-intelligence/queries'
import { WorkIntelligenceNav } from './nav'
import { isRoleAtLeast } from '@/lib/rbac/types'
import { Activity, GitCommitHorizontal, GitPullRequest, ShieldCheck, AlertTriangle, Bot, Sparkles } from 'lucide-react'

export default async function WorkIntelligencePage() {
    const session = await getSession()
    if (!session) redirect('/login')

    const supabase = await createClient()
    const isManager = isRoleAtLeast(session.role, 'manager')

    const overview = await getWorkIntelligenceOverview(supabase, session.organizationId)
    const activity = isManager
        ? await getTodayActivityFeed(supabase, session.organizationId, 30)
        : []
    const employees = isManager
        ? await getEmployeeGitSummaries(supabase, session.organizationId)
        : []

    return (
        <PageContainer>
            <PageHero
                eyebrow="Work Intelligence"
                title="Work Intelligence"
                subtitle="Verifiable engineering evidence from GitHub — commits, reviews, CI, and task correlation."
                action={<WorkIntelligenceNav />}
            />

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="p-5" elevated>
                    <div className="flex items-center gap-2 text-xs font-medium text-[var(--ink-muted)]">
                        <GitCommitHorizontal className="h-4 w-4 text-[#0075de]" /> Commits (7d)
                    </div>
                    <div className="text-[28px] font-bold text-[var(--ink)] mt-1.5 tabular-nums">{overview.commitsLast7Days}</div>
                    <div className="text-xs text-[var(--ink-faint)] mt-0.5">{overview.connectedRepositories} repositories connected</div>
                </Card>

                <Card className="p-5" elevated>
                    <div className="flex items-center gap-2 text-xs font-medium text-[var(--ink-muted)]">
                        <GitPullRequest className="h-4 w-4 text-[#2a9d99]" /> Pull Requests (7d)
                    </div>
                    <div className="text-[28px] font-bold text-[var(--ink)] mt-1.5 tabular-nums">{overview.prsLast7Days}</div>
                    <div className="text-xs text-[var(--ink-faint)] mt-0.5">{overview.reviewsLast7Days} reviews</div>
                </Card>

                <Card className="p-5" elevated>
                    <div className="flex items-center gap-2 text-xs font-medium text-[var(--ink-muted)]">
                        <ShieldCheck className="h-4 w-4 text-[#1aae39]" /> Verified reports (30d)
                    </div>
                    <div className="text-[28px] font-bold text-[#1aae39] mt-1.5 tabular-nums">{overview.verifiedReports}</div>
                    <div className="text-xs text-[var(--ink-faint)] mt-0.5">
                        {overview.reviewRequiredReports} review · {overview.insufficientEvidenceReports} insufficient
                    </div>
                </Card>

                <Card className="p-5" elevated>
                    <div className="flex items-center gap-2 text-xs font-medium text-[var(--ink-muted)]">
                        <AlertTriangle className="h-4 w-4 text-[#dd5b00]" /> Open anomalies
                    </div>
                    <div className={`text-[28px] font-bold mt-1.5 tabular-nums ${overview.openAnomalies > 0 ? 'text-[#dd5b00]' : 'text-[var(--ink)]'}`}>
                        {overview.openAnomalies}
                    </div>
                    <div className="text-xs text-[var(--ink-faint)] mt-0.5">patterns flagged for review</div>
                </Card>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
                <Card className="p-6">
                    <h2 className="text-base font-semibold text-[var(--ink)] flex items-center gap-2 mb-4">
                        <Activity className="h-4 w-4 text-[#0075de]" /> Today&apos;s Activity
                    </h2>
                    {activity.length === 0 ? (
                        <p className="text-sm text-[var(--ink-muted)] py-4">
                            No activity recorded today yet{isManager ? '' : ' (managers see the org-wide feed here)'}.
                        </p>
                    ) : (
                        <ul className="space-y-2.5 max-h-96 overflow-y-auto">
                            {activity.map((row) => (
                                <li key={`${row.kind}-${row.id}`} className="text-sm border-b border-[var(--hairline)] pb-2.5 last:border-0">
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs text-[var(--ink-faint)] w-14 shrink-0 tabular-nums">
                                            {new Date(row.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                        <Badge variant="secondary" className="capitalize">{row.kind}</Badge>
                                        <span className="text-xs text-[var(--ink-muted)]">{row.actor ?? 'unknown'}</span>
                                    </div>
                                    <div className="pl-16 text-[var(--ink-secondary)] mt-0.5">{row.description}</div>
                                </li>
                            ))}
                        </ul>
                    )}
                </Card>

                <Card className="p-6">
                    <h2 className="text-base font-semibold text-[var(--ink)] flex items-center gap-2 mb-4">
                        <ShieldCheck className="h-4 w-4 text-[#0075de]" /> Employees
                    </h2>
                    {!isManager ? (
                        <p className="text-sm text-[var(--ink-muted)] py-4">
                            Managers and above see the employee evidence roster here. Your own evidence is on Daily Work and Work Timeline.
                        </p>
                    ) : employees.length === 0 ? (
                        <p className="text-sm text-[var(--ink-muted)] py-4">No active employees found.</p>
                    ) : (
                        <ul className="max-h-96 overflow-y-auto divide-y divide-[var(--hairline)]">
                            {employees.map((e) => (
                                <li key={e.employeeId} className="flex items-center gap-3 py-2.5">
                                    <div className="h-8 w-8 rounded-full bg-[#0075de]/10 text-[#0075de] border border-[var(--hairline)] flex items-center justify-center text-xs font-semibold">
                                        {e.fullName.charAt(0).toUpperCase()}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <Link
                                            href={`/dashboard/work-intelligence/employee/${e.employeeId}`}
                                            className="text-sm font-medium text-[var(--ink)] hover:text-[#0075de] hover:underline"
                                        >
                                            {e.fullName}
                                        </Link>
                                        <div className="text-xs text-[var(--ink-muted)]">
                                            {e.githubUsernames.length > 0
                                                ? `@${e.githubUsernames.join(', @')}`
                                                : 'no GitHub connected'}
                                            {' · '}{e.commits7d} commits (7d)
                                        </div>
                                    </div>
                                    {e.lastReportStatus && (
                                        <Badge variant="secondary" className="capitalize">
                                            {e.lastReportStatus.replaceAll('_', ' ').toLowerCase()}
                                        </Badge>
                                    )}
                                </li>
                            ))}
                        </ul>
                    )}
                </Card>
            </div>

            <Card className="p-6">
                <h2 className="text-base font-semibold text-[var(--ink)] flex items-center gap-2 mb-3">
                    <Sparkles className="h-4 w-4 text-[#0075de]" /> AI & Automation (explicit provenance only)
                </h2>
                <div className="flex flex-wrap gap-6 text-sm">
                    <div className="flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-[#0075de]" />
                        <span className="font-semibold text-[var(--ink)]">{overview.agentEventsCount}</span>
                        <span className="text-[var(--ink-muted)]">AI-agent events detected via co-author trailers / app identities</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Bot className="h-4 w-4 text-[var(--ink-muted)]" />
                        <span className="font-semibold text-[var(--ink)]">{overview.automationEventsCount}</span>
                        <span className="text-[var(--ink-muted)]">bot/automation events (Dependabot, CI apps, …)</span>
                    </div>
                </div>
                <p className="text-xs text-[var(--ink-faint)] mt-2">
                    HEMS only records AI/automation involvement when GitHub metadata explicitly shows it. It never guesses from code style.
                </p>
            </Card>
        </PageContainer>
    )
}
