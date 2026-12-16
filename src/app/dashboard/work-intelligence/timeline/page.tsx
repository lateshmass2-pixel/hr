import { getSession } from '@/lib/auth/session'
import { createClient, createAdminClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { PageContainer } from '@/components/layout/PageContainer'
import { PageHero } from '@/components/layout/PageHero'
import { WorkIntelligenceNav } from '../nav'
import { buildTimeline } from '@/lib/work-intelligence/timeline'
import { isRoleAtLeast } from '@/lib/rbac/types'

export default async function TimelinePage({
    searchParams,
}: {
    searchParams: Promise<{ employeeId?: string }>
}) {
    const session = await getSession()
    if (!session) redirect('/login')

    const params = await searchParams
    const supabase = await createClient()
    const adminSupabase = await createAdminClient()
    const isManager = isRoleAtLeast(session.role, 'manager')
    if (!isManager) redirect('/dashboard/work-intelligence/git-activity')

    let employeeId: string | undefined
    let employeeName = 'Your work'
    if (params.employeeId) {
        if (!isManager) redirect('/dashboard/work-intelligence/timeline')
        const { data: emp } = await adminSupabase
            .from('org_employees')
            .select('id, full_name')
            .eq('organization_id', session.organizationId)
            .eq('id', params.employeeId)
            .maybeSingle()
        if (!emp) redirect('/dashboard/work-intelligence/timeline')
        employeeId = emp.id
        employeeName = `${emp.full_name}'s work`
    } else {
        const { data: myEmployee } = await adminSupabase
            .from('org_employees')
            .select('id')
            .eq('organization_id', session.organizationId)
            .eq('user_id', session.userId)
            .maybeSingle()
        employeeId = myEmployee?.id ?? undefined
    }

    const timeline = employeeId
        ? await buildTimeline(supabase, {
            organizationId: session.organizationId,
            employeeId,
            limit: 150,
        })
        : []

    return (
        <PageContainer>
            <PageHero
                eyebrow="Work Intelligence"
                title="Work Timeline"
                subtitle="Observed, timestamped events from GitHub."
                action={<WorkIntelligenceNav />}
            />

            <Card className="p-6">
                <h2 className="text-base font-semibold text-[var(--ink)] mb-1">{employeeName}</h2>
                <p className="text-xs text-[var(--ink-faint)] mb-5">
                    Each entry is an observed, timestamped event from GitHub. Gaps between events remain visible gaps.
                </p>

                {timeline.length === 0 ? (
                    <p className="text-sm text-[var(--ink-muted)] py-6">
                        No timeline events yet. Events appear once GitHub is connected and a repository is syncing.
                    </p>
                ) : (
                    <ol className="relative border-l border-[var(--hairline)] ml-3 space-y-4">
                        {timeline.map((entry, i) => (
                            <li key={`${entry.sourceTable}-${entry.sourceId}-${i}`} className="ml-4">
                                <div className="absolute -left-[5px] mt-1.5 h-2.5 w-2.5 rounded-full bg-[#0075de] border-2 border-[var(--bg-surface)]" />
                                <div className="flex items-center gap-2 flex-wrap">
                                    <span className="text-xs text-[var(--ink-faint)] whitespace-nowrap">
                                        {new Date(entry.time).toLocaleString([], {
                                            month: 'short', day: 'numeric',
                                            hour: '2-digit', minute: '2-digit',
                                        })}
                                    </span>
                                    <Badge variant="secondary" className="capitalize">
                                        {entry.kind.replaceAll('_', ' ')}
                                    </Badge>
                                </div>
                                <p className="text-sm text-[var(--ink-secondary)] mt-0.5">{entry.description}</p>
                            </li>
                        ))}
                    </ol>
                )}
            </Card>
        </PageContainer>
    )
}
