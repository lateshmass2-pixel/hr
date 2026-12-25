import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth/session'
import { createAdminClient } from '@/lib/supabase/server'
import { logger } from '@/lib/observability/logger'

export interface ProjectGitCommitItem {
    id: string
    sha: string
    message: string
    committedAt: string
    authorName: string
    authorAvatar: string | null
    additions: number
    deletions: number
    changedFiles: number
    url: string | null
    repositoryName: string
    parentShas: string[]
    isBot: boolean
    source: 'github' | 'workspace'
}

export async function GET(
    _request: NextRequest,
    context: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getSession()
        if (!session) {
            return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
        }

        const { id: projectId } = await context.params
        const adminSupabase = await createAdminClient()

        // Verify project belongs to the caller's organization
        const { data: project, error: projectErr } = await adminSupabase
            .from('org_projects')
            .select('id, title')
            .eq('id', projectId)
            .eq('organization_id', session.organizationId)
            .maybeSingle()

        if (projectErr) {
            logger.error('Failed to verify project ownership for git activity', { err: projectErr.message })
            return NextResponse.json({ error: 'Failed to load project git activity' }, { status: 500 })
        }

        if (!project) {
            return NextResponse.json({ error: 'Project not found' }, { status: 404 })
        }

        // Fetch connected GitHub repositories mapped to this project
        const { data: repos, error: reposErr } = await adminSupabase
            .from('git_repositories')
            .select('id, full_name, url, default_branch, last_synced_at')
            .eq('organization_id', session.organizationId)
            .eq('project_id', projectId)
            .eq('is_active', true)
            .order('full_name')

        if (reposErr) {
            logger.error('Failed to load project repositories', { err: reposErr.message })
            return NextResponse.json({ error: 'Failed to load repositories' }, { status: 500 })
        }

        const repoIds = (repos ?? []).map((r: { id: string }) => r.id)
        const commits: ProjectGitCommitItem[] = []

        if (repoIds.length > 0) {
            const { data: ghCommits, error: commitsErr } = await adminSupabase
                .from('git_commits')
                .select(`
                    id,
                    sha,
                    message,
                    url,
                    committed_at,
                    author_name,
                    github_actor,
                    additions,
                    deletions,
                    changed_files,
                    parent_shas,
                    is_bot,
                    git_repositories ( full_name ),
                    git_accounts ( github_username, display_name, avatar_url )
                `)
                .eq('organization_id', session.organizationId)
                .in('repository_id', repoIds)
                .order('committed_at', { ascending: false })
                .limit(60)

            if (commitsErr) {
                logger.error('Failed to query project git commits', { err: commitsErr.message })
                return NextResponse.json({ error: 'Failed to load commits' }, { status: 500 })
            }

            for (const c of (ghCommits ?? []) as any[]) {
                const account = Array.isArray(c.git_accounts) ? c.git_accounts[0] : c.git_accounts
                const repo = Array.isArray(c.git_repositories) ? c.git_repositories[0] : c.git_repositories
                const authorName =
                    account?.github_username ||
                    c.github_actor ||
                    account?.display_name ||
                    c.author_name ||
                    'Unknown'

                commits.push({
                    id: c.id,
                    sha: c.sha,
                    message: c.message || 'Commit',
                    committedAt: c.committed_at,
                    authorName,
                    authorAvatar: account?.avatar_url ?? null,
                    additions: c.additions ?? 0,
                    deletions: c.deletions ?? 0,
                    changedFiles: c.changed_files ?? 0,
                    url: c.url ?? null,
                    repositoryName: repo?.full_name ?? 'GitHub',
                    parentShas: Array.isArray(c.parent_shas) ? c.parent_shas : [],
                    isBot: Boolean(c.is_bot),
                    source: 'github',
                })
            }
        }

        // Also include internal Coding Workspace commits if present for this project
        const { data: workspaces } = await adminSupabase
            .from('project_workspaces')
            .select('id, title')
            .eq('project_id', projectId)
            .eq('organization_id', session.organizationId)

        const workspaceIds = (workspaces ?? []).map((w: { id: string }) => w.id)
        if (workspaceIds.length > 0) {
            const { data: wsCommits } = await adminSupabase
                .from('workspace_commits')
                .select('id, message, files_changed, created_by, created_at')
                .in('workspace_id', workspaceIds)
                .order('created_at', { ascending: false })
                .limit(30)

            const creatorIds = Array.from(
                new Set((wsCommits ?? []).map((wc: any) => wc.created_by).filter(Boolean))
            )
            let profileMap = new Map<string, { full_name: string | null; avatar_url: string | null }>()
            if (creatorIds.length > 0) {
                const { data: profiles } = await adminSupabase
                    .from('profiles')
                    .select('id, full_name, avatar_url')
                    .in('id', creatorIds)
                for (const p of (profiles ?? []) as any[]) {
                    profileMap.set(p.id, { full_name: p.full_name, avatar_url: p.avatar_url })
                }
            }

            for (const wc of (wsCommits ?? []) as any[]) {
                const prof = profileMap.get(wc.created_by)
                commits.push({
                    id: wc.id,
                    sha: wc.id.slice(0, 7),
                    message: wc.message || 'Workspace snapshot',
                    committedAt: wc.created_at,
                    authorName: prof?.full_name || 'Workspace Member',
                    authorAvatar: prof?.avatar_url ?? null,
                    additions: 0,
                    deletions: 0,
                    changedFiles: wc.files_changed ?? 0,
                    url: null,
                    repositoryName: 'Code Workspace',
                    parentShas: [],
                    isBot: false,
                    source: 'workspace',
                })
            }
        }

        commits.sort(
            (a, b) => new Date(b.committedAt).getTime() - new Date(a.committedAt).getTime()
        )

        return NextResponse.json({
            repositories: repos ?? [],
            commits,
        })
    } catch (error) {
        logger.error('GET /api/projects/[id]/git-activity failed', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
