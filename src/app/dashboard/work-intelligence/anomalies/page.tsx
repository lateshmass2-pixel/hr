import { getSession } from '@/lib/auth/session'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { PageContainer } from '@/components/layout/PageContainer'
import { PageHero } from '@/components/layout/PageHero'
import { WorkIntelligenceNav } from '../nav'
import { isRoleAtLeast } from '@/lib/rbac/types'

const STATUS_STYLES: Record<string, string> = {
    NORMAL: 'bg-[var(--bg-canvas-soft)] text-[var(--ink-muted)]',
    UNUSUAL: 'bg-[#dd5b00]/10 text-[#dd5b00] border-[#dd5b00]/25',
    REVIEW_REQUIRED: 'bg-[#dd5b00]/15 text-[#dd5b00] border-[#dd5b00]/30',
    INSUFFICIENT_EVIDENCE: 'bg-[var(--bg-canvas-soft)] text-[var(--ink-muted)]',
}

export default async function AnomaliesPage() {
    const session = await getSession()
    if (!session) redirect('/login')

    const supabase = await createClient()
    const isManager = isRoleAtLeast(session.role, 'manager')
    if (!isManager) redirect('/dashboard/work-intelligence/git-activity')

    let query = supabase
        .from('activity_anomalies')
        .select(`
            id, employee_id, severity, rule_code, reason, explanation,
            evidence, status, detected_at,
            org_employees ( full_name )
        `)
        .eq('organization_id', session.organizationId)
        .order('detected_at', { ascending: false })
        .limit(50)

    if (!isManager) {
        const { data: myEmployee } = await supabase
            .from('org_employees')
            .select('id')
            .eq('organization_id', session.organizationId)
            .eq('user_id', session.userId)
            .maybeSingle()
        query = myEmployee
            ? query.eq('employee_id', myEmployee.id)
            : query.eq('employee_id', '00000000-0000-0000-0000-000000000000')
    }

    const { data: anomalies } = await query

    return (
        <PageContainer>
            <PageHero
                eyebrow="Work Intelligence"
                title="Anomalies"
                subtitle="Statistical activity patterns flagged for neutral review."
                action={<WorkIntelligenceNav />}
            />

            <Card className="p-6">
                {!anomalies || anomalies.length === 0 ? (
                    <p className="text-sm text-[var(--ink-muted)] py-4">
                        No anomalies recorded. No statistical review rules have triggered.
                    </p>
                ) : (
                    <ul className="divide-y divide-[var(--hairline)]">
                        {(anomalies as any[]).map((a) => {
                            const name = a.employee_id
                                ? (Array.isArray(a.org_employees)
                                    ? a.org_employees[0]?.full_name ?? 'Unknown'
                                    : a.org_employees?.full_name ?? 'Unknown')
                                : 'Unattributed'
                            const evidence = Array.isArray(a.evidence) ? (a.evidence as string[]) : []
                            return (
                                <li key={a.id} className="py-3.5 space-y-1.5">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <span className="font-medium text-sm text-[var(--ink)]">{name}</span>
                                        <Badge variant="outline" className={STATUS_STYLES[a.severity] ?? ''}>
                                            {a.severity.replaceAll('_', ' ')}
                                        </Badge>
                                        <Badge variant="secondary">{a.rule_code}</Badge>
                                        <span className="text-xs text-[var(--ink-faint)]">
                                            {new Date(a.detected_at).toLocaleString()} · {a.status}
                                        </span>
                                    </div>
                                    <p className="text-sm text-[var(--ink-secondary)]">{a.reason}</p>
                                    <p className="text-xs text-[var(--ink-muted)]">{a.explanation}</p>
                                    {evidence.length > 0 && (
                                        <details className="text-xs text-[var(--ink-muted)] pt-1">
                                            <summary className="cursor-pointer select-none font-medium text-[#0075de]">
                                                Evidence ({evidence.length})
                                            </summary>
                                            <ul className="mt-1 space-y-0.5 list-disc list-inside">
                                                {evidence.slice(0, 15).map((ev, i) => (
                                                    <li key={i}>{ev}</li>
                                                ))}
                                            </ul>
                                        </details>
                                    )}
                                </li>
                            )
                        })}
                    </ul>
                )}
            </Card>
        </PageContainer>
    )
}
