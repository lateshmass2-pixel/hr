'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import { ArrowRight, ExternalLink, GitBranch, Loader2, RefreshCw } from 'lucide-react'
import {
    Dialog,
    DialogContent,
    DialogTitle,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import type { ProjectGitCommitItem } from '@/app/api/projects/[id]/git-activity/route'

interface RepositoryMeta {
    id: string
    full_name: string
    url: string
    default_branch: string
    last_synced_at: string | null
}

interface ProjectGitActivityOverlayProps {
    projectId: string
    projectTitle: string
    open: boolean
    onOpenChange: (open: boolean) => void
}

interface CommitRowWithLane extends ProjectGitCommitItem {
    lane: 0 | 1 | 2
    branchFork?: boolean
    branchMerge?: boolean
}

function assignLanes(commits: ProjectGitCommitItem[]): CommitRowWithLane[] {
    if (commits.length === 0) return []

    // Trace first-parent mainline from the newest commit using real parent_shas.
    const bySha = new Map<string, ProjectGitCommitItem>()
    for (const c of commits) bySha.set(c.sha, c)

    const mainlineShas = new Set<string>()
    const hasParentMetadata = commits.some((c) => c.parentShas.length > 0)

    if (hasParentMetadata) {
        let cursor: ProjectGitCommitItem | undefined = commits[0]
        const visited = new Set<string>()
        while (cursor && !visited.has(cursor.sha)) {
            visited.add(cursor.sha)
            mainlineShas.add(cursor.sha)
            const firstParent: string | undefined = cursor.parentShas[0]
            cursor = firstParent ? bySha.get(firstParent) : undefined
        }
    }

    let sideLaneToggle: 1 | 2 = 1
    return commits.map((commit, index) => {
        if (!hasParentMetadata || index === 0 || mainlineShas.size <= 1) {
            return { ...commit, lane: 0 }
        }
        if (mainlineShas.has(commit.sha)) {
            const isMerge = commit.parentShas.length > 1
            return { ...commit, lane: 0, branchMerge: isMerge }
        }
        const lane = sideLaneToggle
        if (commit.parentShas.length === 0) {
            sideLaneToggle = sideLaneToggle === 1 ? 2 : 1
        }
        return { ...commit, lane, branchFork: true }
    })
}

const LANE_COLORS = ['#1a65f1', '#f59e0b', '#fb7185'] as const
const LANE_X = [16, 30, 44] as const

export function ProjectGitActivityOverlay({
    projectId,
    projectTitle,
    open,
    onOpenChange,
}: ProjectGitActivityOverlayProps) {
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [repositories, setRepositories] = useState<RepositoryMeta[]>([])
    const [commits, setCommits] = useState<ProjectGitCommitItem[]>([])
    const [activeCommitId, setActiveCommitId] = useState<string | null>(null)

    const fetchActivity = useCallback(async () => {
        setLoading(true)
        setError(null)
        try {
            const res = await fetch(`/api/projects/${projectId}/git-activity`)
            const payload = await res.json()
            if (!res.ok) {
                throw new Error(payload?.error || 'Failed to load git activity')
            }
            setRepositories(payload.repositories ?? [])
            setCommits(payload.commits ?? [])
            setActiveCommitId(null)
        } catch (err: any) {
            setError(err?.message || 'Unable to fetch commit history')
        } finally {
            setLoading(false)
        }
    }, [projectId])

    useEffect(() => {
        if (open) {
            fetchActivity()
        }
    }, [open, fetchActivity])

    const rows = useMemo(() => assignLanes(commits), [commits])

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[660px] w-[94vw] max-h-[82vh] p-0 gap-0 overflow-hidden rounded-[16px] border border-[var(--hairline)] bg-[var(--bg-surface)] flex flex-col">
                <DialogTitle className="sr-only">Commit History — {projectTitle}</DialogTitle>

                {/* Header */}
                <div className="px-5 py-4 pr-12 border-b border-[var(--hairline)] flex items-center justify-between gap-3 shrink-0">
                    <div className="flex items-center gap-2.5 min-w-0">
                        <h2 className="text-[15px] font-semibold text-[var(--ink)]">
                            Commit History
                        </h2>
                        {repositories.length > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--hairline)] bg-[var(--bg-canvas-soft)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--ink-muted)] truncate max-w-[240px]">
                                <GitBranch size={11} className="shrink-0" />
                                <span className="truncate">
                                    {repositories.length === 1
                                        ? repositories[0].full_name
                                        : `${repositories.length} repositories`}
                                </span>
                            </span>
                        )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                        <button
                            type="button"
                            onClick={fetchActivity}
                            disabled={loading}
                            className="p-1.5 rounded-[6px] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--bg-surface-hover)] transition-colors"
                            title="Refresh commit history"
                            aria-label="Refresh commit history"
                        >
                            <RefreshCw size={14} className={cn(loading && 'animate-spin')} />
                        </button>
                        <Link
                            href="/dashboard/work-intelligence/git-activity"
                            className="inline-flex items-center gap-1 rounded-[6px] px-2 py-1 text-[11.5px] font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--bg-surface-hover)] transition-colors"
                        >
                            All Activity <ExternalLink size={11} />
                        </Link>
                    </div>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto py-3 min-h-[320px] max-h-[68vh]">
                    {loading && rows.length === 0 ? (
                        <div className="h-64 flex flex-col items-center justify-center gap-2 text-xs text-[var(--ink-muted)]">
                            <Loader2 size={20} className="animate-spin text-[#0075de]" />
                            <span>Loading commit history...</span>
                        </div>
                    ) : error ? (
                        <div className="px-6 py-12 text-center text-sm text-red-500">
                            {error}
                        </div>
                    ) : rows.length === 0 ? (
                        <div className="px-6 py-14 text-center space-y-2.5">
                            <div className="mx-auto w-10 h-10 rounded-full bg-[var(--bg-canvas-soft)] border border-[var(--hairline)] flex items-center justify-center text-[var(--ink-muted)]">
                                <GitBranch size={18} />
                            </div>
                            <h3 className="text-sm font-semibold text-[var(--ink)]">No Git commits linked yet</h3>
                            <p className="text-xs text-[var(--ink-muted)] max-w-sm mx-auto leading-relaxed">
                                {repositories.length === 0
                                    ? 'Connect a GitHub repository to this project under Settings → Integrations to inspect its commit history here.'
                                    : 'The connected repository has no recorded commits yet.'}
                            </p>
                            {repositories.length === 0 && (
                                <Link
                                    href="/settings/integrations/github"
                                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0075de] hover:underline pt-1"
                                >
                                    Configure GitHub Integration <ArrowRight size={12} />
                                </Link>
                            )}
                        </div>
                    ) : (
                        <div className="relative" onMouseLeave={() => setActiveCommitId(null)}>
                            {rows.map((commit, index) => {
                                const isFirst = index === 0
                                const isLast = index === rows.length - 1
                                const isActive = activeCommitId === commit.id
                                const subject = commit.message.split('\n')[0].trim()
                                const cx = LANE_X[commit.lane]
                                const dotColor = LANE_COLORS[commit.lane]
                                const timeLabel = (() => {
                                    try {
                                        return formatDistanceToNow(new Date(commit.committedAt), { addSuffix: true })
                                    } catch {
                                        return ''
                                    }
                                })()
                                const initials = commit.authorName
                                    .split(/\s+/)
                                    .map((p) => p[0])
                                    .join('')
                                    .slice(0, 2)
                                    .toUpperCase() || 'G'

                                // Keep hover card anchored below row (or above near bottom of list)
                                const placeAbove = rows.length > 5 && index >= rows.length - 2

                                return (
                                    <div
                                        key={commit.id}
                                        onMouseEnter={() => setActiveCommitId(commit.id)}
                                        onClick={() =>
                                            setActiveCommitId((prev) => (prev === commit.id ? null : commit.id))
                                        }
                                        className={cn(
                                            'relative flex items-center h-9 px-4 cursor-pointer transition-colors',
                                            isActive
                                                ? 'bg-[var(--bg-surface-hover)]'
                                                : 'hover:bg-[var(--bg-surface-hover)]/60'
                                        )}
                                    >
                                        {/* Commit Graph Rail Column */}
                                        <svg
                                            width="54"
                                            height="36"
                                            viewBox="0 0 54 36"
                                            className="shrink-0 overflow-visible"
                                            aria-hidden="true"
                                        >
                                            {/* Main blue trunk */}
                                            <line
                                                x1={LANE_X[0]}
                                                y1={isFirst ? 18 : 0}
                                                x2={LANE_X[0]}
                                                y2={isLast ? 18 : 36}
                                                stroke={LANE_COLORS[0]}
                                                strokeWidth="1.6"
                                            />

                                            {/* Branch lane segment when commit is on lane 1 or 2 */}
                                            {commit.lane !== 0 && (
                                                <>
                                                    <path
                                                        d={`M ${LANE_X[0]} 0 C ${LANE_X[0]} 12, ${cx} 6, ${cx} 18`}
                                                        fill="none"
                                                        stroke={dotColor}
                                                        strokeWidth="1.4"
                                                    />
                                                    <line
                                                        x1={cx}
                                                        y1="18"
                                                        x2={cx}
                                                        y2={isLast ? 18 : 36}
                                                        stroke={dotColor}
                                                        strokeWidth="1.4"
                                                    />
                                                </>
                                            )}

                                            {/* Node circle */}
                                            {isFirst ? (
                                                <circle
                                                    cx={cx}
                                                    cy="18"
                                                    r="4.5"
                                                    fill="var(--bg-surface)"
                                                    stroke={dotColor}
                                                    strokeWidth="2.4"
                                                />
                                            ) : (
                                                <>
                                                    <circle
                                                        cx={cx}
                                                        cy="18"
                                                        r="5"
                                                        fill={dotColor}
                                                        fillOpacity="0.18"
                                                    />
                                                    <circle cx={cx} cy="18" r="2.75" fill={dotColor} />
                                                </>
                                            )}
                                        </svg>

                                        {/* Commit Subject Line */}
                                        <span
                                            className={cn(
                                                'flex-1 min-w-0 truncate text-[13.5px] leading-none',
                                                commit.lane === 0
                                                    ? 'text-[var(--ink)] font-medium'
                                                    : 'text-[var(--ink-muted)] font-normal'
                                            )}
                                        >
                                            {subject}
                                        </span>

                                        {/* Floating Commit Preview Card (like reference screenshot) */}
                                        {isActive && (
                                            <div
                                                onClick={(e) => e.stopPropagation()}
                                                className={cn(
                                                    'absolute left-20 z-30 w-[330px] max-w-[calc(100%-6rem)] rounded-[12px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-3.5 shadow-notion-2 animate-in fade-in zoom-in-95 duration-150',
                                                    placeAbove ? 'bottom-full mb-1.5' : 'top-full mt-1'
                                                )}
                                            >
                                                <div className="flex items-center gap-2 mb-2">
                                                    {commit.authorAvatar ? (
                                                        <img
                                                            src={commit.authorAvatar}
                                                            alt={commit.authorName}
                                                            className="w-5 h-5 rounded-full object-cover shrink-0"
                                                        />
                                                    ) : (
                                                        <span className="w-5 h-5 rounded-full bg-[#191918] dark:bg-[#2e2e2c] text-white flex items-center justify-center text-[9px] font-bold shrink-0">
                                                            {initials}
                                                        </span>
                                                    )}
                                                    <span className="text-[13px] font-semibold text-[var(--ink)] truncate">
                                                        {commit.authorName}
                                                    </span>
                                                    {timeLabel && (
                                                        <span className="text-[12px] text-[var(--ink-muted)] whitespace-nowrap">
                                                            {timeLabel}
                                                        </span>
                                                    )}
                                                </div>

                                                <p className="text-[12.5px] text-[var(--ink-secondary)] leading-relaxed line-clamp-3">
                                                    {commit.message}
                                                </p>

                                                <div className="mt-3 pt-2.5 border-t border-[var(--hairline)] flex items-center justify-between gap-2 text-[12px]">
                                                    <div className="flex items-center gap-2 tabular-nums">
                                                        <span className="text-[var(--ink-muted)]">
                                                            {commit.changedFiles}{' '}
                                                            {commit.changedFiles === 1 ? 'file' : 'files'} changed
                                                        </span>
                                                        {commit.source === 'github' && (
                                                            <>
                                                                <span className="font-medium text-[#1aae39]">
                                                                    +{commit.additions}
                                                                </span>
                                                                <span className="font-medium text-[#ef4444]">
                                                                    -{commit.deletions}
                                                                </span>
                                                            </>
                                                        )}
                                                    </div>

                                                    {commit.url ? (
                                                        <a
                                                            href={commit.url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="p-1 rounded text-[var(--ink-muted)] hover:text-[#0075de] hover:bg-[var(--bg-surface-hover)] transition-colors"
                                                            title={`Open commit ${commit.sha.slice(0, 7)}`}
                                                            aria-label="Open commit on GitHub"
                                                        >
                                                            <ArrowRight size={14} />
                                                        </a>
                                                    ) : (
                                                        <span className="font-mono text-[10.5px] text-[var(--ink-faint)]">
                                                            {commit.sha.slice(0, 7)}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )
                            })}
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    )
}
