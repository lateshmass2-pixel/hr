'use client';

import { motion } from 'framer-motion';
import { Users, FolderKanban, Briefcase, Zap } from 'lucide-react';
import { KineticCounter } from '@/components/ui/kinetic-number';

interface HeroProps {
    userName: string;
    stats: {
        totalEmployees: number;
        activeProjects: number;
        openRoles: number;
        pendingActions: number;
    };
}

export function Hero({ userName, stats }: HeroProps) {
    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

    return (
        <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="relative w-full overflow-hidden rounded-[16px] bg-[#213183] text-white shadow-notion-1"
        >
            {/* Notion Sticker Constellation Dots */}
            <div className="notion-sticker pointer-events-none absolute top-5 right-14 h-2.5 w-2.5 rounded-full bg-[#62aef0]/75" />
            <div className="notion-sticker pointer-events-none absolute bottom-6 right-40 h-2 w-2 rounded-full bg-[#ff64c8]/70" />
            <div className="notion-sticker pointer-events-none absolute top-12 left-1/2 h-2 w-2 rounded-full bg-[#d6b6f6]/75" />

            <div className="relative z-10 p-7 lg:p-9">
                <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
                    <div className="max-w-xl space-y-2">
                        <span className="inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white">
                            <span className="mr-1.5 h-2 w-2 rounded-full bg-[#1aae39]" />
                            Workspace Ready · {userName}
                        </span>

                        <h1 className="text-3xl font-bold tracking-heading-1 text-white lg:text-[40px] lg:leading-[1.1]">
                            {greeting}
                        </h1>

                        <p className="text-[15px] text-white/80">
                            Here&apos;s your calm command center overview for today.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:w-auto">
                        <HeroStat label="Employees" value={stats.totalEmployees} icon={<Users className="text-[#62aef0]" size={16} />} />
                        <HeroStat label="Projects" value={stats.activeProjects} icon={<FolderKanban className="text-[#2a9d99]" size={16} />} />
                        <HeroStat label="Open Roles" value={stats.openRoles} icon={<Briefcase className="text-[#d6b6f6]" size={16} />} />
                        <HeroStat label="Actions" value={stats.pendingActions} icon={<Zap className="text-[#ff64c8]" size={16} />} />
                    </div>
                </div>
            </div>
        </motion.div>
    );
}

function HeroStat({ label, value, icon }: { label: string; value: number; icon: React.ReactNode }) {
    return (
        <div className="flex flex-col justify-between rounded-[12px] bg-white/10 p-3.5 border border-white/10">
            <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.125px] text-white/75">
                    {label}
                </span>
                {icon}
            </div>
            <div className="text-2xl font-bold text-white tabular-nums">
                <KineticCounter to={value} />
            </div>
        </div>
    );
}
