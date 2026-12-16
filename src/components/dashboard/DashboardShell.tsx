'use client'

import React, { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
    LayoutDashboard,
    FolderKanban,
    Search,
    Users,
    CheckCircle2,
    Bell,
    Calendar,
    BarChart3,
    Activity,
    CalendarClock,
    GitBranch,
    ShieldCheck,
    Sparkles,
    AlertTriangle,
    Settings,
    PanelLeft,
    ChevronRight,
    Sun,
    Moon,
    Menu,
    X,
    UserPlus,
    Compass,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useTheme } from '@/context/ThemeContext'
import { isRoleAtLeast, type OrgRole, ROLE_LABELS } from '@/lib/rbac/types'
import { UserNav } from './user-nav'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'

interface DashboardShellProps {
    children: React.ReactNode
    userRole: OrgRole
    userName: string
    userEmail: string
    organizationName: string
}

type NavLeaf = {
    href: string
    label: string
    icon: React.ReactNode
    minRole: OrgRole
}

const WORKSPACE_ITEMS: NavLeaf[] = [
    { href: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={16} strokeWidth={1.75} />, minRole: 'employee' },
    { href: '/dashboard/projects', label: 'Projects', icon: <FolderKanban size={16} strokeWidth={1.75} />, minRole: 'employee' },
    { href: '/dashboard/scout', label: 'Talent Scout', icon: <Compass size={16} strokeWidth={1.75} />, minRole: 'recruiter' },
    { href: '/dashboard/hiring', label: 'Hiring', icon: <Search size={16} strokeWidth={1.75} />, minRole: 'recruiter' },
    { href: '/dashboard/hired', label: 'Onboarded', icon: <UserPlus size={16} strokeWidth={1.75} />, minRole: 'hr' },
]

const PEOPLE_ITEMS: NavLeaf[] = [
    { href: '/dashboard/team', label: 'Teams', icon: <Users size={16} strokeWidth={1.75} />, minRole: 'employee' },
    { href: '/dashboard/announcements', label: 'Announcements', icon: <Bell size={16} strokeWidth={1.75} />, minRole: 'employee' },
    { href: '/dashboard/leave', label: 'Leave', icon: <Calendar size={16} strokeWidth={1.75} />, minRole: 'employee' },
    { href: '/dashboard/performance', label: 'Performance', icon: <BarChart3 size={16} strokeWidth={1.75} />, minRole: 'employee' },
]

const WORK_TOP_ITEMS: NavLeaf[] = [
    { href: '/dashboard/work-intelligence', label: 'Overview', icon: <Activity size={16} strokeWidth={1.75} />, minRole: 'employee' },
    { href: '/dashboard/work-intelligence/daily', label: 'Daily Work', icon: <CalendarClock size={16} strokeWidth={1.75} />, minRole: 'employee' },
]

const WORK_GIT_SUBITEMS: NavLeaf[] = [
    { href: '/dashboard/work-intelligence/git-activity', label: 'Git Activity', icon: <GitBranch size={15} strokeWidth={1.75} />, minRole: 'employee' },
    { href: '/dashboard/work-intelligence/timeline', label: 'Work Timeline', icon: <BarChart3 size={15} strokeWidth={1.75} />, minRole: 'manager' },
    { href: '/dashboard/work-intelligence/authenticity', label: 'Work Authenticity', icon: <ShieldCheck size={15} strokeWidth={1.75} />, minRole: 'manager' },
    { href: '/dashboard/work-intelligence/ai-automation', label: 'AI & Automation', icon: <Sparkles size={15} strokeWidth={1.75} />, minRole: 'manager' },
    { href: '/dashboard/work-intelligence/anomalies', label: 'Anomalies', icon: <AlertTriangle size={15} strokeWidth={1.75} />, minRole: 'manager' },
]

export function DashboardShell({
    children,
    userRole,
    userName,
    userEmail,
    organizationName,
}: DashboardShellProps) {
    const pathname = usePathname()
    const router = useRouter()
    const {
        resolvedTheme,
        sidebarTheme,
        sidebarCollapsed,
        toggleSidebar,
        toggleTheme,
    } = useTheme()

    const [mobileOpen, setMobileOpen] = useState(false)
    const [gitExpanded, setGitExpanded] = useState(
        pathname.startsWith('/dashboard/work-intelligence/git-activity') ||
        pathname.startsWith('/dashboard/work-intelligence/timeline') ||
        pathname.startsWith('/dashboard/work-intelligence/authenticity') ||
        pathname.startsWith('/dashboard/work-intelligence/ai-automation') ||
        pathname.startsWith('/dashboard/work-intelligence/anomalies')
    )
    const [commandOpen, setCommandOpen] = useState(false)
    const [commandQuery, setCommandQuery] = useState('')

    const roleLabel = ROLE_LABELS[userRole] ?? 'Member'
    const isDarkSidebar = sidebarTheme === 'dark' || resolvedTheme === 'dark'

    // Keyboard shortcut Cmd/Ctrl + K for quick navigation
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault()
                setCommandOpen((open) => !open)
            }
        }
        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [])

    // Close mobile sidebar on navigation
    useEffect(() => {
        setMobileOpen(false)
    }, [pathname])

    const visibleWorkspace = useMemo(
        () => WORKSPACE_ITEMS.filter((item) => isRoleAtLeast(userRole, item.minRole)),
        [userRole]
    )
    const visiblePeople = useMemo(
        () => PEOPLE_ITEMS.filter((item) => isRoleAtLeast(userRole, item.minRole)),
        [userRole]
    )

    const visibleWorkTop = useMemo(
        () => WORK_TOP_ITEMS.filter((item) => isRoleAtLeast(userRole, item.minRole)),
        [userRole]
    )
    const visibleGitSubitems = useMemo(
        () => WORK_GIT_SUBITEMS.filter((item) => isRoleAtLeast(userRole, item.minRole)),
        [userRole]
    )

    const allNavItems = useMemo(
        () => [
            ...visibleWorkspace,
            ...visiblePeople,
            ...visibleWorkTop,
            ...visibleGitSubitems,
            { href: '/dashboard/settings', label: 'Settings & Appearance', icon: <Settings size={16} />, minRole: 'employee' as OrgRole },
        ],
        [visibleWorkspace, visiblePeople, visibleWorkTop, visibleGitSubitems]
    )

    const filteredCommandItems = useMemo(() => {
        const q = commandQuery.trim().toLowerCase()
        if (!q) return allNavItems
        return allNavItems.filter((item) => item.label.toLowerCase().includes(q))
    }, [allNavItems, commandQuery])

    const isItemActive = (href: string) => {
        if (href === '/dashboard') return pathname === '/dashboard'
        if (href === '/dashboard/work-intelligence') return pathname === '/dashboard/work-intelligence'
        return pathname === href || pathname.startsWith(href + '/')
    }

    // Build Notion-style breadcrumb from pathname
    const breadcrumbs = useMemo(() => {
        const segments = pathname.split('/').filter(Boolean)
        if (segments.length <= 1) return ['Dashboard']
        return segments.slice(1).map((seg) =>
            seg
                .replace(/-/g, ' ')
                .replace(/\b\w/g, (l) => l.toUpperCase())
        )
    }, [pathname])

    const renderNavLink = (item: NavLeaf, compact = false) => {
        const active = isItemActive(item.href)
        return (
            <Link
                key={item.href}
                href={item.href}
                title={compact ? item.label : undefined}
                className={cn(
                    'group flex items-center gap-2.5 rounded-[5px] px-2.5 py-[6px] text-[13.5px] transition-colors duration-150',
                    compact && 'justify-center px-2',
                    active
                        ? isDarkSidebar
                            ? 'bg-white/[0.08] text-white font-medium'
                            : 'bg-[#0075de]/[0.08] text-[#191918] font-medium'
                        : isDarkSidebar
                            ? 'text-[#9b9a97] hover:bg-white/[0.05] hover:text-[#f0efed]'
                            : 'text-[#615d59] hover:bg-black/[0.04] hover:text-[#191918]'
                )}
            >
                <span
                    className={cn(
                        'shrink-0 transition-colors',
                        active
                            ? isDarkSidebar
                                ? 'text-white'
                                : 'text-[#0075de]'
                            : isDarkSidebar
                                ? 'text-[#7f7f7f] group-hover:text-[#d4d3d0]'
                                : 'text-[#a39e98] group-hover:text-[#31302e]'
                    )}
                >
                    {item.icon}
                </span>
                {!compact && <span className="truncate">{item.label}</span>}
                {!compact && active && (
                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#0075de]" />
                )}
            </Link>
        )
    }

    const renderSidebarContent = (compact: boolean) => (
        <div
            className={cn(
                'flex h-full flex-col select-none transition-colors duration-200',
                isDarkSidebar
                    ? 'bg-[#202020] text-[#d4d3d0] border-r border-[#2f2f2f]'
                    : 'bg-[#fbfbfa] text-[#31302e] border-r border-[#e6e6e6]'
            )}
        >
            {/* Top Header: Crisp HEMS wordmark + Sidebar Collapse toggle */}
            <div
                className={cn(
                    'h-12 flex items-center shrink-0 px-3',
                    compact ? 'justify-center' : 'justify-between px-4'
                )}
            >
                {!compact && (
                    <Link href="/dashboard" className="flex items-center gap-2 group">
                        <span
                            className={cn(
                                'text-[15px] font-bold tracking-tight',
                                isDarkSidebar ? 'text-white' : 'text-[#191918]'
                            )}
                        >
                            HEMS
                        </span>
                        {organizationName && organizationName !== 'My Organization' && (
                            <span
                                className={cn(
                                    'text-[11px] font-medium px-1.5 py-0.5 rounded-[4px] truncate max-w-[100px]',
                                    isDarkSidebar
                                        ? 'bg-white/[0.07] text-[#9b9a97]'
                                        : 'bg-black/[0.05] text-[#615d59]'
                                )}
                            >
                                {organizationName}
                            </span>
                        )}
                    </Link>
                )}

                <button
                    onClick={toggleSidebar}
                    title={compact ? 'Expand sidebar' : 'Collapse sidebar'}
                    className={cn(
                        'hidden md:flex h-7 w-7 items-center justify-center rounded-[5px] transition-colors',
                        isDarkSidebar
                            ? 'text-[#9b9a97] hover:bg-white/[0.08] hover:text-white'
                            : 'text-[#615d59] hover:bg-black/[0.05] hover:text-[#191918]'
                    )}
                >
                    <PanelLeft size={16} strokeWidth={1.75} />
                </button>

                {/* Mobile close */}
                <button
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                        'md:hidden flex h-7 w-7 items-center justify-center rounded-[5px]',
                        isDarkSidebar ? 'text-[#9b9a97] hover:text-white' : 'text-[#615d59] hover:text-[#191918]'
                    )}
                >
                    <X size={16} />
                </button>
            </div>

            {/* Navigation Groups */}
            <nav className="flex-1 overflow-y-auto px-2.5 py-2 space-y-5">
                {/* Workspace */}
                <div>
                    {!compact && (
                        <div
                            className={cn(
                                'px-2.5 mb-1.5 text-[11px] font-semibold tracking-[0.02em]',
                                isDarkSidebar ? 'text-[#7f7f7f]' : 'text-[#a39e98]'
                            )}
                        >
                            Workspace
                        </div>
                    )}
                    <div className="space-y-0.5">
                        {visibleWorkspace.map((item) => renderNavLink(item, compact))}
                    </div>
                </div>

                {/* People */}
                <div>
                    {!compact && (
                        <div
                            className={cn(
                                'px-2.5 mb-1.5 text-[11px] font-semibold tracking-[0.02em]',
                                isDarkSidebar ? 'text-[#7f7f7f]' : 'text-[#a39e98]'
                            )}
                        >
                            People
                        </div>
                    )}
                    <div className="space-y-0.5">
                        {visiblePeople.map((item) => renderNavLink(item, compact))}
                    </div>
                </div>

                {/* Work */}
                <div>
                    {!compact && (
                        <div
                            className={cn(
                                'px-2.5 mb-1.5 text-[11px] font-semibold tracking-[0.02em]',
                                isDarkSidebar ? 'text-[#7f7f7f]' : 'text-[#a39e98]'
                            )}
                        >
                            Work
                        </div>
                    )}
                    <div className="space-y-0.5">
                        {visibleWorkTop.map((item) => renderNavLink(item, compact))}

                        {/* Collapsible Git Activity / Intelligence tree for managers; direct link for employees */}
                        {!compact && visibleGitSubitems.length > 1 ? (
                            <div>
                                <button
                                    type="button"
                                    aria-expanded={gitExpanded}
                                    onClick={() => setGitExpanded((prev) => !prev)}
                                    className={cn(
                                        'w-full flex items-center justify-between gap-2 rounded-[5px] px-2.5 py-[6px] text-[13.5px] transition-colors',
                                        isDarkSidebar
                                            ? 'text-[#9b9a97] hover:bg-white/[0.05] hover:text-[#f0efed]'
                                            : 'text-[#615d59] hover:bg-black/[0.04] hover:text-[#191918]'
                                    )}
                                >
                                    <span className="flex items-center gap-2.5 truncate">
                                        <GitBranch
                                            size={16}
                                            strokeWidth={1.75}
                                            className={isDarkSidebar ? 'text-[#7f7f7f]' : 'text-[#a39e98]'}
                                        />
                                        <span>Git Activity</span>
                                    </span>
                                    <motion.span
                                        animate={{ rotate: gitExpanded ? 90 : 0 }}
                                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                                        className="flex items-center justify-center opacity-70 shrink-0"
                                    >
                                        <ChevronRight size={14} />
                                    </motion.span>
                                </button>

                                <AnimatePresence initial={false}>
                                    {gitExpanded && (
                                        <motion.div
                                            key="git-subitems"
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{
                                                height: { duration: 0.24, ease: [0.22, 1, 0.36, 1] },
                                                opacity: { duration: 0.18, ease: 'easeOut' },
                                            }}
                                            className="overflow-hidden"
                                        >
                                            <motion.div
                                                initial={{ y: -4 }}
                                                animate={{ y: 0 }}
                                                exit={{ y: -4 }}
                                                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                                                className={cn(
                                                    'ml-3.5 pl-2.5 mt-0.5 space-y-0.5 border-l',
                                                    isDarkSidebar ? 'border-[#2f2f2f]' : 'border-[#e6e6e6]'
                                                )}
                                            >
                                                {visibleGitSubitems.map((sub) => renderNavLink(sub, false))}
                                            </motion.div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        ) : (
                            visibleGitSubitems.length > 0 && renderNavLink(visibleGitSubitems[0], compact)
                        )}
                    </div>
                </div>

                {/* Preferences */}
                <div>
                    {!compact && (
                        <div
                            className={cn(
                                'px-2.5 mb-1.5 text-[11px] font-semibold tracking-[0.02em]',
                                isDarkSidebar ? 'text-[#7f7f7f]' : 'text-[#a39e98]'
                            )}
                        >
                            System
                        </div>
                    )}
                    <div className="space-y-0.5">
                        {renderNavLink(
                            {
                                href: '/dashboard/settings',
                                label: 'Settings',
                                icon: <Settings size={16} strokeWidth={1.75} />,
                                minRole: 'employee',
                            },
                            compact
                        )}
                    </div>
                </div>
            </nav>

            {/* Footer: User Card + Quick Theme Switch */}
            <div
                className={cn(
                    'p-2.5 border-t shrink-0',
                    isDarkSidebar ? 'border-[#2f2f2f]' : 'border-[#e6e6e6]'
                )}
            >
                <Link
                    href="/dashboard/settings?tab=appearance"
                    className={cn(
                        'flex items-center gap-2.5 p-2 rounded-[6px] transition-colors',
                        compact && 'justify-center p-1.5',
                        isDarkSidebar
                            ? 'hover:bg-white/[0.05]'
                            : 'hover:bg-black/[0.04]'
                    )}
                    title={compact ? `${userName} (${roleLabel})` : undefined}
                >
                    <div className="w-7 h-7 rounded-full bg-[#0075de] flex items-center justify-center text-white font-semibold text-xs shrink-0">
                        {userName
                            .split(' ')
                            .map((n) => n[0])
                            .join('')
                            .toUpperCase()
                            .slice(0, 2)}
                    </div>
                    {!compact && (
                        <div className="flex-1 min-w-0">
                            <p
                                className={cn(
                                    'text-[13px] font-medium truncate leading-tight',
                                    isDarkSidebar ? 'text-[#f0efed]' : 'text-[#191918]'
                                )}
                            >
                                {userName}
                            </p>
                            <p
                                className={cn(
                                    'text-[11px] truncate leading-tight mt-0.5',
                                    isDarkSidebar ? 'text-[#8c8b88]' : 'text-[#615d59]'
                                )}
                            >
                                {roleLabel}
                            </p>
                        </div>
                    )}
                </Link>
            </div>
        </div>
    )

    return (
        <div className="flex min-h-screen bg-[var(--bg-canvas-soft)] text-[var(--ink)]">
            {/* Desktop Sidebar */}
            <aside
                className={cn(
                    'hidden md:block sticky top-0 h-screen shrink-0 transition-[width] duration-200 ease-out z-30',
                    sidebarCollapsed ? 'w-[60px]' : 'w-[240px]'
                )}
            >
                {renderSidebarContent(sidebarCollapsed)}
            </aside>

            {/* Mobile Drawer Sidebar */}
            {mobileOpen && (
                <div className="fixed inset-0 z-50 md:hidden flex">
                    <div
                        className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
                        onClick={() => setMobileOpen(false)}
                    />
                    <div className="relative z-10 w-[256px] h-full shadow-notion-2">
                        {renderSidebarContent(false)}
                    </div>
                </div>
            )}

            {/* Main Workspace Column */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* Notion-style Slim Top Bar */}
                <header className="h-12 sticky top-0 z-20 flex items-center justify-between px-4 md:px-6 border-b border-[var(--hairline)] bg-[var(--bg-canvas)]/90 backdrop-blur-md">
                    {/* Left: Mobile Menu + Breadcrumbs */}
                    <div className="flex items-center gap-2 min-w-0">
                        <button
                            onClick={() => setMobileOpen(true)}
                            className="md:hidden flex h-8 w-8 items-center justify-center rounded-[6px] text-[var(--ink-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--ink)]"
                            aria-label="Open navigation"
                        >
                            <Menu size={18} />
                        </button>

                        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[13px] min-w-0">
                            <Link
                                href="/dashboard"
                                className="text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors hidden sm:inline"
                            >
                                HEMS
                            </Link>
                            {breadcrumbs.map((crumb, idx) => (
                                <React.Fragment key={idx}>
                                    <span className="text-[var(--ink-faint)] hidden sm:inline">/</span>
                                    <span
                                        className={cn(
                                            'truncate',
                                            idx === breadcrumbs.length - 1
                                                ? 'font-medium text-[var(--ink)]'
                                                : 'text-[var(--ink-muted)]'
                                        )}
                                    >
                                        {crumb}
                                    </span>
                                </React.Fragment>
                            ))}
                        </nav>
                    </div>

                    {/* Right: Quick Search (⌘K), Theme Switcher, Settings, UserNav */}
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setCommandOpen(true)}
                            className="flex items-center gap-2 h-8 px-2.5 rounded-[6px] border border-[var(--hairline)] bg-[var(--bg-surface)] text-[12.5px] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--bg-surface-hover)] transition-colors"
                        >
                            <Search size={13.5} />
                            <span className="hidden sm:inline">Search</span>
                            <kbd className="hidden md:inline-flex items-center gap-0.5 rounded-[4px] border border-[var(--hairline)] bg-[var(--bg-canvas-soft)] px-1.5 py-0.2 text-[10px] font-medium text-[var(--ink-faint)]">
                                ⌘K
                            </kbd>
                        </button>

                        <button
                            type="button"
                            onClick={toggleTheme}
                            title={`Switch to ${resolvedTheme === 'dark' ? 'Light' : 'Dark'} mode`}
                            className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-[var(--hairline)] bg-[var(--bg-surface)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--bg-surface-hover)] transition-colors"
                        >
                            {resolvedTheme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
                        </button>

                        <Link
                            href="/dashboard/settings?tab=appearance"
                            title="UI & Theme Settings"
                            className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-[var(--hairline)] bg-[var(--bg-surface)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--bg-surface-hover)] transition-colors"
                        >
                            <Settings size={15} />
                        </Link>

                        <UserNav />
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 overflow-y-auto">{children}</main>
            </div>

            {/* Command Palette Modal (⌘K) */}
            <Dialog open={commandOpen} onOpenChange={setCommandOpen}>
                <DialogContent className="sm:max-w-[520px] p-0 overflow-hidden gap-0">
                    <DialogHeader className="sr-only">
                        <DialogTitle>Quick Jump</DialogTitle>
                    </DialogHeader>
                    <div className="flex items-center gap-2.5 px-4 py-3 border-b border-[var(--hairline)]">
                        <Search size={16} className="text-[var(--ink-faint)] shrink-0" />
                        <input
                            autoFocus
                            value={commandQuery}
                            onChange={(e) => setCommandQuery(e.target.value)}
                            placeholder="Jump to page or action..."
                            className="w-full bg-transparent text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:outline-none"
                        />
                    </div>
                    <div className="max-h-[340px] overflow-y-auto p-2 space-y-0.5">
                        {filteredCommandItems.map((item) => (
                            <button
                                key={item.href}
                                onClick={() => {
                                    setCommandOpen(false)
                                    setCommandQuery('')
                                    router.push(item.href)
                                }}
                                className="w-full flex items-center gap-3 px-3 py-2 rounded-[6px] text-sm text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--ink)] text-left transition-colors"
                            >
                                <span className="text-[var(--ink-muted)]">{item.icon}</span>
                                <span className="flex-1">{item.label}</span>
                                <span className="text-[11px] text-[var(--ink-faint)]">Page</span>
                            </button>
                        ))}
                        {filteredCommandItems.length === 0 && (
                            <p className="py-8 text-center text-sm text-[var(--ink-muted)]">
                                No matching pages found.
                            </p>
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    )
}
