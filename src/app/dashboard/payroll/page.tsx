"use client"

import { useHems } from "@/context/HemsContext"
import { TrendingUp, DollarSign, Users, Calendar, Download, BarChart3 } from "lucide-react"
import { cn } from "@/lib/utils"
import { GradientStatCard, SoftCard } from "@/components/ui/gradient-stat-card"
import { PageContainer } from "@/components/layout/PageContainer"
import { PageHero } from "@/components/layout/PageHero"
import { Button } from "@/components/ui/button"
import { format, endOfMonth } from "date-fns"

export default function PayrollPage() {
    const { employees } = useHems()

    const employeeCount = employees.length
    const avgSalary = employeeCount > 0 ? Math.round(45000 / 12) : 0
    const totalPayroll = employeeCount * avgSalary

    const today = new Date()
    const nextPayrollDate = endOfMonth(today)
    const daysUntilPayroll = Math.ceil((nextPayrollDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))

    return (
        <PageContainer>
            <PageHero
                eyebrow="Compensation"
                title="Payroll"
                subtitle="Manage employee compensation, schedules, and monthly summaries."
                action={
                    <Button variant="pill" size="sm">
                        <Download size={15} />
                        Export Report
                    </Button>
                }
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <GradientStatCard
                    title="Total Payroll"
                    value={`$${totalPayroll.toLocaleString()}`}
                    subtitle="Monthly estimate"
                    icon={<DollarSign size={18} />}
                    variant="mint"
                />
                <GradientStatCard
                    title="Employees"
                    value={employeeCount}
                    subtitle="On payroll"
                    icon={<Users size={18} />}
                    variant="blue"
                />
                <GradientStatCard
                    title="Next Run"
                    value={format(nextPayrollDate, 'MMM d')}
                    subtitle={`${daysUntilPayroll} days`}
                    icon={<Calendar size={18} />}
                    variant="peach"
                />
                <GradientStatCard
                    title="Avg. Salary"
                    value={`$${avgSalary.toLocaleString()}`}
                    subtitle="Per month"
                    icon={<TrendingUp size={18} />}
                    variant="indigo"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <SoftCard className="lg:col-span-2">
                    <h3 className="font-semibold text-[var(--ink)] mb-4">Employees on Payroll</h3>

                    {employees.length > 0 ? (
                        <div className="overflow-x-auto rounded-[8px] border border-[var(--hairline)]">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-[var(--bg-canvas-soft)] border-b border-[var(--hairline)]">
                                    <tr>
                                        <th className="px-4 py-2.5 text-[11px] font-semibold text-[var(--ink-muted)] uppercase tracking-[0.125px]">Employee</th>
                                        <th className="px-4 py-2.5 text-[11px] font-semibold text-[var(--ink-muted)] uppercase tracking-[0.125px]">Position</th>
                                        <th className="px-4 py-2.5 text-[11px] font-semibold text-[var(--ink-muted)] uppercase tracking-[0.125px]">Department</th>
                                        <th className="px-4 py-2.5 text-[11px] font-semibold text-[var(--ink-muted)] uppercase tracking-[0.125px]">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[var(--hairline)]">
                                    {employees.map((emp: any, i: number) => (
                                        <tr key={emp.id} className="hover:bg-[var(--bg-surface-hover)] transition-colors">
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-3">
                                                    <div
                                                        className="w-8 h-8 rounded-full flex items-center justify-center text-white font-semibold text-xs shrink-0"
                                                        style={{ background: ['#0075de', '#2a9d99', '#dd5b00', '#391c57'][i % 4] }}
                                                    >
                                                        {emp.full_name?.substring(0, 2).toUpperCase()}
                                                    </div>
                                                    <span className="font-medium text-[var(--ink)]">{emp.full_name}</span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-[var(--ink-secondary)]">{emp.position || '-'}</td>
                                            <td className="px-4 py-3 text-[var(--ink-secondary)]">{emp.department || '-'}</td>
                                            <td className="px-4 py-3">
                                                <span className={cn(
                                                    "px-2.5 py-0.5 rounded-full text-xs font-medium border border-[var(--hairline)]",
                                                    emp.status === 'Active'
                                                        ? "bg-[#1aae39]/10 text-[#1aae39]"
                                                        : "bg-[var(--bg-canvas-soft)] text-[var(--ink-muted)]"
                                                )}>
                                                    {emp.status || 'Active'}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="text-center py-12 bg-[var(--bg-canvas-soft)] rounded-[12px] border border-dashed border-[var(--hairline)]">
                            <Users className="w-10 h-10 text-[var(--ink-faint)] mx-auto mb-3" />
                            <h4 className="font-semibold text-[var(--ink)] mb-1">No Employees</h4>
                            <p className="text-sm text-[var(--ink-muted)]">Add employees to manage payroll</p>
                        </div>
                    )}
                </SoftCard>

                <SoftCard>
                    <h3 className="font-semibold text-[var(--ink)] mb-4">Quick Actions</h3>
                    <div className="space-y-2.5">
                        <button className="w-full flex items-center gap-3 p-3.5 bg-[var(--bg-canvas-soft)] border border-[var(--hairline)] rounded-[10px] hover:bg-[var(--bg-surface-hover)] transition-colors text-left">
                            <div className="w-9 h-9 bg-[#1aae39]/10 text-[#1aae39] rounded-[8px] flex items-center justify-center shrink-0">
                                <DollarSign size={18} />
                            </div>
                            <div>
                                <p className="font-medium text-sm text-[var(--ink)]">Run Payroll</p>
                                <p className="text-xs text-[var(--ink-muted)]">Process monthly payments</p>
                            </div>
                        </button>
                        <button className="w-full flex items-center gap-3 p-3.5 bg-[var(--bg-canvas-soft)] border border-[var(--hairline)] rounded-[10px] hover:bg-[var(--bg-surface-hover)] transition-colors text-left">
                            <div className="w-9 h-9 bg-[#0075de]/10 text-[#0075de] rounded-[8px] flex items-center justify-center shrink-0">
                                <BarChart3 size={18} />
                            </div>
                            <div>
                                <p className="font-medium text-sm text-[var(--ink)]">View Reports</p>
                                <p className="text-xs text-[var(--ink-muted)]">Detailed analytics</p>
                            </div>
                        </button>
                        <button className="w-full flex items-center gap-3 p-3.5 bg-[var(--bg-canvas-soft)] border border-[var(--hairline)] rounded-[10px] hover:bg-[var(--bg-surface-hover)] transition-colors text-left">
                            <div className="w-9 h-9 bg-[#d6b6f6]/25 text-[#391c57] dark:text-[#d6b6f6] rounded-[8px] flex items-center justify-center shrink-0">
                                <Users size={18} />
                            </div>
                            <div>
                                <p className="font-medium text-sm text-[var(--ink)]">Manage Benefits</p>
                                <p className="text-xs text-[var(--ink-muted)]">Employee perks & plans</p>
                            </div>
                        </button>
                    </div>
                </SoftCard>
            </div>
        </PageContainer>
    )
}
