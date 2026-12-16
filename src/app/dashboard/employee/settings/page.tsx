import { SettingsForm } from "./settings-form"
import { Shield, Clock, Sparkles, Palette, ArrowRight } from "lucide-react"
import Link from "next/link"
import { PageContainer } from "@/components/layout/PageContainer"
import { PageHero } from "@/components/layout/PageHero"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function SettingsPage() {
    return (
        <PageContainer>
            <PageHero
                eyebrow="Account"
                title="Settings"
                subtitle="Manage your security credentials and workspace appearance preferences."
                action={
                    <Button asChild variant="utility">
                        <Link href="/dashboard/settings?tab=appearance">
                            <Palette size={15} />
                            Theme & Appearance
                            <ArrowRight size={14} />
                        </Link>
                    </Button>
                }
            />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <SettingsForm />
                </div>

                <div className="space-y-5">
                    <Card>
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-[8px] bg-[var(--bg-canvas-soft)] border border-[var(--hairline)] flex items-center justify-center text-[#0075de]">
                                <Shield className="w-5 h-5" />
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-[var(--ink)]">Security Score</p>
                                <p className="text-xs text-[var(--ink-muted)]">Account protection</p>
                            </div>
                        </div>
                        <div className="relative w-24 h-24 mx-auto mb-2">
                            <svg className="w-full h-full transform -rotate-90">
                                <circle cx="48" cy="48" r="40" fill="none" stroke="var(--hairline)" strokeWidth="7" />
                                <circle cx="48" cy="48" r="40" fill="none" stroke="#0075de" strokeWidth="7"
                                    strokeDasharray="251.2" strokeDashoffset="85" strokeLinecap="round" />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-xl font-bold text-[var(--ink)]">66%</span>
                            </div>
                        </div>
                    </Card>

                    <Card>
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-semibold uppercase tracking-[0.125px] text-[var(--ink-muted)]">Session Status</span>
                            <span className="text-[11px] text-[#1aae39] font-semibold bg-[#1aae39]/15 px-2 py-0.5 rounded-full">Active</span>
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                            <Clock className="w-4 h-4 text-[#0075de]" />
                            <p className="text-sm font-medium text-[var(--ink)]">Authenticated via Supabase</p>
                        </div>
                    </Card>

                    <Card className="bg-[#213183] border-none text-white">
                        <h4 className="font-semibold mb-3 flex items-center gap-2 text-sm">
                            <Sparkles className="w-4 h-4 text-[#62aef0]" />
                            Security Tips
                        </h4>
                        <ul className="space-y-2 text-xs text-white/80">
                            <li className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#62aef0]" />
                                Use a strong, unique password
                            </li>
                            <li className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#ff64c8]" />
                                Enable two-factor authentication
                            </li>
                            <li className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#2a9d99]" />
                                Rotate credentials regularly
                            </li>
                        </ul>
                    </Card>
                </div>
            </div>
        </PageContainer>
    )
}
