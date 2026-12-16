import { getAnnouncements } from "./actions"
import { Badge } from "@/components/ui/badge"
import { Megaphone, Clock } from "lucide-react"
import { format } from "date-fns"
import { NewAnnouncementDialog } from "./new-announcement-dialog"
import { DeleteAnnouncementButton } from "./DeleteButton"
import { PageContainer } from "@/components/layout/PageContainer"
import { PageHero } from "@/components/layout/PageHero"
import { requireSession } from '@/lib/auth/session'
import { hasPermission } from '@/lib/rbac/types'

export const dynamic = 'force-dynamic'

export default async function AnnouncementsPage() {
    const session = await requireSession()
    const canManage = hasPermission(session.role, 'announcements:create')
    const announcements = await getAnnouncements()

    return (
        <PageContainer>
            <PageHero
                eyebrow="People"
                title="Announcements"
                subtitle="Broadcast important updates across your organization."
                action={canManage ? <NewAnnouncementDialog /> : undefined}
            />

            <div className="space-y-4">
                {announcements.map((announcement) => (
                    <div
                        key={announcement.id}
                        className="notion-card-elevated p-5"
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                                <div className="flex items-center gap-2.5 mb-2">
                                    <Badge
                                        variant={
                                            announcement.priority === 'HIGH'
                                                ? 'destructive'
                                                : announcement.priority === 'LOW'
                                                    ? 'secondary'
                                                    : 'outline'
                                        }
                                    >
                                        {announcement.priority}
                                    </Badge>
                                    <span className="text-xs text-[var(--ink-faint)] flex items-center gap-1">
                                        <Clock className="h-3 w-3" />
                                        {format(new Date(announcement.created_at), "MMM d, yyyy 'at' h:mm a")}
                                    </span>
                                </div>
                                <h3 className="text-base font-semibold text-[var(--ink)] mb-1">
                                    {announcement.title}
                                </h3>
                                <p className="text-[var(--ink-secondary)] text-sm leading-relaxed">
                                    {announcement.content}
                                </p>
                                <p className="text-xs text-[var(--ink-faint)] mt-3">
                                    Posted by HR Team
                                </p>
                            </div>
                            {canManage && (
                                <DeleteAnnouncementButton
                                    announcementId={announcement.id}
                                    announcementTitle={announcement.title}
                                />
                            )}
                        </div>
                    </div>
                ))}

                {announcements.length === 0 && (
                    <div className="py-16 text-center rounded-[16px] border border-dashed border-[var(--hairline)] bg-[var(--bg-canvas-soft)]">
                        <Megaphone className="h-9 w-9 text-[var(--ink-faint)] mx-auto mb-3" />
                        <h3 className="text-base font-semibold text-[var(--ink)]">No announcements yet</h3>
                        {canManage ? (
                            <div className="mt-2 space-y-4">
                                <p className="text-sm text-[var(--ink-muted)]">Create your first announcement to broadcast to employees</p>
                                <NewAnnouncementDialog />
                            </div>
                        ) : (
                            <p className="text-sm text-[var(--ink-muted)] mt-1">Check back later for updates</p>
                        )}
                    </div>
                )}
            </div>
        </PageContainer>
    )
}
