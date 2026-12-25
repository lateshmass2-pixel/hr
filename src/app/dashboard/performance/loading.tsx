import { Skeleton } from "@/components/ui/skeleton"
import { Users } from "lucide-react"

export default function Loading() {
    return (
        <div className="p-6 md:p-8 max-w-[1200px] mx-auto space-y-6">
            {/* Header Skeleton */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-5 border-b border-[var(--hairline)]">
                <div className="flex items-center gap-4">
                    <Skeleton className="w-12 h-12 rounded-[12px]" />
                    <div className="space-y-2">
                        <Skeleton className="h-7 w-48" />
                        <Skeleton className="h-4 w-64" />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Side: Employee List Skeleton */}
                <div className="lg:col-span-1">
                    <div className="rounded-[12px] bg-[var(--bg-surface)] border border-[var(--hairline)] shadow-notion-1 overflow-hidden sticky top-6">
                        <div className="p-4 border-b border-[var(--hairline)] bg-[var(--bg-canvas-soft)]">
                            <div className="flex items-center gap-2">
                                <Users className="h-4 w-4 text-[var(--ink-faint)]" />
                                <Skeleton className="h-4 w-24" />
                            </div>
                        </div>
                        <div className="divide-y divide-[var(--hairline)]">
                            {[1, 2, 3, 4, 5].map((i) => (
                                <div key={i} className="p-4 flex items-center gap-3">
                                    <Skeleton className="w-10 h-10 rounded-full shrink-0" />
                                    <div className="space-y-2 flex-1">
                                        <Skeleton className="h-4 w-32" />
                                        <Skeleton className="h-3 w-20" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Side: Performance Reports Skeleton */}
                <div className="lg:col-span-2 space-y-6">
                    {[1, 2].map((i) => (
                        <div key={i} className="rounded-[12px] bg-[var(--bg-surface)] border border-[var(--hairline)] shadow-notion-1 overflow-hidden">
                            <div className="p-5 border-b border-[var(--hairline)] bg-[var(--bg-canvas-soft)] flex items-center gap-4">
                                <Skeleton className="w-12 h-12 rounded-full shrink-0" />
                                <div className="space-y-2">
                                    <Skeleton className="h-5 w-40" />
                                    <Skeleton className="h-3.5 w-24" />
                                </div>
                            </div>
                            <div className="p-6 space-y-5">
                                <Skeleton className="h-16 w-full rounded-[10px]" />
                                <div className="space-y-2">
                                    <Skeleton className="h-3.5 w-full" />
                                    <Skeleton className="h-3.5 w-full" />
                                    <Skeleton className="h-3.5 w-3/4" />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
