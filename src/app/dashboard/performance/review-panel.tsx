import { GenerateReviewButton } from './generate-button'
import { Star, Calendar, Sparkles } from 'lucide-react'
import { format } from 'date-fns'
import { Card } from '@/components/ui/card'

interface Employee {
    id: string
    full_name: string
    email: string
    position?: string
}

interface Review {
    id: string
    employee_id: string
    review_period: string
    ai_summary: string
    rating: number
    created_at: string
}

export function PerformanceReviewPanel({ employee, review }: { employee: Employee, review?: Review | null }) {
    const currentMonth = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

    const summaryParts = review?.ai_summary.split('### 🔍 Agent Execution Trace') || []
    const reviewText = summaryParts[0]?.trim() || ''
    const reasoningTrace = summaryParts[1]?.trim() || ''

    const getBorderColor = (rating: number) => {
        if (rating >= 4) return 'border-l-[#1aae39]'
        if (rating >= 3) return 'border-l-[#0075de]'
        return 'border-l-[#dd5b00]'
    }

    return (
        <Card noPadding className={`overflow-hidden ${review ? `border-l-4 ${getBorderColor(review.rating)}` : ''}`}>
            <div className="p-6 border-b border-[var(--hairline)] bg-[var(--bg-canvas-soft)]">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                        <div className="w-12 h-12 rounded-full bg-[#0075de] flex items-center justify-center text-white text-base font-bold shrink-0">
                            {(employee.full_name || 'U').split(' ').map((n: string) => n[0]).join('').slice(0, 2)}
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-[var(--ink)]">{employee.full_name}</h3>
                            <p className="text-xs text-[var(--ink-muted)] mt-0.5">{employee.position || 'Employee'}</p>
                            <div className="flex items-center gap-1.5 mt-1 text-xs text-[var(--ink-faint)]">
                                <Calendar className="h-3 w-3" />
                                Review Period: {currentMonth}
                            </div>
                        </div>
                    </div>
                    {!review && <GenerateReviewButton employeeId={employee.id} employeeName={employee.full_name} />}
                </div>
            </div>

            <div className="p-6">
                {review ? (
                    <div className="space-y-5">
                        <div className="flex items-center gap-4 p-4 rounded-[10px] bg-[var(--bg-canvas-soft)] border border-[var(--hairline)]">
                            <div className="flex items-center gap-1">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <Star
                                        key={star}
                                        className={`h-5 w-5 ${star <= Math.round(review.rating)
                                            ? 'fill-[#dd5b00] text-[#dd5b00]'
                                            : 'text-[var(--hairline)]'
                                            }`}
                                    />
                                ))}
                            </div>
                            <div>
                                <div className="text-xl font-bold text-[var(--ink)]">
                                    {review.rating.toFixed(1)}
                                    <span className="text-[var(--ink-faint)] text-sm font-normal">/5.0</span>
                                </div>
                                <div className="text-xs text-[var(--ink-muted)]">Performance Rating</div>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--ink)]">
                                <span className="p-1 rounded-[5px] bg-[#0075de]/10 text-[#0075de]">
                                    <Sparkles className="h-3.5 w-3.5" />
                                </span>
                                AI-Generated Review
                            </div>
                            <div className="p-5 rounded-[10px] bg-[var(--bg-canvas-soft)] border border-[var(--hairline)] text-[var(--ink-secondary)] text-sm leading-relaxed whitespace-pre-line">
                                {reviewText}
                            </div>

                            {reasoningTrace && (
                                <div className="rounded-[10px] border border-[var(--hairline)] overflow-hidden bg-[var(--bg-surface)]">
                                    <div className="px-4 py-2.5 bg-[var(--bg-canvas-soft)] border-b border-[var(--hairline)] flex items-center gap-2">
                                        <Sparkles className="h-3.5 w-3.5 text-[#0075de]" />
                                        <span className="text-xs font-semibold text-[var(--ink)] uppercase tracking-wider">Agent Execution Trace</span>
                                    </div>
                                    <div className="p-4 text-xs text-[var(--ink-muted)] space-y-2 leading-relaxed whitespace-pre-line">
                                        {reasoningTrace}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="pt-4 border-t border-[var(--hairline)]">
                            <p className="text-xs text-[var(--ink-faint)]">
                                Generated on {format(new Date(review.created_at), "MMM d, yyyy 'at' h:mm a")}
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-8 text-[var(--ink-muted)]">
                        <Sparkles className="h-8 w-8 text-[var(--ink-faint)] mx-auto mb-2" />
                        <p className="font-medium text-sm text-[var(--ink)]">No review generated yet</p>
                        <p className="text-xs text-[var(--ink-muted)] mt-1">Click &ldquo;Generate AI Review&rdquo; to analyze recent activity.</p>
                    </div>
                )}
            </div>
        </Card>
    )
}
