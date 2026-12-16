'use client'

import { updateLeaveStatus } from '@/app/actions/leave'
import { Button } from '@/components/ui/button'
import { Check, X } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

export function ApprovalActions({ requestId, compact = false }: { requestId: string; compact?: boolean }) {
    const [loading, setLoading] = useState(false)

    async function handleAction(status: 'approved' | 'rejected') {
        if (!confirm(`Are you sure you want to ${status === 'approved' ? 'approve' : 'reject'} this leave request?`)) {
            return
        }

        setLoading(true)
        const result = await updateLeaveStatus(requestId, status)
        setLoading(false)

        if (result.success) {
            toast.success(`Leave request ${status}`)
        } else {
            toast.error(result.message)
        }
    }

    return (
        <div className={compact ? "flex items-center gap-1" : "flex flex-col gap-2 shrink-0"}>
            <Button
                onClick={() => handleAction('approved')}
                disabled={loading}
                size={compact ? "icon" : "sm"}
                variant={compact ? "utility" : "pill"}
                className={compact ? "h-8 w-8 text-[#1aae39] hover:bg-[#1aae39]/10" : ""}
                title="Approve"
            >
                <Check className={compact ? "h-4 w-4" : "h-4 w-4 mr-1"} />
                {!compact && "Approve"}
            </Button>
            <Button
                onClick={() => handleAction('rejected')}
                disabled={loading}
                size={compact ? "icon" : "sm"}
                variant="utility"
                className={compact ? "h-8 w-8 text-red-600 dark:text-red-400 hover:bg-red-500/10" : "text-red-600 dark:text-red-400"}
                title="Reject"
            >
                <X className={compact ? "h-4 w-4" : "h-4 w-4 mr-1"} />
                {!compact && "Reject"}
            </Button>
        </div>
    )
}
