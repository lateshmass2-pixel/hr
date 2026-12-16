import { getSession } from '@/lib/auth/session'
import { createClient, createAdminClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { PageContainer } from '@/components/layout/PageContainer'
import { PageHero } from '@/components/layout/PageHero'
import { WorkIntelligenceNav } from '../nav'
import { isRoleAtLeast } from '@/lib/rbac/types'

// =============================================================================
// Git Activity — /dashboard/work-intelligence/git-activity
// =============================================================================
// Recent commits/pushes/PRs. Employees see only what they pushed;
// managers see org-wide activity.
// =============================================================================
export default async function GitActivityPage() {
    const session = await getSession()
    if (!session) redirect('/login')

    const supabase = await createClient()
    const adminSupabase = await createAdminClient()
    const isManager = isRoleAtLeast(session.role, 'manager')

    // Employees: restrict to only their own commits/PRs (via their linked git accounts).
    // Managers: see org-wide activity.
    let commitFilter: string | null = null
    let prFilter: string | null = null
    if (!isManager) {
        const { data: myEmployee } = await adminSupabase
            .from('org_employees')
            .select('id')
            .eq('organization_id', session.organizationId)
            .eq('user_id', session.userId)
            .maybeSingle()

        const { data: myAccounts } = await adminSupabase
            .from('git_accounts')
            .select('id, github_username')
            .eq('organization_id', session.organizationId)
            .or(`user_id.eq.${session.userId}${myEmployee ? `,employee_id.eq.${myEmployee.id}` : ''}`)

        const accountIds = (myAccounts ?? []).map((a: { id: string }) => a.id)
        const githubUsernames = (myAccounts ?? [])
            .map((a: { github_username: string }) => a.github_username)
            .filter(Boolean)

        const commitFilterParts: string[] = []
        if (accountIds.length > 0) commitFilterParts.push(`git_account_id.in.(${accountIds.join(',')})`)
        if (githubUsernames.length > 0) commitFilterParts.push(`github_actor.in.(${githubUsernames.join(',')})`)
        commitFilter = commitFilterParts.length > 0 ? commitFilterParts.join(',') : 'id.eq.00000000-0000-0000-0000-000000000000'

        const prFilterParts: string[] = []
        if (accountIds.length > 0) prFilterParts.push(`git_account_id.in.(${accountIds.join(',')})`)
        if (githubUsernames.length > 0) prFilterParts.push(`author_username.in.(${githubUsernames.join(',')})`)
        prFilter = prFilterParts.length > 0 ? prFilterParts.join(',') : 'id.eq.00000000-0000-0000-0000-000000000000'
    }

    let commitQuery = supabase
        .from('git_commits')
        .select(`
            id, sha, message, committed_at, change_category, additions, deletions,
            is_bot, identity_source, github_actor, url,
            git_repositories(full_name),
            git_accounts(github_username)
        `)
        .eq('organization_id', session.organizationId)
        .order('committed_at', { ascending: false })
        .limit(50)
    if (commitFilter) {
        commitQuery = commitQuery.or(commitFilter)
    }
    const { data: commits } = await commitQuery

    let prQuery = supabase
        .from('git_pull_requests')
        .select(`
            id, pr_number, title, state, gh_created_at, merged_at, url,
            author_username, author_is_bot,
            git_repositories(full_name)
        `)
        .eq('organization_id', session.organizationId)
        .order('gh_created_at', { ascending: false, nullsFirst: false })
        .limit(25)
    if (prFilter) {
        prQuery = prQuery.or(prFilter)
    }
    const { data: prs } = await prQuery

    return (
        <PageContainer>
            <PageHero
                eyebrow="Work Intelligence"
                title={isManager ? 'Git Activity' : 'My Git Activity'}
                subtitle={
                    isManager
                        ? 'Recorded commits, pull requests, and repository provenance.'
                        : 'Commits and pull requests from your linked GitHub accounts only.'
                }
                action={<WorkIntelligenceNav manager={isManager} />}
            />

            <Card className="p-6">
                <h2 className="text-base font-semibold text-[var(--ink)] mb-4">
                    {isManager ? 'Recent Commits' : 'My Recent Commits'}
                </h2>
                {!commits || commits.length === 0 ? (
                    <p className="text-sm text-[var(--ink-muted)] py-4">
                        {isManager
                            ? 'No commits recorded yet. Connect GitHub under Settings → Integrations and connect a repository, or wait for the scheduled sync.'
                            : 'No commits found. Make sure your GitHub account is connected under Settings → Integrations.'}
                    </p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="text-left text-[11px] font-semibold uppercase tracking-[0.125px] text-[var(--ink-muted)] border-b border-[var(--hairline)]">
                                    <th className="py-2 pr-3">When</th>
                                    <th className="py-2 pr-3">Commit</th>
                                    <th className="py-2 pr-3">Repository</th>
                                    <th className="py-2 pr-3">Pushed by</th>
                                    <th className="py-2 pr-3">Category</th>
                                    <th className="py-2 pr-3">Changes</th>
                                    <th className="py-2">Identity</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--hairline)]">
                                {(commits as Array<{
                                    id: string
                                    sha: string
                                    message: string
                                    committed_at: string
                                    change_category: string | null
                                    additions: number
                                    deletions: number
                                    is_bot: boolean
                                    identity_source: string
                                    github_actor: string | null
                                    url: string | null
                                    git_repositories: { full_name: string } | { full_name: string }[] | null
                                    git_accounts: { github_username: string } | { github_username: string }[] | null
                                }>).map((c) => {
                                    const repo = Array.isArray(c.git_repositories)
                                        ? c.git_repositories[0]?.full_name
                                        : c.git_repositories?.full_name
                                    const author = Array.isArray(c.git_accounts)
                                        ? c.git_accounts[0]?.github_username
                                        : c.git_accounts?.github_username
                                    return (
                                        <tr key={c.id} className="align-top hover:bg-[var(--bg-surface-hover)] transition-colors">
                                            <td className="py-2.5 pr-3 text-xs text-[var(--ink-faint)] whitespace-nowrap">
                                                {new Date(c.committed_at).toLocaleString([], {
                                                    month: 'short', day: 'numeric',
                                                    hour: '2-digit', minute: '2-digit',
                                                })}
                                            </td>
                                            <td className="py-2.5 pr-3">
                                                {c.url ? (
                                                    <a href={c.url} target="_blank" rel="noreferrer" className="font-mono text-xs text-[#0075de] hover:underline">
                                                        {c.sha.slice(0, 7)}
                                                    </a>
                                                ) : (
                                                    <span className="font-mono text-xs text-[var(--ink)]">{c.sha.slice(0, 7)}</span>
                                                )}
                                                <div className="text-[var(--ink-secondary)] max-w-md text-xs mt-0.5">
                                                    {c.message.split('\n')[0].slice(0, 100)}
                                                </div>
                                            </td>
                                            <td className="py-2.5 pr-3 text-xs text-[var(--ink-muted)]">{repo ?? '—'}</td>
                                            <td className="py-2.5 pr-3 text-xs text-[var(--ink-secondary)]">
                                                {c.is_bot ? <Badge variant="secondary">bot</Badge> : (c.github_actor ?? author ?? 'unattributed')}
                                            </td>
                                            <td className="py-2.5 pr-3">
                                                {c.change_category && (
                                                    <Badge variant="outline">{c.change_category}</Badge>
                                                )}
                                            </td>
                                            <td className="py-2.5 pr-3 text-xs text-[var(--ink-muted)] tabular-nums">
                                                +{c.additions} / −{c.deletions}
                                            </td>
                                            <td className="py-2.5">
                                                <Badge variant="secondary" className="text-[10px]">
                                                    {c.identity_source.replaceAll('_', ' ')}
                                                </Badge>
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>

            <Card className="p-6">
                <h2 className="text-base font-semibold text-[var(--ink)] mb-4">
                    {isManager ? 'Recent Pull Requests' : 'My Pull Requests'}
                </h2>
                {!prs || prs.length === 0 ? (
                    <p className="text-sm text-[var(--ink-muted)] py-4">
                        {isManager ? 'No pull requests recorded yet.' : 'No pull requests found for your GitHub accounts.'}
                    </p>
                ) : (
                    <ul className="divide-y divide-[var(--hairline)]">
                        {(prs as any[]).map((p) => {
                            const repo = Array.isArray(p.git_repositories)
                                ? p.git_repositories[0]?.full_name
                                : p.git_repositories?.full_name
                            return (
                                <li key={p.id} className="py-2.5 flex items-center gap-3 text-sm">
                                    <Badge variant="secondary" className="capitalize">{p.state}</Badge>
                                    <a href={p.url ?? '#'} target="_blank" rel="noreferrer" className="flex-1 text-[var(--ink)] hover:text-[#0075de] hover:underline truncate">
                                        #{p.pr_number} {p.title.slice(0, 90)}
                                    </a>
                                    <span className="text-xs text-[var(--ink-muted)]">{repo ?? ''}</span>
                                    <span className="text-xs text-[var(--ink-faint)]">
                                        {p.author_is_bot ? 'bot' : (p.author_username ?? 'unknown')}
                                    </span>
                                    <span className="text-xs text-[var(--ink-faint)]">
                                        {p.gh_created_at ? new Date(p.gh_created_at).toLocaleDateString() : ''}
                                    </span>
                                </li>
                            )
                        })}
                    </ul>
                )}
            </Card>
        </PageContainer>
    )
}
