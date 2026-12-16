'use client'

import { useHems } from "@/context/HemsContext"
import { PageContainer } from "@/components/layout/PageContainer"
import { DirectoryView } from "@/components/dashboard/team/DirectoryView"
import { SquadView } from "@/components/dashboard/team/SquadView"
import { Loader2 } from "lucide-react"

export default function TeamPage() {
    const { currentUser, isLoading } = useHems()

    if (isLoading) {
        return (
            <PageContainer>
                <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
                    <Loader2 className="w-7 h-7 text-[#0075de] animate-spin" />
                    <p className="text-[var(--ink-muted)] font-medium text-xs tracking-wider uppercase">
                        Syncing team data...
                    </p>
                </div>
            </PageContainer>
        )
    }

    const isHR = currentUser?.globalRole === 'HR_ADMIN'

    return (
        <PageContainer>
            {isHR ? <DirectoryView /> : <SquadView />}
        </PageContainer>
    )
}
