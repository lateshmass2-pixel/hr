'use client'

import { useState } from 'react'
import { Calendar } from 'lucide-react'
import { toast } from 'sonner'
import { useHems, type LeaveType } from '@/context/HemsContext'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'

interface RequestLeaveDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
}

export function RequestLeaveDialog({ open, onOpenChange }: RequestLeaveDialogProps) {
    const { addLeave, currentUser } = useHems()
    const [type, setType] = useState<LeaveType>('Annual')
    const [startDate, setStartDate] = useState('')
    const [endDate, setEndDate] = useState('')
    const [reason, setReason] = useState('')
    const [submitting, setSubmitting] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!currentUser?.id) {
            toast.error('Please wait for your profile to finish loading')
            return
        }
        if (!startDate || !endDate) {
            toast.error('Please select start and end dates')
            return
        }
        if (endDate < startDate) {
            toast.error('End date cannot be earlier than start date')
            return
        }

        setSubmitting(true)
        try {
            const normalizedReason =
                type === 'Sick' && !reason.toLowerCase().includes('sick')
                    ? `Sick leave${reason.trim() ? `: ${reason.trim()}` : ''}`
                    : reason.trim() || undefined

            await addLeave({
                user_id: currentUser.id,
                type,
                start_date: startDate,
                end_date: endDate,
                status: 'approved',
                reason: normalizedReason,
            })
            toast.success('Leave request submitted')
            setStartDate('')
            setEndDate('')
            setReason('')
            onOpenChange(false)
        } catch {
            toast.error('Failed to submit leave request')
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[440px]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-[#0075de]" />
                        Request Leave
                    </DialogTitle>
                    <DialogDescription>
                        Submit a leave request for your workspace calendar.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4 pt-1">
                    <div className="space-y-1.5">
                        <Label>Leave Type</Label>
                        <Select value={type} onValueChange={(v) => setType(v as LeaveType)}>
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Annual">Annual Leave</SelectItem>
                                <SelectItem value="Sick">Sick Leave</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <Label>Start Date *</Label>
                            <Input
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                required
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>End Date *</Label>
                            <Input
                                type="date"
                                value={endDate}
                                min={startDate || undefined}
                                onChange={(e) => setEndDate(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <Label>Reason (Optional)</Label>
                        <Textarea
                            rows={2}
                            placeholder="Brief note..."
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                        />
                    </div>

                    <DialogFooter className="gap-2 pt-2">
                        <Button type="button" variant="utility" onClick={() => onOpenChange(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" variant="pill" disabled={submitting || !startDate || !endDate}>
                            {submitting ? 'Submitting...' : 'Submit Request'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
