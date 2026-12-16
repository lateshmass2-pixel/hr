'use client'

import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'

interface TaskVelocityChartProps {
    completedTasks: number
    pendingTasks: number
}

const COLORS = ['#0075de', '#62aef0']

export function TaskVelocityChart({ completedTasks, pendingTasks }: TaskVelocityChartProps) {
    const data = [
        { name: 'Completed', value: completedTasks },
        { name: 'Pending', value: pendingTasks },
    ]

    const total = completedTasks + pendingTasks
    const completionRate = total > 0 ? Math.round((completedTasks / total) * 100) : 0

    if (total === 0) {
        return (
            <div className="notion-card p-6">
                <h3 className="font-semibold text-[var(--ink)] mb-4">Task Velocity</h3>
                <div className="h-[200px] flex items-center justify-center text-[var(--ink-faint)] text-sm">
                    No tasks yet
                </div>
            </div>
        )
    }

    return (
        <div className="notion-card-elevated p-6">
            <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-[var(--ink)]">Task Velocity</h3>
                <span className="text-xs font-semibold text-[#0075de] bg-[#0075de]/10 px-2.5 py-0.5 rounded-full">
                    {completionRate}% Complete
                </span>
            </div>
            <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={data}
                            cx="50%"
                            cy="50%"
                            innerRadius={50}
                            outerRadius={78}
                            paddingAngle={4}
                            dataKey="value"
                        >
                            {data.map((_, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip
                            contentStyle={{
                                borderRadius: '8px',
                                border: '1px solid var(--hairline)',
                                backgroundColor: 'var(--bg-surface)',
                                color: 'var(--ink)',
                                boxShadow: 'var(--shadow-level-2)'
                            }}
                        />
                        <Legend
                            verticalAlign="bottom"
                            height={36}
                            formatter={(value) => <span className="text-xs text-[var(--ink-muted)]">{value}</span>}
                        />
                    </PieChart>
                </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-8 mt-2 pt-3 border-t border-[var(--hairline)] text-sm">
                <div className="text-center">
                    <div className="font-bold text-[var(--ink)] tabular-nums">{completedTasks}</div>
                    <div className="text-[var(--ink-muted)] text-xs">Completed</div>
                </div>
                <div className="text-center">
                    <div className="font-bold text-[var(--ink)] tabular-nums">{pendingTasks}</div>
                    <div className="text-[var(--ink-muted)] text-xs">Pending</div>
                </div>
            </div>
        </div>
    )
}
