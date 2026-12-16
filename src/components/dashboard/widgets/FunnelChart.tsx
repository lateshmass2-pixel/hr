'use client';

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { motion } from 'framer-motion';

interface FunnelData {
    name: string;
    value: number;
    fill?: string;
}

interface FunnelChartProps {
    data: FunnelData[];
}

// Notion Blue + Sticker Palette Spectrum
const COLORS = ['#0075de', '#62aef0', '#2a9d99', '#1aae39'];

export function FunnelChart({ data }: FunnelChartProps) {
    if (!data || data.length === 0) {
        return (
            <div className="flex h-[300px] w-full items-center justify-center rounded-[12px] border border-dashed border-[var(--hairline)] bg-[var(--bg-canvas-soft)]">
                <p className="text-sm text-[var(--ink-muted)]">No funnel data available</p>
            </div>
        );
    }

    const maxVal = Math.max(...data.map(d => d.value), 1);

    return (
        <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="notion-card-elevated p-6"
        >
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h3 className="text-[18px] font-bold tracking-title text-[var(--ink)]">Hiring Funnel</h3>
                    <p className="text-sm text-[var(--ink-muted)]">Candidate progression overview</p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--hairline)] bg-[var(--bg-canvas-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--ink-muted)]">
                    <span className="h-2 w-2 rounded-full bg-[#0075de]" /> Pipeline
                </span>
            </div>

            <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        layout="vertical"
                        data={data}
                        margin={{ top: 0, right: 24, left: 16, bottom: 5 }}
                        barSize={28}
                    >
                        <XAxis type="number" hide />
                        <YAxis
                            dataKey="name"
                            type="category"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: 'var(--ink-muted)', fontSize: 13, fontWeight: 500 }}
                            width={84}
                        />
                        <Tooltip
                            cursor={{ fill: 'var(--bg-surface-hover)' }}
                            content={({ active, payload }) => {
                                if (active && payload && payload.length) {
                                    const item = payload[0].payload;
                                    return (
                                        <div className="rounded-[8px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-3 shadow-notion-2">
                                            <p className="font-semibold text-[var(--ink)] text-sm">{item.name}</p>
                                            <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                                                Candidates: <span className="font-semibold text-[var(--ink)]">{item.value}</span>
                                            </p>
                                            <p className="mt-1 text-[11px] text-[var(--ink-faint)]">
                                                {Math.round((item.value / maxVal) * 100)}% of top stage
                                            </p>
                                        </div>
                                    );
                                }
                                return null;
                            }}
                        />
                        <Bar dataKey="value" radius={[0, 5, 5, 0]} animationDuration={900}>
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-[var(--hairline)] pt-4">
                <div>
                    <p className="text-[11px] font-semibold text-[var(--ink-faint)] uppercase tracking-[0.125px]">
                        Total Applications
                    </p>
                    <p className="text-lg font-bold text-[var(--ink)] tabular-nums">
                        {data.find(d => d.name === 'Applied')?.value || 0}
                    </p>
                </div>
                <div className="text-right">
                    <p className="text-[11px] font-semibold text-[var(--ink-faint)] uppercase tracking-[0.125px]">
                        Conversion Rate
                    </p>
                    <p className="text-lg font-bold text-[#0075de] tabular-nums">
                        {data.length > 0 && data[0].value > 0
                            ? ((data[data.length - 1].value / data[0].value) * 100).toFixed(1) + '%'
                            : '0%'}
                    </p>
                </div>
            </div>
        </motion.div>
    );
}
