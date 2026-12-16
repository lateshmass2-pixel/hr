'use client'

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Loader2, Mail, Lock, AlertCircle, User, Building } from "lucide-react"

export default function SignupPage() {
    const router = useRouter()
    const supabase = createClient()

    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState(false)

    async function onSignup(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setLoading(true)
        setError(null)
        setSuccess(false)

        const formData = new FormData(e.currentTarget)
        const email = formData.get("email") as string
        const password = formData.get("password") as string
        const fullName = formData.get("fullName") as string
        const companyName = formData.get("companyName") as string

        try {
            const { error: signUpError } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        full_name: fullName,
                        company_name: companyName
                    }
                }
            })

            if (signUpError) throw signUpError

            setSuccess(true)
            setLoading(false)
        } catch (err: any) {
            setError(err.message)
            setLoading(false)
        }
    }

    if (success) {
        return (
            <div className="min-h-screen grid lg:grid-cols-2 bg-[var(--bg-canvas-soft)]">
                <div className="flex flex-col justify-center p-6 sm:p-12">
                    <div className="max-w-md mx-auto text-center space-y-4 rounded-[16px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-8 shadow-notion-1">
                        <div className="w-14 h-14 bg-[#0075de]/10 text-[#0075de] rounded-[12px] flex items-center justify-center mx-auto">
                            <Mail className="w-7 h-7" />
                        </div>
                        <h2 className="text-2xl font-bold tracking-heading-2 text-[var(--ink)]">Check your email</h2>
                        <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                            We&apos;ve sent a verification link to your email address. Please sign in after verifying your account.
                        </p>
                        <Button
                            variant="pill"
                            className="w-full mt-4"
                            onClick={() => router.push('/login')}
                        >
                            Return to Login
                        </Button>
                    </div>
                </div>
                <div className="hidden lg:flex bg-[#213183]" />
            </div>
        )
    }

    return (
        <div className="min-h-screen grid lg:grid-cols-2 bg-[var(--bg-canvas-soft)]">
            <div className="flex flex-col justify-center p-6 sm:p-12">
                <div className="w-full max-w-md mx-auto rounded-[16px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-8 shadow-notion-1 space-y-6">
                    <div>
                        <div className="flex items-center gap-2 mb-6">
                            <span className="text-xl font-bold tracking-tight text-[var(--ink)]">HEMS</span>
                            <span className="rounded-full border border-[var(--hairline)] bg-[var(--bg-canvas-soft)] px-2 py-0.5 text-[11px] font-semibold text-[#0075de]">
                                Workspace
                            </span>
                        </div>
                        <h1 className="text-[28px] font-bold tracking-heading-2 text-[var(--ink)]">
                            Create your workspace
                        </h1>
                        <p className="text-sm text-[var(--ink-muted)] mt-1">
                            Start your 14-day free trial.
                        </p>
                    </div>

                    <form onSubmit={onSignup} className="space-y-4">
                        <div className="space-y-1.5">
                            <Label htmlFor="fullName" className="text-xs font-semibold uppercase tracking-[0.125px] text-[var(--ink-muted)]">
                                Full Name
                            </Label>
                            <div className="relative">
                                <User className="absolute left-3 top-2.5 h-4 w-4 text-[var(--ink-faint)]" />
                                <Input
                                    id="fullName"
                                    name="fullName"
                                    placeholder="John Doe"
                                    required
                                    className="h-9 pl-9"
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="companyName" className="text-xs font-semibold uppercase tracking-[0.125px] text-[var(--ink-muted)]">
                                Company Name
                            </Label>
                            <div className="relative">
                                <Building className="absolute left-3 top-2.5 h-4 w-4 text-[var(--ink-faint)]" />
                                <Input
                                    id="companyName"
                                    name="companyName"
                                    placeholder="Acme Inc."
                                    required
                                    className="h-9 pl-9"
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="email" className="text-xs font-semibold uppercase tracking-[0.125px] text-[var(--ink-muted)]">
                                Email
                            </Label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-[var(--ink-faint)]" />
                                <Input
                                    id="email"
                                    name="email"
                                    type="email"
                                    placeholder="name@company.com"
                                    required
                                    className="h-9 pl-9"
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="password" className="text-xs font-semibold uppercase tracking-[0.125px] text-[var(--ink-muted)]">
                                Password
                            </Label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-2.5 h-4 w-4 text-[var(--ink-faint)]" />
                                <Input
                                    id="password"
                                    name="password"
                                    type="password"
                                    placeholder="••••••••"
                                    required
                                    className="h-9 pl-9"
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="p-3 rounded-[8px] bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-sm flex items-start gap-2">
                                <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                                <span>{error}</span>
                            </div>
                        )}

                        <Button className="w-full h-10" variant="pill" disabled={loading}>
                            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Create account"}
                        </Button>
                    </form>

                    <div className="text-center text-sm text-[var(--ink-muted)]">
                        Already have an account?{' '}
                        <Link href="/login" className="font-semibold text-[#0075de] hover:underline">
                            Log in
                        </Link>
                    </div>
                </div>
            </div>

            <div className="hidden lg:flex flex-col justify-center items-center p-12 bg-[#213183] relative overflow-hidden">
                <div className="notion-sticker absolute top-20 right-24 h-3 w-3 rounded-full bg-[#62aef0]/75" />
                <div className="notion-sticker absolute bottom-28 left-24 h-4 w-4 rounded-[4px] bg-[#dd5b00]/75 rotate-12" />
                <div className="notion-sticker absolute top-1/2 left-16 h-2.5 w-2.5 rounded-full bg-[#d6b6f6]/75" />

                <div className="relative max-w-md rounded-[16px] bg-white/10 backdrop-blur-md p-8 border border-white/15 text-white">
                    <p className="text-xl font-medium leading-relaxed mb-6">
                        &ldquo;The calmest, smartest HR workspace we&apos;ve ever used. Onboarding used to take days—now it takes minutes.&rdquo;
                    </p>
                    <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 bg-[#62aef0] rounded-full flex items-center justify-center text-[#213183] font-bold">
                            M
                        </div>
                        <div>
                            <h4 className="font-semibold text-sm">Michael Chen</h4>
                            <p className="text-xs text-white/75">CTO at TechStart</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
