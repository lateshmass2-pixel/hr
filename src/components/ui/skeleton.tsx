import { cn } from "@/lib/utils"

function Skeleton({
    className,
    ...props
}: React.HTMLAttributes<HTMLDivElement>) {
    return (
        <div
            className={cn(
                "animate-pulse rounded-[6px] bg-black/[0.07] dark:bg-white/[0.09]",
                className
            )}
            {...props}
        />
    )
}

export { Skeleton }
