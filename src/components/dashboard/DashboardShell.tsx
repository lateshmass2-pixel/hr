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
    ChevronDown,
    Menu,
    X,
    UserPlus,
    Compass,
    ArrowUpCircle,
    User,
    Shield,
    Palette,
    Mail,
    Check,
    LogOut,
    MoreHorizontal,
    Sun,
    Moon,
    Monitor,
    Plus,
    ArrowUpRight,
    Link2,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { useTheme, type ThemeMode } from '@/context/ThemeContext'
import { useOrganization } from '@/context/OrganizationContext'
import { useHems } from '@/context/HemsContext'
import { PLAN_CONFIGS } from '@/lib/billing/plans'
import { createClient } from '@/lib/supabase/client'
import { isRoleAtLeast, hasPermission, type OrgRole, ROLE_LABELS } from '@/lib/rbac/types'
import { UserNav } from './user-nav'
import { SettingsModal } from '@/components/settings/SettingsModal'
import CreateProjectModal from '@/components/projects/create-project-modal'
import { NewAnnouncementDialog } from '@/app/dashboard/announcements/new-announcement-dialog'
import { AddEmployeeDialog } from '@/app/dashboard/add-employee-dialog'
import { RequestLeaveDialog } from '@/components/leave/request-leave-dialog'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover'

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
        openSettings,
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
    const [addProjectOpen, setAddProjectOpen] = useState(false)
    const [addEmployeeOpen, setAddEmployeeOpen] = useState(false)
    const [addAnnouncementOpen, setAddAnnouncementOpen] = useState(false)
    const [requestLeaveOpen, setRequestLeaveOpen] = useState(false)

    const { projects, employees } = useHems()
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
            { href: '__settings__', label: 'Settings & Preferences', icon: <Settings size={16} />, minRole: 'employee' as OrgRole },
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

    // Build Notion-style clickable breadcrumbs from pathname with real entity names
    const breadcrumbs = useMemo(() => {
        const segments = pathname.split('/').filter(Boolean)
        if (segments.length <= 1) {
            return [{ label: 'Dashboard', href: '/dashboard' }]
        }

        const SEGMENT_LABELS: Record<string, string> = {
            scout: 'Talent Scout',
            hired: 'Onboarded',
            team: 'Teams',
            'work-intelligence': 'Work Intelligence',
            'ai-automation': 'AI & Automation',
            'git-activity': 'Git Activity',
            workspace: 'Code Workspace',
        }

        const items: { label: string; href: string }[] = []
        const tail = segments.slice(1)

        tail.forEach((seg, idx) => {
            const prev = idx > 0 ? tail[idx - 1] : null
            const rawHref = '/' + segments.slice(0, idx + 2).join('/')

            // Skip non-routable 'employee' intermediate segment under work-intelligence or dashboard/employee
            if (seg === 'employee') return

            if (prev === 'projects') {
                const proj = projects.find((p) => p.id === seg)
                items.push({
                    label: proj?.title || `Project ${seg.slice(0, 8)}`,
                    href: `/dashboard/projects/${seg}`,
                })
                return
            }

            if (prev === 'employee' && tail[0] === 'work-intelligence') {
                const emp = employees.find((e) => e.id === seg)
                items.push({
                    label: emp?.full_name || `Employee ${seg.slice(0, 8)}`,
                    href: rawHref,
                })
                return
            }

            const resolvedHref =
                rawHref === '/dashboard/employee/projects' ? '/dashboard/projects' : rawHref

            const label =
                SEGMENT_LABELS[seg] ??
                seg.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())

            items.push({ label, href: resolvedHref })
        })

        return items.length > 0 ? items : [{ label: 'Dashboard', href: '/dashboard' }]
    }, [pathname, projects, employees])

    const getSidebarAddAction = (href: string): { label: string; onClick: () => void } | null => {
        if (href === '/dashboard/projects' && hasPermission(userRole, 'projects:create')) {
            return { label: 'New Project', onClick: () => setAddProjectOpen(true) }
        }
        if (href === '/dashboard/team' && hasPermission(userRole, 'employees:create')) {
            return { label: 'Add Talent', onClick: () => setAddEmployeeOpen(true) }
        }
        if (href === '/dashboard/announcements' && hasPermission(userRole, 'announcements:create')) {
            return { label: 'New Announcement', onClick: () => setAddAnnouncementOpen(true) }
        }
        if (href === '/dashboard/leave') {
            return { label: 'Request Leave', onClick: () => setRequestLeaveOpen(true) }
        }
        return null
    }

    const renderNavLink = (item: NavLeaf, compact = false) => {
        const active = isItemActive(item.href)
        const addAction = getSidebarAddAction(item.href)

        if (compact) {
            return (
                <Link
                    key={item.href}
                    href={item.href}
                    title={item.label}
                    className={cn(
                        'group flex items-center justify-center rounded-[5px] px-2 py-[6px] text-[13.5px] transition-colors duration-150',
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
                </Link>
            )
        }

        return (
            <div key={item.href} className="group/row relative flex items-center">
                <Link
                    href={item.href}
                    className={cn(
                        'group flex-1 min-w-0 flex items-center gap-2.5 rounded-[5px] px-2.5 pr-8 py-[6px] text-[13.5px] transition-colors duration-150',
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
                    <span className="truncate">{item.label}</span>
                </Link>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button
                            type="button"
                            aria-label={`More actions for ${item.label}`}
                            onClick={(e) => e.stopPropagation()}
                            className={cn(
                                'absolute right-1.5 top-1/2 -translate-y-1/2 p-1 rounded-[4px] opacity-0 scale-90 group-hover/row:opacity-100 group-hover/row:scale-100 data-[state=open]:opacity-100 data-[state=open]:scale-100 transition-all duration-150 ease-out',
                                isDarkSidebar
                                    ? 'text-[#9b9a97] hover:bg-white/[0.1] hover:text-white'
                                    : 'text-[#615d59] hover:bg-black/[0.08] hover:text-[#191918]'
                            )}
                        >
                            <MoreHorizontal size={14} />
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" side="right" sideOffset={6} className="w-48">
                        {addAction && (
                            <>
                                <DropdownMenuItem
                                    onClick={addAction.onClick}
                                    className="cursor-pointer font-medium text-[#0075de] focus:text-[#0075de]"
                                >
                                    <Plus size={14} className="mr-2" />
                                    <span>{addAction.label}</span>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                            </>
                        )}
                        <DropdownMenuItem
                            onClick={() => router.push(item.href)}
                            className="cursor-pointer"
                        >
                            <ArrowUpRight size={14} className="mr-2 text-[var(--ink-muted)]" />
                            <span>Open</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() => {
                                if (typeof window !== 'undefined' && navigator.clipboard) {
                                    navigator.clipboard.writeText(`${window.location.origin}${item.href}`)
                                    toast.success('Link copied')
                                }
                            }}
                            className="cursor-pointer"
                        >
                            <Link2 size={14} className="mr-2 text-[var(--ink-muted)]" />
                            <span>Copy link</span>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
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
            </nav>

            {/* Footer: Profile / Workspace Popover */}
            <div
                className={cn(
                    'p-2.5 border-t shrink-0',
                    isDarkSidebar ? 'border-[#2f2f2f]' : 'border-[#e6e6e6]'
                )}
            >
                <SidebarProfileMenu
                    compact={compact}
                    isDarkSidebar={isDarkSidebar}
                    userName={userName}
                    userEmail={userEmail}
                    userRole={userRole}
                    roleLabel={roleLabel}
                    organizationName={organizationName}
                />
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
                <header className="h-12 sticky top-0 z-20 flex items-center justify-between px-4 md:px-6 bg-[var(--bg-canvas)]/90 backdrop-blur-md">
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
                                className="text-[var(--ink-muted)] hover:text-[var(--ink)] hover:underline underline-offset-4 transition-colors hidden sm:inline shrink-0"
                            >
                                HEMS
                            </Link>
                            {breadcrumbs.map((crumb, idx) => {
                                const isLast = idx === breadcrumbs.length - 1
                                return (
                                    <React.Fragment key={crumb.href}>
                                        <span className="text-[var(--ink-faint)] hidden sm:inline shrink-0">/</span>
                                        <Link
                                            href={crumb.href}
                                            aria-current={isLast ? 'page' : undefined}
                                            className={cn(
                                                'truncate transition-colors hover:underline underline-offset-4',
                                                isLast
                                                    ? 'font-medium text-[var(--ink)] hover:text-[#0075de]'
                                                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                                            )}
                                        >
                                            {crumb.label}
                                        </Link>
                                    </React.Fragment>
                                )
                            })}
                        </nav>
                    </div>

                    {/* Right: Quick Search (⌘K), UserNav */}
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
                                    if (item.href === '__settings__') {
                                        openSettings('appearance')
                                        return
                                    }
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

            <SettingsModal />
            <CreateProjectModal open={addProjectOpen} onOpenChange={setAddProjectOpen} hideTrigger />
            <AddEmployeeDialog open={addEmployeeOpen} onOpenChange={setAddEmployeeOpen} hideTrigger />
            <NewAnnouncementDialog open={addAnnouncementOpen} onOpenChange={setAddAnnouncementOpen} hideTrigger />
            <RequestLeaveDialog open={requestLeaveOpen} onOpenChange={setRequestLeaveOpen} />
        </div>
    )
}

interface SidebarProfileMenuProps {
    compact: boolean
    isDarkSidebar: boolean
    userName: string
    userEmail: string
    userRole: OrgRole
    roleLabel: string
    organizationName: string
}

function SidebarProfileMenu({
    compact,
    isDarkSidebar,
    userName,
    userEmail,
    userRole,
    roleLabel,
    organizationName,
}: SidebarProfileMenuProps) {
    const [open, setOpen] = useState(false)
    const router = useRouter()
    const supabase = createClient()
    const { organization } = useOrganization()
    const { themeMode, setThemeMode, openSettings } = useTheme()

    const workspaceTitle = organizationName || `${userName}'s Workspace`
    const workspaceInitial = workspaceTitle.trim().charAt(0).toUpperCase() || 'H'
    const userInitials =
        userName
            .split(' ')
            .map((n) => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2) || 'U'

    const planKey = organization?.plan ?? 'starter'
    const planDisplay = PLAN_CONFIGS[planKey]?.displayName ?? 'Starter'
    const canManageTeam = isRoleAtLeast(userRole, 'manager')
    const canBilling = isRoleAtLeast(userRole, 'hr')

    const handleSignOut = async () => {
        setOpen(false)
        await supabase.auth.signOut()
        router.refresh()
        router.replace('/login')
    }

    const themeOptions: { value: ThemeMode; label: string; icon: React.ReactNode }[] = [
        { value: 'light', label: 'Light', icon: <Sun size={12} /> },
        { value: 'dark', label: 'Dark', icon: <Moon size={12} /> },
        { value: 'system', label: 'Auto', icon: <Monitor size={12} /> },
    ]

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <button
                    type="button"
                    aria-label="Open workspace and settings menu"
                    title={compact ? `${userName} (${roleLabel})` : undefined}
                    className={cn(
                        'w-full flex items-center gap-2.5 p-1.5 rounded-[7px] text-left transition-colors',
                        compact ? 'justify-center' : 'px-2',
                        isDarkSidebar
                            ? 'hover:bg-white/[0.06] text-[#f0efed]'
                            : 'hover:bg-black/[0.05] text-[#191918]',
                        open && (isDarkSidebar ? 'bg-white/[0.08]' : 'bg-black/[0.06]')
                    )}
                >
                    <div className="w-7 h-7 rounded-[6px] bg-[#0075de] flex items-center justify-center text-white font-semibold text-xs shrink-0">
                        {userInitials}
                    </div>
                    {!compact && (
                        <>
                            <span className="flex-1 min-w-0 text-[13px] font-medium truncate">
                                {userName}
                            </span>
                            <ChevronDown
                                size={14}
                                className={cn(
                                    'shrink-0 opacity-60 transition-transform',
                                    open && 'rotate-180'
                                )}
                            />
                        </>
                    )}
                </button>
            </PopoverTrigger>

            <PopoverContent
                side="top"
                align="start"
                sideOffset={8}
                className="w-[292px] p-0 rounded-[12px] border border-[var(--hairline)] bg-[var(--bg-surface)] text-[var(--ink)] shadow-notion-2 overflow-hidden"
            >
                {/* Top Workspace Header */}
                <div className="px-3.5 py-3 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-[8px] bg-[var(--bg-canvas-soft)] border border-[var(--hairline)] flex items-center justify-center text-sm font-bold text-[var(--ink)] shrink-0">
                        {workspaceInitial}
                    </div>
                    <div className="min-w-0">
                        <p className="text-[14px] font-semibold leading-tight text-[var(--ink)] truncate">
                            {workspaceTitle}
                        </p>
                        <p className="text-[12px] text-[var(--ink-muted)] mt-0.5 truncate">
                            {planDisplay} Plan · {roleLabel}
                        </p>
                    </div>
                </div>

                {/* Primary Settings & Workspace Actions */}
                <div className="px-1.5 pb-2 space-y-0.5">
                    {canBilling && (
                        <button
                            type="button"
                            onClick={() => {
                                setOpen(false)
                                openSettings('billing')
                            }}
                            className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-[6px] text-[13px] font-medium text-[#0075de] hover:bg-[#0075de]/10 transition-colors"
                        >
                            <ArrowUpCircle size={15} className="shrink-0" />
                            <span>Upgrade</span>
                        </button>
                    )}

                    <button
                        type="button"
                        onClick={() => {
                            setOpen(false)
                            openSettings('appearance')
                        }}
                        className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-[6px] text-[13px] text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--ink)] transition-colors"
                    >
                        <Settings size={15} className="text-[var(--ink-muted)] shrink-0" />
                        <span>Settings</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setOpen(false)
                            openSettings('profile')
                        }}
                        className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-[6px] text-[13px] text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--ink)] transition-colors"
                    >
                        <User size={15} className="text-[var(--ink-muted)] shrink-0" />
                        <span>My Profile</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setOpen(false)
                            openSettings('notifications')
                        }}
                        className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-[6px] text-[13px] text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--ink)] transition-colors"
                    >
                        <Bell size={15} className="text-[var(--ink-muted)] shrink-0" />
                        <span>Notifications</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setOpen(false)
                            openSettings('security')
                        }}
                        className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-[6px] text-[13px] text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--ink)] transition-colors"
                    >
                        <Shield size={15} className="text-[var(--ink-muted)] shrink-0" />
                        <span>Security</span>
                    </button>

                    {canManageTeam && (
                        <Link
                            href="/dashboard/team"
                            onClick={() => setOpen(false)}
                            className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-[6px] text-[13px] text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--ink)] transition-colors"
                        >
                            <Mail size={15} className="text-[var(--ink-muted)] shrink-0" />
                            <span>Invite members</span>
                        </Link>
                    )}

                    {/* Quick Theme Switcher */}
                    <div className="pt-1 mt-1 border-t border-[var(--hairline)] px-2 py-1.5">
                        <div className="flex items-center justify-between mb-1.5">
                            <button
                                type="button"
                                onClick={() => {
                                    setOpen(false)
                                    openSettings('appearance')
                                }}
                                className="flex items-center gap-2 text-[12px] font-medium text-[var(--ink-muted)] hover:text-[var(--ink)]"
                            >
                                <Palette size={13} />
                                <span>Appearance</span>
                            </button>
                        </div>
                        <div className="grid grid-cols-3 gap-1 rounded-[7px] bg-[var(--bg-canvas-soft)] border border-[var(--hairline)] p-0.5">
                            {themeOptions.map((opt) => (
                                <button
                                    key={opt.value}
                                    type="button"
                                    onClick={() => setThemeMode(opt.value)}
                                    className={cn(
                                        'flex items-center justify-center gap-1 py-1 rounded-[5px] text-[11px] font-medium transition-colors',
                                        themeMode === opt.value
                                            ? 'bg-[var(--bg-surface)] text-[var(--ink)] shadow-sm border border-[var(--hairline)]'
                                            : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                                    )}
                                >
                                    {opt.icon}
                                    <span>{opt.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Account & Active Organization */}
                <div className="border-t border-[var(--hairline)] px-3.5 py-2.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                        <span className="text-[12px] font-medium text-[var(--ink-muted)] truncate">
                            {userEmail || userName}
                        </span>
                        <button
                            type="button"
                            onClick={() => {
                                setOpen(false)
                                openSettings('profile')
                            }}
                            className="p-0.5 rounded text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--bg-surface-hover)]"
                            aria-label="Account settings"
                        >
                            <MoreHorizontal size={14} />
                        </button>
                    </div>

                    <div className="flex items-center justify-between gap-2 rounded-[6px] px-2 py-1.5 bg-[var(--bg-canvas-soft)]">
                        <div className="flex items-center gap-2 min-w-0">
                            <span className="w-5 h-5 rounded-[4px] bg-[var(--bg-surface)] border border-[var(--hairline)] flex items-center justify-center text-[11px] font-semibold text-[var(--ink)] shrink-0">
                                {workspaceInitial}
                            </span>
                            <span className="text-[13px] font-medium text-[var(--ink)] truncate">
                                {workspaceTitle}
                            </span>
                        </div>
                        <Check size={14} className="text-[var(--ink)] shrink-0" />
                    </div>
                </div>

                {/* Log out */}
                <div className="border-t border-[var(--hairline)] p-1.5">
                    <button
                        type="button"
                        onClick={handleSignOut}
                        className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-[6px] text-[13px] text-[var(--ink-secondary)] hover:bg-red-500/10 hover:text-red-500 transition-colors"
                    >
                        <LogOut size={14} className="shrink-0" />
                        <span>Log out</span>
                    </button>
                </div>
            </PopoverContent>
        </Popover>
    )
}
