'use client'

import { useState, useEffect, useMemo } from 'react'
import {
    Bell,
    Shield,
    ArrowUpCircle,
    Camera,
    Lock,
    Smartphone,
    Download,
    Eye,
    EyeOff,
    SlidersHorizontal,
    PanelLeft,
    Search,
    RotateCcw,
} from 'lucide-react'
import { toast } from 'sonner'
import {
    Dialog,
    DialogContent,
    DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'
import {
    useTheme,
    type ThemeMode,
    type SidebarTheme,
    type PageWidth,
    type InterfaceDensity,
    type SettingsTab,
} from '@/context/ThemeContext'
import { useOrganization } from '@/context/OrganizationContext'
import { isRoleAtLeast } from '@/lib/rbac/types'
import { createClient } from '@/lib/supabase/client'

export function SettingsModal() {
    const {
        settingsOpen,
        settingsTab,
        setSettingsOpen,
        setSettingsTab,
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

    const { user, role } = useOrganization()
    const isHrOrOwner = role ? isRoleAtLeast(role, 'hr') : false

    const [searchQuery, setSearchQuery] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [newPassword, setNewPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [saving, setSaving] = useState(false)
    const [updatingPassword, setUpdatingPassword] = useState(false)

    const [profile, setProfile] = useState({
        fullName: user?.name || '',
        email: user?.email || '',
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

    const userInitial = (profile.fullName || user?.name || 'U').trim().charAt(0).toUpperCase() || 'U'

    const navSections = useMemo(() => {
        const accountItems: { id: SettingsTab; label: string; keywords: string; kind: 'avatar' | 'icon'; icon?: typeof SlidersHorizontal; accent?: boolean }[] = [
            {
                id: 'profile',
                label: profile.fullName || user?.name || 'Account',
                keywords: 'profile name email role department bio avatar',
                kind: 'avatar',
            },
            {
                id: 'appearance',
                label: 'Preferences',
                keywords: 'preferences appearance theme light dark system width density stickers reset',
                kind: 'icon',
                icon: SlidersHorizontal,
            },
            {
                id: 'notifications',
                label: 'Notifications',
                keywords: 'notifications email alerts candidate updates mentions weekly digest',
                kind: 'icon',
                icon: Bell,
            },
            {
                id: 'security',
                label: 'Security',
                keywords: 'security password two factor 2fa',
                kind: 'icon',
                icon: Shield,
            },
        ]

        if (isHrOrOwner) {
            accountItems.push({
                id: 'billing',
                label: 'Upgrade plan',
                keywords: 'upgrade plan billing payment invoice starter growth ai pro',
                kind: 'icon',
                icon: ArrowUpCircle,
                accent: true,
            })
        }

        const workspaceItems: { id: SettingsTab; label: string; keywords: string; kind: 'icon'; icon: typeof PanelLeft; accent?: boolean }[] = [
            {
                id: 'sidebar',
                label: 'Sidebar',
                keywords: 'sidebar appearance compact rail collapsed dark theme',
                kind: 'icon',
                icon: PanelLeft,
            },
        ]

        const q = searchQuery.trim().toLowerCase()
        if (!q) {
            return { accountItems, workspaceItems }
        }
        return {
            accountItems: accountItems.filter(
                (i) => i.label.toLowerCase().includes(q) || i.keywords.includes(q)
            ),
            workspaceItems: workspaceItems.filter(
                (i) => i.label.toLowerCase().includes(q) || i.keywords.includes(q)
            ),
        }
    }, [profile.fullName, user?.name, isHrOrOwner, searchQuery])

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
        return (
            name
                .split(' ')
                .map((n) => n[0])
                .join('')
                .toUpperCase()
                .slice(0, 2) || 'U'
        )
    }

    const activeTabSafe: SettingsTab =
        settingsTab === 'billing' && !isHrOrOwner ? 'appearance' : settingsTab

    return (
        <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
            <DialogContent className="sm:max-w-[940px] w-[95vw] h-[min(82vh,680px)] p-0 gap-0 overflow-hidden rounded-[14px] border border-[var(--hairline)] bg-[var(--bg-surface)] flex flex-col md:flex-row">
                <DialogTitle className="sr-only">Workspace & Account Settings</DialogTitle>

                {/* Left Notion Settings Navigation Rail */}
                <aside className="w-full md:w-[240px] shrink-0 border-b md:border-b-0 md:border-r border-[var(--hairline)] bg-[var(--bg-canvas-soft)] p-3 flex flex-col gap-3 overflow-y-auto max-h-[200px] md:max-h-none">
                    {/* Search Input */}
                    <div className="relative">
                        <Search
                            size={14}
                            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--ink-faint)]"
                        />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search settings"
                            className="w-full h-8 rounded-[7px] border border-[var(--hairline)] bg-[var(--bg-surface)] pl-8 pr-2.5 text-[13px] text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:outline-none focus:ring-2 focus:ring-[#0075de]/40 focus:border-[#0075de]"
                        />
                    </div>

                    {/* Account Section */}
                    {navSections.accountItems.length > 0 && (
                        <div className="space-y-0.5">
                            <p className="px-2.5 pb-1 text-[11px] font-semibold text-[var(--ink-faint)] tracking-[0.02em]">
                                Account
                            </p>
                            {navSections.accountItems.map((item) => {
                                const active = activeTabSafe === item.id
                                const Icon = item.icon
                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => setSettingsTab(item.id)}
                                        className={cn(
                                            'w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-[6px] text-[13px] text-left transition-colors',
                                            active
                                                ? 'bg-[var(--bg-surface)] text-[var(--ink)] font-medium shadow-sm'
                                                : item.accent
                                                    ? 'text-[#0075de] hover:bg-[#0075de]/10 font-medium'
                                                    : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--ink)]'
                                        )}
                                    >
                                        {item.kind === 'avatar' ? (
                                            <span className="w-4 h-4 rounded-full bg-[var(--bg-surface)] border border-[var(--hairline)] flex items-center justify-center text-[9.5px] font-bold text-[var(--ink)] shrink-0">
                                                {userInitial}
                                            </span>
                                        ) : (
                                            Icon && (
                                                <Icon
                                                    size={15}
                                                    className={cn(
                                                        'shrink-0',
                                                        item.accent ? 'text-[#0075de]' : 'text-[var(--ink-muted)]'
                                                    )}
                                                />
                                            )
                                        )}
                                        <span className="truncate">{item.label}</span>
                                    </button>
                                )
                            })}
                        </div>
                    )}

                    {/* Workspace Section */}
                    {navSections.workspaceItems.length > 0 && (
                        <div className="space-y-0.5 pt-1">
                            <p className="px-2.5 pb-1 text-[11px] font-semibold text-[var(--ink-faint)] tracking-[0.02em]">
                                Workspace
                            </p>
                            {navSections.workspaceItems.map((item) => {
                                const active = activeTabSafe === item.id
                                const Icon = item.icon
                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => setSettingsTab(item.id)}
                                        className={cn(
                                            'w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-[6px] text-[13px] text-left transition-colors',
                                            active
                                                ? 'bg-[var(--bg-surface)] text-[var(--ink)] font-medium shadow-sm'
                                                : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--ink)]'
                                        )}
                                    >
                                        <Icon size={15} className="text-[var(--ink-muted)] shrink-0" />
                                        <span className="truncate">{item.label}</span>
                                    </button>
                                )
                            })}
                        </div>
                    )}
                </aside>

                {/* Right Content Area */}
                <div className="flex-1 overflow-y-auto px-6 sm:px-9 py-7">
                    {/* ═══ PREFERENCES (Appearance & Layout) ═══ */}
                    {activeTabSafe === 'appearance' && (
                        <div className="space-y-6 max-w-2xl">
                            <div>
                                <h2 className="text-[20px] font-semibold tracking-tight text-[var(--ink)]">
                                    Preferences
                                </h2>
                                <p className="text-[13px] text-[var(--ink-muted)] mt-0.5">
                                    Switch between Notion&apos;s Warm Paper light mode, Night dark mode, and layout preferences.
                                </p>
                            </div>

                            <div className="space-y-1">
                                <h3 className="text-[13.5px] font-semibold text-[var(--ink)] pb-2 border-b border-[var(--hairline)]">
                                    Appearance
                                </h3>

                                <div className="py-4 flex items-center justify-between gap-4 border-b border-[var(--hairline)]">
                                    <div>
                                        <p className="text-[13.5px] font-medium text-[var(--ink)]">Theme</p>
                                        <p className="text-[12px] text-[var(--ink-muted)] mt-0.5">
                                            Choose a theme for HEMS on this device
                                        </p>
                                    </div>
                                    <Select
                                        value={themeMode}
                                        onValueChange={(v) => {
                                            setThemeMode(v as ThemeMode)
                                            toast.success(`Theme updated`)
                                        }}
                                    >
                                        <SelectTrigger className="w-[180px] h-8 text-[13px]">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="light">Light — Warm Paper</SelectItem>
                                            <SelectItem value="dark">Dark — Notion Night</SelectItem>
                                            <SelectItem value="system">Use system setting</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="py-4 flex items-center justify-between gap-4 border-b border-[var(--hairline)]">
                                    <div>
                                        <p className="text-[13.5px] font-medium text-[var(--ink)]">Notion Sticker Accents</p>
                                        <p className="text-[12px] text-[var(--ink-muted)] mt-0.5">
                                            Show multi-color decorative icon tiles and category dots, or keep pure monochrome + blue.
                                        </p>
                                    </div>
                                    <Switch
                                        checked={stickerAccents}
                                        onCheckedChange={setStickerAccents}
                                    />
                                </div>
                            </div>

                            <div className="space-y-1 pt-2">
                                <h3 className="text-[13.5px] font-semibold text-[var(--ink)] pb-2 border-b border-[var(--hairline)]">
                                    Layout &amp; Density
                                </h3>

                                <div className="py-4 flex items-center justify-between gap-4 border-b border-[var(--hairline)]">
                                    <div>
                                        <p className="text-[13.5px] font-medium text-[var(--ink)]">Content Page Width</p>
                                        <p className="text-[12px] text-[var(--ink-muted)] mt-0.5">
                                            Centered Notion reading column (1200px) or full-bleed workspace width.
                                        </p>
                                    </div>
                                    <Select
                                        value={pageWidth}
                                        onValueChange={(v) => setPageWidth(v as PageWidth)}
                                    >
                                        <SelectTrigger className="w-[160px] h-8 text-[13px]">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="standard">Standard</SelectItem>
                                            <SelectItem value="full">Full Width</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="py-4 flex items-center justify-between gap-4 border-b border-[var(--hairline)]">
                                    <div>
                                        <p className="text-[13.5px] font-medium text-[var(--ink)]">Interface Density</p>
                                        <p className="text-[12px] text-[var(--ink-muted)] mt-0.5">
                                            Adjust vertical spacing across dashboard grids and lists.
                                        </p>
                                    </div>
                                    <Select
                                        value={density}
                                        onValueChange={(v) => setDensity(v as InterfaceDensity)}
                                    >
                                        <SelectTrigger className="w-[160px] h-8 text-[13px]">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="comfortable">Comfortable</SelectItem>
                                            <SelectItem value="compact">Compact</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="pt-2">
                                <Button
                                    type="button"
                                    variant="utility"
                                    size="sm"
                                    onClick={() => {
                                        resetPreferences()
                                        toast.success('UI preferences reset to defaults')
                                    }}
                                >
                                    <RotateCcw size={13} />
                                    Reset defaults
                                </Button>
                            </div>
                        </div>
                    )}

                    {/* ═══ SIDEBAR (Existing Sidebar Chrome Options) ═══ */}
                    {activeTabSafe === 'sidebar' && (
                        <div className="space-y-6 max-w-2xl">
                            <div>
                                <h2 className="text-[20px] font-semibold tracking-tight text-[var(--ink)]">
                                    Sidebar
                                </h2>
                                <p className="text-[13px] text-[var(--ink-muted)] mt-0.5">
                                    Customize how the workspace navigation rail looks and behaves.
                                </p>
                            </div>

                            <div className="border-t border-[var(--hairline)]">
                                <div className="py-4 flex items-center justify-between gap-4 border-b border-[var(--hairline)]">
                                    <div>
                                        <p className="text-[13.5px] font-medium text-[var(--ink)]">Sidebar Appearance</p>
                                        <p className="text-[12px] text-[var(--ink-muted)] mt-0.5">
                                            Match your main theme or lock the sidebar to Notion&apos;s dark #202020 rail.
                                        </p>
                                    </div>
                                    <Select
                                        value={sidebarTheme}
                                        onValueChange={(v) => setSidebarTheme(v as SidebarTheme)}
                                    >
                                        <SelectTrigger className="w-[160px] h-8 text-[13px]">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="match">Match Theme</SelectItem>
                                            <SelectItem value="dark">Always Dark</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="py-4 flex items-center justify-between gap-4 border-b border-[var(--hairline)]">
                                    <div>
                                        <p className="text-[13.5px] font-medium text-[var(--ink)]">Compact Sidebar Rail</p>
                                        <p className="text-[12px] text-[var(--ink-muted)] mt-0.5">
                                            Collapse the navigation bar to an icon-only rail for focused reading.
                                        </p>
                                    </div>
                                    <Switch
                                        checked={sidebarCollapsed}
                                        onCheckedChange={setSidebarCollapsed}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ═══ MY PROFILE ═══ */}
                    {activeTabSafe === 'profile' && (
                        <div className="space-y-6 max-w-2xl">
                            <div>
                                <h2 className="text-[20px] font-semibold tracking-tight text-[var(--ink)]">
                                    My Profile
                                </h2>
                                <p className="text-[13px] text-[var(--ink-muted)] mt-0.5">
                                    Manage your profile details and workspace identity.
                                </p>
                            </div>

                            <div className="flex items-center gap-4 pb-5 border-b border-[var(--hairline)]">
                                <div className="relative">
                                    <div className="w-16 h-16 rounded-full bg-[#0075de] border-2 border-[var(--hairline)] flex items-center justify-center text-white text-xl font-bold">
                                        {getInitials(profile.fullName)}
                                    </div>
                                    <button
                                        type="button"
                                        className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-[var(--bg-surface)] border border-[var(--hairline)] shadow-sm flex items-center justify-center hover:bg-[var(--bg-surface-hover)] transition-colors"
                                        aria-label="Update photo"
                                    >
                                        <Camera size={12} className="text-[var(--ink-muted)]" />
                                    </button>
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-[var(--ink)]">{profile.fullName || 'Account'}</p>
                                    <p className="text-xs text-[var(--ink-muted)]">{profile.email}</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[11px] font-semibold uppercase tracking-[0.125px] text-[var(--ink-muted)] mb-1.5">
                                        Full Name
                                    </label>
                                    <input
                                        type="text"
                                        value={profile.fullName}
                                        onChange={(e) => setProfile((p) => ({ ...p, fullName: e.target.value }))}
                                        className="notion-input"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[11px] font-semibold uppercase tracking-[0.125px] text-[var(--ink-muted)] mb-1.5">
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
                                    <label className="block text-[11px] font-semibold uppercase tracking-[0.125px] text-[var(--ink-muted)] mb-1.5">
                                        Job Title
                                    </label>
                                    <input
                                        type="text"
                                        value={profile.role}
                                        onChange={(e) => setProfile((p) => ({ ...p, role: e.target.value }))}
                                        className="notion-input"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[11px] font-semibold uppercase tracking-[0.125px] text-[var(--ink-muted)] mb-1.5">
                                        Department
                                    </label>
                                    <select
                                        value={profile.department}
                                        onChange={(e) => setProfile((p) => ({ ...p, department: e.target.value }))}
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

                            <div>
                                <label className="block text-[11px] font-semibold uppercase tracking-[0.125px] text-[var(--ink-muted)] mb-1.5">
                                    Bio
                                </label>
                                <textarea
                                    value={profile.bio}
                                    onChange={(e) => setProfile((p) => ({ ...p, bio: e.target.value }))}
                                    rows={3}
                                    className="notion-input resize-none"
                                />
                            </div>

                            <Button onClick={handleSave} disabled={saving} variant="pill">
                                {saving ? 'Saving...' : 'Save Changes'}
                            </Button>
                        </div>
                    )}

                    {/* ═══ NOTIFICATIONS ═══ */}
                    {activeTabSafe === 'notifications' && (
                        <div className="space-y-5 max-w-2xl">
                            <div>
                                <h2 className="text-[20px] font-semibold tracking-tight text-[var(--ink)]">
                                    Notifications
                                </h2>
                                <p className="text-[13px] text-[var(--ink-muted)] mt-0.5">
                                    Choose what updates and summaries you receive.
                                </p>
                            </div>

                            <div className="border-t border-[var(--hairline)] divide-y divide-[var(--hairline)]">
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
                                    <div key={item.key} className="py-4 flex items-center justify-between gap-4">
                                        <div>
                                            <h3 className="text-[13.5px] font-medium text-[var(--ink)]">{item.title}</h3>
                                            <p className="text-[12px] text-[var(--ink-muted)] mt-0.5">{item.desc}</p>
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

                            <Button onClick={handleSave} disabled={saving} variant="pill">
                                {saving ? 'Saving...' : 'Save Preferences'}
                            </Button>
                        </div>
                    )}

                    {/* ═══ SECURITY ═══ */}
                    {activeTabSafe === 'security' && (
                        <div className="space-y-6 max-w-2xl">
                            <div>
                                <h2 className="text-[20px] font-semibold tracking-tight text-[var(--ink)]">
                                    Security
                                </h2>
                                <p className="text-[13px] text-[var(--ink-muted)] mt-0.5">
                                    Update your password and two-factor authentication settings.
                                </p>
                            </div>

                            <div className="pt-4 border-t border-[var(--hairline)] space-y-4">
                                <h3 className="text-[14px] font-semibold text-[var(--ink)] flex items-center gap-2">
                                    <Lock size={15} className="text-[#0075de]" />
                                    Change Password
                                </h3>

                                <form onSubmit={handlePasswordUpdate} className="space-y-3.5 max-w-md">
                                    <div>
                                        <label className="block text-[11px] font-semibold uppercase tracking-[0.125px] text-[var(--ink-muted)] mb-1.5">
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
                                                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                                            </button>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-[11px] font-semibold uppercase tracking-[0.125px] text-[var(--ink-muted)] mb-1.5">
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
                                    <Button type="submit" disabled={updatingPassword} variant="pill" size="sm">
                                        {updatingPassword ? 'Updating...' : 'Update Password'}
                                    </Button>
                                </form>
                            </div>

                            <div className="pt-5 border-t border-[var(--hairline)] space-y-3">
                                <h3 className="text-[14px] font-semibold text-[var(--ink)] flex items-center gap-2">
                                    <Smartphone size={15} className="text-[#0075de]" />
                                    Two-Factor Authentication
                                </h3>
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-[var(--bg-canvas-soft)] rounded-[10px] border border-[var(--hairline)]">
                                    <div>
                                        <p className="text-[13px] font-semibold text-[var(--ink)]">2FA is currently OFF</p>
                                        <p className="text-[12px] text-[var(--ink-muted)] mt-0.5">
                                            Add an authenticator app for extra account protection.
                                        </p>
                                    </div>
                                    <Button variant="utility" size="sm" onClick={() => toast.info('2FA setup coming soon')}>
                                        Enable 2FA
                                    </Button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ═══ BILLING & PLAN (HR / Owner) ═══ */}
                    {activeTabSafe === 'billing' && isHrOrOwner && (
                        <div className="space-y-6">
                            <div>
                                <h2 className="text-[20px] font-semibold tracking-tight text-[var(--ink)]">
                                    Billing &amp; Plan
                                </h2>
                                <p className="text-[13px] text-[var(--ink-muted)] mt-0.5">
                                    Manage your workspace subscription, payment method, and invoices.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <div className="rounded-[12px] border border-[var(--hairline)] bg-[var(--bg-canvas-soft)] p-5 flex flex-col justify-between">
                                    <div>
                                        <span className="inline-block rounded-full border border-[var(--hairline)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-[11px] font-semibold text-[#0075de] mb-3">
                                            Starter
                                        </span>
                                        <p className="text-xl font-bold text-[var(--ink)]">
                                            $0<span className="text-xs font-normal text-[var(--ink-muted)]">/mo</span>
                                        </p>
                                        <p className="text-xs text-[var(--ink-muted)] mt-1">Up to 25 employees • 5 projects</p>
                                    </div>
                                    <Button variant="utility" size="sm" className="mt-5 w-full">
                                        Select Starter
                                    </Button>
                                </div>

                                <div className="rounded-[12px] border border-[var(--hairline)] bg-[var(--bg-canvas-soft)] p-5 flex flex-col justify-between">
                                    <div>
                                        <span className="inline-block rounded-full bg-[var(--bg-surface)] border border-[var(--hairline)] px-2.5 py-0.5 text-[11px] font-semibold text-[#0075de] mb-3">
                                            Growth • Active
                                        </span>
                                        <p className="text-xl font-bold text-[var(--ink)]">
                                            $19<span className="text-xs font-normal text-[var(--ink-muted)]">/user/mo</span>
                                        </p>
                                        <p className="text-xs text-[var(--ink-muted)] mt-1">AI screening, proctoring &amp; RAG KB</p>
                                    </div>
                                    <Button variant="utility" size="sm" className="mt-5 w-full" disabled>
                                        Current Plan
                                    </Button>
                                </div>

                                <div className="rounded-[12px] bg-[var(--ink)] text-[var(--bg-canvas)] p-5 flex flex-col justify-between">
                                    <div>
                                        <span className="inline-block rounded-full bg-[#0075de] text-white px-2.5 py-0.5 text-[11px] font-semibold mb-3">
                                            AI Pro • Recommended
                                        </span>
                                        <p className="text-xl font-bold">
                                            $49<span className="text-xs font-normal opacity-75">/user/mo</span>
                                        </p>
                                        <p className="text-xs opacity-75 mt-1">Unlimited AI agents, work intelligence &amp; SSO</p>
                                    </div>
                                    <Button variant="pill" size="sm" className="mt-5 w-full">
                                        Upgrade to AI Pro
                                    </Button>
                                </div>
                            </div>

                            <div className="pt-4 border-t border-[var(--hairline)] space-y-3">
                                <h3 className="text-[14px] font-semibold text-[var(--ink)]">Payment Method</h3>
                                <div className="flex items-center justify-between p-4 border border-[var(--hairline)] rounded-[10px] bg-[var(--bg-canvas-soft)]">
                                    <div className="flex items-center gap-3.5">
                                        <div className="w-11 h-7 bg-[var(--ink)] text-[var(--bg-canvas)] rounded-[5px] flex items-center justify-center text-[11px] font-bold">
                                            VISA
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold text-[var(--ink)]">•••• •••• •••• 4242</p>
                                            <p className="text-xs text-[var(--ink-muted)]">Expires 12/2027</p>
                                        </div>
                                    </div>
                                    <Button variant="link" size="sm">Edit</Button>
                                </div>
                            </div>

                            <div className="pt-4 border-t border-[var(--hairline)] space-y-3">
                                <h3 className="text-[14px] font-semibold text-[var(--ink)]">Invoice History</h3>
                                <div className="overflow-x-auto rounded-[8px] border border-[var(--hairline)]">
                                    <table className="w-full text-sm">
                                        <thead className="bg-[var(--bg-canvas-soft)] border-b border-[var(--hairline)]">
                                            <tr>
                                                <th className="text-left px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.125px] text-[var(--ink-muted)]">Date</th>
                                                <th className="text-left px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.125px] text-[var(--ink-muted)]">Amount</th>
                                                <th className="text-left px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.125px] text-[var(--ink-muted)]">Status</th>
                                                <th className="text-right px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.125px] text-[var(--ink-muted)]">Invoice</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[var(--hairline)]">
                                            <tr className="hover:bg-[var(--bg-surface-hover)] transition-colors">
                                                <td className="px-4 py-2.5 text-[var(--ink-secondary)]">Jan 01, 2026</td>
                                                <td className="px-4 py-2.5 text-[var(--ink)] font-semibold">$190.00</td>
                                                <td className="px-4 py-2.5">
                                                    <span className="px-2 py-0.5 bg-[#1aae39]/15 text-[#1aae39] text-xs font-semibold rounded-full">Paid</span>
                                                </td>
                                                <td className="px-4 py-2.5 text-right">
                                                    <button className="text-[#0075de] hover:underline inline-flex items-center gap-1 font-medium text-xs">
                                                        <Download size={12} /> PDF
                                                    </button>
                                                </td>
                                            </tr>
                                            <tr className="hover:bg-[var(--bg-surface-hover)] transition-colors">
                                                <td className="px-4 py-2.5 text-[var(--ink-secondary)]">Dec 01, 2025</td>
                                                <td className="px-4 py-2.5 text-[var(--ink)] font-semibold">$190.00</td>
                                                <td className="px-4 py-2.5">
                                                    <span className="px-2 py-0.5 bg-[#1aae39]/15 text-[#1aae39] text-xs font-semibold rounded-full">Paid</span>
                                                </td>
                                                <td className="px-4 py-2.5 text-right">
                                                    <button className="text-[#0075de] hover:underline inline-flex items-center gap-1 font-medium text-xs">
                                                        <Download size={12} /> PDF
                                                    </button>
                                                </td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    )
}
