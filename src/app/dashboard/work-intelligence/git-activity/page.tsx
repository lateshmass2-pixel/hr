import { getSession } from '@/lib/auth/session'
import { createClient, createAdminClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { PageContainer } from '@/components/layout/PageContainer'
import { PageHero } from '@/components/layout/PageHero'
import { WorkIntelligenceNav } from '../nav'
import { isRoleAtLeast } from '@/lib/rbac/types'

export default async function GitActivityPage() {
    const session = await getSession()
    if (!session) redirect('/login')

    const supabase = await createClient()
    const adminSupabase = await createAdminClient()
    const isManager = isRoleAtLeast(session.role, 'manager')

    let accountFilter: string[] | null = null
    if (!isManager) {
        const { data: accounts } = await adminSupabase
            .from('git_accounts')
            .select('id')
            .eq('organization_id', session.organizationId)
            .eq('user_id', session.userId)
        accountFilter = (accounts ?? []).map((a: { id: string }) => a.id)
    }

    let commitQuery = supabase
        .from('git_commits')
        .select(`
            id, sha, message, committed_at, change_category, additions, deletions,
            is_bot, identity_source, url,
            git_repositories(full_name),
            git_accounts(github_username)
        `)
        .eq('organization_id', session.organizationId)
        .order('committed_at', { ascending: false })
        .limit(50)
    if (accountFilter) {
        commitQuery = accountFilter.length
            ? commitQuery.in('git_account_id', accountFilter)
            : commitQuery.eq('git_account_id', '00000000-0000-0000-0000-000000000000')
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
    if (accountFilter) {
        prQuery = accountFilter.length
            ? prQuery.in('git_account_id', accountFilter)
            : prQuery.eq('git_account_id', '00000000-0000-0000-0000-000000000000')
    }
    const { data: prs } = await prQuery

    return (
        <PageContainer>
            <PageHero
                eyebrow="Work Intelligence"
                title="Git Activity"
                subtitle="Recorded commits, pull requests, and repository provenance."
                action={<WorkIntelligenceNav />}
            />

            <Card className="p-6">
                <h2 className="text-base font-semibold text-[var(--ink)] mb-4">Recent Commits</h2>
                {!commits || commits.length === 0 ? (
                    <p className="text-sm text-[var(--ink-muted)] py-4">
                        No commits recorded yet. Connect GitHub under Settings → Integrations and connect a repository.
                    </p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="text-left text-[11px] font-semibold uppercase tracking-[0.125px] text-[var(--ink-muted)] border-b border-[var(--hairline)]">
                                    <th className="py-2 pr-3">When</th>
                                    <th className="py-2 pr-3">Commit</th>
                                    <th className="py-2 pr-3">Repository</th>
                                    <th className="py-2 pr-3">Author</th>
                                    <th className="py-2 pr-3">Category</th>
                                    <th className="py-2 pr-3">Changes</th>
                                    <th className="py-2">Identity</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--hairline)]">
                                {(commits as any[]).map((c) => {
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
                                                {c.is_bot ? <Badge variant="secondary">bot</Badge> : (author ?? 'unattributed')}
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
                <h2 className="text-base font-semibold text-[var(--ink)] mb-4">Recent Pull Requests</h2>
                {!prs || prs.length === 0 ? (
                    <p className="text-sm text-[var(--ink-muted)] py-4">No pull requests recorded yet.</p>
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
