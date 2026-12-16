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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Plus, X, FolderKanban, Users, CheckCircle2 } from "lucide-react"

export default function CreateProjectModal() {
    const { addProject, addTask, users } = useHems()
    const [open, setOpen] = useState(false)

    const [title, setTitle] = useState("")
    const [deadline, setDeadline] = useState("")
    const [teamLeadId, setTeamLeadId] = useState("")
    const [selectedMembers, setSelectedMembers] = useState<string[]>([])
    const [tasks, setTasks] = useState<string[]>([])
    const [newTask, setNewTask] = useState("")

    const [fallbackUsers, setFallbackUsers] = useState<{ id: string; name: string; globalRole?: string; jobTitle?: string }[]>([])

    useEffect(() => {
        if (users.length === 0) {
            getAllProfiles().then(profiles => {
                setFallbackUsers(profiles.map(p => ({
                    id: p.id,
                    name: p.full_name || 'Unknown',
                    globalRole: (p.role === 'HR_ADMIN' || p.role === 'hr' || p.role === 'owner') ? 'HR_ADMIN' : 'STANDARD_USER',
                    jobTitle: p.position || undefined,
                })))
            })
        }
    }, [users.length])

    const allUsers = users.length > 0 ? users : fallbackUsers

    const selectableUsers = useMemo(() =>
        allUsers.filter(u => u.globalRole !== 'HR_ADMIN'),
    [allUsers])

    const leadCandidates = selectableUsers

    const memberCandidates = useMemo(() =>
        selectableUsers.filter(u => u.id !== teamLeadId && !selectedMembers.includes(u.id)),
    [selectableUsers, teamLeadId, selectedMembers])

    const getInitials = (name: string) =>
        name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()

    const toggleMember = (id: string) => {
        setSelectedMembers(prev =>
            prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]
        )
    }

    const handleAddTask = () => {
        if (!newTask.trim()) return
        setTasks(prev => [...prev, newTask.trim()])
        setNewTask("")
    }

    const handleCreate = async () => {
        if (!title || !teamLeadId || !deadline) {
            toast.error("Please fill in all required fields")
            return
        }
        try {
            const newProject = await addProject({
                title,
                description: "",
                deadline,
                teamLeadId,
                memberIds: selectedMembers,
                status: 'ACTIVE' as const
            })
            if (!newProject?.id) { toast.error("Failed to create project"); return }
            toast.success("Project created!")

            for (const taskTitle of tasks) {
                await addTask({
                    projectId: newProject.id,
                    title: taskTitle,
                    status: 'To Do',
                    assigneeId: teamLeadId,
                    priority: 'Medium',
                    verificationStatus: 'None'
                })
            }

            setTitle(""); setDeadline(""); setTeamLeadId("")
            setSelectedMembers([]); setTasks([]); setOpen(false)
        } catch {
            toast.error("Failed to create project")
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="pill" size="sm">
                    <Plus size={15} /> New Project
                </Button>
            </DialogTrigger>

            <DialogContent className="max-w-md p-0 overflow-hidden gap-0">
                <DialogTitle className="sr-only">Create Project</DialogTitle>
                <div className="bg-[#213183] px-5 py-4 flex items-center gap-3 text-white">
                    <div className="w-9 h-9 bg-white/15 rounded-[8px] flex items-center justify-center">
                        <FolderKanban size={18} />
                    </div>
                    <div>
                        <h2 className="text-base font-semibold tracking-tight">Create Project</h2>
                        <p className="text-white/75 text-xs">Set up team and objectives</p>
                    </div>
                </div>

                <div className="px-5 py-4 space-y-4 max-h-[60vh] overflow-y-auto">
                    <div className="grid grid-cols-5 gap-3">
                        <div className="col-span-3 space-y-1">
                            <label className="text-[11px] font-semibold text-[var(--ink-muted)] uppercase tracking-[0.125px]">Title *</label>
                            <Input
                                placeholder="Project name"
                                value={title}
                                onChange={e => setTitle(e.target.value)}
                            />
                        </div>
                        <div className="col-span-2 space-y-1">
                            <label className="text-[11px] font-semibold text-[var(--ink-muted)] uppercase tracking-[0.125px]">Deadline *</label>
                            <Input
                                type="date"
                                value={deadline}
                                onChange={e => setDeadline(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-[var(--ink-muted)] uppercase tracking-[0.125px] flex items-center gap-1.5">
                            <Users size={11} /> Team Lead *
                        </label>
                        <Select value={teamLeadId} onValueChange={(val) => { setTeamLeadId(val); setSelectedMembers(prev => prev.filter(m => m !== val)) }}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select lead" />
                            </SelectTrigger>
                            <SelectContent>
                                {leadCandidates.length > 0 ? leadCandidates.map(user => (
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

                    <div className="space-y-1.5">
                        <label className="text-[11px] font-semibold text-[var(--ink-muted)] uppercase tracking-[0.125px] flex items-center gap-1.5">
                            <Users size={11} /> Members
                        </label>
                        <Select onValueChange={toggleMember}>
                            <SelectTrigger>
                                <SelectValue placeholder="Add members" />
                            </SelectTrigger>
                            <SelectContent>
                                {memberCandidates.length > 0 ? memberCandidates.map(user => (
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
                                {selectedMembers.map(id => {
                                    const m = allUsers.find(u => u.id === id)
                                    if (!m) return null
                                    return (
                                        <span key={id} className="inline-flex items-center gap-1 bg-[#0075de]/10 border border-[#0075de]/20 rounded-[5px] px-2 py-0.5 text-xs font-medium text-[#0075de]">
                                            {m.name}
                                            <button onClick={() => toggleMember(id)} className="hover:text-red-500 transition-colors ml-0.5">
                                                <X size={11} />
                                            </button>
                                        </span>
                                    )
                                })}
                            </div>
                        )}
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[11px] font-semibold text-[var(--ink-muted)] uppercase tracking-[0.125px] flex items-center gap-1.5">
                            <CheckCircle2 size={11} /> Initial Tasks
                        </label>
                        <div className="space-y-1.5">
                            {tasks.map((task, i) => (
                                <div key={i} className="flex items-center gap-2 bg-[var(--bg-canvas-soft)] border border-[var(--hairline)] rounded-[6px] px-3 py-1.5 group">
                                    <span className="w-3.5 h-3.5 rounded-full border-2 border-[#0075de] shrink-0" />
                                    <span className="text-xs font-medium text-[var(--ink)] flex-1">{task}</span>
                                    <button onClick={() => setTasks(t => t.filter((_, idx) => idx !== i))} className="opacity-0 group-hover:opacity-100 text-[var(--ink-faint)] hover:text-red-500 transition-all">
                                        <X size={12} />
                                    </button>
                                </div>
                            ))}
                            <div className="relative">
                                <Input
                                    placeholder="Add a task and press Enter..."
                                    value={newTask}
                                    onChange={e => setNewTask(e.target.value)}
                                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddTask() } }}
                                    className="pr-8 text-xs"
                                />
                                <button onClick={handleAddTask} className="absolute right-1.5 top-1.5 p-1 text-[#0075de] hover:bg-[#0075de]/10 rounded transition-colors">
                                    <Plus size={14} />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="px-5 py-3 bg-[var(--bg-canvas-soft)] border-t border-[var(--hairline)] flex items-center gap-2">
                    <Button variant="utility" onClick={() => setOpen(false)} className="flex-1">
                        Cancel
                    </Button>
                    <Button
                        onClick={handleCreate}
                        disabled={!title || !teamLeadId || !deadline}
                        variant="pill"
                        className="flex-1"
                    >
                        Create Project
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
