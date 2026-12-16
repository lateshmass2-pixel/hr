import { getSession } from '@/lib/auth/session'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { PageContainer } from '@/components/layout/PageContainer'
import { PageHero } from '@/components/layout/PageHero'
import { WorkIntelligenceNav } from '../nav'
import { Sparkles, Bot } from 'lucide-react'
import { isRoleAtLeast } from '@/lib/rbac/types'

export default async function AiAutomationPage() {
    const session = await getSession()
    if (!session) redirect('/login')

    const supabase = await createClient()
    if (!isRoleAtLeast(session.role, 'manager')) redirect('/dashboard/work-intelligence/git-activity')

    const [{ data: agentEvents }, { data: automationEvents }] = await Promise.all([
        supabase
            .from('agent_events')
            .select(`
                id, agent_type, agent_name, detection_basis, confidence, created_at,
                commit_id, pull_request_id,
                git_commits ( sha, message )
            `)
            .eq('organization_id', session.organizationId)
            .order('created_at', { ascending: false })
            .limit(50),
        supabase
            .from('automation_events')
            .select(`
                id, bot_type, bot_name, automation_source, source_kind, created_at,
                commit_id, push_event_id, pull_request_id
            `)
            .eq('organization_id', session.organizationId)
            .order('created_at', { ascending: false })
            .limit(50),
    ])

    return (
        <PageContainer>
            <PageHero
                eyebrow="Work Intelligence"
                title="AI & Automation"
                subtitle="Explicit provenance from co-author trailers, GitHub Apps, and bot accounts."
                action={<WorkIntelligenceNav />}
            />

            <Card className="p-6">
                <h2 className="text-base font-semibold text-[var(--ink)] flex items-center gap-2 mb-3">
                    <Sparkles className="h-4 w-4 text-[#0075de]" /> AI Agent Activity
                </h2>
                {!agentEvents || agentEvents.length === 0 ? (
                    <p className="text-sm text-[var(--ink-muted)] py-4">
                        No AI-agent provenance detected in recent activity.
                    </p>
                ) : (
                    <ul className="divide-y divide-[var(--hairline)]">
                        {(agentEvents as any[]).map((e) => {
                            const commit = Array.isArray(e.git_commits)
                                ? e.git_commits[0]
                                : e.git_commits
                            return (
                                <li key={e.id} className="py-2.5 flex items-center gap-3 flex-wrap text-sm">
                                    <Badge variant="outline">
                                        {e.agent_name ?? e.agent_type}
                                    </Badge>
                                    <Badge variant="secondary">{e.agent_type}</Badge>
                                    <span className="text-xs text-[var(--ink-muted)]">
                                        basis: {e.detection_basis.replaceAll('_', ' ')} · confidence: {e.confidence}
                                    </span>
                                    {commit && (
                                        <span className="text-xs text-[var(--ink-faint)] font-mono">
                                            {commit.sha.slice(0, 7)} — {commit.message.split('\n')[0].slice(0, 70)}
                                        </span>
                                    )}
                                    <span className="text-xs text-[var(--ink-faint)] ml-auto">
                                        {new Date(e.created_at).toLocaleString()}
                                    </span>
                                </li>
                            )
                        })}
                    </ul>
                )}
            </Card>

            <Card className="p-6">
                <h2 className="text-base font-semibold text-[var(--ink)] flex items-center gap-2 mb-3">
                    <Bot className="h-4 w-4 text-[var(--ink-muted)]" /> Bots & Automation
                </h2>
                {!automationEvents || automationEvents.length === 0 ? (
                    <p className="text-sm text-[var(--ink-muted)] py-4">No bot activity recorded yet.</p>
                ) : (
                    <ul className="divide-y divide-[var(--hairline)]">
                        {(automationEvents as any[]).map((e) => (
                            <li key={e.id} className="py-2.5 flex items-center gap-3 flex-wrap text-sm">
                                <Badge variant="secondary">{e.bot_type}</Badge>
                                <span className="font-medium text-[var(--ink)]">{e.bot_name}</span>
                                <span className="text-xs text-[var(--ink-muted)]">on {e.source_kind}</span>
                                <span className="text-xs text-[var(--ink-faint)] ml-auto">
                                    {new Date(e.created_at).toLocaleString()}
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
            </Card>
        </PageContainer>
    )
}
