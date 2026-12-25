"use client"

import { useMemo } from "react"
import { useHems } from "@/context/HemsContext"
import {
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    Radar,
    RadarChart,
    PolarGrid,
    PolarAngleAxis,
    PolarRadiusAxis,
} from "recharts"
import {
    TrendingUp,
    Users,
    AlertTriangle,
    CheckCircle2,
    Target,
    ShieldCheck,
    ClipboardList,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface ProjectInsightsProps {
    projectId: string
}

const STAGE_COLORS: Record<string, string> = {
    "To Do": "#f59e0b",
    "In Progress": "#0075de",
    "Review": "#8b5cf6",
    "Done": "#1aae39",
}

const TOOLTIP_STYLE: React.CSSProperties = {
    backgroundColor: "var(--bg-surface)",
    border: "1px solid var(--hairline)",
    borderRadius: "10px",
    color: "var(--ink)",
    fontSize: "12px",
    boxShadow: "0 8px 24px rgba(0, 0, 0, 0.16)",
}

export function ProjectInsights({ projectId }: ProjectInsightsProps) {
    const { projects, tasks, users, employees } = useHems()

    const project = projects.find((p) => p.id === projectId)
    const projectTasks = useMemo(
        () => tasks.filter((t) => t.projectId === projectId),
        [tasks, projectId]
    )

    const metrics = useMemo(() => {
        const total = projectTasks.length
        const doneCount = projectTasks.filter((t) => t.status === "Done").length
        const verifiedCount = projectTasks.filter((t) => t.verificationStatus === "Verified").length
        const pendingReviewCount = projectTasks.filter((t) => t.verificationStatus === "Pending").length
        const highPriorityOpenCount = projectTasks.filter(
            (t) => t.priority === "High" && t.status !== "Done"
        ).length
        const assignedCount = projectTasks.filter((t) => Boolean(t.assigneeId)).length
        const completionPct = total > 0 ? Math.round((doneCount / total) * 100) : 0
        const verificationPct = total > 0 ? Math.round((verifiedCount / total) * 100) : 0
        const teamIds = new Set<string>(
            [project?.teamLeadId, ...(project?.memberIds ?? [])].filter(Boolean) as string[]
        )

        return {
            total,
            doneCount,
            verifiedCount,
            pendingReviewCount,
            highPriorityOpenCount,
            assignedCount,
            completionPct,
            verificationPct,
            teamCount: teamIds.size,
            attentionCount: pendingReviewCount + highPriorityOpenCount,
        }
    }, [projectTasks, project])

    const statusData = useMemo(() => {
        const order = ["To Do", "In Progress", "Review", "Done"]
        return order
            .map((name) => ({
                name,
                value: projectTasks.filter((t) => t.status === name).length,
            }))
            .filter((d) => d.value > 0)
    }, [projectTasks])

    const stageRadarData = useMemo(() => {
        const total = projectTasks.length
        if (total === 0) return []
        const pct = (count: number) => Math.round((count / total) * 100)
        return [
            { subject: "Completion", value: pct(metrics.doneCount), fullMark: 100 },
            { subject: "Verified", value: pct(metrics.verifiedCount), fullMark: 100 },
            { subject: "Assigned", value: pct(metrics.assignedCount), fullMark: 100 },
            {
                subject: "In Progress",
                value: pct(projectTasks.filter((t) => t.status === "In Progress").length),
                fullMark: 100,
            },
            {
                subject: "In Review",
                value: pct(projectTasks.filter((t) => t.status === "Review").length),
                fullMark: 100,
            },
        ]
    }, [projectTasks, metrics])

    const memberContribution = useMemo(() => {
        const counts = projectTasks.reduce((acc, t) => {
            if (t.status === "Done" && t.assigneeId) {
                acc[t.assigneeId] = (acc[t.assigneeId] || 0) + 1
            }
            return acc
        }, {} as Record<string, number>)

        return Object.entries(counts)
            .map(([id, value]) => {
                const user = users.find((u) => u.id === id) || employees.find((e) => e.id === id)
                return {
                    name: (user as any)?.name || (user as any)?.full_name || "Unknown",
                    tasks: value,
                }
            })
            .sort((a, b) => b.tasks - a.tasks)
    }, [projectTasks, users, employees])

    if (!project) return null

    return (
        <div className="py-2 space-y-5 animate-in fade-in duration-300">
            {/* Top Stat Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <InsightCard
                    title="Completion"
                    value={`${metrics.completionPct}%`}
                    icon={TrendingUp}
                    subtitle={`${metrics.doneCount} of ${metrics.total} tasks finished`}
                    color="emerald"
                />
                <InsightCard
                    title="Resource Load"
                    value={`${metrics.teamCount} ${metrics.teamCount === 1 ? "Member" : "Members"}`}
                    icon={Users}
                    subtitle={`${metrics.assignedCount} assigned ${metrics.assignedCount === 1 ? "task" : "tasks"}`}
                    color="blue"
                />
                <InsightCard
                    title="Need Attention"
                    value={`${metrics.attentionCount}`}
                    icon={AlertTriangle}
                    subtitle={`${metrics.pendingReviewCount} review · ${metrics.highPriorityOpenCount} high priority`}
                    color="amber"
                />
                <InsightCard
                    title="Verified Proof"
                    value={`${metrics.verifiedCount}`}
                    icon={ShieldCheck}
                    subtitle={`${metrics.verificationPct}% proof approved`}
                    color="indigo"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Task Distribution (Donut) */}
                <div className="rounded-[16px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-5 shadow-notion-1">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-[15px] font-semibold text-[var(--ink)] flex items-center gap-2">
                            <Target className="text-[#1aae39]" size={16} /> Task Distribution
                        </h3>
                        <span className="text-xs text-[var(--ink-muted)] tabular-nums">
                            {metrics.total} {metrics.total === 1 ? "task" : "tasks"}
                        </span>
                    </div>
                    <div className="h-[280px]">
                        {statusData.length === 0 ? (
                            <EmptyChartState message="Create tasks to see stage distribution." />
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={statusData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={62}
                                        outerRadius={98}
                                        paddingAngle={4}
                                        dataKey="value"
                                        stroke="none"
                                    >
                                        {statusData.map((entry) => (
                                            <Cell
                                                key={entry.name}
                                                fill={STAGE_COLORS[entry.name] ?? "#0075de"}
                                            />
                                        ))}
                                    </Pie>
                                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                                    <Legend
                                        wrapperStyle={{ fontSize: "12px", color: "var(--ink-secondary)" }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </div>

                {/* Delivery Coverage Radar */}
                <div className="rounded-[16px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-5 shadow-notion-1">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-[15px] font-semibold text-[var(--ink)] flex items-center gap-2">
                            <ShieldCheck className="text-[#0075de]" size={16} /> Delivery Coverage
                        </h3>
                        <span className="text-xs text-[var(--ink-muted)]">Real task ratios</span>
                    </div>
                    <div className="h-[280px]">
                        {stageRadarData.length === 0 ? (
                            <EmptyChartState message="No task metrics recorded yet." />
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <RadarChart cx="50%" cy="50%" outerRadius="76%" data={stageRadarData}>
                                    <PolarGrid stroke="var(--hairline)" />
                                    <PolarAngleAxis
                                        dataKey="subject"
                                        tick={{ fontSize: 11.5, fill: "var(--ink-muted)" }}
                                    />
                                    <PolarRadiusAxis
                                        angle={30}
                                        domain={[0, 100]}
                                        tick={{ fontSize: 10, fill: "var(--ink-faint)" }}
                                        axisLine={false}
                                    />
                                    <Radar
                                        name="Coverage %"
                                        dataKey="value"
                                        stroke="#0075de"
                                        fill="#0075de"
                                        fillOpacity={0.28}
                                    />
                                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                                </RadarChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </div>
            </div>

            {/* Member Contributions */}
            <div className="rounded-[16px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-5 shadow-notion-1">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-[15px] font-semibold text-[var(--ink)] flex items-center gap-2">
                        <Users className="text-[#0075de]" size={16} /> Member Contribution (Completed Tasks)
                    </h3>
                </div>
                <div className="h-[260px]">
                    {memberContribution.length === 0 ? (
                        <EmptyChartState message="No completed tasks attributed to team members yet." />
                    ) : (
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={memberContribution}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--hairline)" />
                                <XAxis
                                    dataKey="name"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 12, fill: "var(--ink-muted)" }}
                                />
                                <YAxis
                                    allowDecimals={false}
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 12, fill: "var(--ink-muted)" }}
                                />
                                <Tooltip
                                    cursor={{ fill: "var(--bg-surface-hover)" }}
                                    contentStyle={TOOLTIP_STYLE}
                                />
                                <Bar dataKey="tasks" fill="#0075de" radius={[6, 6, 0, 0]} barSize={38} />
                            </BarChart>
                        </ResponsiveContainer>
                    )}
                </div>
            </div>
        </div>
    )
}

function EmptyChartState({ message }: { message: string }) {
    return (
        <div className="h-full flex flex-col items-center justify-center text-center gap-2 rounded-[10px] border border-dashed border-[var(--hairline)] bg-[var(--bg-canvas-soft)] px-4">
            <ClipboardList size={22} className="text-[var(--ink-faint)]" />
            <p className="text-xs text-[var(--ink-muted)]">{message}</p>
        </div>
    )
}

function InsightCard({
    title,
    value,
    icon: Icon,
    subtitle,
    color,
}: {
    title: string
    value: string
    icon: typeof TrendingUp
    subtitle: string
    color: "emerald" | "blue" | "amber" | "indigo"
}) {
    const colorClasses: Record<typeof color, string> = {
        emerald: "bg-[#1aae39]/12 text-[#1aae39] border-[#1aae39]/25",
        blue: "bg-[#0075de]/12 text-[#0075de] border-[#0075de]/25",
        amber: "bg-[#f59e0b]/12 text-[#f59e0b] border-[#f59e0b]/25",
        indigo: "bg-[#8b5cf6]/12 text-[#8b5cf6] border-[#8b5cf6]/25",
    }

    return (
        <div className="rounded-[16px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-5 shadow-notion-1 transition-all">
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-[var(--ink-muted)] uppercase tracking-wider mb-1">
                        {title}
                    </p>
                    <h4 className="text-2xl font-bold text-[var(--ink)] tabular-nums">{value}</h4>
                </div>
                <div className={cn("p-2.5 rounded-[10px] border shrink-0", colorClasses[color])}>
                    <Icon size={18} />
                </div>
            </div>
            <div className="mt-4 pt-3 border-t border-[var(--hairline)]">
                <p className="text-xs text-[var(--ink-muted)] flex items-center gap-1.5 truncate">
                    <CheckCircle2 size={12} className="text-[#1aae39] shrink-0" />
                    <span className="truncate">{subtitle}</span>
                </p>
            </div>
        </div>
    )
}
