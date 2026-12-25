'use client'

import { useState, useTransition } from 'react'
import { Plus, Megaphone } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog'
import { createAnnouncement } from './actions'

interface NewAnnouncementDialogProps {
    open?: boolean
    onOpenChange?: (open: boolean) => void
    hideTrigger?: boolean
}

export function NewAnnouncementDialog({
    open: controlledOpen,
    onOpenChange: controlledOnOpenChange,
    hideTrigger = false,
}: NewAnnouncementDialogProps = {}) {
    const [internalOpen, setInternalOpen] = useState(false)
    const open = controlledOpen !== undefined ? controlledOpen : internalOpen
    const setOpen = (next: boolean) => {
        if (controlledOnOpenChange) controlledOnOpenChange(next)
        else setInternalOpen(next)
    }
    const [isPending, startTransition] = useTransition()

    function handleSubmit(formData: FormData) {
        startTransition(async () => {
            const result = await createAnnouncement(formData)
            if (result.success) {
                setOpen(false)
            }
        })
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            {!hideTrigger && (
                <DialogTrigger asChild>
                    <Button variant="pill">
                        <Plus className="h-4 w-4" />
                        New Announcement
                    </Button>
                </DialogTrigger>
            )}
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Megaphone className="h-5 w-5 text-[#0075de]" />
                        Create Announcement
                    </DialogTitle>
                </DialogHeader>
                <form action={handleSubmit} className="space-y-4 mt-2">
                    <div>
                        <label htmlFor="title" className="block text-xs font-semibold uppercase tracking-[0.125px] text-[var(--ink-muted)] mb-1.5">
                            Title
                        </label>
                        <input
                            id="title"
                            name="title"
                            type="text"
                            required
                            placeholder="e.g., New Policy Update"
                            className="notion-input"
                        />
                    </div>
                    <div>
                        <label htmlFor="content" className="block text-xs font-semibold uppercase tracking-[0.125px] text-[var(--ink-muted)] mb-1.5">
                            Content
                        </label>
                        <textarea
                            id="content"
                            name="content"
                            required
                            rows={4}
                            placeholder="Write your announcement here..."
                            className="notion-input resize-none"
                        />
                    </div>
                    <div>
                        <label htmlFor="priority" className="block text-xs font-semibold uppercase tracking-[0.125px] text-[var(--ink-muted)] mb-1.5">
                            Priority
                        </label>
                        <select
                            id="priority"
                            name="priority"
                            defaultValue="NORMAL"
                            className="notion-input"
                        >
                            <option value="LOW">Low</option>
                            <option value="NORMAL">Normal</option>
                            <option value="HIGH">High</option>
                        </select>
                    </div>
                    <div className="flex justify-end gap-2 pt-3">
                        <Button type="button" variant="utility" onClick={() => setOpen(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={isPending} variant="pill">
                            {isPending ? 'Creating...' : 'Publish Announcement'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    )
}
