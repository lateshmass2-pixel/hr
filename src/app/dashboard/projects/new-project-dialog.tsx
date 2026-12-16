'use client'

import { createProject, ActionState } from "./actions"
import { Button } from "@/components/ui/button"
import { Plus, Loader2 } from "lucide-react"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { useEffect, useState, useActionState } from "react"
import { useFormStatus } from "react-dom"

const initialState: ActionState = {
    message: '',
}

function SubmitButton() {
    const { pending } = useFormStatus()
    return (
        <Button type="submit" disabled={pending} variant="pill">
            {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Create Project"}
        </Button>
    )
}

export function NewProjectDialog() {
    const [state, formAction] = useActionState(createProject, initialState)
    const [open, setOpen] = useState(false)

    useEffect(() => {
        if (state?.message === 'Success') {
            setOpen(false)
        }
    }, [state])

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="pill">
                    <Plus className="h-4 w-4" /> New Project
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <form action={formAction}>
                    <DialogHeader>
                        <DialogTitle>Create Project</DialogTitle>
                        <DialogDescription>
                            Add a new project to your workspace.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Label htmlFor="title">Project Title</Label>
                            <Input id="title" name="title" required placeholder="e.g. Q1 Marketing Campaign" />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="grid gap-2">
                                <Label htmlFor="client_name">Client / Owner</Label>
                                <Input id="client_name" name="client_name" placeholder="e.g. Baranov" />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="status">Status</Label>
                                <Select name="status" defaultValue="ACTIVE">
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="ACTIVE">Active</SelectItem>
                                        <SelectItem value="ON_HOLD">On Hold</SelectItem>
                                        <SelectItem value="COMPLETED">Completed</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="grid gap-2">
                                <Label htmlFor="tools">Tools / Platform</Label>
                                <Input id="tools" name="tools" placeholder="e.g. Figma, Next.js" />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="budget">Budget</Label>
                                <Input id="budget" name="budget" placeholder="e.g. $7,950 - $10,000" />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="grid gap-2">
                                <Label htmlFor="due_date">Due Date</Label>
                                <Input id="due_date" name="due_date" type="date" />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="tags">Tags (comma-separated)</Label>
                                <Input id="tags" name="tags" placeholder="Web Design, Branding" />
                            </div>
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="cover_image_url">Cover Image URL (Optional)</Label>
                            <Input id="cover_image_url" name="cover_image_url" type="url" placeholder="https://..." />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="description">Description (Optional)</Label>
                            <Textarea id="description" name="description" placeholder="Brief overview of goals..." />
                        </div>
                    </div>
                    <DialogFooter>
                        <SubmitButton />
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
