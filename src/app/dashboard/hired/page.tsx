import { createClient } from "@/lib/supabase/server"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { PageContainer } from "@/components/layout/PageContainer"
import { PageHero } from "@/components/layout/PageHero"
import { Download, Mail, Briefcase, Calendar, CheckCircle2 } from "lucide-react"
import { format } from "date-fns"

export const dynamic = 'force-dynamic'

async function getHiredCandidates() {
    const supabase = await createClient()
    const { data } = await supabase
        .from('applications')
        .select('*')
        .eq('status', 'HIRED')
        .order('updated_at', { ascending: false })
    return data || []
}

export default async function HiredPage() {
    const hiredEmployees = await getHiredCandidates()

    return (
        <PageContainer>
            <PageHero
                eyebrow="Workspace"
                title="Onboarded Employees"
                subtitle={`${hiredEmployees.length} employees successfully hired`}
                action={
                    <Button variant="utility" size="sm">
                        <Download className="h-4 w-4" />
                        Export CSV
                    </Button>
                }
            />

            <div className="notion-card overflow-hidden">
                {hiredEmployees.length === 0 ? (
                    <div className="p-14 text-center">
                        <CheckCircle2 className="h-10 w-10 text-[var(--ink-faint)] mx-auto mb-3" />
                        <h3 className="text-base font-semibold text-[var(--ink)] mb-1">No hired employees yet</h3>
                        <p className="text-sm text-[var(--ink-muted)]">Candidates who accept offers will appear here.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-[var(--bg-canvas-soft)] border-b border-[var(--hairline)]">
                                <tr>
                                    <th className="px-5 py-3 text-left text-[11px] font-semibold text-[var(--ink-muted)] uppercase tracking-[0.125px]">
                                        Employee
                                    </th>
                                    <th className="px-5 py-3 text-left text-[11px] font-semibold text-[var(--ink-muted)] uppercase tracking-[0.125px]">
                                        Role
                                    </th>
                                    <th className="px-5 py-3 text-left text-[11px] font-semibold text-[var(--ink-muted)] uppercase tracking-[0.125px]">
                                        Email
                                    </th>
                                    <th className="px-5 py-3 text-left text-[11px] font-semibold text-[var(--ink-muted)] uppercase tracking-[0.125px]">
                                        Hired Date
                                    </th>
                                    <th className="px-5 py-3 text-left text-[11px] font-semibold text-[var(--ink-muted)] uppercase tracking-[0.125px]">
                                        Status
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--hairline)]">
                                {hiredEmployees.map((employee) => {
                                    const initials = employee.candidate_name
                                        ? employee.candidate_name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase()
                                        : '??'

                                    return (
                                        <tr key={employee.id} className="hover:bg-[var(--bg-surface-hover)] transition-colors">
                                            <td className="px-5 py-3.5 whitespace-nowrap">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-[#0075de] text-white text-xs font-bold flex items-center justify-center shrink-0">
                                                        {initials}
                                                    </div>
                                                    <div className="font-medium text-[var(--ink)]">
                                                        {employee.candidate_name || 'Unknown'}
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-5 py-3.5 whitespace-nowrap">
                                                <div className="flex items-center gap-2 text-[var(--ink-secondary)]">
                                                    <Briefcase className="h-3.5 w-3.5 text-[var(--ink-faint)]" />
                                                    {employee.offer_role || 'Software Engineer'}
                                                </div>
                                            </td>

                                            <td className="px-5 py-3.5 whitespace-nowrap">
                                                <div className="flex items-center gap-2 text-[var(--ink-secondary)]">
                                                    <Mail className="h-3.5 w-3.5 text-[var(--ink-faint)]" />
                                                    {employee.candidate_email}
                                                </div>
                                            </td>

                                            <td className="px-5 py-3.5 whitespace-nowrap">
                                                <div className="flex items-center gap-2 text-[var(--ink-secondary)]">
                                                    <Calendar className="h-3.5 w-3.5 text-[var(--ink-faint)]" />
                                                    {format(new Date(employee.updated_at), 'MMM d, yyyy')}
                                                </div>
                                            </td>

                                            <td className="px-5 py-3.5 whitespace-nowrap">
                                                <Badge variant="outline" className="bg-[#1aae39]/10 text-[#1aae39] border-[#1aae39]/25">
                                                    Active
                                                </Badge>
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </PageContainer>
    )
}
