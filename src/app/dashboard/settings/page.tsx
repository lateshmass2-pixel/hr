'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
    User, Bell, Shield, CreditCard, Camera, Lock,
    Smartphone, Download, Eye, EyeOff, Palette, Sun, Moon,
    Monitor, PanelLeft, Maximize2, Minimize2, Sparkles, RotateCcw, Check
} from 'lucide-react'
import { toast } from 'sonner'
import { PageContainer } from '@/components/layout/PageContainer'
import { PageHero } from '@/components/layout/PageHero'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'
import { useTheme, type ThemeMode, type SidebarTheme, type PageWidth, type InterfaceDensity } from '@/context/ThemeContext'
import { useOrganization } from '@/context/OrganizationContext'
import { isRoleAtLeast } from '@/lib/rbac/types'
import { createClient } from '@/lib/supabase/client'

type TabType = 'appearance' | 'profile' | 'notifications' | 'security' | 'billing'

export default function SettingsPage() {
    return (
        <Suspense fallback={<PageContainer><div className="py-12 text-sm text-[var(--ink-muted)]">Loading settings...</div></PageContainer>}>
            <SettingsPageContent />
        </Suspense>
    )
}

function SettingsPageContent() {
    const searchParams = useSearchParams()
    const { user, role } = useOrganization()
    const isHrOrOwner = role ? isRoleAtLeast(role, 'hr') : false

    const {
        themeMode,
        setThemeMode,
        sidebarTheme,
        setSidebarTheme,
        sidebarCollapsed,
        setSidebarCollapsed,
        pageWidth,
        setPageWidth,
        density,
        setDensity,
        stickerAccents,
        setStickerAccents,
        resetPreferences,
    } = useTheme()

    const initialTabParam = searchParams.get('tab') as TabType | null
    const [activeTab, setActiveTab] = useState<TabType>(
        initialTabParam && ['appearance', 'profile', 'notifications', 'security', 'billing'].includes(initialTabParam)
            ? initialTabParam
            : 'appearance'
    )

    useEffect(() => {
        if (initialTabParam && ['appearance', 'profile', 'notifications', 'security', 'billing'].includes(initialTabParam)) {
            setActiveTab(initialTabParam)
        }
    }, [initialTabParam])

    const [showPassword, setShowPassword] = useState(false)
    const [newPassword, setNewPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [saving, setSaving] = useState(false)
    const [updatingPassword, setUpdatingPassword] = useState(false)

    const [profile, setProfile] = useState({
        fullName: user?.name || 'Alex Johnson',
        email: user?.email || 'alex.johnson@company.com',
        role: role === 'owner' ? 'Workspace Owner' : role === 'hr' ? 'HR Manager' : 'Team Member',
        department: 'Engineering',
        bio: 'Building calm, high-trust teams and scalable workflows.',
    })

    useEffect(() => {
        if (user?.name || user?.email) {
            setProfile((prev) => ({
                ...prev,
                fullName: user.name || prev.fullName,
                email: user.email || prev.email,
            }))
        }
    }, [user])

    const [notifications, setNotifications] = useState({
        emailAlerts: true,
        candidateUpdates: true,
        mentions: true,
        weeklyDigest: false,
    })

    const tabs = [
        { id: 'appearance' as const, label: 'Appearance & UI', icon: Palette },
        { id: 'profile' as const, label: 'My Profile', icon: User },
        { id: 'notifications' as const, label: 'Notifications', icon: Bell },
        { id: 'security' as const, label: 'Security', icon: Shield },
        ...(isHrOrOwner ? [{ id: 'billing' as const, label: 'Billing & Plan', icon: CreditCard }] : []),
    ]

    function handleSave() {
        setSaving(true)
        setTimeout(() => {
            setSaving(false)
            toast.success('Settings saved')
        }, 400)
    }

    async function handlePasswordUpdate(e: React.FormEvent) {
        e.preventDefault()
        if (newPassword.length < 6) {
            toast.error('Password must be at least 6 characters')
            return
        }
        if (newPassword !== confirmPassword) {
            toast.error('Passwords do not match')
            return
        }
        setUpdatingPassword(true)
        try {
            const supabase = createClient()
            const { error } = await supabase.auth.updateUser({ password: newPassword })
            if (error) throw error
            toast.success('Password updated successfully')
            setNewPassword('')
            setConfirmPassword('')
        } catch (err: any) {
            toast.error(err?.message || 'Failed to update password')
        } finally {
            setUpdatingPassword(false)
        }
    }

    function getInitials(name: string) {
        return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    }

    return (
        <PageContainer>
            <PageHero
                eyebrow="Preferences"
                title="Workspace & Account Settings"
                subtitle="Customize your Notion-inspired theme, layout density, profile, and security."
            />

            {/* Notion-style Tabs */}
            <div className="border-b border-[var(--hairline)] overflow-x-auto">
                <div className="flex gap-5 min-w-max">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={cn(
                                "flex items-center gap-2 py-3 text-sm font-medium transition-colors relative",
                                activeTab === tab.id
                                    ? "text-[var(--ink)]"
                                    : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                            )}
                        >
                            <tab.icon size={15} className={activeTab === tab.id ? "text-[#0075de]" : ""} />
                            <span>{tab.label}</span>
                            {activeTab === tab.id && (
                                <motion.div
                                    layoutId="settings-tab-indicator"
                                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#0075de] rounded-full"
                                />
                            )}
                        </button>
                    ))}
                </div>
            </div>

            <AnimatePresence mode="wait">
                <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                >
                    {/* ═══════════════════════════════════════════════════
                        APPEARANCE & UI TAB
                    ═══════════════════════════════════════════════════ */}
                    {activeTab === 'appearance' && (
                        <div className="space-y-6">
                            {/* Theme Mode Selector */}
                            <Card className="p-6 md:p-8">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                                    <div>
                                        <h2 className="text-lg font-bold tracking-heading-3 text-[var(--ink)]">
                                            Theme Mode
                                        </h2>
                                        <p className="text-sm text-[var(--ink-muted)] mt-0.5">
                                            Switch between Notion&apos;s Warm Paper light mode and Night dark mode.
                                        </p>
                                    </div>
                                    <Button
                                        variant="utility"
                                        size="sm"
                                        onClick={() => {
                                            resetPreferences()
                                            toast.success('UI preferences reset to defaults')
                                        }}
                                    >
                                        <RotateCcw size={14} />
                                        Reset defaults
                                    </Button>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    {(
                                        [
                                            {
                                                id: 'light' as ThemeMode,
                                                title: 'Light — Warm Paper',
                                                desc: 'Calm #f6f5f4 paper canvas with crisp white surfaces',
                                                icon: Sun,
                                                previewBg: 'bg-[#f6f5f4]',
                                                previewSidebar: 'bg-[#fbfbfa] border-[#e6e6e6]',
                                                previewCard: 'bg-white border-[#e6e6e6]',
                                                previewLine: 'bg-[#191918]/15',
                                            },
                                            {
                                                id: 'dark' as ThemeMode,
                                                title: 'Dark — Notion Night',
                                                desc: 'Deep #191919 workspace matching the dark reference',
                                                icon: Moon,
                                                previewBg: 'bg-[#191919]',
                                                previewSidebar: 'bg-[#202020] border-[#2f2f2f]',
                                                previewCard: 'bg-[#242424] border-[#2f2f2f]',
                                                previewLine: 'bg-white/15',
                                            },
                                            {
                                                id: 'system' as ThemeMode,
                                                title: 'System Auto',
                                                desc: 'Automatically follows your OS appearance preference',
                                                icon: Monitor,
                                                previewBg: 'bg-gradient-to-r from-[#f6f5f4] 50% to-[#191919] 50%',
                                                previewSidebar: 'bg-[#202020] border-[#2f2f2f]',
                                                previewCard: 'bg-white/90 border-[#e6e6e6]',
                                                previewLine: 'bg-[#0075de]/25',
                                            },
                                        ] as const
                                    ).map((item) => {
                                        const selected = themeMode === item.id
                                        return (
                                            <button
                                                key={item.id}
                                                type="button"
                                                onClick={() => {
                                                    setThemeMode(item.id)
                                                    toast.success(`Theme set to ${item.title}`)
                                                }}
                                                className={cn(
                                                    'text-left rounded-[12px] border p-4 transition-all',
                                                    selected
                                                        ? 'border-[#0075de] ring-2 ring-[#0075de]/20 bg-[var(--bg-surface)] shadow-notion-1'
                                                        : 'border-[var(--hairline)] bg-[var(--bg-surface)] hover:border-[var(--ink-faint)]'
                                                )}
                                            >
                                                {/* Mini Wireframe Preview */}
                                                <div
                                                    className={cn(
                                                        'h-24 rounded-[8px] border border-[var(--hairline)] overflow-hidden flex mb-3',
                                                        item.previewBg
                                                    )}
                                                >
                                                    <div className={cn('w-10 border-r p-1.5 space-y-1.5', item.previewSidebar)}>
                                                        <div className="h-1.5 w-5 rounded-full bg-[#0075de]" />
                                                        <div className={cn('h-1 w-6 rounded-full', item.previewLine)} />
                                                        <div className={cn('h-1 w-4 rounded-full', item.previewLine)} />
                                                        <div className={cn('h-1 w-5 rounded-full', item.previewLine)} />
                                                    </div>
                                                    <div className="flex-1 p-2.5 space-y-2">
                                                        <div className="flex items-center justify-between">
                                                            <div className={cn('h-2 w-14 rounded-full', item.previewLine)} />
                                                            <div className="h-2.5 w-6 rounded-full bg-[#0075de]" />
                                                        </div>
                                                        <div className="grid grid-cols-2 gap-1.5">
                                                            <div className={cn('h-10 rounded-[5px] border', item.previewCard)} />
                                                            <div className={cn('h-10 rounded-[5px] border', item.previewCard)} />
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex items-center justify-between gap-2">
                                                    <div className="flex items-center gap-2">
                                                        <item.icon size={15} className={selected ? 'text-[#0075de]' : 'text-[var(--ink-muted)]'} />
                                                        <span className="text-sm font-semibold text-[var(--ink)]">{item.title}</span>
                                                    </div>
                                                    {selected && (
                                                        <span className="h-5 w-5 rounded-full bg-[#0075de] text-white flex items-center justify-center">
                                                            <Check size={12} />
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-xs text-[var(--ink-muted)] mt-1 leading-relaxed">
                                                    {item.desc}
                                                </p>
                                            </button>
                                        )
                                    })}
                                </div>
                            </Card>

                            {/* Workspace Chrome & Layout Options */}
                            <Card className="p-6 md:p-8 divide-y divide-[var(--hairline)]">
                                <div className="pb-5">
                                    <h2 className="text-lg font-bold tracking-heading-3 text-[var(--ink)]">
                                        Workspace Layout & Chrome
                                    </h2>
                                    <p className="text-sm text-[var(--ink-muted)] mt-0.5">
                                        Fine-tune sidebar appearance, page width, and decorative accents.
                                    </p>
                                </div>

                                {/* Sidebar Style */}
                                <div className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <div className="flex items-start gap-3">
                                        <div className="w-9 h-9 rounded-[8px] bg-[var(--bg-canvas-soft)] border border-[var(--hairline)] flex items-center justify-center text-[var(--ink-secondary)] shrink-0">
                                            <PanelLeft size={16} />
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-semibold text-[var(--ink)]">Sidebar Appearance</h3>
                                            <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                                                Match your main theme or lock the sidebar to Notion&apos;s dark #202020 rail.
                                            </p>
                                        </div>
                                    </div>
                                    <div className="inline-flex rounded-[8px] border border-[var(--hairline)] bg-[var(--bg-canvas-soft)] p-1 shrink-0">
                                        {(
                                            [
                                                { id: 'match' as SidebarTheme, label: 'Match Theme' },
                                                { id: 'dark' as SidebarTheme, label: 'Always Dark' },
                                            ]
                                        ).map((opt) => (
                                            <button
                                                key={opt.id}
                                                type="button"
                                                onClick={() => setSidebarTheme(opt.id)}
                                                className={cn(
                                                    'px-3 py-1.5 rounded-[5px] text-xs font-medium transition-all',
                                                    sidebarTheme === opt.id
                                                        ? 'bg-[var(--bg-surface)] text-[var(--ink)] shadow-notion-1'
                                                        : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                                                )}
                                            >
                                                {opt.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Collapsed Rail */}
                                <div className="py-5 flex items-center justify-between gap-4">
                                    <div className="flex items-start gap-3">
                                        <div className="w-9 h-9 rounded-[8px] bg-[var(--bg-canvas-soft)] border border-[var(--hairline)] flex items-center justify-center text-[var(--ink-secondary)] shrink-0">
                                            <Minimize2 size={16} />
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-semibold text-[var(--ink)]">Compact Sidebar Rail</h3>
                                            <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                                                Collapse the navigation bar to an icon-only rail for focused reading.
                                            </p>
                                        </div>
                                    </div>
                                    <Switch
                                        checked={sidebarCollapsed}
                                        onCheckedChange={setSidebarCollapsed}
                                    />
                                </div>

                                {/* Page Width */}
                                <div className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <div className="flex items-start gap-3">
                                        <div className="w-9 h-9 rounded-[8px] bg-[var(--bg-canvas-soft)] border border-[var(--hairline)] flex items-center justify-center text-[var(--ink-secondary)] shrink-0">
                                            <Maximize2 size={16} />
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-semibold text-[var(--ink)]">Content Page Width</h3>
                                            <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                                                Centered Notion reading column (1200px) or full-bleed workspace width.
                                            </p>
                                        </div>
                                    </div>
                                    <div className="inline-flex rounded-[8px] border border-[var(--hairline)] bg-[var(--bg-canvas-soft)] p-1 shrink-0">
                                        {(
                                            [
                                                { id: 'standard' as PageWidth, label: 'Standard' },
                                                { id: 'full' as PageWidth, label: 'Full Width' },
                                            ]
                                        ).map((opt) => (
                                            <button
                                                key={opt.id}
                                                type="button"
                                                onClick={() => setPageWidth(opt.id)}
                                                className={cn(
                                                    'px-3 py-1.5 rounded-[5px] text-xs font-medium transition-all',
                                                    pageWidth === opt.id
                                                        ? 'bg-[var(--bg-surface)] text-[var(--ink)] shadow-notion-1'
                                                        : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                                                )}
                                            >
                                                {opt.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Interface Density */}
                                <div className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <div className="flex items-start gap-3">
                                        <div className="w-9 h-9 rounded-[8px] bg-[var(--bg-canvas-soft)] border border-[var(--hairline)] flex items-center justify-center text-[var(--ink-secondary)] shrink-0">
                                            <Palette size={16} />
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-semibold text-[var(--ink)]">Interface Density</h3>
                                            <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                                                Adjust vertical spacing across dashboard grids and lists.
                                            </p>
                                        </div>
                                    </div>
                                    <div className="inline-flex rounded-[8px] border border-[var(--hairline)] bg-[var(--bg-canvas-soft)] p-1 shrink-0">
                                        {(
                                            [
                                                { id: 'comfortable' as InterfaceDensity, label: 'Comfortable' },
                                                { id: 'compact' as InterfaceDensity, label: 'Compact' },
                                            ]
                                        ).map((opt) => (
                                            <button
                                                key={opt.id}
                                                type="button"
                                                onClick={() => setDensity(opt.id)}
                                                className={cn(
                                                    'px-3 py-1.5 rounded-[5px] text-xs font-medium transition-all',
                                                    density === opt.id
                                                        ? 'bg-[var(--bg-surface)] text-[var(--ink)] shadow-notion-1'
                                                        : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                                                )}
                                            >
                                                {opt.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Sticker Accents */}
                                <div className="pt-5 flex items-center justify-between gap-4">
                                    <div className="flex items-start gap-3">
                                        <div className="notion-sticker w-9 h-9 rounded-[8px] bg-[#d6b6f6]/25 border border-[var(--hairline)] flex items-center justify-center text-[#391c57] dark:text-[#d6b6f6] shrink-0">
                                            <Sparkles size={16} />
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-semibold text-[var(--ink)]">Notion Sticker Accents</h3>
                                            <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                                                Show multi-color decorative icon tiles and category dots, or keep pure monochrome + blue.
                                            </p>
                                        </div>
                                    </div>
                                    <Switch
                                        checked={stickerAccents}
                                        onCheckedChange={setStickerAccents}
                                    />
                                </div>
                            </Card>
                        </div>
                    )}

                    {/* ═══════════════════════════════════════════════════
                        PROFILE TAB
                    ═══════════════════════════════════════════════════ */}
                    {activeTab === 'profile' && (
                        <Card noPadding className="overflow-hidden">
                            <div className="h-28 bg-[#213183] relative">
                                <div className="notion-sticker absolute top-4 right-10 h-2 w-2 rounded-full bg-[#62aef0]/70" />
                                <div className="notion-sticker absolute bottom-5 right-24 h-2.5 w-2.5 rounded-full bg-[#ff64c8]/70" />
                                <div className="absolute -bottom-10 left-8">
                                    <div className="relative">
                                        <div className="w-20 h-20 rounded-full bg-[#0075de] border-4 border-[var(--bg-surface)] flex items-center justify-center text-white text-2xl font-bold shadow-notion-1">
                                            {getInitials(profile.fullName)}
                                        </div>
                                        <button
                                            type="button"
                                            className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-[var(--bg-surface)] border border-[var(--hairline)] shadow-sm flex items-center justify-center hover:bg-[var(--bg-surface-hover)] transition-colors"
                                        >
                                            <Camera size={13} className="text-[var(--ink-muted)]" />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-14 p-6 md:p-8">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                                    <div>
                                        <label className="block text-xs font-semibold uppercase tracking-[0.125px] text-[var(--ink-muted)] mb-1.5">
                                            Full Name
                                        </label>
                                        <input
                                            type="text"
                                            value={profile.fullName}
                                            onChange={(e) => setProfile(p => ({ ...p, fullName: e.target.value }))}
                                            className="notion-input"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold uppercase tracking-[0.125px] text-[var(--ink-muted)] mb-1.5">
                                            Work Email <span className="normal-case font-normal text-[var(--ink-faint)]">(Managed by IT)</span>
                                        </label>
                                        <input
                                            type="email"
                                            value={profile.email}
                                            disabled
                                            className="notion-input opacity-60 cursor-not-allowed"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold uppercase tracking-[0.125px] text-[var(--ink-muted)] mb-1.5">
                                            Job Title
                                        </label>
                                        <input
                                            type="text"
                                            value={profile.role}
                                            onChange={(e) => setProfile(p => ({ ...p, role: e.target.value }))}
                                            className="notion-input"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold uppercase tracking-[0.125px] text-[var(--ink-muted)] mb-1.5">
                                            Department
                                        </label>
                                        <select
                                            value={profile.department}
                                            onChange={(e) => setProfile(p => ({ ...p, department: e.target.value }))}
                                            className="notion-input"
                                        >
                                            <option value="HR">Human Resources</option>
                                            <option value="Engineering">Engineering</option>
                                            <option value="Design">Design</option>
                                            <option value="Marketing">Marketing</option>
                                            <option value="Sales">Sales</option>
                                            <option value="Finance">Finance</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="mb-6">
                                    <label className="block text-xs font-semibold uppercase tracking-[0.125px] text-[var(--ink-muted)] mb-1.5">
                                        Bio
                                    </label>
                                    <textarea
                                        value={profile.bio}
                                        onChange={(e) => setProfile(p => ({ ...p, bio: e.target.value }))}
                                        rows={3}
                                        className="notion-input resize-none"
                                    />
                                </div>

                                <Button onClick={handleSave} disabled={saving} variant="pill">
                                    {saving ? 'Saving...' : 'Save Changes'}
                                </Button>
                            </div>
                        </Card>
                    )}

                    {/* ═══════════════════════════════════════════════════
                        NOTIFICATIONS TAB
                    ═══════════════════════════════════════════════════ */}
                    {activeTab === 'notifications' && (
                        <Card className="p-6 md:p-8">
                            <h2 className="text-lg font-bold tracking-heading-3 text-[var(--ink)] mb-6">
                                Notification Preferences
                            </h2>

                            <div className="divide-y divide-[var(--hairline)]">
                                {(
                                    [
                                        {
                                            key: 'emailAlerts' as const,
                                            title: 'Email Alerts',
                                            desc: 'Receive daily summaries of workspace activity',
                                        },
                                        {
                                            key: 'candidateUpdates' as const,
                                            title: 'Candidate Updates',
                                            desc: 'Notify when a candidate submits an assessment or accepts an offer',
                                        },
                                        {
                                            key: 'mentions' as const,
                                            title: 'Mentions',
                                            desc: 'Notify when someone mentions you in a task or comment',
                                        },
                                        {
                                            key: 'weeklyDigest' as const,
                                            title: 'Weekly Digest',
                                            desc: 'Summary of hiring & team activity every Monday',
                                        },
                                    ] as const
                                ).map((item) => (
                                    <div key={item.key} className="py-5 first:pt-0 flex items-center justify-between gap-4">
                                        <div>
                                            <h3 className="text-sm font-semibold text-[var(--ink)]">{item.title}</h3>
                                            <p className="text-xs text-[var(--ink-muted)] mt-0.5">{item.desc}</p>
                                        </div>
                                        <Switch
                                            checked={notifications[item.key]}
                                            onCheckedChange={(val) =>
                                                setNotifications((n) => ({ ...n, [item.key]: val }))
                                            }
                                        />
                                    </div>
                                ))}
                            </div>

                            <div className="mt-6 pt-6 border-t border-[var(--hairline)]">
                                <Button onClick={handleSave} disabled={saving} variant="pill">
                                    {saving ? 'Saving...' : 'Save Preferences'}
                                </Button>
                            </div>
                        </Card>
                    )}

                    {/* ═══════════════════════════════════════════════════
                        SECURITY TAB
                    ═══════════════════════════════════════════════════ */}
                    {activeTab === 'security' && (
                        <div className="space-y-6">
                            <Card className="p-6 md:p-8">
                                <h2 className="text-lg font-bold tracking-heading-3 text-[var(--ink)] mb-5 flex items-center gap-2">
                                    <Lock size={18} className="text-[#0075de]" />
                                    Change Password
                                </h2>

                                <form onSubmit={handlePasswordUpdate} className="space-y-4 max-w-md">
                                    <div>
                                        <label className="block text-xs font-semibold uppercase tracking-[0.125px] text-[var(--ink-muted)] mb-1.5">
                                            New Password
                                        </label>
                                        <div className="relative">
                                            <input
                                                type={showPassword ? 'text' : 'password'}
                                                value={newPassword}
                                                onChange={(e) => setNewPassword(e.target.value)}
                                                placeholder="••••••••"
                                                className="notion-input pr-9"
                                                required
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPassword(!showPassword)}
                                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink)]"
                                            >
                                                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                            </button>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold uppercase tracking-[0.125px] text-[var(--ink-muted)] mb-1.5">
                                            Confirm New Password
                                        </label>
                                        <input
                                            type="password"
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            placeholder="••••••••"
                                            className="notion-input"
                                            required
                                        />
                                    </div>
                                    <Button type="submit" disabled={updatingPassword} variant="pill">
                                        {updatingPassword ? 'Updating...' : 'Update Password'}
                                    </Button>
                                </form>
                            </Card>

                            <Card className="p-6 md:p-8">
                                <h2 className="text-lg font-bold tracking-heading-3 text-[var(--ink)] mb-4 flex items-center gap-2">
                                    <Smartphone size={18} className="text-[#0075de]" />
                                    Two-Factor Authentication
                                </h2>

                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-[var(--bg-canvas-soft)] rounded-[12px] border border-[var(--hairline)]">
                                    <div>
                                        <p className="text-sm font-semibold text-[var(--ink)]">2FA is currently OFF</p>
                                        <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                                            Add an authenticator app for extra account protection.
                                        </p>
                                    </div>
                                    <Button variant="utility" onClick={() => toast.info('2FA setup coming soon')}>
                                        Enable 2FA
                                    </Button>
                                </div>
                            </Card>
                        </div>
                    )}

                    {/* ═══════════════════════════════════════════════════
                        BILLING TAB (HR / Owner) — DESIGN.md Pricing Tiers
                    ═══════════════════════════════════════════════════ */}
                    {activeTab === 'billing' && isHrOrOwner && (
                        <div className="space-y-6">
                            {/* Pricing Tiers per DESIGN.md ex-pricing-tier / ex-pricing-tier-featured */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                                <div className="rounded-[12px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-6 flex flex-col justify-between">
                                    <div>
                                        <span className="inline-block rounded-full border border-[var(--hairline)] bg-[var(--bg-canvas-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[#0075de] mb-3">
                                            Starter
                                        </span>
                                        <p className="text-2xl font-bold text-[var(--ink)]">$0<span className="text-sm font-normal text-[var(--ink-muted)]">/mo</span></p>
                                        <p className="text-xs text-[var(--ink-muted)] mt-1">Up to 25 employees • 5 projects</p>
                                    </div>
                                    <Button variant="utility" className="mt-6 w-full">Select Starter</Button>
                                </div>

                                <div className="rounded-[12px] border border-[var(--hairline)] bg-[var(--bg-canvas-soft)] p-6 flex flex-col justify-between">
                                    <div>
                                        <span className="inline-block rounded-full bg-[var(--bg-surface)] border border-[var(--hairline)] px-2.5 py-0.5 text-[11px] font-semibold text-[#0075de] mb-3">
                                            Growth • Active
                                        </span>
                                        <p className="text-2xl font-bold text-[var(--ink)]">$19<span className="text-sm font-normal text-[var(--ink-muted)]">/user/mo</span></p>
                                        <p className="text-xs text-[var(--ink-muted)] mt-1">AI screening, proctoring & RAG KB</p>
                                    </div>
                                    <Button variant="utility" className="mt-6 w-full" disabled>Current Plan</Button>
                                </div>

                                <div className="rounded-[12px] bg-[var(--ink)] text-[var(--bg-canvas)] p-6 flex flex-col justify-between shadow-notion-1">
                                    <div>
                                        <span className="inline-block rounded-full bg-[#0075de] text-white px-2.5 py-0.5 text-[11px] font-semibold mb-3">
                                            AI Pro • Recommended
                                        </span>
                                        <p className="text-2xl font-bold">$49<span className="text-sm font-normal opacity-75">/user/mo</span></p>
                                        <p className="text-xs opacity-75 mt-1">Unlimited AI agents, work intelligence & SSO</p>
                                    </div>
                                    <Button variant="pill" className="mt-6 w-full">Upgrade to AI Pro</Button>
                                </div>
                            </div>

                            <Card className="p-6 md:p-8">
                                <h2 className="text-lg font-bold tracking-heading-3 text-[var(--ink)] mb-4">
                                    Payment Method
                                </h2>
                                <div className="flex items-center justify-between p-4 border border-[var(--hairline)] rounded-[12px] bg-[var(--bg-canvas-soft)]">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-8 bg-[var(--ink)] text-[var(--bg-canvas)] rounded-[5px] flex items-center justify-center text-xs font-bold">
                                            VISA
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold text-[var(--ink)]">•••• •••• •••• 4242</p>
                                            <p className="text-xs text-[var(--ink-muted)]">Expires 12/2027</p>
                                        </div>
                                    </div>
                                    <Button variant="link" size="sm">Edit</Button>
                                </div>
                            </Card>

                            <Card className="p-6 md:p-8">
                                <h2 className="text-lg font-bold tracking-heading-3 text-[var(--ink)] mb-4">
                                    Invoice History
                                </h2>
                                <div className="overflow-x-auto rounded-[8px] border border-[var(--hairline)]">
                                    <table className="w-full text-sm">
                                        <thead className="bg-[var(--bg-canvas-soft)] border-b border-[var(--hairline)]">
                                            <tr>
                                                <th className="text-left px-4 py-2.5 text-[12px] font-semibold uppercase tracking-[0.125px] text-[var(--ink-muted)]">Date</th>
                                                <th className="text-left px-4 py-2.5 text-[12px] font-semibold uppercase tracking-[0.125px] text-[var(--ink-muted)]">Amount</th>
                                                <th className="text-left px-4 py-2.5 text-[12px] font-semibold uppercase tracking-[0.125px] text-[var(--ink-muted)]">Status</th>
                                                <th className="text-right px-4 py-2.5 text-[12px] font-semibold uppercase tracking-[0.125px] text-[var(--ink-muted)]">Invoice</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[var(--hairline)]">
                                            <tr className="hover:bg-[var(--bg-surface-hover)] transition-colors">
                                                <td className="px-4 py-3 text-[var(--ink-secondary)]">Jan 01, 2026</td>
                                                <td className="px-4 py-3 text-[var(--ink)] font-semibold">$190.00</td>
                                                <td className="px-4 py-3">
                                                    <span className="px-2 py-0.5 bg-[#1aae39]/15 text-[#1aae39] text-xs font-semibold rounded-full">Paid</span>
                                                </td>
                                                <td className="px-4 py-3 text-right">
                                                    <button className="text-[#0075de] hover:underline inline-flex items-center gap-1 font-medium text-xs">
                                                        <Download size={13} /> PDF
                                                    </button>
                                                </td>
                                            </tr>
                                            <tr className="hover:bg-[var(--bg-surface-hover)] transition-colors">
                                                <td className="px-4 py-3 text-[var(--ink-secondary)]">Dec 01, 2025</td>
                                                <td className="px-4 py-3 text-[var(--ink)] font-semibold">$190.00</td>
                                                <td className="px-4 py-3">
                                                    <span className="px-2 py-0.5 bg-[#1aae39]/15 text-[#1aae39] text-xs font-semibold rounded-full">Paid</span>
                                                </td>
                                                <td className="px-4 py-3 text-right">
                                                    <button className="text-[#0075de] hover:underline inline-flex items-center gap-1 font-medium text-xs">
                                                        <Download size={13} /> PDF
                                                    </button>
                                                </td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </Card>
                        </div>
                    )}
                </motion.div>
            </AnimatePresence>
        </PageContainer>
    )
}
