import { getSession } from '@/lib/auth/session'
import { createClient, createAdminClient } from '@/lib/supabase/server'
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

// =============================================================================
// Work Intelligence Overview — /dashboard/work-intelligence
// =============================================================================
// Evidence-first dashboard (spec §18): overview metrics, today's activity,
// employee roster with drill-down, open anomalies.
// Employees see only what THEY pushed into the code — not everyone's project commits.
// Managers see org-wide evidence.
// =============================================================================
export default async function WorkIntelligencePage() {
    const session = await getSession()
    if (!session) redirect('/login')

    const supabase = await createClient()
    const adminSupabase = await createAdminClient()
    const isManager = isRoleAtLeast(session.role, 'manager')

    // ── Employee view: show only what the current user pushed into the code ────
    if (!isManager) {
        const weekAgo = new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString()

        // 1. Resolve employee record for this user
        const { data: myEmployee } = await adminSupabase
            .from('org_employees')
            .select('id, full_name, position')
            .eq('organization_id', session.organizationId)
            .eq('user_id', session.userId)
            .maybeSingle()

        // 2. Resolve linked GitHub accounts
        const { data: myAccounts } = await adminSupabase
            .from('git_accounts')
            .select('id, github_username')
            .eq('organization_id', session.organizationId)
            .or(`user_id.eq.${session.userId}${myEmployee ? `,employee_id.eq.${myEmployee.id}` : ''}`)

        const accountIds = (myAccounts ?? []).map((a: { id: string }) => a.id)
        const githubUsernames = (myAccounts ?? [])
            .map((a: { github_username: string }) => a.github_username)
            .filter(Boolean)

        const hasIdentity = accountIds.length > 0 || githubUsernames.length > 0

        // Build identity match filters for commits and PRs
        const commitFilterParts: string[] = []
        if (accountIds.length > 0) {
            commitFilterParts.push(`git_account_id.in.(${accountIds.join(',')})`)
        }
        if (githubUsernames.length > 0) {
            commitFilterParts.push(`github_actor.in.(${githubUsernames.join(',')})`)
        }
        const commitFilter = commitFilterParts.length > 0 ? commitFilterParts.join(',') : null

        const prFilterParts: string[] = []
        if (accountIds.length > 0) {
            prFilterParts.push(`git_account_id.in.(${accountIds.join(',')})`)
        }
        if (githubUsernames.length > 0) {
            prFilterParts.push(`author_username.in.(${githubUsernames.join(',')})`)
        }
        const prFilter = prFilterParts.length > 0 ? prFilterParts.join(',') : null

        let commitCountQuery = supabase
            .from('git_commits')
            .select('id', { count: 'exact', head: true })
            .eq('organization_id', session.organizationId)
            .gte('committed_at', weekAgo)
        if (commitFilter) {
            commitCountQuery = commitCountQuery.or(commitFilter)
        } else {
            commitCountQuery = commitCountQuery.eq('id', '00000000-0000-0000-0000-000000000000')
        }

        let prCountQuery = supabase
            .from('git_pull_requests')
            .select('id', { count: 'exact', head: true })
            .eq('organization_id', session.organizationId)
            .gte('gh_created_at', weekAgo)
        if (prFilter) {
            prCountQuery = prCountQuery.or(prFilter)
        } else {
            prCountQuery = prCountQuery.eq('id', '00000000-0000-0000-0000-000000000000')
        }

        let recentCommitsQuery = supabase
            .from('git_commits')
            .select('id, sha, message, committed_at, change_category, additions, deletions, github_actor, url, git_repositories(full_name)')
            .eq('organization_id', session.organizationId)
            .order('committed_at', { ascending: false })
            .limit(10)
        if (commitFilter) {
            recentCommitsQuery = recentCommitsQuery.or(commitFilter)
        } else {
            recentCommitsQuery = recentCommitsQuery.eq('id', '00000000-0000-0000-0000-000000000000')
        }

        const [myCommits, myPRs, myRecentCommits] = await Promise.all([
            commitCountQuery,
            prCountQuery,
            hasIdentity ? recentCommitsQuery : Promise.resolve({ data: [] }),
        ])

        const recentCommits = (myRecentCommits.data ?? []) as Array<{
            id: string
            sha: string
            message: string
            committed_at: string
            change_category: string | null
            additions: number
            deletions: number
            github_actor: string | null
            url: string | null
            git_repositories: { full_name: string } | { full_name: string }[] | null
        }>

        return (
            <PageContainer>
                <PageHero
                    eyebrow="Work Intelligence"
                    title="My Work Overview"
                    subtitle="Your personal code contributions — commits and pull requests you have pushed."
                    action={<WorkIntelligenceNav manager={false} />}
                />

                {/* Personal metric cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Card className="p-5" elevated>
                        <div className="flex items-center gap-2 text-xs font-medium text-[var(--ink-muted)]">
                            <GitCommitHorizontal className="h-4 w-4 text-[#0075de]" /> My Commits (7d)
                        </div>
                        <div className="text-[28px] font-bold text-[var(--ink)] mt-1.5 tabular-nums">{myCommits.count ?? 0}</div>
                        <div className="text-xs text-[var(--ink-faint)] mt-0.5">
                            {githubUsernames.length > 0
                                ? `@${githubUsernames.join(', @')}`
                                : 'No GitHub account connected'}
                        </div>
                    </Card>
                    <Card className="p-5" elevated>
                        <div className="flex items-center gap-2 text-xs font-medium text-[var(--ink-muted)]">
                            <GitPullRequest className="h-4 w-4 text-[#2a9d99]" /> My Pull Requests (7d)
                        </div>
                        <div className="text-[28px] font-bold text-[var(--ink)] mt-1.5 tabular-nums">{myPRs.count ?? 0}</div>
                        <div className="text-xs text-[var(--ink-faint)] mt-0.5">opened by you in the last 7 days</div>
                    </Card>
                </div>

                {/* Recent personal commits */}
                <Card className="p-6">
                    <h2 className="text-base font-semibold text-[var(--ink)] flex items-center gap-2 mb-4">
                        <GitCommitHorizontal className="h-4 w-4 text-[#0075de]" /> My Recent Commits
                    </h2>
                    {!hasIdentity ? (
                        <p className="text-sm text-[var(--ink-muted)] py-4">
                            No GitHub account linked yet. Connect your GitHub account under{' '}
                            <Link href="/settings/integrations/github" className="text-[#0075de] hover:underline">
                                Settings → Integrations
                            </Link>{' '}
                            to see your commits and activity here.
                        </p>
                    ) : recentCommits.length === 0 ? (
                        <p className="text-sm text-[var(--ink-muted)] py-4">No commits pushed by your account yet.</p>
                    ) : (
                        <ul className="divide-y divide-[var(--hairline)]">
                            {recentCommits.map((c) => {
                                const repo = Array.isArray(c.git_repositories)
                                    ? c.git_repositories[0]?.full_name
                                    : c.git_repositories?.full_name
                                return (
                                    <li key={c.id} className="py-3 flex items-start gap-3">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                                {c.url ? (
                                                    <a href={c.url} target="_blank" rel="noreferrer"
                                                        className="font-mono text-xs text-[#0075de] hover:underline">
                                                        {c.sha.slice(0, 7)}
                                                    </a>
                                                ) : (
                                                    <span className="font-mono text-xs text-[var(--ink-faint)]">{c.sha.slice(0, 7)}</span>
                                                )}
                                                {c.change_category && (
                                                    <Badge variant="outline" className="text-[10px]">{c.change_category}</Badge>
                                                )}
                                                <span className="text-xs text-[var(--ink-faint)] ml-auto whitespace-nowrap tabular-nums">
                                                    {new Date(c.committed_at).toLocaleString([], {
                                                        month: 'short', day: 'numeric',
                                                        hour: '2-digit', minute: '2-digit',
                                                    })}
                                                </span>
                                            </div>
                                            <div className="text-sm text-[var(--ink)] mt-0.5">
                                                {c.message.split('\n')[0].slice(0, 100)}
                                            </div>
                                            <div className="text-xs text-[var(--ink-muted)] mt-0.5 tabular-nums">
                                                {repo ?? '—'}{' '}
                                                <span className="text-[#1aae39]">+{c.additions}</span>{' '}
                                                <span className="text-[#dd5b00]">−{c.deletions}</span>
                                            </div>
                                        </div>
                                    </li>
                                )
                            })}
                        </ul>
                    )}
                    {recentCommits.length > 0 && (
                        <div className="mt-4 pt-3 border-t border-[var(--hairline)]">
                            <Link href="/dashboard/work-intelligence/git-activity"
                                className="text-sm font-medium text-[#0075de] hover:underline">
                                View all your git activity →
                            </Link>
                        </div>
                    )}
                </Card>
            </PageContainer>
        )
    }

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
                action={<WorkIntelligenceNav manager={isManager} />}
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
