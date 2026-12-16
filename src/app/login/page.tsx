'use client'

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Loader2, AlertCircle } from "lucide-react"

export default function LoginPage() {
    const router = useRouter()
    const supabase = createClient()

    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    async function onLogin(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setLoading(true)
        setError(null)

        const formData = new FormData(e.currentTarget)
        const email = formData.get("email") as string
        const password = formData.get("password") as string

        try {
            const { error: signInError } = await supabase.auth.signInWithPassword({
                email,
                password,
            })

            if (signInError) throw signInError

            // Hard redirect to dashboard to ensure cookies and auth state hydrate cleanly
            window.location.href = '/dashboard'
        } catch (err: any) {
            setError(err.message)
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen grid lg:grid-cols-2 bg-[var(--bg-canvas-soft)]">
            {/* Left Side: Notion Auth Card */}
            <div className="flex flex-col justify-center p-6 sm:p-12">
                <div className="w-full max-w-md mx-auto rounded-[16px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-8 shadow-notion-1 space-y-7">
                    <div>
                        <div className="flex items-center gap-2 mb-6">
                            <span className="text-xl font-bold tracking-tight text-[var(--ink)]">HEMS</span>
                            <span className="rounded-full border border-[var(--hairline)] bg-[var(--bg-canvas-soft)] px-2 py-0.5 text-[11px] font-semibold text-[#0075de]">
                                Workspace
                            </span>
                        </div>
                        <h1 className="text-[28px] font-bold tracking-heading-2 text-[var(--ink)]">
                            Welcome back
                        </h1>
                        <p className="text-sm text-[var(--ink-muted)] mt-1">
                            Sign in to your HEMS workspace.
                        </p>
                    </div>

                    <form onSubmit={onLogin} className="space-y-5">
                        <div className="space-y-1.5">
                            <Label htmlFor="email" className="text-xs font-semibold uppercase tracking-[0.125px] text-[var(--ink-muted)]">
                                Email
                            </Label>
                            <Input
                                id="email"
                                name="email"
                                type="email"
                                placeholder="name@company.com"
                                required
                                className="h-10"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                                <Label htmlFor="password" className="text-xs font-semibold uppercase tracking-[0.125px] text-[var(--ink-muted)]">
                                    Password
                                </Label>
                                <Link href="#" className="text-xs text-[#0075de] hover:underline font-medium">
                                    Forgot password?
                                </Link>
                            </div>
                            <Input
                                id="password"
                                name="password"
                                type="password"
                                placeholder="••••••••"
                                required
                                className="h-10"
                            />
                        </div>

                        {error && (
                            <div className="p-3 rounded-[8px] bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-sm flex items-start gap-2">
                                <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                                <span>{error}</span>
                            </div>
                        )}

                        <Button
                            className="w-full h-10"
                            variant="pill"
                            disabled={loading}
                        >
                            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Sign in"}
                        </Button>
                    </form>

                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t border-[var(--hairline)]" />
                        </div>
                        <div className="relative flex justify-center text-[11px] uppercase tracking-wider">
                            <span className="bg-[var(--bg-surface)] px-2 text-[var(--ink-faint)]">Or continue with</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <Button type="button" variant="utility" className="h-10">
                            <svg className="mr-1.5 h-4 w-4" viewBox="0 0 24 24">
                                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.24.81-.6z" fill="#FBBC05" />
                                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                            </svg>
                            Google
                        </Button>
                        <Button type="button" variant="utility" className="h-10">
                            <svg className="mr-1.5 h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                            </svg>
                            GitHub
                        </Button>
                    </div>

                    <div className="text-center text-sm text-[var(--ink-muted)]">
                        Don&apos;t have an account?{' '}
                        <Link href="/signup" className="font-semibold text-[#0075de] hover:underline">
                            Sign up
                        </Link>
                    </div>
                </div>
            </div>

            {/* Right Side: Notion Deep Indigo Night Hero Band */}
            <div className="hidden lg:flex flex-col justify-center items-center p-12 bg-[#213183] relative overflow-hidden">
                <div className="notion-sticker absolute top-16 left-20 h-3 w-3 rounded-full bg-[#62aef0]/75" />
                <div className="notion-sticker absolute top-32 right-24 h-4 w-4 rounded-[4px] bg-[#ff64c8]/70 rotate-12" />
                <div className="notion-sticker absolute bottom-24 left-28 h-3.5 w-3.5 rounded-full bg-[#2a9d99]/75" />
                <div className="notion-sticker absolute bottom-16 right-20 h-2.5 w-2.5 rounded-full bg-[#d6b6f6]/75" />

                <div className="relative max-w-md text-white text-center space-y-5">
                    <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-white">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#62aef0]" />
                        Calm People Operations
                    </span>
                    <h2 className="text-[40px] font-bold leading-[1.08] tracking-heading-1">
                        Manage your team with clarity.
                    </h2>
                    <p className="text-base text-white/80 leading-relaxed">
                        Hiring, onboarding, projects, and work intelligence — organized in one paper-calm workspace.
                    </p>
                </div>
            </div>
        </div>
    )
}
