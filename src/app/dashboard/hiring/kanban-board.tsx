'use client'

import { useState, useEffect } from 'react'
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd'
import { Mail, ExternalLink, Trash2 } from 'lucide-react'
import { SoftCard } from '@/components/ui/gradient-stat-card'
import { updateApplicationStatus, deleteApplication } from './actions'
import { cn } from '@/lib/utils'
import { extractSkills } from '@/lib/ai/skill-extractor'
import { LaunchAssessmentDialog } from './launch-assessment-dialog'
import { ScheduleInterviewDialog } from './schedule-interview-dialog'
import { DecisionFooter } from './decision-footer'
import Link from 'next/link'
import { toast } from 'sonner'

interface Application {
    id: string
    candidate_name: string
    candidate_email: string
    offer_role?: string
    position?: string
    status: string
    test_score?: number
    score?: number
    resume_url?: string
    resume_text?: string
    ai_reasoning?: string
    raw_text?: string
    skills?: string[]
    created_at?: string
}

const COLUMNS = [
    { id: 'TEST_PENDING', label: 'Screening', dot: 'bg-[#dd5b00]' },
    { id: 'INTERVIEW', label: 'Interview', dot: 'bg-[#0075de]' },
    { id: 'offer', label: 'Offer', dot: 'bg-[#1aae39]' },
    { id: 'REJECTED', label: 'Rejected', dot: 'bg-[#a39e98]' }
]

export function KanbanBoard({ applications }: { applications: Application[] }) {
    const [apps, setApps] = useState(applications)

    useEffect(() => {
        setApps(applications)
    }, [applications])

    const getColumnApps = (status: string) => {
        return apps.filter(app => {
            if (status === 'TEST_PENDING') {
                const s = app.status?.toUpperCase() || ''
                return s === 'TEST_PENDING' || s === 'NEW' || s === 'SCREENING' || s === 'APPLIED'
            }
            return app.status === status
        })
    }

    const onDragEnd = async (result: DropResult) => {
        const { source, destination, draggableId } = result

        if (!destination || (source.droppableId === destination.droppableId && source.index === destination.index)) {
            return
        }

        const newStatus = destination.droppableId

        const updatedApps = apps.map(app =>
            app.id === draggableId ? { ...app, status: newStatus } : app
        )
        setApps(updatedApps)

        try {
            const res = await updateApplicationStatus(draggableId, newStatus)
            if (!res.success) {
                toast.error("Failed to update status")
                setApps(applications)
            } else {
                toast.success(`Moved to ${COLUMNS.find(c => c.id === newStatus)?.label}`)
            }
        } catch (err) {
            console.error(err)
            toast.error("Something went wrong")
            setApps(applications)
        }
    }

    return (
        <DragDropContext onDragEnd={onDragEnd}>
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-5 h-full pb-4 items-start">
                {COLUMNS.map(column => (
                    <div
                        key={column.id}
                        className="flex flex-col gap-3 rounded-[12px] border border-[var(--hairline)] bg-[var(--bg-canvas-soft)] p-3"
                    >
                        <div className="flex items-center justify-between px-1.5 py-1">
                            <span className="flex items-center gap-2 font-semibold text-sm text-[var(--ink)]">
                                <span className={cn("notion-sticker h-2 w-2 rounded-full", column.dot)} />
                                {column.label}
                            </span>
                            <span className="bg-[var(--bg-surface)] border border-[var(--hairline)] px-2 py-0.5 rounded-full text-xs font-semibold text-[var(--ink-muted)] tabular-nums">
                                {getColumnApps(column.id).length}
                            </span>
                        </div>

                        <Droppable droppableId={column.id}>
                            {(provided, snapshot) => (
                                <div
                                    ref={provided.innerRef}
                                    {...provided.droppableProps}
                                    className={cn(
                                        "flex-1 min-h-[460px] rounded-[8px] transition-colors space-y-2.5 p-0.5",
                                        snapshot.isDraggingOver ? "bg-[#0075de]/5 ring-1 ring-[#0075de]/30" : ""
                                    )}
                                >
                                    {getColumnApps(column.id).map((app, index) => (
                                        <Draggable key={app.id} draggableId={app.id} index={index}>
                                            {(provided, snapshot) => (
                                                <div
                                                    ref={provided.innerRef}
                                                    {...provided.draggableProps}
                                                    {...provided.dragHandleProps}
                                                    style={{ ...provided.draggableProps.style }}
                                                    className={cn("outline-none", snapshot.isDragging && "shadow-notion-2 z-50")}
                                                >
                                                    <KanbanCard
                                                        application={app}
                                                        onDelete={(id) => setApps(prev => prev.filter(a => a.id !== id))}
                                                    />
                                                </div>
                                            )}
                                        </Draggable>
                                    ))}
                                    {provided.placeholder}
                                </div>
                            )}
                        </Droppable>
                    </div>
                ))}
            </div>
        </DragDropContext>
    )
}

function KanbanCard({ application, onDelete }: { application: Application, onDelete: (id: string) => void }) {
    const [isDeleting, setIsDeleting] = useState(false)
    const score = application.test_score ?? application.score
    const isHighScore = (score ?? 0) >= 70

    const handleDelete = async () => {
        if (!confirm(`Are you sure you want to delete ${application.candidate_name}'s application?`)) {
            return
        }
        setIsDeleting(true)
        try {
            const res = await deleteApplication(application.id)
            if (res.success) {
                toast.success('Application deleted')
                onDelete(application.id)
            } else {
                toast.error(res.message || 'Failed to delete')
            }
        } catch {
            toast.error('Error deleting application')
        } finally {
            setIsDeleting(false)
        }
    }

    const skills = (application.skills && application.skills.length > 0)
        ? application.skills.slice(0, 3)
        : extractSkills([
            application.resume_text,
            application.ai_reasoning,
            application.offer_role
        ].join(' '), 3)

    return (
        <SoftCard className="p-3.5 hover:shadow-notion-1 transition-shadow cursor-grab active:cursor-grabbing group" padding="sm">
            <div className="flex items-start justify-between gap-2.5 mb-2.5">
                <div className="w-8 h-8 rounded-[8px] bg-[#0075de]/10 text-[#0075de] border border-[var(--hairline)] flex items-center justify-center font-semibold text-xs shrink-0">
                    {application.candidate_name.substring(0, 2).toUpperCase()}
                </div>
                <div className="flex flex-col items-end">
                    {typeof score === 'number' && (
                        <span className={cn(
                            "text-[10px] font-semibold px-2 py-0.5 rounded-full mb-1 border border-[var(--hairline)]",
                            isHighScore ? "bg-[#1aae39]/10 text-[#1aae39]" : "bg-[#dd5b00]/10 text-[#dd5b00]"
                        )}>
                            {score}% Match
                        </span>
                    )}
                    <span className="text-[10px] text-[var(--ink-faint)]">
                        {new Date(application.created_at || '').toLocaleDateString()}
                    </span>
                </div>
            </div>

            <div className="mb-2.5">
                <h4 className="font-semibold text-[var(--ink)] text-sm leading-tight mb-0.5 truncate pr-2">
                    {application.candidate_name}
                </h4>
                <p className="text-xs text-[var(--ink-muted)] truncate">
                    {application.offer_role || application.position || 'Candidate'}
                </p>
            </div>

            <div className="flex flex-wrap gap-1 mb-2.5">
                {skills.slice(0, 2).map((skill, i) => (
                    <span key={i} className="text-[10px] px-1.5 py-0.5 bg-[var(--bg-canvas-soft)] border border-[var(--hairline)] text-[var(--ink-secondary)] rounded-[4px]">
                        {skill}
                    </span>
                ))}
            </div>

            <div className="flex items-center gap-1.5 pt-2 border-t border-[var(--hairline)] opacity-80 group-hover:opacity-100 transition-opacity">
                {application.status === 'TEST_PENDING' && (
                    <LaunchAssessmentDialog
                        candidateId={application.id}
                        candidateName={application.candidate_name}
                    />
                )}

                {application.status === 'INTERVIEW' && (
                    <ScheduleInterviewDialog application={{
                        id: application.id,
                        candidate_name: application.candidate_name,
                        candidate_email: application.candidate_email,
                        offer_role: application.offer_role
                    }} />
                )}

                {application.status === 'offer' && (
                    <DecisionFooter application={{
                        id: application.id,
                        candidate_name: application.candidate_name,
                        candidate_email: application.candidate_email,
                        offer_role: application.offer_role
                    }} />
                )}

                <Link href={`mailto:${application.candidate_email}`} className="ml-auto">
                    <button className="p-1.5 hover:bg-[var(--bg-surface-hover)] rounded-[5px] text-[var(--ink-muted)] hover:text-[var(--ink)]">
                        <Mail size={13} />
                    </button>
                </Link>
                {application.resume_url && (
                    <Link href={application.resume_url} target="_blank">
                        <button className="p-1.5 hover:bg-[var(--bg-surface-hover)] rounded-[5px] text-[var(--ink-muted)] hover:text-[var(--ink)]">
                            <ExternalLink size={13} />
                        </button>
                    </Link>
                )}

                <button
                    onClick={handleDelete}
                    disabled={isDeleting}
                    className="p-1.5 hover:bg-red-500/10 rounded-[5px] text-[var(--ink-muted)] hover:text-red-600 disabled:opacity-50"
                >
                    <Trash2 size={13} />
                </button>
            </div>
        </SoftCard>
    )
}
