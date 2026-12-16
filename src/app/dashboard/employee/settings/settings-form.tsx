'use client'

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2, KeyRound, CheckCircle2, Shield, Eye, EyeOff, Lock, RefreshCw } from "lucide-react"

export function SettingsForm() {
    const [loading, setLoading] = useState(false)
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const form = e.currentTarget
        setLoading(true)
        setMessage(null)

        const formData = new FormData(form)
        const password = formData.get('password') as string
        const confirmPassword = formData.get('confirmPassword') as string

        if (password !== confirmPassword) {
            setMessage({ type: 'error', text: "Passwords don't match" })
            setLoading(false)
            return
        }

        if (password.length < 6) {
            setMessage({ type: 'error', text: "Password must be at least 6 characters" })
            setLoading(false)
            return
        }

        const supabase = createClient()
        const { error } = await supabase.auth.updateUser({ password })

        if (error) {
            setMessage({ type: 'error', text: error.message })
        } else {
            setMessage({ type: 'success', text: "Password updated successfully" })
            form.reset()
        }
        setLoading(false)
    }

    return (
        <div className="notion-card overflow-hidden">
            <div className="p-6 border-b border-[var(--hairline)] flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-[8px] bg-[#0075de]/10 text-[#0075de] flex items-center justify-center">
                        <KeyRound className="h-5 w-5" />
                    </div>
                    <div>
                        <h3 className="text-base font-semibold text-[var(--ink)]">Change Password</h3>
                        <p className="text-[var(--ink-muted)] text-xs">
                            Update your password to keep your account secure
                        </p>
                    </div>
                </div>
                <div className="hidden sm:flex items-center gap-1.5 bg-[var(--bg-canvas-soft)] border border-[var(--hairline)] rounded-full px-3 py-1">
                    <Shield className="w-3.5 h-3.5 text-[#0075de]" />
                    <span className="text-xs font-medium text-[var(--ink)]">Secure</span>
                </div>
            </div>

            <div className="p-6">
                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="space-y-1.5">
                            <Label htmlFor="password" className="text-xs font-semibold uppercase tracking-[0.125px] text-[var(--ink-muted)] flex items-center gap-1.5">
                                <Lock className="w-3.5 h-3.5" />
                                New Password
                            </Label>
                            <div className="relative">
                                <Input
                                    id="password"
                                    name="password"
                                    type={showPassword ? "text" : "password"}
                                    required
                                    placeholder="••••••••"
                                    className="pr-10"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors"
                                >
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="confirmPassword" className="text-xs font-semibold uppercase tracking-[0.125px] text-[var(--ink-muted)] flex items-center gap-1.5">
                                <RefreshCw className="w-3.5 h-3.5" />
                                Confirm Password
                            </Label>
                            <div className="relative">
                                <Input
                                    id="confirmPassword"
                                    name="confirmPassword"
                                    type={showConfirmPassword ? "text" : "password"}
                                    required
                                    placeholder="••••••••"
                                    className="pr-10"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors"
                                >
                                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>
                    </div>

                    {message && (
                        <div className={`p-3 rounded-[8px] text-sm flex items-center gap-2 border ${
                            message.type === 'success'
                                ? 'bg-[#1aae39]/10 text-[#1aae39] border-[#1aae39]/25'
                                : 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/25'
                        }`}>
                            <CheckCircle2 className="h-4 w-4 shrink-0" />
                            <span>{message.text}</span>
                        </div>
                    )}

                    <Button type="submit" disabled={loading} variant="pill">
                        {loading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Updating...
                            </>
                        ) : (
                            'Update Password'
                        )}
                    </Button>
                </form>
            </div>
        </div>
    )
}
