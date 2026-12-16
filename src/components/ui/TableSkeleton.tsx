import { cn } from "@/lib/utils"

interface TableSkeletonProps {
    rows?: number
    columns?: number
    className?: string
}

export function TableSkeleton({ rows = 5, columns = 4, className }: TableSkeletonProps) {
    return (
        <div className={cn("bg-[var(--bg-surface)] rounded-[12px] border border-[var(--hairline)] overflow-hidden", className)}>
            <div className="flex gap-4 p-4 border-b border-[var(--hairline)] bg-[var(--bg-canvas-soft)]">
                {Array.from({ length: columns }).map((_, i) => (
                    <div
                        key={`header-${i}`}
                        className="h-3.5 bg-[var(--hairline)] rounded animate-pulse"
                        style={{ width: `${100 / columns}%` }}
                    />
                ))}
            </div>

            {Array.from({ length: rows }).map((_, rowIndex) => (
                <div
                    key={`row-${rowIndex}`}
                    className="flex gap-4 p-4 border-b border-[var(--hairline)] last:border-b-0"
                >
                    {Array.from({ length: columns }).map((_, colIndex) => (
                        <div
                            key={`cell-${rowIndex}-${colIndex}`}
                            className="h-3.5 bg-[var(--bg-canvas-soft)] rounded animate-pulse"
                            style={{
                                width: colIndex === 0 ? '30%' : `${70 / Math.max(columns - 1, 1)}%`,
                                animationDelay: `${(rowIndex * columns + colIndex) * 50}ms`
                            }}
                        />
                    ))}
                </div>
            ))}
        </div>
    )
}
