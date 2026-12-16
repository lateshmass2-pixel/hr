import { getAllEmployees, getAllReviews } from '@/app/actions/performance'
import { PerformanceReviewPanel } from './review-panel'
import { Users } from 'lucide-react'
import { PageContainer } from '@/components/layout/PageContainer'
import { PageHero } from '@/components/layout/PageHero'
import { Card } from '@/components/ui/card'
import { requireSession } from '@/lib/auth/session'
import { hasPermission } from '@/lib/rbac/types'

export const dynamic = 'force-dynamic'

export default async function PerformancePage() {
    const session = await requireSession()
    const canManagePerformance = hasPermission(session.role, 'performance:create')

    let employees = []
    if (canManagePerformance) {
        employees = await getAllEmployees()
    } else {
        employees = [{
            id: session.userId,
            full_name: session.name || 'My Detailed Report',
            email: session.email || '',
            position: 'Employee Insights',
            role: session.role
        }]
    }

    const reviews = employees.length > 0 ? await getAllReviews(employees.map(e => e.id)) : []
    const reviewsMap = new Map(reviews.map(r => [r.employee_id, r]))

    return (
        <PageContainer>
            <PageHero
                eyebrow="People"
                title="Performance Reviews"
                subtitle="Generate and review AI-powered performance evaluations from verified work logs."
            />

            {employees.length === 0 ? (
                <Card className="p-12 text-center flex flex-col items-center justify-center min-h-[360px]">
                    <div className="w-12 h-12 bg-[var(--bg-canvas-soft)] rounded-[12px] flex items-center justify-center mb-3 border border-[var(--hairline)] text-[var(--ink-faint)]">
                        <Users className="h-6 w-6" />
                    </div>
                    <p className="text-[var(--ink-muted)] text-sm">No employees found.</p>
                </Card>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-1">
                        <Card noPadding className="sticky top-16 overflow-hidden">
                            <div className="px-5 py-3.5 border-b border-[var(--hairline)] bg-[var(--bg-canvas-soft)]">
                                <h3 className="font-semibold text-sm text-[var(--ink)] flex items-center gap-2">
                                    <Users className="h-4 w-4 text-[#0075de]" />
                                    Employees <span className="text-[var(--ink-faint)] font-normal">({employees.length})</span>
                                </h3>
                            </div>
                            <div className="divide-y divide-[var(--hairline)] max-h-[calc(100vh-220px)] overflow-y-auto">
                                {employees.map((employee) => (
                                    <a
                                        key={employee.id}
                                        href={`#employee-${employee.id}`}
                                        className="block px-4 py-3 hover:bg-[var(--bg-surface-hover)] transition-colors group"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 rounded-full bg-[#0075de]/10 text-[#0075de] border border-[var(--hairline)] flex items-center justify-center text-xs font-bold shrink-0">
                                                {(employee.full_name || 'U').split(' ').map((n: string) => n[0]).join('').slice(0, 2)}
                                            </div>
                                            <div className="min-w-0">
                                                <div className="font-medium text-sm text-[var(--ink)] group-hover:text-[#0075de] transition-colors truncate">
                                                    {employee.full_name}
                                                </div>
                                                <div className="text-xs text-[var(--ink-muted)] truncate">
                                                    {canManagePerformance ? (employee.position || 'Employee') : 'My Performance Overview'}
                                                </div>
                                            </div>
                                        </div>
                                    </a>
                                ))}
                            </div>
                        </Card>
                    </div>

                    <div className="lg:col-span-2 space-y-5">
                        {employees.map((employee) => (
                            <div key={employee.id} id={`employee-${employee.id}`} className="scroll-mt-16">
                                <PerformanceReviewPanel
                                    employee={employee}
                                    review={reviewsMap.get(employee.id)}
                                />
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </PageContainer>
    )
}
