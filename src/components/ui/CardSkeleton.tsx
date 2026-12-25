import { cn } from "@/lib/utils"

interface CardSkeletonProps {
    count?: number
    className?: string
}

export function CardSkeleton({ count = 1, className }: CardSkeletonProps) {
    return (
        <div className={cn("grid gap-4", className)}>
            {Array.from({ length: count }).map((_, index) => (
                <div
                    key={index}
                    className="bg-[var(--bg-surface)] rounded-[12px] border border-[var(--hairline)] p-5 shadow-notion-1"
                >
                    {/* Top Row - Icon and Badge */}
                    <div className="flex justify-between items-start mb-4">
                        <div
                            className="w-11 h-11 rounded-[10px] bg-black/[0.07] dark:bg-white/[0.09] animate-pulse"
                            style={{ animationDelay: `${index * 100}ms` }}
                        />
                        <div
                            className="w-16 h-5 rounded-full bg-black/[0.05] dark:bg-white/[0.06] animate-pulse"
                            style={{ animationDelay: `${index * 100 + 50}ms` }}
                        />
                    </div>

                    {/* Title */}
                    <div
                        className="h-7 w-16 bg-black/[0.07] dark:bg-white/[0.09] rounded-[6px] animate-pulse mb-2"
                        style={{ animationDelay: `${index * 100 + 100}ms` }}
                    />

                    {/* Subtitle */}
                    <div
                        className="h-4 w-24 bg-black/[0.05] dark:bg-white/[0.06] rounded-[4px] animate-pulse"
                        style={{ animationDelay: `${index * 100 + 150}ms` }}
                    />
                </div>
            ))}
        </div>
    )
}
