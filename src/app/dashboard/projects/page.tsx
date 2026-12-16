"use client"

import { useState } from "react"
import { useOrganization } from "@/context/OrganizationContext"
import { useHems } from "@/context/HemsContext"
import { hasPermission } from "@/lib/rbac/types"
import RoleGate from "@/components/guards/role-gate"
import { AnimatePresence } from "framer-motion"
import { Trash2, FolderKanban } from "lucide-react"
import {
    Dialog, DialogContent, DialogDescription, DialogFooter,
    DialogHeader, DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { ProjectCard } from "./project-card"
import CreateProjectModal from "@/components/projects/create-project-modal"
import { PageContainer } from "@/components/layout/PageContainer"
import { PageHero } from "@/components/layout/PageHero"

export default function ProjectsPage() {
    const { role } = useOrganization()
    const { employees, users, projects, deleteProject, isLoading } = useHems()
    const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)

    const handleDelete = async (projectId: string) => {
        const result = await deleteProject(projectId)
        if (result && !result.success) {
            alert(`Failed to delete project: ${result.error}`)
        }
        setDeleteConfirmId(null)
    }

    const canCreate = role ? hasPermission(role, 'projects:create') : false

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="w-7 h-7 border-2 border-[#0075de] border-t-transparent rounded-full animate-spin" />
            </div>
        )
    }

    return (
        <PageContainer>
            <PageHero
                eyebrow="Workspace"
                title="Projects"
                subtitle="Manage ongoing initiatives and track progress across your organization."
                action={
                    <RoleGate permission="projects:create">
                        <CreateProjectModal />
                    </RoleGate>
                }
            />

            <div className="grid gap-5 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 auto-rows-min items-start">
                <AnimatePresence>
                    {projects.map((project) => (
                        <ProjectCard
                            key={project.id}
                            project={project}
                            employees={employees}
                            users={users}
                            onDelete={(id) => setDeleteConfirmId(id)}
                        />
                    ))}
                </AnimatePresence>
            </div>

            {projects.length === 0 && (
                <div className="text-center py-16 bg-[var(--bg-canvas-soft)] rounded-[16px] border border-dashed border-[var(--hairline)]">
                    <FolderKanban className="w-10 h-10 text-[var(--ink-faint)] mx-auto mb-3" />
                    <h3 className="text-base font-semibold text-[var(--ink)]">No projects yet</h3>
                    <p className="text-[var(--ink-muted)] text-sm mt-1 max-w-sm mx-auto">
                        {canCreate ? 'Create your first project to get started.' : 'No projects have been assigned to you yet.'}
                    </p>
                </div>
            )}

            <RoleGate permission="projects:delete">
                <Dialog open={!!deleteConfirmId} onOpenChange={(open) => !open && setDeleteConfirmId(null)}>
                    <DialogContent className="max-w-sm">
                        <DialogHeader>
                            <DialogTitle className="text-red-600 dark:text-red-400 flex items-center gap-2">
                                <Trash2 size={17} /> Delete Project?
                            </DialogTitle>
                            <DialogDescription>
                                This will permanently remove the project and all its tasks.
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter className="gap-2">
                            <Button variant="utility" onClick={() => setDeleteConfirmId(null)}>
                                Cancel
                            </Button>
                            <Button
                                variant="destructive"
                                onClick={() => {
                                    if (deleteConfirmId) handleDelete(deleteConfirmId)
                                }}
                            >
                                Delete
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </RoleGate>
        </PageContainer>
    )
}
