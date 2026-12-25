"use client"

import { useState, useEffect, useMemo } from "react"
import { useHems } from "@/context/HemsContext"
import { toast } from "sonner"
import { getAllProfiles } from "@/app/dashboard/projects/actions"
import {
    Dialog,
    DialogContent,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import {
    Plus,
    X,
    FolderKanban,
    Users,
    CheckCircle2,
    Tag,
    Layers,
    CircleDollarSign,
    Image as ImageIcon,
    Building2,
    Upload,
} from "lucide-react"

async function compressCoverFile(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onerror = () => reject(new Error("Failed to read image"))
        reader.onload = () => {
            const img = new window.Image()
            img.onerror = () => reject(new Error("Invalid image file"))
            img.onload = () => {
                const maxWidth = 960
                const scale = img.width > maxWidth ? maxWidth / img.width : 1
                const width = Math.round(img.width * scale)
                const height = Math.round(img.height * scale)
                const canvas = document.createElement("canvas")
                canvas.width = width
                canvas.height = height
                const ctx = canvas.getContext("2d")
                if (!ctx) {
                    reject(new Error("Canvas unavailable"))
                    return
                }
                ctx.drawImage(img, 0, 0, width, height)
                resolve(canvas.toDataURL("image/jpeg", 0.82))
            }
            img.src = String(reader.result)
        }
        reader.readAsDataURL(file)
    })
}

interface CreateProjectModalProps {
    open?: boolean
    onOpenChange?: (open: boolean) => void
    hideTrigger?: boolean
}

export default function CreateProjectModal({
    open: controlledOpen,
    onOpenChange: controlledOnOpenChange,
    hideTrigger = false,
}: CreateProjectModalProps = {}) {
    const { addProject, addTask, users } = useHems()
    const [internalOpen, setInternalOpen] = useState(false)
    const open = controlledOpen !== undefined ? controlledOpen : internalOpen
    const setOpen = (next: boolean) => {
        if (controlledOnOpenChange) controlledOnOpenChange(next)
        else setInternalOpen(next)
    }
    const [submitting, setSubmitting] = useState(false)

    const [title, setTitle] = useState("")
    const [clientName, setClientName] = useState("")
    const [status, setStatus] = useState<"ACTIVE" | "ON_HOLD" | "COMPLETED">("ACTIVE")
    const [deadline, setDeadline] = useState("")
    const [coverImageUrl, setCoverImageUrl] = useState("")
    const [tools, setTools] = useState("")
    const [budget, setBudget] = useState("")
    const [description, setDescription] = useState("")
    const [tags, setTags] = useState<string[]>([])
    const [newTag, setNewTag] = useState("")
    const [teamLeadId, setTeamLeadId] = useState("")
    const [selectedMembers, setSelectedMembers] = useState<string[]>([])
    const [tasks, setTasks] = useState<string[]>([])
    const [newTask, setNewTask] = useState("")

    const [fallbackUsers, setFallbackUsers] = useState<{ id: string; name: string; globalRole?: string; jobTitle?: string }[]>([])

    useEffect(() => {
        if (users.length === 0) {
            getAllProfiles().then((profiles) => {
                setFallbackUsers(
                    profiles.map((p) => ({
                        id: p.id,
                        name: p.full_name || "Unknown",
                        globalRole: (p.role === "HR_ADMIN" || p.role === "hr" || p.role === "owner") ? "HR_ADMIN" : "STANDARD_USER",
                        jobTitle: p.position || undefined,
                    }))
                )
            })
        }
    }, [users.length])

    const allUsers = users.length > 0 ? users : fallbackUsers

    const selectableUsers = useMemo(
        () => allUsers.filter((u) => u.globalRole !== "HR_ADMIN"),
        [allUsers]
    )

    const leadCandidates = selectableUsers

    const memberCandidates = useMemo(
        () => selectableUsers.filter((u) => u.id !== teamLeadId && !selectedMembers.includes(u.id)),
        [selectableUsers, teamLeadId, selectedMembers]
    )

    const getInitials = (name: string) =>
        name.split(" ").map((n) => n[0]).join("").substring(0, 2).toUpperCase()

    const toggleMember = (id: string) => {
        setSelectedMembers((prev) =>
            prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
        )
    }

    const handleAddTag = () => {
        const cleaned = newTag.trim()
        if (!cleaned) return
        if (!tags.some((t) => t.toLowerCase() === cleaned.toLowerCase())) {
            setTags((prev) => [...prev, cleaned])
        }
        setNewTag("")
    }

    const handleAddTask = () => {
        if (!newTask.trim()) return
        setTasks((prev) => [...prev, newTask.trim()])
        setNewTask("")
    }

    const resetForm = () => {
        setTitle("")
        setClientName("")
        setStatus("ACTIVE")
        setDeadline("")
        setCoverImageUrl("")
        setTools("")
        setBudget("")
        setDescription("")
        setTags([])
        setNewTag("")
        setTeamLeadId("")
        setSelectedMembers([])
        setTasks([])
        setNewTask("")
    }

    const handleCreate = async () => {
        if (!title.trim() || !teamLeadId || !deadline) {
            toast.error("Please fill in title, team lead, and due date")
            return
        }

        setSubmitting(true)
        try {
            const pendingTags = newTag.trim()
                ? Array.from(new Set([...tags, newTag.trim()]))
                : tags

            const newProject = await addProject({
                title: title.trim(),
                description: description.trim(),
                deadline,
                teamLeadId,
                memberIds: selectedMembers,
                status,
                clientName: clientName.trim() || undefined,
                coverImageUrl: coverImageUrl.trim() || undefined,
                tags: pendingTags,
                tools: tools.trim() || undefined,
                budget: budget.trim() || undefined,
            })
            if (!newProject?.id) {
                toast.error("Failed to create project")
                return
            }
            toast.success("Project created!")

            for (const taskTitle of tasks) {
                await addTask({
                    projectId: newProject.id,
                    title: taskTitle,
                    status: "To Do",
                    assigneeId: teamLeadId,
                    priority: "Medium",
                    verificationStatus: "None",
                })
            }

            resetForm()
            setOpen(false)
        } catch {
            toast.error("Failed to create project")
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            {!hideTrigger && (
                <DialogTrigger asChild>
                    <Button variant="pill" size="sm">
                        <Plus size={15} /> New Project
                    </Button>
                </DialogTrigger>
            )}

            <DialogContent className="max-w-lg p-0 overflow-hidden gap-0">
                <DialogTitle className="sr-only">Create Project</DialogTitle>
                <div className="bg-[#213183] px-5 py-4 flex items-center gap-3 text-white">
                    <div className="w-9 h-9 bg-white/15 rounded-[8px] flex items-center justify-center">
                        <FolderKanban size={18} />
                    </div>
                    <div>
                        <h2 className="text-base font-semibold tracking-tight">Create Project</h2>
                        <p className="text-white/75 text-xs">Configure details, metadata, and team</p>
                    </div>
                </div>

                <div className="px-5 py-4 space-y-4 max-h-[68vh] overflow-y-auto">
                    {/* Title & Due Date */}
                    <div className="grid grid-cols-5 gap-3">
                        <div className="col-span-3 space-y-1">
                            <label className="text-[11px] font-semibold text-[var(--ink-muted)] uppercase tracking-[0.125px]">
                                Project Title *
                            </label>
                            <Input
                                placeholder="e.g. Healthcare Landing Page Redesign"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                            />
                        </div>
                        <div className="col-span-2 space-y-1">
                            <label className="text-[11px] font-semibold text-[var(--ink-muted)] uppercase tracking-[0.125px]">
                                Due Date *
                            </label>
                            <Input
                                type="date"
                                value={deadline}
                                onChange={(e) => setDeadline(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Client / Owner & Status */}
                    <div className="grid grid-cols-5 gap-3">
                        <div className="col-span-3 space-y-1">
                            <label className="text-[11px] font-semibold text-[var(--ink-muted)] uppercase tracking-[0.125px] flex items-center gap-1.5">
                                <Building2 size={11} /> Client / Owner Name
                            </label>
                            <Input
                                placeholder="e.g. Baranov"
                                value={clientName}
                                onChange={(e) => setClientName(e.target.value)}
                            />
                        </div>
                        <div className="col-span-2 space-y-1">
                            <label className="text-[11px] font-semibold text-[var(--ink-muted)] uppercase tracking-[0.125px]">
                                Status
                            </label>
                            <Select value={status} onValueChange={(v) => setStatus(v as "ACTIVE" | "ON_HOLD" | "COMPLETED")}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="ACTIVE">Active</SelectItem>
                                    <SelectItem value="ON_HOLD">On Hold</SelectItem>
                                    <SelectItem value="COMPLETED">Completed</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* Primary Tool & Budget */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                            <label className="text-[11px] font-semibold text-[var(--ink-muted)] uppercase tracking-[0.125px] flex items-center gap-1.5">
                                <Layers size={11} /> Tools / Platform
                            </label>
                            <Input
                                placeholder="e.g. Figma, Next.js"
                                value={tools}
                                onChange={(e) => setTools(e.target.value)}
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[11px] font-semibold text-[var(--ink-muted)] uppercase tracking-[0.125px] flex items-center gap-1.5">
                                <CircleDollarSign size={11} /> Budget
                            </label>
                            <Input
                                placeholder="e.g. $7,950 - $10,000"
                                value={budget}
                                onChange={(e) => setBudget(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Cover Image Upload or URL */}
                    <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                            <label className="text-[11px] font-semibold text-[var(--ink-muted)] uppercase tracking-[0.125px] flex items-center gap-1.5">
                                <ImageIcon size={11} /> Cover Image
                            </label>
                            <label className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0075de] hover:underline cursor-pointer">
                                <Upload size={11} /> Upload image
                                <input
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp,image/gif"
                                    className="sr-only"
                                    onChange={async (e) => {
                                        const file = e.target.files?.[0]
                                        if (!file) return
                                        try {
                                            const compressed = await compressCoverFile(file)
                                            setCoverImageUrl(compressed)
                                        } catch {
                                            toast.error("Could not load selected image")
                                        }
                                    }}
                                />
                            </label>
                        </div>
                        <Input
                            type="text"
                            placeholder="Paste https:// image URL or upload above..."
                            value={coverImageUrl.startsWith("data:") ? "" : coverImageUrl}
                            onChange={(e) => setCoverImageUrl(e.target.value)}
                        />
                        {coverImageUrl && (
                            <div className="relative overflow-hidden rounded-[8px] border border-[var(--hairline)] bg-[var(--bg-canvas-soft)] aspect-[16/9] max-h-28">
                                <img src={coverImageUrl} alt="Cover preview" className="w-full h-full object-cover" />
                                <button
                                    type="button"
                                    onClick={() => setCoverImageUrl("")}
                                    className="absolute top-1.5 right-1.5 h-6 w-6 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80"
                                    aria-label="Remove cover image"
                                >
                                    <X size={12} />
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Category Tags */}
                    <div className="space-y-1.5">
                        <label className="text-[11px] font-semibold text-[var(--ink-muted)] uppercase tracking-[0.125px] flex items-center gap-1.5">
                            <Tag size={11} /> Category Tags
                        </label>
                        <div className="relative">
                            <Input
                                placeholder="Type a tag (e.g. Web Design) and press Enter..."
                                value={newTag}
                                onChange={(e) => setNewTag(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" || e.key === ",") {
                                        e.preventDefault()
                                        handleAddTag()
                                    }
                                }}
                                className="pr-8 text-xs"
                            />
                            <button
                                type="button"
                                onClick={handleAddTag}
                                className="absolute right-1.5 top-1.5 p-1 text-[#0075de] hover:bg-[#0075de]/10 rounded transition-colors"
                            >
                                <Plus size={14} />
                            </button>
                        </div>
                        {tags.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                                {tags.map((tag) => (
                                    <span
                                        key={tag}
                                        className="inline-flex items-center gap-1 rounded-full border border-[var(--hairline)] bg-[var(--bg-canvas-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--ink-secondary)]"
                                    >
                                        {tag}
                                        <button
                                            type="button"
                                            onClick={() => setTags((prev) => prev.filter((t) => t !== tag))}
                                            className="hover:text-red-500 transition-colors ml-0.5"
                                        >
                                            <X size={11} />
                                        </button>
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Description */}
                    <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-[var(--ink-muted)] uppercase tracking-[0.125px]">
                            Description
                        </label>
                        <Textarea
                            rows={2}
                            placeholder="Brief scope and deliverables..."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        />
                    </div>

                    {/* Team Lead */}
                    <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-[var(--ink-muted)] uppercase tracking-[0.125px] flex items-center gap-1.5">
                            <Users size={11} /> Team Lead *
                        </label>
                        <Select
                            value={teamLeadId}
                            onValueChange={(val) => {
                                setTeamLeadId(val)
                                setSelectedMembers((prev) => prev.filter((m) => m !== val))
                            }}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Select lead" />
                            </SelectTrigger>
                            <SelectContent>
                                {leadCandidates.length > 0 ? leadCandidates.map((user) => (
                                    <SelectItem key={user.id} value={user.id}>
                                        <div className="flex items-center gap-2">
                                            <div className="w-5 h-5 rounded-[4px] bg-[#0075de]/15 text-[#0075de] flex items-center justify-center text-[9px] font-bold">
                                                {getInitials(user.name)}
                                            </div>
                                            <span className="font-medium text-[var(--ink)]">{user.name}</span>
                                            {user.jobTitle && <span className="text-[11px] text-[var(--ink-faint)]">· {user.jobTitle}</span>}
                                        </div>
                                    </SelectItem>
                                )) : (
                                    <div className="p-3 text-xs text-center text-[var(--ink-faint)]">No team members found</div>
                                )}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Members */}
                    <div className="space-y-1.5">
                        <label className="text-[11px] font-semibold text-[var(--ink-muted)] uppercase tracking-[0.125px] flex items-center gap-1.5">
                            <Users size={11} /> Members
                        </label>
                        <Select onValueChange={toggleMember}>
                            <SelectTrigger>
                                <SelectValue placeholder="Add members" />
                            </SelectTrigger>
                            <SelectContent>
                                {memberCandidates.length > 0 ? memberCandidates.map((user) => (
                                    <SelectItem key={user.id} value={user.id}>
                                        <div className="flex items-center gap-2">
                                            <div className="w-5 h-5 rounded-[4px] bg-[var(--bg-canvas-soft)] text-[var(--ink)] flex items-center justify-center text-[9px] font-bold">
                                                {getInitials(user.name)}
                                            </div>
                                            <span className="font-medium text-[var(--ink)]">{user.name}</span>
                                        </div>
                                    </SelectItem>
                                )) : (
                                    <div className="p-3 text-xs text-center text-[var(--ink-faint)]">
                                        {selectableUsers.length === 0 ? "No team members found" : "All members assigned"}
                                    </div>
                                )}
                            </SelectContent>
                        </Select>

                        {selectedMembers.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                                {selectedMembers.map((id) => {
                                    const m = allUsers.find((u) => u.id === id)
                                    if (!m) return null
                                    return (
                                        <span key={id} className="inline-flex items-center gap-1 bg-[#0075de]/10 border border-[#0075de]/20 rounded-[5px] px-2 py-0.5 text-xs font-medium text-[#0075de]">
                                            {m.name}
                                            <button type="button" onClick={() => toggleMember(id)} className="hover:text-red-500 transition-colors ml-0.5">
                                                <X size={11} />
                                            </button>
                                        </span>
                                    )
                                })}
                            </div>
                        )}
                    </div>

                    {/* Initial Tasks */}
                    <div className="space-y-1.5">
                        <label className="text-[11px] font-semibold text-[var(--ink-muted)] uppercase tracking-[0.125px] flex items-center gap-1.5">
                            <CheckCircle2 size={11} /> Initial Tasks
                        </label>
                        <div className="space-y-1.5">
                            {tasks.map((task, i) => (
                                <div key={i} className="flex items-center gap-2 bg-[var(--bg-canvas-soft)] border border-[var(--hairline)] rounded-[6px] px-3 py-1.5 group">
                                    <span className="w-3.5 h-3.5 rounded-full border-2 border-[#0075de] shrink-0" />
                                    <span className="text-xs font-medium text-[var(--ink)] flex-1">{task}</span>
                                    <button type="button" onClick={() => setTasks((t) => t.filter((_, idx) => idx !== i))} className="opacity-0 group-hover:opacity-100 text-[var(--ink-faint)] hover:text-red-500 transition-all">
                                        <X size={12} />
                                    </button>
                                </div>
                            ))}
                            <div className="relative">
                                <Input
                                    placeholder="Add a task and press Enter..."
                                    value={newTask}
                                    onChange={(e) => setNewTask(e.target.value)}
                                    onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAddTask() } }}
                                    className="pr-8 text-xs"
                                />
                                <button type="button" onClick={handleAddTask} className="absolute right-1.5 top-1.5 p-1 text-[#0075de] hover:bg-[#0075de]/10 rounded transition-colors">
                                    <Plus size={14} />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="px-5 py-3 bg-[var(--bg-canvas-soft)] border-t border-[var(--hairline)] flex items-center gap-2">
                    <Button variant="utility" onClick={() => setOpen(false)} className="flex-1" disabled={submitting}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleCreate}
                        disabled={submitting || !title.trim() || !teamLeadId || !deadline}
                        variant="pill"
                        className="flex-1"
                    >
                        {submitting ? "Creating..." : "Create Project"}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
