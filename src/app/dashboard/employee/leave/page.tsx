import { getMyLeaveRequests } from '@/app/actions/leave'
import { LeaveRequestForm } from './leave-request-form'
import { Badge } from '@/components/ui/badge'
import { Calendar, Clock, Sparkles } from 'lucide-react'
import { format } from 'date-fns'

export const dynamic = 'force-dynamic'

export default async function EmployeeLeavePage() {
    const leaveRequests = await getMyLeaveRequests()

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="flex items-center gap-4">
                    <div className="w-11 h-11 rounded-[10px] bg-[#0075de]/10 text-[#0075de] border border-[var(--hairline)] flex items-center justify-center">
                        <Calendar className="w-5 h-5" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-[var(--ink)]">Leave Management</h2>
                        <p className="text-[var(--ink-muted)] text-sm mt-0.5">Request time off and view your leave history</p>
                    </div>
                </div>


            </div>

            {/* Leave Request Form */}
            <div className="notion-card overflow-hidden">
                <div className="p-6 border-b border-[var(--hairline)] bg-[var(--bg-canvas-soft)]">
                    <h3 className="text-base font-semibold text-[var(--ink)]">Request Leave</h3>
                    <p className="text-xs text-[var(--ink-muted)] mt-0.5">Submit a new leave request for approval</p>
                </div>
                <div className="p-6">
                    <LeaveRequestForm />
                </div>
            </div>

            {/* Leave History */}
            <div className="space-y-4">
                <h3 className="text-base font-semibold text-[var(--ink)] flex items-center gap-2">
                    <div className="p-1.5 rounded-[6px] bg-[#0075de]/10 text-[#0075de]">
                        <Calendar className="h-4 w-4" />
                    </div>
                    My Leave History
                </h3>

                {leaveRequests.length === 0 ? (
                    <div className="notion-card p-10 text-center">
                        <Calendar className="h-10 w-10 text-[var(--ink-faint)] mx-auto mb-3" />
                        <p className="text-sm text-[var(--ink-muted)]">No leave requests yet.</p>
                    </div>
                ) : (
                    <div className="notion-card overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-[var(--bg-canvas-soft)] border-b border-[var(--hairline)]">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-[11px] font-semibold text-[var(--ink-muted)] uppercase tracking-[0.125px]">
                                            Dates
                                        </th>
                                        <th className="px-6 py-3 text-left text-[11px] font-semibold text-[var(--ink-muted)] uppercase tracking-[0.125px]">
                                            Reason
                                        </th>
                                        <th className="px-6 py-3 text-left text-[11px] font-semibold text-[var(--ink-muted)] uppercase tracking-[0.125px]">
                                            Status
                                        </th>
                                        <th className="px-6 py-3 text-left text-[11px] font-semibold text-[var(--ink-muted)] uppercase tracking-[0.125px]">
                                            Requested
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[var(--hairline)]">
                                    {leaveRequests.map((request) => (
                                        <tr key={request.id} className="hover:bg-[var(--bg-surface-hover)] transition-colors">
                                            <td className="px-6 py-3.5 whitespace-nowrap">
                                                <div className="flex items-center gap-2 text-sm text-[var(--ink)]">
                                                    <Calendar className="h-4 w-4 text-[var(--ink-faint)]" />
                                                    {format(new Date(request.start_date), 'MMM d')} - {format(new Date(request.end_date), 'MMM d, yyyy')}
                                                </div>
                                            </td>
                                            <td className="px-6 py-3.5">
                                                <p className="text-sm text-[var(--ink-secondary)] line-clamp-2">{request.reason}</p>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <Badge className={
                                                    request.status === 'approved'
                                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                        : request.status === 'rejected'
                                                            ? 'bg-red-50 text-red-700 border-red-200'
                                                            : 'bg-amber-50 text-amber-700 border-amber-200'
                                                }>
                                                    {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                                                </Badge>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-1 text-xs text-[#94A3B8]">
                                                    <Clock className="h-3 w-3" />
                                                    {format(new Date(request.created_at), 'MMM d, yyyy')}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
