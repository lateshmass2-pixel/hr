export default function Loading() {
    return (
        <div className="p-6 md:p-8 max-w-[1200px] mx-auto space-y-6">
            <div className="flex justify-between items-center pb-5 border-b border-[var(--hairline)]">
                <div className="space-y-2">
                    <div className="h-7 w-48 bg-[var(--bg-surface)] border border-[var(--hairline)] rounded-[6px] animate-pulse" />
                    <div className="h-4 w-64 bg-[var(--bg-surface)] border border-[var(--hairline)] rounded-[4px] animate-pulse" />
                </div>
                <div className="flex gap-2">
                    <div className="h-9 w-24 bg-[var(--bg-surface)] border border-[var(--hairline)] rounded-full animate-pulse" />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
                {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-32 bg-[var(--bg-surface)] rounded-[12px] border border-[var(--hairline)] p-5 flex flex-col justify-between">
                        <div className="flex justify-between">
                            <div className="h-4 w-24 bg-[var(--bg-canvas-soft)] rounded animate-pulse" />
                            <div className="h-9 w-9 bg-[var(--bg-canvas-soft)] rounded-[8px] animate-pulse" />
                        </div>
                        <div className="h-7 w-16 bg-[var(--bg-canvas-soft)] rounded animate-pulse" />
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-[var(--bg-surface)] rounded-[12px] border border-[var(--hairline)] p-6 h-80 animate-pulse" />
                <div className="bg-[var(--bg-surface)] rounded-[12px] border border-[var(--hairline)] p-6 h-80 animate-pulse" />
            </div>
        </div>
    )
}
