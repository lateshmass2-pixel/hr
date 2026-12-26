"use client"

import { useMemo, useState } from "react"
import { useHems, Task, TaskStatus } from "@/context/HemsContext"
import { useTheme } from "@/context/ThemeContext"
import { useParams, useRouter } from "next/navigation"
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd"
import {
    AlertCircle,
    ArrowLeft,
    BarChart3,
    Calendar,
    Check,
    CheckCircle2,
    CircleDollarSign,
    CircleDot,
    Clock,
    Code2,
    ExternalLink,
    Eye,
    Filter,
    Flag,
    FolderKanban,
    GitBranch,
    Layers,
    LayoutGrid,
    Link2,
    List,
    Loader2,
    MoreHorizontal,
    Paperclip,
    Plus,
    Search,
    ShieldCheck,
    Tag,
    Users,
    XCircle,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { format, isValid } from "date-fns"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import Link from "next/link"
import { AvatarStack } from "@/components/ui/avatar-stack"
import { EmptyState } from "@/components/ui/empty-state"
import { ProjectInsights } from "@/components/projects/ProjectInsights"
import { ProjectGitActivityOverlay } from "@/components/projects/ProjectGitActivityOverlay"
import { ProjectTeamModal } from "@/components/projects/ProjectTeamModal"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { toast } from "sonner"

const COLUMN_ORDER: TaskStatus[] = ["To Do", "In Progress", "Review", "Done"]

const STAGE_PROGRESS: Record<TaskStatus, number> = {
    "To Do": 0,
    "In Progress": 50,
    "Review": 80,
    "Done": 100,
}

const STAGE_META: Record<TaskStatus, { color: string; barBg: string; dotBg: string }> = {
    "To Do": { color: "text-[#f59e0b]", barBg: "bg-[#f59e0b]", dotBg: "bg-[#f59e0b]" },
    "In Progress": { color: "text-[#3b82f6]", barBg: "bg-[#3b82f6]", dotBg: "bg-[#3b82f6]" },
    "Review": { color: "text-[#8b5cf6]", barBg: "bg-[#8b5cf6]", dotBg: "bg-[#8b5cf6]" },
    "Done": { color: "text-[#22c55e]", barBg: "bg-[#22c55e]", dotBg: "bg-[#22c55e]" },
}

function StageIcon({ status }: { status: TaskStatus }) {
    switch (status) {
        case "To Do":
            return <CircleDot size={15} className="text-[#52525b] dark:text-[var(--ink-muted)]" />
        case "In Progress":
            return <Loader2 size={15} className="text-[#f59e0b]" />
        case "Review":
            return <Eye size={15} className="text-[#8b5cf6]" />
        case "Done":
            return <CheckCircle2 size={15} className="text-[#22c55e]" />
    }
}

function ProgressRing({ percent }: { percent: number }) {
    const size = 16
    const stroke = 2.2
    const radius = (size - stroke) / 2
    const circumference = 2 * Math.PI * radius
    const offset = circumference - (Math.min(100, Math.max(0, percent)) / 100) * circumference
    const color = percent >= 100 ? "#22c55e" : "#f59e0b"

    return (
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90 shrink-0">
            <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth={stroke}
                className="text-black/[0.1] dark:text-white/[0.12]"
            />
            {percent > 0 && (
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke={color}
                    strokeWidth={stroke}
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                />
            )}
        </svg>
    )
}

function formatDueShort(raw?: string): string | null {
    if (!raw) return null
    const parsed = new Date(raw)
    if (!isValid(parsed)) return null
    return format(parsed, "MMM d")
}

function formatSafeLongDate(raw?: string): string | null {
    if (!raw) return null
    const parsed = new Date(raw)
    if (!isValid(parsed)) return null
    return format(parsed, "d MMMM, yyyy")
}

export default function ProjectDetailsPage() {
    const { id } = useParams()
    const router = useRouter()
    const {
        projects,
        employees,
        tasks,
        moveTask,
        verifyTask,
        addTask,
        updateTask,
        currentUser,
        userRole,
        users,
        getProjectRole,
    } = useHems()
    const { sidebarCollapsed } = useTheme()

    const project = projects.find((p) => p.id === id)
    const projectTasks = useMemo(
        () => tasks.filter((t) => t.projectId === id),
        [tasks, id]
    )

    const projectRole = project ? getProjectRole(project.id) : "VIEWER"
    const isActuallyTeamLead = project?.teamLeadId === currentUser.id
    const isHR = userRole === "HR"
    const canManageTasks = projectRole === "LEADER" || isHR
    const canAssign = isActuallyTeamLead

    // Modals & Filters
    const [proofModalOpen, setProofModalOpen] = useState(false)
    const [verificationTask, setVerificationTask] = useState<Task | null>(null)
    const [pendingMove, setPendingMove] = useState<{ taskId: string; status: TaskStatus } | null>(null)
    const [proofLink, setProofLink] = useState("")

    const [createTaskOpen, setCreateTaskOpen] = useState(false)
    const [newTask, setNewTask] = useState({
        title: "",
        assigneeId: "",
        priority: "Medium" as "High" | "Medium" | "Low",
        status: "To Do" as TaskStatus,
        dueDate: "",
    })

    const [activeView, setActiveView] = useState<"board" | "list" | "calendar" | "reviews" | "insights">("board")
    const [searchQuery, setSearchQuery] = useState("")
    const [priorityFilter, setPriorityFilter] = useState<"ALL" | "High" | "Medium" | "Low">("ALL")
    const [tasksAdded, setTasksAdded] = useState(false)
    const [gitOverlayOpen, setGitOverlayOpen] = useState(false)
    const [teamModalOpen, setTeamModalOpen] = useState(false)

    // Real filtered tasks
    const filteredTasks = useMemo(() => {
        const q = searchQuery.trim().toLowerCase()
        return projectTasks.filter((t) => {
            if (priorityFilter !== "ALL" && t.priority !== priorityFilter) return false
            if (q && !t.title.toLowerCase().includes(q)) return false
            return true
        })
    }, [projectTasks, searchQuery, priorityFilter])

    // Real KPI metrics (100% derived from projectTasks)
    const kpi = useMemo(() => {
        const total = projectTasks.length
        const counts = {
            "To Do": projectTasks.filter((t) => t.status === "To Do").length,
            "In Progress": projectTasks.filter((t) => t.status === "In Progress").length,
            "Review": projectTasks.filter((t) => t.status === "Review").length,
            "Done": projectTasks.filter((t) => t.status === "Done").length,
        }
        const completionPct = total > 0 ? Math.round((counts["Done"] / total) * 100) : 0
        const verifiedCount = projectTasks.filter((t) => t.verificationStatus === "Verified").length
        const pendingReviewCount = projectTasks.filter((t) => t.verificationStatus === "Pending").length
        const highPriorityOpenCount = projectTasks.filter(
            (t) => t.priority === "High" && t.status !== "Done"
        ).length
        const unassignedOpenCount = projectTasks.filter(
            (t) => !t.assigneeId && t.status !== "Done"
        ).length

        const activeStageCount = COLUMN_ORDER.filter((col) => counts[col] > 0).length
        const stageDistribution = COLUMN_ORDER.map((col) => ({
            status: col,
            count: counts[col],
            pct: total > 0 ? Math.round((counts[col] / total) * 100) : 0,
        }))

        const busiestStage = [...stageDistribution].sort((a, b) => b.count - a.count)[0]
        const attentionSum = pendingReviewCount + highPriorityOpenCount + unassignedOpenCount

        return {
            total,
            counts,
            completionPct,
            verifiedCount,
            pendingReviewCount,
            highPriorityOpenCount,
            unassignedOpenCount,
            activeStageCount,
            stageDistribution,
            busiestStage,
            attentionSum,
        }
    }, [projectTasks])

    if (!project) {
        return (
            <div className="flex items-center justify-center h-[calc(100vh-200px)]">
                <div className="text-center">
                    <h2 className="text-xl font-bold text-[var(--ink)]">Project not found</h2>
                    <p className="text-[var(--ink-muted)] mt-2 text-sm">
                        The project you&apos;re looking for doesn&apos;t exist.
                    </p>
                    <Button onClick={() => router.push("/dashboard/projects")} className="mt-4" variant="pill">
                        <ArrowLeft size={16} className="mr-2" /> Back to Projects
                    </Button>
                </div>
            </div>
        )
    }

    const allStaff = [...users, ...employees.filter((e) => !users.some((u) => u.id === e.id))]
    const lead = allStaff.find((u) => u.id === project.teamLeadId)
    const rosterAvatars = [
        ...(lead ? [lead] : []),
        ...((project.memberIds || [])
            .map((mid) => allStaff.find((u) => u.id === mid))
            .filter((m): m is NonNullable<typeof m> => Boolean(m) && m!.id !== project.teamLeadId)),
    ]

    const teamMembers = (project.memberIds || [])
        .map((mid) => users.find((u) => u.id === mid) || employees.find((e) => e.id === mid))
        .filter(Boolean)
        .filter((m) => (m as any).id !== project.teamLeadId)

    const onDragEnd = (result: DropResult) => {
        const { destination, source, draggableId } = result
        if (!destination) return
        if (destination.droppableId === source.droppableId && destination.index === source.index) return

        const newStatus = destination.droppableId as TaskStatus
        const task = tasks.find((t) => t.id === draggableId)
        if (!task) return

        if (projectRole === "MEMBER" && newStatus === "Done" && task.status !== "Done") {
            setPendingMove({ taskId: draggableId, status: newStatus })
            setProofLink("")
            setProofModalOpen(true)
            return
        }

        moveTask(draggableId, newStatus)
    }

    const confirmProof = () => {
        if (pendingMove && proofLink) {
            moveTask(pendingMove.taskId, pendingMove.status, proofLink)
            setProofModalOpen(false)
            setPendingMove(null)
        }
    }

    const openCreateModalForStage = (stage: TaskStatus = "To Do") => {
        setTasksAdded(false)
        setNewTask({
            title: "",
            assigneeId: "",
            priority: "Medium",
            status: stage,
            dueDate: "",
        })
        setCreateTaskOpen(true)
    }

    const handleCreateTask = () => {
        if (!newTask.title.trim()) return
        if (canAssign && !newTask.assigneeId) return

        addTask({
            projectId: project.id,
            title: newTask.title.trim(),
            assigneeId: newTask.assigneeId || "",
            priority: newTask.priority,
            status: newTask.status,
            verificationStatus: "None",
            dueDate: newTask.dueDate || undefined,
        })

        toast.success(`Task "${newTask.title.trim()}" created`)
        setNewTask((prev) => ({ ...prev, title: "", dueDate: "" }))
        setTasksAdded(true)
    }

    const dueLabel = formatSafeLongDate(project.deadline)

    // Compact segmented bars for Notion property rows
    const totalTicks = 24
    const filledMomentumTicks = Math.round((kpi.completionPct / 100) * totalTicks)

    const coverageTickColors: string[] = (() => {
        if (kpi.total === 0) return Array(totalTicks).fill("")
        const colors: string[] = []
        kpi.stageDistribution.forEach((stage) => {
            const count = Math.round((stage.count / kpi.total) * totalTicks)
            for (let i = 0; i < count && colors.length < totalTicks; i++) {
                colors.push(STAGE_META[stage.status].barBg)
            }
        })
        while (colors.length < totalTicks) {
            colors.push(
                kpi.busiestStage && kpi.busiestStage.count > 0
                    ? STAGE_META[kpi.busiestStage.status].barBg
                    : ""
            )
        }
        return colors.slice(0, totalTicks)
    })()

    const renderKanbanCard = (task: Task, index: number) => {
        const assignee = users.find((u) => u.id === task.assigneeId) || employees.find((e) => e.id === task.assigneeId)
        const isVerified = task.verificationStatus === "Verified"
        const isPending = task.verificationStatus === "Pending"
        const canDrag = projectRole !== "VIEWER" || userRole === "HR"
        const taskDue = formatDueShort(task.dueDate)
        const pct = STAGE_PROGRESS[task.status]

        return (
            <Draggable key={task.id} draggableId={task.id} index={index} isDragDisabled={!canDrag}>
                {(provided, snapshot) => (
                    <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        onClick={() => canManageTasks && isPending && setVerificationTask(task)}
                        className={cn(
                            "rounded-[12px] border border-[#ebebea] dark:border-[var(--hairline)] bg-white dark:bg-[var(--bg-surface)] p-3.5 mb-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-all duration-150 group",
                            "hover:shadow-md hover:border-[#d4d4d8] dark:hover:border-[var(--ink-faint)]",
                            snapshot.isDragging && "shadow-xl rotate-1 scale-[1.02] z-50",
                            isPending && "border-[#f59e0b]/60 ring-1 ring-[#f59e0b]/20",
                            isVerified && "border-[#22c55e]/50",
                            canManageTasks && isPending ? "cursor-pointer" : canDrag ? "cursor-grab" : "cursor-default"
                        )}
                        style={provided.draggableProps.style}
                    >
                        {/* Top row: Priority Flag Pill + Optional Verification Status */}
                        <div className="flex items-center justify-between gap-2 mb-2">
                            <span
                                className={cn(
                                    "inline-flex items-center gap-1 rounded-[5px] px-2 py-0.5 text-[11px] font-semibold",
                                    task.priority === "High" && "bg-[#fee2e2] text-[#dc2626] dark:bg-red-500/15 dark:text-red-400",
                                    task.priority === "Medium" && "bg-[#fef3c7] text-[#b45309] dark:bg-amber-500/15 dark:text-amber-400",
                                    task.priority === "Low" && "bg-[#dbeafe] text-[#2563eb] dark:bg-blue-500/15 dark:text-blue-400"
                                )}
                            >
                                <Flag size={10} className="fill-current" />
                                {task.priority}
                            </span>

                            {isPending && (
                                <span className="inline-flex items-center rounded-[5px] bg-[#fef3c7] text-[#b45309] dark:bg-amber-500/15 dark:text-amber-400 px-1.5 py-0.5 text-[10px] font-semibold">
                                    Needs Review
                                </span>
                            )}
                            {isVerified && (
                                <span className="inline-flex items-center rounded-[5px] bg-[#dcfce7] text-[#15803d] dark:bg-emerald-500/15 dark:text-emerald-400 px-1.5 py-0.5 text-[10px] font-semibold">
                                    Verified
                                </span>
                            )}
                        </div>

                        {/* Title */}
                        <p className="text-[14px] font-semibold text-[#18181b] dark:text-[var(--ink)] leading-snug mb-1.5">
                            {task.title}
                        </p>

                        {/* Due Date & Proof Attachment Row */}
                        {(taskDue || task.proofUrl) && (
                            <div className="flex items-center gap-2.5 text-[11.5px] text-[#71717a] dark:text-[var(--ink-muted)] mb-2.5">
                                {taskDue && (
                                    <span className="inline-flex items-center gap-1">
                                        <Calendar size={11} />
                                        {taskDue}
                                    </span>
                                )}
                                {taskDue && task.proofUrl && <span>·</span>}
                                {task.proofUrl && (
                                    <a
                                        href={task.proofUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        onClick={(e) => e.stopPropagation()}
                                        className="inline-flex items-center gap-1 text-[#0075de] hover:underline"
                                    >
                                        <Paperclip size={11} />
                                        Proof
                                    </a>
                                )}
                            </div>
                        )}

                        {/* Bottom Footer: Assignee + Progress Ring */}
                        <div className="flex items-center justify-between gap-2 pt-2.5 mt-1 border-t border-[#f4f4f2] dark:border-[var(--hairline)]">
                            {assignee ? (
                                <div className="flex items-center gap-2 min-w-0">
                                    <div
                                        className="w-6 h-6 rounded-full bg-[#191918] dark:bg-[#2f2f2d] text-white flex items-center justify-center text-[9.5px] font-semibold shrink-0"
                                        title={(assignee as any).name || (assignee as any).full_name}
                                    >
                                        {((assignee as any).name || (assignee as any).full_name).substring(0, 2).toUpperCase()}
                                    </div>
                                    <span className="text-[11.5px] text-[#52525b] dark:text-[var(--ink-muted)] font-medium truncate max-w-[115px]">
                                        {(assignee as any).name || (assignee as any).full_name}
                                    </span>
                                </div>
                            ) : canAssign ? (
                                <Select
                                    onValueChange={(v) => {
                                        updateTask(task.id, { assigneeId: v })
                                        toast.success("Task assigned")
                                    }}
                                >
                                    <SelectTrigger
                                        onClick={(e) => e.stopPropagation()}
                                        className="h-6 w-auto border-[#e4e4e7] dark:border-[var(--hairline)] bg-[var(--bg-canvas-soft)] px-2 rounded-md text-[10.5px] font-medium"
                                    >
                                        <Plus size={10} className="mr-1" /> Assign
                                    </SelectTrigger>
                                    <SelectContent>
                                        {teamMembers.map((member) => (
                                            <SelectItem key={(member as any).id} value={(member as any).id}>
                                                {(member as any).name || (member as any).full_name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            ) : (
                                <span className="text-[11px] text-[#a1a1aa] dark:text-[var(--ink-faint)]">Unassigned</span>
                            )}

                            <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-[#52525b] dark:text-[var(--ink-muted)] tabular-nums shrink-0">
                                <ProgressRing percent={pct} />
                                <span>{pct} %</span>
                            </div>
                        </div>
                    </div>
                )}
            </Draggable>
        )
    }

    return (
        <div className="w-full px-4 md:px-6 py-6 space-y-6">
            {/* Minimalistic Notion Page Header & Property Section (centered & sidebar-compensated) */}
            <div
                className={cn(
                    "w-full transition-[padding] duration-200 ease-out",
                    sidebarCollapsed && "md:pl-[180px]"
                )}
            >
                <div className="mx-auto max-w-3xl border-b border-[var(--hairline)] pb-5 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="min-w-0 space-y-1.5 flex-1">
                            <h1 className="text-[30px] sm:text-[36px] font-bold tracking-[-0.025em] text-[var(--ink)] leading-[1.15]">
                                {project.title}
                            </h1>
                            {project.description && (
                                <p className="text-[14px] text-[var(--ink-muted)] leading-relaxed">
                                    {project.description}
                                </p>
                            )}
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                            <Link href={`/dashboard/projects/${project.id}/workspace`}>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-8 rounded-[8px] border-[var(--hairline)] bg-[var(--bg-surface)] text-[var(--ink)] hover:bg-[var(--bg-surface-hover)] gap-1.5 text-[12.5px]"
                                >
                                    <Code2 size={14} /> Code Workspace
                                </Button>
                            </Link>

                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon"
                                        aria-label="Project actions"
                                        className="h-8 w-8 rounded-[8px] border-[var(--hairline)] bg-[var(--bg-surface)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--bg-surface-hover)]"
                                    >
                                        <MoreHorizontal size={15} />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" sideOffset={6} className="w-52">
                                    <DropdownMenuItem
                                        onClick={() => setGitOverlayOpen(true)}
                                        className="cursor-pointer font-medium"
                                    >
                                        <GitBranch size={15} className="mr-2 text-[#0075de]" />
                                        <span>Git Activity</span>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                        onClick={() => router.push(`/dashboard/projects/${project.id}/workspace`)}
                                        className="cursor-pointer"
                                    >
                                        <Code2 size={15} className="mr-2 text-[var(--ink-muted)]" />
                                        <span>Open Code Workspace</span>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                        onClick={() => setActiveView("insights")}
                                        className="cursor-pointer"
                                    >
                                        <BarChart3 size={15} className="mr-2 text-[var(--ink-muted)]" />
                                        <span>Project Insights</span>
                                    </DropdownMenuItem>
                                    {canManageTasks && (
                                        <>
                                            <DropdownMenuItem
                                                onClick={() => setActiveView("reviews")}
                                                className="cursor-pointer"
                                            >
                                                <ShieldCheck size={15} className="mr-2 text-[var(--ink-muted)]" />
                                                <span>Review Queue</span>
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                                onClick={() => openCreateModalForStage("To Do")}
                                                className="cursor-pointer"
                                            >
                                                <Plus size={15} className="mr-2 text-[var(--ink-muted)]" />
                                                <span>New Task</span>
                                            </DropdownMenuItem>
                                        </>
                                    )}
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                        onClick={() => {
                                            if (typeof window !== "undefined" && navigator.clipboard) {
                                                navigator.clipboard.writeText(window.location.href)
                                                toast.success("Project link copied")
                                            }
                                        }}
                                        className="cursor-pointer"
                                    >
                                        <Link2 size={15} className="mr-2 text-[var(--ink-muted)]" />
                                        <span>Copy project link</span>
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>

                    {/* Notion Property List */}
                    <div className="space-y-0.5 pt-1 text-[13.5px]">
                        {/* Client / Team */}
                        <button
                            type="button"
                            onClick={() => setTeamModalOpen(true)}
                            className="w-full text-left grid grid-cols-[155px_1fr] sm:grid-cols-[175px_1fr] items-center min-h-[34px] py-1 px-2 -mx-2 rounded-[6px] hover:bg-[var(--bg-surface-hover)] transition-colors gap-3 cursor-pointer"
                        >
                            <div className="flex items-center gap-2 text-[var(--ink-muted)] min-w-0">
                                <Users size={15} className="shrink-0 opacity-75" />
                                <span className="truncate">Team &amp; Client</span>
                            </div>
                            <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                                {project.clientName && (
                                    <span className="text-[13px] font-medium text-[var(--ink)]">
                                        {project.clientName}
                                    </span>
                                )}
                                {rosterAvatars.length > 0 ? (
                                    <AvatarStack
                                        avatars={rosterAvatars.map((m: any) => ({
                                            id: m.id,
                                            name: m.name || m.full_name || "Member",
                                            avatar: m.avatar || m.avatar_url,
                                        }))}
                                        maxVisible={5}
                                        size="sm"
                                    />
                                ) : !project.clientName ? (
                                    <span className="text-[var(--ink-faint)]">Empty</span>
                                ) : null}
                            </div>
                        </button>

                        {/* Status */}
                        <div className="grid grid-cols-[155px_1fr] sm:grid-cols-[175px_1fr] items-center min-h-[34px] py-1 px-2 -mx-2 rounded-[6px] hover:bg-[var(--bg-surface-hover)] transition-colors gap-3">
                            <div className="flex items-center gap-2 text-[var(--ink-muted)] min-w-0">
                                <CircleDot size={15} className="shrink-0 opacity-75" />
                                <span className="truncate">Status</span>
                            </div>
                            <div>
                                <span
                                    className={cn(
                                        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[12px] font-medium",
                                        project.status === "ACTIVE" && "bg-[#1aae39]/15 text-[#15803d] dark:text-[#4ade80]",
                                        project.status === "COMPLETED" && "bg-[#0075de]/15 text-[#0075de] dark:text-[#62aeff]",
                                        project.status === "ON_HOLD" && "bg-[#f59e0b]/15 text-[#b45309] dark:text-[#fbbf24]"
                                    )}
                                >
                                    <span
                                        className={cn(
                                            "h-1.5 w-1.5 rounded-full",
                                            project.status === "ACTIVE" && "bg-[#1aae39]",
                                            project.status === "COMPLETED" && "bg-[#0075de]",
                                            project.status === "ON_HOLD" && "bg-[#f59e0b]"
                                        )}
                                    />
                                    {project.status === "ACTIVE" ? "Active" : project.status === "COMPLETED" ? "Completed" : "On Hold"}
                                </span>
                            </div>
                        </div>

                        {/* Due */}
                        <div className="grid grid-cols-[155px_1fr] sm:grid-cols-[175px_1fr] items-center min-h-[34px] py-1 px-2 -mx-2 rounded-[6px] hover:bg-[var(--bg-surface-hover)] transition-colors gap-3">
                            <div className="flex items-center gap-2 text-[var(--ink-muted)] min-w-0">
                                <Clock size={15} className="shrink-0 opacity-75" />
                                <span className="truncate">Due</span>
                            </div>
                            <div>
                                {dueLabel ? (
                                    <span className="text-[var(--ink)]">{dueLabel}</span>
                                ) : (
                                    <span className="text-[var(--ink-faint)]">Empty</span>
                                )}
                            </div>
                        </div>

                        {/* Project Momentum */}
                        <div className="grid grid-cols-[155px_1fr] sm:grid-cols-[175px_1fr] items-center min-h-[34px] py-1 px-2 -mx-2 rounded-[6px] hover:bg-[var(--bg-surface-hover)] transition-colors gap-3">
                            <div className="flex items-center gap-2 text-[var(--ink-muted)] min-w-0">
                                <FolderKanban size={15} className="shrink-0 opacity-75" />
                                <span className="truncate">Project Momentum</span>
                            </div>
                            <div className="flex flex-wrap items-center gap-3 min-w-0">
                                <div className="flex items-center gap-[2px] w-28 shrink-0" aria-hidden="true">
                                    {Array.from({ length: totalTicks }).map((_, idx) => (
                                        <span
                                            key={idx}
                                            className={cn(
                                                "h-2.5 flex-1 rounded-[1.5px]",
                                                idx < filledMomentumTicks
                                                    ? "bg-[#f59e0b]"
                                                    : "bg-black/[0.08] dark:bg-white/[0.12]"
                                            )}
                                        />
                                    ))}
                                </div>
                                <span className="text-[13px] font-medium text-[var(--ink)] tabular-nums">
                                    {kpi.completionPct}% completed
                                </span>
                                <span className="text-[12px] text-[var(--ink-muted)] tabular-nums">
                                    ({kpi.counts["Done"]}/{kpi.total} finished · {kpi.counts["In Progress"]} active)
                                </span>
                            </div>
                        </div>

                        {/* Workstreams Coverage */}
                        <div className="grid grid-cols-[155px_1fr] sm:grid-cols-[175px_1fr] items-center min-h-[34px] py-1 px-2 -mx-2 rounded-[6px] hover:bg-[var(--bg-surface-hover)] transition-colors gap-3">
                            <div className="flex items-center gap-2 text-[var(--ink-muted)] min-w-0">
                                <Layers size={15} className="shrink-0 opacity-75" />
                                <span className="truncate">Workstreams Coverage</span>
                            </div>
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0">
                                {kpi.total === 0 ? (
                                    <span className="text-[var(--ink-faint)]">Empty (0 active stages)</span>
                                ) : (
                                    <>
                                        <div className="flex items-center gap-[2px] w-28 shrink-0" aria-hidden="true">
                                            {coverageTickColors.map((bg, idx) => (
                                                <span
                                                    key={idx}
                                                    className={cn(
                                                        "h-2.5 flex-1 rounded-[1.5px]",
                                                        bg || "bg-black/[0.08] dark:bg-white/[0.12]"
                                                    )}
                                                />
                                            ))}
                                        </div>
                                        <div className="flex flex-wrap items-center gap-2.5 text-[12px] text-[var(--ink-secondary)] tabular-nums">
                                            {kpi.stageDistribution.map((s) => (
                                                <span key={s.status} className="inline-flex items-center gap-1">
                                                    <span className={cn("h-1.5 w-1.5 rounded-full", STAGE_META[s.status].dotBg)} />
                                                    <span>{s.status}</span>
                                                    <span className="text-[var(--ink-muted)]">{s.pct}%</span>
                                                </span>
                                            ))}
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>

                        {/* Need Attention */}
                        <div className="grid grid-cols-[155px_1fr] sm:grid-cols-[175px_1fr] items-center min-h-[34px] py-1 px-2 -mx-2 rounded-[6px] hover:bg-[var(--bg-surface-hover)] transition-colors gap-3">
                            <div className="flex items-center gap-2 text-[var(--ink-muted)] min-w-0">
                                <AlertCircle size={15} className="shrink-0 opacity-75" />
                                <span className="truncate">Need Attention</span>
                            </div>
                            <div className="flex flex-wrap items-center gap-2 min-w-0">
                                {kpi.attentionSum === 0 ? (
                                    <span className="text-[var(--ink-muted)] text-[13px]">All clear (0 items)</span>
                                ) : (
                                    <>
                                        {kpi.pendingReviewCount > 0 && (
                                            <button
                                                type="button"
                                                onClick={() => canManageTasks && setActiveView("reviews")}
                                                className="inline-flex items-center gap-1.5 rounded-full bg-[#f59e0b]/15 text-[#b45309] dark:text-[#fbbf24] px-2.5 py-0.5 text-[12px] font-medium hover:bg-[#f59e0b]/25 transition-colors"
                                            >
                                                <span className="h-1.5 w-1.5 rounded-full bg-[#f59e0b]" />
                                                {kpi.pendingReviewCount} Pending Review
                                            </button>
                                        )}
                                        {kpi.highPriorityOpenCount > 0 && (
                                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ef4444]/12 text-[#dc2626] dark:text-[#f87171] px-2.5 py-0.5 text-[12px] font-medium">
                                                <span className="h-1.5 w-1.5 rounded-full bg-[#ef4444]" />
                                                {kpi.highPriorityOpenCount} High Priority
                                            </span>
                                        )}
                                        {kpi.unassignedOpenCount > 0 && (
                                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-canvas-soft)] border border-[var(--hairline)] text-[var(--ink-muted)] px-2.5 py-0.5 text-[12px]">
                                                {kpi.unassignedOpenCount} Unassigned
                                            </span>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>

                        {/* Tools (if set) */}
                        {project.tools && (
                            <div className="grid grid-cols-[155px_1fr] sm:grid-cols-[175px_1fr] items-center min-h-[34px] py-1 px-2 -mx-2 rounded-[6px] hover:bg-[var(--bg-surface-hover)] transition-colors gap-3">
                                <div className="flex items-center gap-2 text-[var(--ink-muted)] min-w-0">
                                    <Code2 size={15} className="shrink-0 opacity-75" />
                                    <span className="truncate">Tools</span>
                                </div>
                                <span className="text-[var(--ink)]">{project.tools}</span>
                            </div>
                        )}

                        {/* Budget (if set) */}
                        {project.budget && (
                            <div className="grid grid-cols-[155px_1fr] sm:grid-cols-[175px_1fr] items-center min-h-[34px] py-1 px-2 -mx-2 rounded-[6px] hover:bg-[var(--bg-surface-hover)] transition-colors gap-3">
                                <div className="flex items-center gap-2 text-[var(--ink-muted)] min-w-0">
                                    <CircleDollarSign size={15} className="shrink-0 opacity-75" />
                                    <span className="truncate">Budget</span>
                                </div>
                                <span className="text-[var(--ink)] tabular-nums">{project.budget}</span>
                            </div>
                        )}

                        {/* Tags (if set) */}
                        {project.tags && project.tags.length > 0 && (
                            <div className="grid grid-cols-[155px_1fr] sm:grid-cols-[175px_1fr] items-center min-h-[34px] py-1 px-2 -mx-2 rounded-[6px] hover:bg-[var(--bg-surface-hover)] transition-colors gap-3">
                                <div className="flex items-center gap-2 text-[var(--ink-muted)] min-w-0">
                                    <Tag size={15} className="shrink-0 opacity-75" />
                                    <span className="truncate">Tags</span>
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                    {project.tags.map((t) => (
                                        <span
                                            key={t}
                                            className="rounded-full border border-[var(--hairline)] bg-[var(--bg-canvas-soft)] px-2.5 py-0.5 text-[11.5px] text-[var(--ink-secondary)]"
                                        >
                                            {t}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="max-w-[1400px] mx-auto space-y-5">

            {/* Toolbar Row: View Switcher | Search + Filter + New Task */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex flex-wrap items-center gap-1 rounded-[10px] border border-[var(--hairline)] bg-[var(--bg-canvas-soft)] p-1">
                    <button
                        type="button"
                        onClick={() => setActiveView("calendar")}
                        className={cn(
                            "inline-flex items-center gap-1.5 rounded-[7px] px-3 py-1.5 text-[12.5px] font-medium transition-all",
                            activeView === "calendar"
                                ? "bg-[var(--bg-surface)] text-[var(--ink)] shadow-sm border border-[var(--hairline)]"
                                : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                        )}
                    >
                        <Calendar size={14} /> Calendar
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveView("board")}
                        className={cn(
                            "inline-flex items-center gap-1.5 rounded-[7px] px-3 py-1.5 text-[12.5px] font-medium transition-all",
                            activeView === "board"
                                ? "bg-[var(--bg-surface)] text-[var(--ink)] shadow-sm border border-[var(--hairline)]"
                                : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                        )}
                    >
                        <LayoutGrid size={14} /> Board
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveView("list")}
                        className={cn(
                            "inline-flex items-center gap-1.5 rounded-[7px] px-3 py-1.5 text-[12.5px] font-medium transition-all",
                            activeView === "list"
                                ? "bg-[var(--bg-surface)] text-[var(--ink)] shadow-sm border border-[var(--hairline)]"
                                : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                        )}
                    >
                        <List size={14} /> List
                    </button>
                    {canManageTasks && (
                        <button
                            type="button"
                            onClick={() => setActiveView("reviews")}
                            className={cn(
                                "inline-flex items-center gap-1.5 rounded-[7px] px-3 py-1.5 text-[12.5px] font-medium transition-all",
                                activeView === "reviews"
                                    ? "bg-[var(--bg-surface)] text-[var(--ink)] shadow-sm border border-[var(--hairline)]"
                                    : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                            )}
                        >
                            <ShieldCheck size={14} /> Review Hub
                            {kpi.pendingReviewCount > 0 && (
                                <span className="ml-0.5 rounded-full bg-[#f59e0b]/20 text-[#b45309] dark:text-[#fbbf24] px-1.5 py-0.2 text-[10px] font-semibold">
                                    {kpi.pendingReviewCount}
                                </span>
                            )}
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={() => setActiveView("insights")}
                        className={cn(
                            "inline-flex items-center gap-1.5 rounded-[7px] px-3 py-1.5 text-[12.5px] font-medium transition-all",
                            activeView === "insights"
                                ? "bg-[var(--bg-surface)] text-[var(--ink)] shadow-sm border border-[var(--hairline)]"
                                : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                        )}
                    >
                        <BarChart3 size={14} /> Insights
                    </button>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                    <div className="relative">
                        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-faint)]" />
                        <Input
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search tasks..."
                            className="h-9 w-48 sm:w-56 pl-8 text-[13px] rounded-[9px]"
                        />
                    </div>

                    <Select
                        value={priorityFilter}
                        onValueChange={(v) => setPriorityFilter(v as "ALL" | "High" | "Medium" | "Low")}
                    >
                        <SelectTrigger className="h-9 w-auto min-w-[110px] rounded-[9px] text-[13px] gap-1.5">
                            <Filter size={13} className="text-[var(--ink-muted)]" />
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="ALL">All Priorities</SelectItem>
                            <SelectItem value="High">High</SelectItem>
                            <SelectItem value="Medium">Medium</SelectItem>
                            <SelectItem value="Low">Low</SelectItem>
                        </SelectContent>
                    </Select>

                    {canManageTasks && (
                        <Button
                            onClick={() => openCreateModalForStage("To Do")}
                            className="h-9 rounded-[9px] bg-[#f5820d] hover:bg-[#df7306] text-white font-medium px-3.5 shadow-sm gap-1.5"
                        >
                            <Plus size={15} /> New Task
                        </Button>
                    )}
                </div>
            </div>

            {/* Active Workspace View */}
            {activeView === "board" && (
                <DragDropContext onDragEnd={onDragEnd}>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start pb-8">
                        {COLUMN_ORDER.map((colId) => {
                            const colTasks = filteredTasks.filter((t) => t.status === colId)
                            return (
                                <Droppable key={colId} droppableId={colId}>
                                    {(provided, snapshot) => (
                                        <div
                                            {...provided.droppableProps}
                                            ref={provided.innerRef}
                                            className={cn(
                                                "rounded-[14px] bg-[#f7f7f6] dark:bg-[var(--bg-canvas-soft)] border border-[var(--hairline)] p-3 min-h-[420px] flex flex-col transition-colors",
                                                snapshot.isDraggingOver && "bg-[#0075de]/[0.06] border-[#0075de]"
                                            )}
                                        >
                                            <div className="flex items-center justify-between px-1 pb-2.5 mb-1">
                                                <div className="flex items-center gap-2">
                                                    <StageIcon status={colId} />
                                                    <span className="text-[13.5px] font-semibold text-[var(--ink)]">{colId}</span>
                                                    <span className="text-[12.5px] font-medium text-[var(--ink-muted)] tabular-nums">
                                                        {colTasks.length}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    {canManageTasks && (
                                                        <button
                                                            type="button"
                                                            onClick={() => openCreateModalForStage(colId)}
                                                            className="p-1 rounded-md text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-black/[0.05] dark:hover:bg-white/[0.06]"
                                                            aria-label={`Add task to ${colId}`}
                                                        >
                                                            <Plus size={14} />
                                                        </button>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="flex-1">
                                                {colTasks.length === 0 ? (
                                                    <div className="py-10 text-center text-xs text-[var(--ink-faint)]">
                                                        No tasks in {colId}
                                                    </div>
                                                ) : (
                                                    colTasks.map((task, index) => renderKanbanCard(task, index))
                                                )}
                                                {provided.placeholder}
                                            </div>

                                            {canManageTasks && (
                                                <button
                                                    type="button"
                                                    onClick={() => openCreateModalForStage(colId)}
                                                    className="mt-1 w-full py-2 px-2 rounded-[8px] text-[12.5px] font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-black/[0.04] dark:hover:bg-white/[0.05] flex items-center gap-1.5 transition-colors"
                                                >
                                                    <Plus size={14} /> Add Task
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </Droppable>
                            )
                        })}
                    </div>
                </DragDropContext>
            )}

            {activeView === "list" && (
                <div className="rounded-[14px] border border-[var(--hairline)] bg-[var(--bg-surface)] overflow-hidden shadow-notion-1">
                    {filteredTasks.length === 0 ? (
                        <div className="py-14 text-center text-sm text-[var(--ink-muted)]">
                            No tasks match the current filter.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-[var(--hairline)] bg-[var(--bg-canvas-soft)] text-left text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                                        <th className="py-2.5 px-4">Task</th>
                                        <th className="py-2.5 px-4">Stage</th>
                                        <th className="py-2.5 px-4">Priority</th>
                                        <th className="py-2.5 px-4">Assignee</th>
                                        <th className="py-2.5 px-4">Due Date</th>
                                        <th className="py-2.5 px-4 text-right">Progress</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[var(--hairline)]">
                                    {filteredTasks.map((task) => {
                                        const assignee = users.find((u) => u.id === task.assigneeId) || employees.find((e) => e.id === task.assigneeId)
                                        const taskDue = formatDueShort(task.dueDate)
                                        const pct = STAGE_PROGRESS[task.status]
                                        return (
                                            <tr key={task.id} className="hover:bg-[var(--bg-surface-hover)] transition-colors">
                                                <td className="py-3 px-4 font-medium text-[var(--ink)]">
                                                    <div>{task.title}</div>
                                                    {task.proofUrl && (
                                                        <a
                                                            href={task.proofUrl}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-xs text-[#0075de] hover:underline inline-flex items-center gap-1 mt-0.5"
                                                        >
                                                            <Paperclip size={11} /> Proof attached
                                                        </a>
                                                    )}
                                                </td>
                                                <td className="py-3 px-4">
                                                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)]">
                                                        <StageIcon status={task.status} />
                                                        {task.status}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-4">
                                                    <span
                                                        className={cn(
                                                            "inline-flex items-center gap-1 rounded-[5px] px-2 py-0.5 text-[11px] font-semibold",
                                                            task.priority === "High" && "bg-[#fee2e2] text-[#dc2626] dark:bg-red-500/15 dark:text-red-400",
                                                            task.priority === "Medium" && "bg-[#fef3c7] text-[#b45309] dark:bg-amber-500/15 dark:text-amber-400",
                                                            task.priority === "Low" && "bg-[#dbeafe] text-[#2563eb] dark:bg-blue-500/15 dark:text-blue-400"
                                                        )}
                                                    >
                                                        <Flag size={10} className="fill-current" />
                                                        {task.priority}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-4 text-xs text-[var(--ink-secondary)]">
                                                    {assignee ? ((assignee as any).name || (assignee as any).full_name) : "Unassigned"}
                                                </td>
                                                <td className="py-3 px-4 text-xs text-[var(--ink-muted)]">
                                                    {taskDue || "—"}
                                                </td>
                                                <td className="py-3 px-4">
                                                    <div className="flex items-center justify-end gap-1.5 text-xs tabular-nums text-[var(--ink-muted)]">
                                                        <ProgressRing percent={pct} />
                                                        <span>{pct}%</span>
                                                    </div>
                                                </td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {activeView === "calendar" && (
                <div className="rounded-[14px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-5 shadow-notion-1 space-y-4">
                    {filteredTasks.length === 0 ? (
                        <div className="py-10 text-center text-sm text-[var(--ink-muted)]">
                            No tasks scheduled yet.
                        </div>
                    ) : (
                        (() => {
                            const grouped = new Map<string, Task[]>()
                            for (const task of filteredTasks) {
                                const label = formatDueShort(task.dueDate) ?? "Unscheduled"
                                const existing = grouped.get(label) ?? []
                                grouped.set(label, [...existing, task])
                            }
                            return Array.from(grouped.entries()).map(([dateLabel, items]) => (
                                <div key={dateLabel} className="space-y-2">
                                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                                        <Calendar size={13} />
                                        <span>{dateLabel}</span>
                                        <span className="text-[var(--ink-faint)]">({items.length})</span>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                        {items.map((task) => {
                                            const assignee = users.find((u) => u.id === task.assigneeId) || employees.find((e) => e.id === task.assigneeId)
                                            return (
                                                <div
                                                    key={task.id}
                                                    className="rounded-[10px] border border-[var(--hairline)] bg-[var(--bg-canvas-soft)] p-3 flex items-center justify-between gap-3"
                                                >
                                                    <div className="min-w-0">
                                                        <p className="text-sm font-medium text-[var(--ink)] truncate">{task.title}</p>
                                                        <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                                                            {task.status} · {assignee ? ((assignee as any).name || (assignee as any).full_name) : "Unassigned"}
                                                        </p>
                                                    </div>
                                                    <ProgressRing percent={STAGE_PROGRESS[task.status]} />
                                                </div>
                                            )
                                        })}
                                    </div>
                                </div>
                            ))
                        })()
                    )}
                </div>
            )}

            {activeView === "reviews" && (
                <div className="space-y-4">
                    {projectTasks.filter((t) => t.verificationStatus === "Pending").length === 0 ? (
                        <EmptyState
                            icon={ShieldCheck}
                            title="All Clear!"
                            description="There are no tasks pending verification at this moment."
                            className="h-[340px]"
                        />
                    ) : (
                        projectTasks
                            .filter((t) => t.verificationStatus === "Pending")
                            .map((task) => {
                                const assignee = users.find((u) => u.id === task.assigneeId) || employees.find((e) => e.id === task.assigneeId)
                                return (
                                    <div
                                        key={task.id}
                                        className="rounded-[14px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-5 shadow-notion-1 flex flex-wrap items-center justify-between gap-4"
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className="w-11 h-11 bg-amber-500/10 rounded-[10px] flex items-center justify-center text-[#f59e0b]">
                                                <Clock size={20} />
                                            </div>
                                            <div>
                                                <h3 className="font-semibold text-[var(--ink)] text-base">{task.title}</h3>
                                                <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-[var(--ink-muted)]">
                                                    <span>
                                                        Submitted by:{" "}
                                                        <strong className="text-[var(--ink)]">
                                                            {(assignee as any)?.name || (assignee as any)?.full_name || "Team Member"}
                                                        </strong>
                                                    </span>
                                                    {task.proofUrl && (
                                                        <a
                                                            href={task.proofUrl}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-[#0075de] hover:underline inline-flex items-center gap-1 font-medium"
                                                        >
                                                            <ExternalLink size={12} /> View Proof Artifact
                                                        </a>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Button
                                                variant="ghost"
                                                className="text-red-600 hover:bg-red-500/10 rounded-[8px]"
                                                onClick={() => verifyTask(task.id, false)}
                                            >
                                                <XCircle size={16} className="mr-1.5" /> Reject
                                            </Button>
                                            <Button
                                                className="bg-[#1aae39] hover:bg-[#169630] text-white rounded-[8px]"
                                                onClick={() => verifyTask(task.id, true)}
                                            >
                                                <CheckCircle2 size={16} className="mr-1.5" /> Approve
                                            </Button>
                                        </div>
                                    </div>
                                )
                            })
                    )}
                </div>
            )}

            {activeView === "insights" && <ProjectInsights projectId={project.id} />}
            </div>

            {/* Member Proof Submission Modal */}
            <Dialog open={proofModalOpen} onOpenChange={(open) => !open && setProofModalOpen(false)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <ShieldCheck className="text-[#1aae39]" />
                            Submit Proof of Work
                        </DialogTitle>
                        <DialogDescription>
                            Provide an artifact link to verify your work before marking this task as complete.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Artifact Link (GitHub / Figma / Doc)</Label>
                            <div className="relative">
                                <ExternalLink className="absolute left-3 top-3 h-4 w-4 text-[var(--ink-faint)]" />
                                <Input
                                    className="pl-9"
                                    placeholder="https://github.com/..."
                                    value={proofLink}
                                    onChange={(e) => setProofLink(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setProofModalOpen(false)}>
                            Cancel
                        </Button>
                        <Button
                            className="bg-[#1aae39] hover:bg-[#169630] text-white"
                            onClick={confirmProof}
                            disabled={!proofLink}
                        >
                            Submit for Review
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Leader Verification Modal */}
            <Dialog open={!!verificationTask} onOpenChange={(open) => !open && setVerificationTask(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Verify Task Completion</DialogTitle>
                        <DialogDescription>Review the proof submitted by the team member.</DialogDescription>
                    </DialogHeader>
                    <div className="py-4 space-y-4">
                        <div className="p-4 bg-[var(--bg-canvas-soft)] rounded-[10px] border border-[var(--hairline)]">
                            <Label className="text-xs text-[var(--ink-muted)] uppercase tracking-wider mb-1 block">Task</Label>
                            <p className="font-semibold text-[var(--ink)]">{verificationTask?.title}</p>
                        </div>
                        <div className="p-4 bg-[var(--bg-canvas-soft)] rounded-[10px] border border-[var(--hairline)]">
                            <Label className="text-xs text-[var(--ink-muted)] uppercase tracking-wider mb-1 block">Submitted Proof</Label>
                            <a
                                href={verificationTask?.proofUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#0075de] text-sm font-medium flex items-center gap-2 hover:underline truncate"
                            >
                                <ExternalLink size={14} />
                                {verificationTask?.proofUrl}
                            </a>
                        </div>
                    </div>
                    <DialogFooter className="gap-2 sm:gap-0">
                        <Button
                            variant="destructive"
                            onClick={() => {
                                if (verificationTask) verifyTask(verificationTask.id, false)
                                setVerificationTask(null)
                            }}
                        >
                            <XCircle size={16} className="mr-2" /> Reject
                        </Button>
                        <Button
                            className="bg-[#1aae39] hover:bg-[#169630] text-white"
                            onClick={() => {
                                if (verificationTask) verifyTask(verificationTask.id, true)
                                setVerificationTask(null)
                            }}
                        >
                            <Check size={16} className="mr-2" /> Approve
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Create Task Modal */}
            <Dialog open={createTaskOpen} onOpenChange={setCreateTaskOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Plus className="text-[#f5820d]" />
                            Create New Task
                        </DialogTitle>
                        <DialogDescription>Add a new task to the project board.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Task Title *</Label>
                            <Input
                                placeholder="e.g. Implement login page"
                                value={newTask.title}
                                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-2">
                                <Label>Stage</Label>
                                <Select
                                    value={newTask.status}
                                    onValueChange={(v) => setNewTask({ ...newTask, status: v as TaskStatus })}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {COLUMN_ORDER.map((col) => (
                                            <SelectItem key={col} value={col}>
                                                {col}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>Due Date</Label>
                                <Input
                                    type="date"
                                    value={newTask.dueDate}
                                    onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                                />
                            </div>
                        </div>
                        {canAssign && (
                            <div className="space-y-2">
                                <Label>Assign To *</Label>
                                <Select
                                    value={newTask.assigneeId}
                                    onValueChange={(v) => setNewTask({ ...newTask, assigneeId: v })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select team member" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {teamMembers.map((member) => (
                                            <SelectItem key={(member as any).id} value={(member as any).id}>
                                                {(member as any).name || (member as any).full_name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}
                        {!canAssign && isHR && (
                            <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-[8px] flex items-start gap-2">
                                <AlertCircle size={16} className="text-[#f59e0b] shrink-0 mt-0.5" />
                                <p className="text-[11px] text-[var(--ink-secondary)] leading-tight">
                                    HR can create tasks, but assignment is restricted to the Project Team Lead.
                                </p>
                            </div>
                        )}
                        <div className="space-y-2">
                            <Label>Priority</Label>
                            <Select
                                value={newTask.priority}
                                onValueChange={(v: "High" | "Medium" | "Low") => setNewTask({ ...newTask, priority: v })}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="High">High</SelectItem>
                                    <SelectItem value="Medium">Medium</SelectItem>
                                    <SelectItem value="Low">Low</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setCreateTaskOpen(false)}>
                            {tasksAdded ? "Done" : "Cancel"}
                        </Button>
                        <Button
                            className="bg-[#f5820d] hover:bg-[#df7306] text-white"
                            onClick={handleCreateTask}
                            disabled={!newTask.title.trim() || (canAssign && !newTask.assigneeId)}
                        >
                            <Plus size={16} className="mr-1.5" /> Add Task
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Project Git Commit History Overlay */}
            <ProjectGitActivityOverlay
                projectId={project.id}
                projectTitle={project.title}
                open={gitOverlayOpen}
                onOpenChange={setGitOverlayOpen}
            />

            {/* Team & Client Roster Modal */}
            <ProjectTeamModal
                open={teamModalOpen}
                onOpenChange={setTeamModalOpen}
                project={project}
                projectTasks={projectTasks}
                users={users}
                employees={employees}
            />
        </div>
    )
}
