'use client'

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'

export type ThemeMode = 'light' | 'dark' | 'system'
export type SidebarTheme = 'match' | 'dark'
export type PageWidth = 'standard' | 'full'
export type InterfaceDensity = 'comfortable' | 'compact'
export type SettingsTab = 'appearance' | 'sidebar' | 'profile' | 'notifications' | 'security' | 'billing'

export interface UiPreferences {
    themeMode: ThemeMode
    sidebarTheme: SidebarTheme
    sidebarCollapsed: boolean
    pageWidth: PageWidth
    density: InterfaceDensity
    stickerAccents: boolean
}

const DEFAULT_PREFS: UiPreferences = {
    themeMode: 'light',
    sidebarTheme: 'match',
    sidebarCollapsed: false,
    pageWidth: 'standard',
    density: 'comfortable',
    stickerAccents: true,
}

const STORAGE_KEY = 'hems-ui-prefs'

interface ThemeContextValue extends UiPreferences {
    resolvedTheme: 'light' | 'dark'
    setThemeMode: (mode: ThemeMode) => void
    toggleTheme: () => void
    setSidebarTheme: (style: SidebarTheme) => void
    setSidebarCollapsed: (collapsed: boolean) => void
    toggleSidebar: () => void
    setPageWidth: (width: PageWidth) => void
    setDensity: (density: InterfaceDensity) => void
    setStickerAccents: (enabled: boolean) => void
    resetPreferences: () => void
    settingsOpen: boolean
    settingsTab: SettingsTab
    setSettingsOpen: (open: boolean) => void
    setSettingsTab: (tab: SettingsTab) => void
    openSettings: (tab?: SettingsTab) => void
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined)

function getSystemTheme(): 'light' | 'dark' {
    if (typeof window === 'undefined') return 'light'
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const [prefs, setPrefs] = useState<UiPreferences>(DEFAULT_PREFS)
    const [systemTheme, setSystemTheme] = useState<'light' | 'dark'>('light')
    const [mounted, setMounted] = useState(false)
    const [settingsOpen, setSettingsOpen] = useState(false)
    const [settingsTab, setSettingsTab] = useState<SettingsTab>('appearance')

    // Load saved preferences once on mount
    useEffect(() => {
        setSystemTheme(getSystemTheme())
        try {
            const raw = localStorage.getItem(STORAGE_KEY)
            if (raw) {
                const parsed = JSON.parse(raw)
                setPrefs((prev) => ({ ...prev, ...parsed }))
            }
        } catch {
            // Ignore malformed storage
        }
        setMounted(true)

        const media = window.matchMedia('(prefers-color-scheme: dark)')
        const listener = (e: MediaQueryListEvent) => setSystemTheme(e.matches ? 'dark' : 'light')
        media.addEventListener('change', listener)
        return () => media.removeEventListener('change', listener)
    }, [])

    const resolvedTheme: 'light' | 'dark' =
        prefs.themeMode === 'system' ? systemTheme : prefs.themeMode

    // Apply DOM attributes & persist preferences
    useEffect(() => {
        if (!mounted) return
        const root = document.documentElement

        if (resolvedTheme === 'dark') {
            root.classList.add('dark')
        } else {
            root.classList.remove('dark')
        }

        root.dataset.theme = resolvedTheme
        root.dataset.sidebarTheme = prefs.sidebarTheme
        root.dataset.density = prefs.density
        root.dataset.pageWidth = prefs.pageWidth
        root.dataset.stickers = prefs.stickerAccents ? 'on' : 'off'

        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs))
        } catch {
            // Ignore storage quota errors
        }
    }, [prefs, resolvedTheme, mounted])

    const updatePref = useCallback(<K extends keyof UiPreferences>(key: K, value: UiPreferences[K]) => {
        setPrefs((prev) => ({ ...prev, [key]: value }))
    }, [])

    const toggleTheme = useCallback(() => {
        setPrefs((prev) => {
            const currentResolved = prev.themeMode === 'system' ? systemTheme : prev.themeMode
            return { ...prev, themeMode: currentResolved === 'dark' ? 'light' : 'dark' }
        })
    }, [systemTheme])

    const toggleSidebar = useCallback(() => {
        setPrefs((prev) => ({ ...prev, sidebarCollapsed: !prev.sidebarCollapsed }))
    }, [])

    const resetPreferences = useCallback(() => {
        setPrefs(DEFAULT_PREFS)
    }, [])

    const openSettings = useCallback((tab: SettingsTab = 'appearance') => {
        setSettingsTab(tab)
        setSettingsOpen(true)
    }, [])

    return (
        <ThemeContext.Provider
            value={{
                ...prefs,
                resolvedTheme,
                setThemeMode: (m) => updatePref('themeMode', m),
                toggleTheme,
                setSidebarTheme: (s) => updatePref('sidebarTheme', s),
                setSidebarCollapsed: (c) => updatePref('sidebarCollapsed', c),
                toggleSidebar,
                setPageWidth: (w) => updatePref('pageWidth', w),
                setDensity: (d) => updatePref('density', d),
                setStickerAccents: (v) => updatePref('stickerAccents', v),
                resetPreferences,
                settingsOpen,
                settingsTab,
                setSettingsOpen,
                setSettingsTab,
                openSettings,
            }}
        >
            {children}
        </ThemeContext.Provider>
    )
}

export function useTheme() {
    const ctx = useContext(ThemeContext)
    if (!ctx) {
        throw new Error('useTheme must be used within a ThemeProvider')
    }
    return ctx
}
