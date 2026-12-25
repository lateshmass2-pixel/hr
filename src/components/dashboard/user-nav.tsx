'use client'

import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { LogOut, Palette, Settings } from "lucide-react"
import { useState, useEffect } from "react"
import { useTheme } from "@/context/ThemeContext"

export function UserNav() {
    const router = useRouter()
    const supabase = createClient()
    const { openSettings } = useTheme()
    const [userEmail, setUserEmail] = useState<string | null>(null)
    const [userName, setUserName] = useState<string | null>(null)

    useEffect(() => {
        async function loadUser() {
            const { data: { user } } = await supabase.auth.getUser()
            if (user) {
                setUserEmail(user.email || null)
                setUserName(user.user_metadata?.full_name || null)
            }
        }
        loadUser()
    }, [supabase])

    async function handleSignOut() {
        await supabase.auth.signOut()
        router.refresh()
        router.replace('/login')
    }

    const initials = userName
        ? userName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
        : userEmail?.charAt(0).toUpperCase() || 'U'

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full p-0 hover:bg-[var(--bg-surface-hover)]">
                    <Avatar className="h-8 w-8 border border-[var(--hairline)]">
                        <AvatarImage src="" alt={userName || userEmail || "User"} />
                        <AvatarFallback className="bg-[#0075de] text-white text-xs font-semibold">
                            {initials}
                        </AvatarFallback>
                    </Avatar>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                        <p className="text-sm font-semibold leading-none text-[var(--ink)]">
                            {userName || 'Account'}
                        </p>
                        <p className="text-xs leading-none text-[var(--ink-muted)] truncate">
                            {userEmail || 'user@example.com'}
                        </p>
                    </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                    className="cursor-pointer flex items-center"
                    onClick={() => openSettings('appearance')}
                >
                    <Palette className="mr-2 h-4 w-4 text-[var(--ink-muted)]" />
                    <span>Appearance &amp; Theme</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                    className="cursor-pointer flex items-center"
                    onClick={() => openSettings('profile')}
                >
                    <Settings className="mr-2 h-4 w-4 text-[var(--ink-muted)]" />
                    <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                    className="text-red-600 dark:text-red-400 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer focus:bg-red-50 dark:focus:bg-red-950/40"
                    onClick={handleSignOut}
                >
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
