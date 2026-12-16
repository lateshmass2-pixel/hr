"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
    Clock, ChevronLeft, ChevronRight, Plus, Filter,
    CheckCircle2, PartyPopper, Thermometer
} from "lucide-react"
import { useHems } from "@/context/HemsContext"
import { cn } from "@/lib/utils"
import {
    format, startOfMonth, endOfMonth, eachDayOfInterval,
    isSameDay, addMonths, subMonths, getDay, isToday, areIntervalsOverlapping
} from "date-fns"
import { PageContainer } from "@/components/layout/PageContainer"
import { PageHero } from "@/components/layout/PageHero"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function LeavePage() {
    const { leaves, employees, addLeave, currentUser } = useHems()
    const [activeTab, setActiveTab] = useState<"calendar" | "requested" | "balances">("calendar")
    const [currentDate, setCurrentDate] = useState(new Date(2026, 0, 1))

    const monthStart = startOfMonth(currentDate)
    const monthEnd = endOfMonth(currentDate)
    const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd })
    const startDayOfWeek = getDay(monthStart)

    const visibleLeaves = (currentUser?.globalRole === 'HR_ADMIN')
        ? leaves
        : leaves.filter(l => l.user_id === currentUser?.id)

    const currentMonthLeaves = visibleLeaves.filter(leave => {
        const leaveStart = new Date(leave.start_date)
        const leaveEnd = new Date(leave.end_date)

        return areIntervalsOverlapping(
            { start: leaveStart, end: leaveEnd },
            { start: monthStart, end: monthEnd }
        ) && leave.status === 'approved'
    })

    const nextMonth = () => setCurrentDate(addMonths(currentDate, 1))
    const prevMonth = () => setCurrentDate(subMonths(currentDate, 1))
    const getEmployee = (id: string) => employees.find(e => e.id === id)

    const CalendarView = () => (
        <Card noPadding className="h-full flex flex-col overflow-hidden">
            <div className="p-5 border-b border-[var(--hairline)] flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <h2 className="text-lg font-bold tracking-title text-[var(--ink)]">
                        {format(currentDate, "MMMM yyyy")}
                    </h2>
                    <div className="flex items-center gap-1 bg-[var(--bg-canvas-soft)] rounded-[6px] p-0.5 border border-[var(--hairline)]">
                        <button onClick={prevMonth} className="p-1 hover:bg-[var(--bg-surface)] rounded-[4px] transition-colors text-[var(--ink-muted)] hover:text-[var(--ink)]">
                            <ChevronLeft size={15} />
                        </button>
                        <button onClick={nextMonth} className="p-1 hover:bg-[var(--bg-surface)] rounded-[4px] transition-colors text-[var(--ink-muted)] hover:text-[var(--ink)]">
                            <ChevronRight size={15} />
                        </button>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <span className="flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)] bg-[var(--bg-canvas-soft)] px-3 py-1 rounded-full border border-[var(--hairline)]">
                        <span className="w-2 h-2 rounded-full bg-[#dd5b00]" />
                        Sick Leave
                    </span>
                    <span className="flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)] bg-[var(--bg-canvas-soft)] px-3 py-1 rounded-full border border-[var(--hairline)]">
                        <span className="w-2 h-2 rounded-full bg-[#0075de]" />
                        Annual Leave
                    </span>
                </div>
            </div>

            <div className="grid grid-cols-7 border-b border-[var(--hairline)] bg-[var(--bg-canvas-soft)]">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                    <div key={day} className="py-2.5 text-center text-[11px] font-semibold text-[var(--ink-muted)] uppercase tracking-[0.125px]">
                        {day}
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-7 flex-1 overflow-y-auto bg-[var(--bg-surface)]">
                {Array.from({ length: startDayOfWeek }).map((_, i) => (
                    <div key={`empty-${i}`} className="min-h-[110px] p-2 border-b border-r border-[var(--hairline)] bg-[var(--bg-canvas-soft)]/30" />
                ))}

                {daysInMonth.map(day => {
                    const activeLeaves = currentMonthLeaves.filter(leave => {
                        const start = new Date(leave.start_date)
                        const end = new Date(leave.end_date)
                        return (day >= start && day <= end) || isSameDay(day, start) || isSameDay(day, end)
                    })
                    const isTodayDate = isToday(day)

                    return (
                        <div
                            key={day.toISOString()}
                            className={cn(
                                "min-h-[110px] p-2.5 border-b border-r border-[var(--hairline)] hover:bg-[var(--bg-surface-hover)] transition-colors group relative",
                                isTodayDate && "bg-[#0075de]/[0.04]"
                            )}
                        >
                            <span className={cn(
                                "text-xs font-semibold inline-flex w-6 h-6 items-center justify-center rounded-full mb-1.5",
                                isTodayDate ? "bg-[#0075de] text-white" : "text-[var(--ink-muted)] group-hover:text-[var(--ink)]"
                            )}>
                                {format(day, "d")}
                            </span>

                            <div className="space-y-1">
                                {activeLeaves.map(leave => {
                                    const employee = getEmployee(leave.user_id)
                                    if (!employee) return null
                                    const isSick = leave.type === 'Sick'

                                    return (
                                        <div
                                            key={leave.id}
                                            className={cn(
                                                "px-2 py-1 rounded-[5px] text-[11px] font-medium border flex items-center gap-1.5",
                                                isSick
                                                    ? "bg-[#dd5b00]/10 text-[#dd5b00] border-[#dd5b00]/20"
                                                    : "bg-[#0075de]/10 text-[#0075de] border-[#0075de]/20"
                                            )}
                                        >
                                            {isSick ? <Thermometer className="w-3 h-3 shrink-0" /> : <PartyPopper className="w-3 h-3 shrink-0" />}
                                            <span className="truncate">{employee.full_name.split(' ')[0]}</span>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    )
                })}
            </div>
        </Card>
    )

    const PlaceholderView = ({ title, icon: Icon }: any) => (
        <Card className="p-12 text-center flex flex-col items-center justify-center min-h-[400px]">
            <div className="w-12 h-12 bg-[var(--bg-canvas-soft)] rounded-[12px] flex items-center justify-center mb-3 border border-[var(--hairline)] text-[#0075de]">
                <Icon size={24} />
            </div>
            <h3 className="text-lg font-bold text-[var(--ink)] mb-1">{title}</h3>
            <p className="text-sm text-[var(--ink-muted)] max-w-sm mx-auto">
                All leave requests and balances are synchronized with your workspace directory.
            </p>
        </Card>
    )

    return (
        <PageContainer>
            <PageHero
                eyebrow="People"
                title="Leave Management"
                subtitle="Track employee leave, approve requests, and manage workforce availability."
                action={
                    <div className="flex items-center gap-2.5">
                        <Button variant="utility" size="sm">
                            <Filter size={14} />
                            Filter
                        </Button>
                        {currentUser?.globalRole !== 'HR_ADMIN' && (
                            <Button
                                variant="pill"
                                size="sm"
                                onClick={() => {
                                    const randomEmployee = employees[Math.floor(Math.random() * employees.length)]
                                    if (randomEmployee) {
                                        const date = new Date(2026, 0, Math.floor(Math.random() * 28) + 1).toISOString().split('T')[0]
                                        addLeave({
                                            user_id: randomEmployee.id,
                                            type: Math.random() > 0.5 ? 'Sick' : 'Annual',
                                            start_date: date,
                                            end_date: date,
                                            status: 'approved'
                                        })
                                    }
                                }}
                            >
                                <Plus size={15} />
                                Request Leave
                            </Button>
                        )}
                    </div>
                }
            />

            <div className="inline-flex bg-[var(--bg-surface)] p-1 rounded-[8px] border border-[var(--hairline)] w-fit">
                {(currentUser?.globalRole === 'HR_ADMIN' ? [
                    { id: 'calendar', label: 'Calendar' },
                    { id: 'requested', label: 'Requested' },
                    { id: 'balances', label: 'Balances' },
                ] : [
                    { id: 'calendar', label: 'Calendar' }
                ]).map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={cn(
                            "px-4 py-1.5 rounded-[5px] text-sm font-medium transition-all",
                            activeTab === tab.id
                                ? "bg-[#0075de] text-white"
                                : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                        )}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            <div className="flex-1 min-h-0">
                <AnimatePresence mode="wait">
                    {activeTab === 'calendar' && <CalendarView key="calendar" />}
                    {activeTab === 'requested' && <PlaceholderView key="requested" title="Leave Requests" icon={Clock} />}
                    {activeTab === 'balances' && <PlaceholderView key="balances" title="Leave Balances" icon={CheckCircle2} />}
                </AnimatePresence>
            </div>
        </PageContainer>
    )
}
