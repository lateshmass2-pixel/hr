'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import {
    CheckCircle, Clock, Loader2, Mail, Laptop, Gift, Package, Truck, User, Users
} from 'lucide-react'
import { PageContainer } from '@/components/layout/PageContainer'
import { PageHero } from '@/components/layout/PageHero'
import { Button } from '@/components/ui/button'

interface TasksState {
    signedOffer: boolean
    backgroundCheck: boolean | 'pending'
    companyEmail: boolean
    equipmentShipped: boolean | 'shipping'
    swagSent: boolean
}

interface OnboardingEmployee {
    id: number
    name: string
    role: string
    startDate: string
    daysUntilStart: number
    progress: number
    avatar: string
    tasks: TasksState
}

const ONBOARDING_EMPLOYEES: OnboardingEmployee[] = []

const DEFAULT_TASKS: TasksState = {
    signedOffer: false,
    backgroundCheck: 'pending',
    companyEmail: false,
    equipmentShipped: false,
    swagSent: false,
}

export default function OnboardingPage() {
    const [selectedEmployee, setSelectedEmployee] = useState<OnboardingEmployee | undefined>(ONBOARDING_EMPLOYEES[0])
    const [tasks, setTasks] = useState<TasksState>(selectedEmployee?.tasks ?? DEFAULT_TASKS)

    function calculateProgress() {
        const taskValues = Object.values(tasks)
        const completed = taskValues.filter(t => t === true).length
        const pending = taskValues.filter(t => t === 'pending' || t === 'shipping').length
        return Math.round(((completed + pending * 0.5) / taskValues.length) * 100)
    }

    const progress = calculateProgress()

    function handleSelectEmployee(employee: OnboardingEmployee) {
        setSelectedEmployee(employee)
        setTasks(employee.tasks)
    }

    function handleToggleTask(taskKey: keyof TasksState) {
        setTasks(prev => ({
            ...prev,
            [taskKey]: prev[taskKey] === true ? false : true
        }))
    }

    function ProgressRing({ value }: { value: number }) {
        const radius = 56
        const stroke = 9
        const normalizedRadius = radius - stroke / 2
        const circumference = normalizedRadius * 2 * Math.PI
        const strokeDashoffset = circumference - (value / 100) * circumference

        return (
            <div className="relative">
                <svg height={radius * 2} width={radius * 2} className="transform -rotate-90">
                    <circle
                        stroke="var(--hairline)"
                        fill="transparent"
                        strokeWidth={stroke}
                        r={normalizedRadius}
                        cx={radius}
                        cy={radius}
                    />
                    <motion.circle
                        stroke="#0075de"
                        fill="transparent"
                        strokeWidth={stroke}
                        strokeLinecap="round"
                        r={normalizedRadius}
                        cx={radius}
                        cy={radius}
                        initial={{ strokeDashoffset: circumference }}
                        animate={{ strokeDashoffset }}
                        transition={{ duration: 0.6, ease: "easeOut" }}
                        style={{ strokeDasharray: circumference }}
                    />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-xl font-bold text-[var(--ink)]">{value}%</span>
                    <span className="text-[10px] text-[var(--ink-muted)]">Day 1 Ready</span>
                </div>
            </div>
        )
    }

    return (
        <PageContainer>
            <PageHero
                eyebrow="Onboarding"
                title="Onboarding Hub"
                subtitle="Track new hire preparation, devices, and Day 1 readiness."
                action={<ProgressRing value={progress} />}
            />

            {ONBOARDING_EMPLOYEES.length === 0 ? (
                <div className="notion-card p-12 text-center border-dashed bg-[var(--bg-canvas-soft)]">
                    <Users className="w-10 h-10 text-[var(--ink-faint)] mx-auto mb-3" />
                    <h3 className="text-base font-semibold text-[var(--ink)]">No active onboarding cohorts</h3>
                    <p className="text-sm text-[var(--ink-muted)] mt-1 max-w-md mx-auto">
                        When candidates accept offers in your hiring pipeline, their Day 1 checklists will appear here.
                    </p>
                </div>
            ) : (
                <div className="overflow-x-auto pb-2">
                    <div className="flex gap-4 min-w-max">
                        {ONBOARDING_EMPLOYEES.map(employee => (
                            <button
                                key={employee.id}
                                onClick={() => handleSelectEmployee(employee)}
                                className={`flex-shrink-0 w-56 notion-card p-4 text-left transition-all ${
                                    selectedEmployee?.id === employee.id
                                        ? 'border-[#0075de] ring-2 ring-[#0075de]/20'
                                        : 'hover:shadow-notion-1'
                                }`}
                            >
                                <div className="w-11 h-11 rounded-full bg-[#0075de] flex items-center justify-center text-white text-sm font-bold mx-auto mb-2.5">
                                    {employee.avatar}
                                </div>
                                <h3 className="font-semibold text-sm text-[var(--ink)] text-center">{employee.name}</h3>
                                <p className="text-xs text-[var(--ink-muted)] text-center">{employee.role}</p>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 notion-card p-6">
                    <h3 className="font-semibold text-[var(--ink)] mb-5 flex items-center gap-2">
                        <User size={16} className="text-[#0075de]" />
                        Onboarding Checklist {selectedEmployee ? `— ${selectedEmployee.name}` : ''}
                    </h3>

                    <div className="mb-6">
                        <h4 className="text-[11px] font-semibold text-[var(--ink-faint)] uppercase tracking-[0.125px] mb-3">Pre-boarding</h4>
                        <div className="space-y-2.5">
                            <div
                                onClick={() => handleToggleTask('signedOffer')}
                                className="flex items-center gap-3 p-3 rounded-[8px] border border-[var(--hairline)] bg-[var(--bg-canvas-soft)] hover:bg-[var(--bg-surface-hover)] cursor-pointer transition-colors"
                            >
                                {tasks.signedOffer ? (
                                    <CheckCircle size={18} className="text-[#1aae39]" />
                                ) : (
                                    <div className="w-4 h-4 rounded-full border-2 border-[var(--ink-faint)]" />
                                )}
                                <span className={`flex-1 text-sm ${tasks.signedOffer ? 'text-[var(--ink-muted)] line-through' : 'text-[var(--ink)]'}`}>
                                    Signed Offer Letter
                                </span>
                                {tasks.signedOffer && <span className="text-xs text-[#1aae39] font-medium">Completed</span>}
                            </div>

                            <div className="flex items-center gap-3 p-3 rounded-[8px] border border-[var(--hairline)] bg-[var(--bg-canvas-soft)]">
                                {tasks.backgroundCheck === true ? (
                                    <CheckCircle size={18} className="text-[#1aae39]" />
                                ) : tasks.backgroundCheck === 'pending' ? (
                                    <Loader2 size={18} className="text-[#0075de] animate-spin" />
                                ) : (
                                    <Clock size={18} className="text-[var(--ink-faint)]" />
                                )}
                                <span className="flex-1 text-sm text-[var(--ink)]">Background Check</span>
                                {tasks.backgroundCheck === 'pending' && (
                                    <span className="text-xs text-[#0075de] font-medium">In Progress</span>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="mb-6">
                        <h4 className="text-[11px] font-semibold text-[var(--ink-faint)] uppercase tracking-[0.125px] mb-3">Day 1 Logistics</h4>
                        <div className="space-y-2.5">
                            <div className="flex items-center gap-3 p-3 rounded-[8px] border border-[var(--hairline)] bg-[var(--bg-canvas-soft)]">
                                {tasks.companyEmail ? (
                                    <CheckCircle size={18} className="text-[#1aae39]" />
                                ) : (
                                    <Mail size={18} className="text-[var(--ink-faint)]" />
                                )}
                                <span className={`flex-1 text-sm ${tasks.companyEmail ? 'text-[var(--ink-muted)] line-through' : 'text-[var(--ink)]'}`}>
                                    Assign Company Email
                                </span>
                                {!tasks.companyEmail && (
                                    <Button size="sm" variant="utility" onClick={() => handleToggleTask('companyEmail')}>
                                        Auto-Generate
                                    </Button>
                                )}
                            </div>

                            <div className="flex items-center gap-3 p-3 rounded-[8px] border border-[var(--hairline)] bg-[var(--bg-canvas-soft)]">
                                {tasks.equipmentShipped === true ? (
                                    <CheckCircle size={18} className="text-[#1aae39]" />
                                ) : tasks.equipmentShipped === 'shipping' ? (
                                    <Truck size={18} className="text-[#0075de]" />
                                ) : (
                                    <Laptop size={18} className="text-[var(--ink-faint)]" />
                                )}
                                <span className="flex-1 text-sm text-[var(--ink)]">Ship Workstation</span>
                                {!tasks.equipmentShipped && (
                                    <select
                                        onChange={(e) => {
                                            if (e.target.value) setTasks(prev => ({ ...prev, equipmentShipped: 'shipping' }))
                                        }}
                                        className="notion-input w-auto text-xs"
                                    >
                                        <option value="">Select Device</option>
                                        <option value="mbp14">MacBook Pro 14&quot; M3</option>
                                        <option value="mbp16">MacBook Pro 16&quot; M3</option>
                                        <option value="mba">MacBook Air M2</option>
                                    </select>
                                )}
                                {tasks.equipmentShipped === 'shipping' && (
                                    <span className="text-xs text-[#0075de] font-medium">Shipping</span>
                                )}
                            </div>
                        </div>
                    </div>

                    <div>
                        <h4 className="text-[11px] font-semibold text-[var(--ink-faint)] uppercase tracking-[0.125px] mb-3">Welcome Kit</h4>
                        <div
                            onClick={() => handleToggleTask('swagSent')}
                            className="flex items-center gap-3 p-3 rounded-[8px] border border-[var(--hairline)] bg-[var(--bg-canvas-soft)] hover:bg-[var(--bg-surface-hover)] cursor-pointer transition-colors"
                        >
                            {tasks.swagSent ? (
                                <CheckCircle size={18} className="text-[#1aae39]" />
                            ) : (
                                <Gift size={18} className="text-[var(--ink-faint)]" />
                            )}
                            <span className={`flex-1 text-sm ${tasks.swagSent ? 'text-[var(--ink-muted)] line-through' : 'text-[var(--ink)]'}`}>
                                Send Welcome Swag Box
                            </span>
                            {tasks.swagSent && <span className="text-xs text-[#1aae39] font-medium">Sent</span>}
                        </div>
                    </div>
                </div>

                <div className="space-y-5">
                    <div className="notion-card p-5">
                        <h4 className="font-semibold text-sm text-[var(--ink)] mb-3 flex items-center gap-2">
                            <Laptop size={15} className="text-[#0075de]" />
                            Device Status
                        </h4>
                        <div className="bg-[var(--bg-canvas-soft)] border border-[var(--hairline)] rounded-[10px] p-4 text-center">
                            <div className="w-14 h-14 mx-auto bg-[var(--bg-surface)] border border-[var(--hairline)] rounded-[10px] flex items-center justify-center mb-2.5 text-[var(--ink-muted)]">
                                <Laptop size={28} />
                            </div>
                            <p className="font-medium text-sm text-[var(--ink)]">
                                {tasks.equipmentShipped === 'shipping' ? 'Shipping Label Created' : tasks.equipmentShipped === true ? 'Delivered' : 'Not Assigned'}
                            </p>
                            <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                                {tasks.equipmentShipped === 'shipping' ? 'In Transit' : 'Select device from checklist'}
                            </p>
                        </div>
                    </div>

                    <div className="notion-card p-5">
                        <h4 className="font-semibold text-sm text-[var(--ink)] mb-3 flex items-center gap-2">
                            <Package size={15} className="text-[#0075de]" />
                            Welcome Kit
                        </h4>
                        <div className="bg-[var(--bg-canvas-soft)] border border-[var(--hairline)] rounded-[10px] p-4 text-center">
                            <div className="w-12 h-12 mx-auto bg-[#0075de]/10 text-[#0075de] rounded-[10px] flex items-center justify-center mb-2.5">
                                <Gift size={24} />
                            </div>
                            <p className="font-medium text-sm text-[var(--ink)]">Company Swag Box</p>
                            <p className="text-xs text-[var(--ink-muted)] mt-0.5">Notebook, Stickers, Apparel</p>
                            {!tasks.swagSent ? (
                                <Button onClick={() => handleToggleTask('swagSent')} variant="pill" size="sm" className="mt-3 w-full">
                                    <Gift size={14} /> Send Swag
                                </Button>
                            ) : (
                                <div className="mt-3 flex items-center justify-center gap-1.5 text-[#1aae39] text-xs font-semibold">
                                    <CheckCircle size={14} /> Swag Sent
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </PageContainer>
    )
}
