'use client'

import { generatePerformanceReview } from '@/app/actions/performance'
import { Button } from '@/components/ui/button'
import { Sparkles, Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export function GenerateReviewButton({ employeeId, employeeName }: { employeeId: string, employeeName: string }) {
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const router = useRouter()

    async function handleGenerate() {
        if (!confirm(`Generate AI performance review for ${employeeName}?\n\nThis will analyze their tasks and work logs from the last 30 days.`)) {
            return
        }

        setLoading(true)
        setError(null)

        const result = await generatePerformanceReview(employeeId)

        if (result.success) {
            router.refresh()
        } else {
            setError(result.message)
            setLoading(false)
        }
    }

    return (
        <div className="space-y-2">
            <Button onClick={handleGenerate} disabled={loading} variant="pill" size="sm">
                {loading ? (
                    <>
                        <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                        Generating...
                    </>
                ) : (
                    <>
                        <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                        Generate AI Review
                    </>
                )}
            </Button>
            {error && (
                <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
            )}
        </div>
    )
}
