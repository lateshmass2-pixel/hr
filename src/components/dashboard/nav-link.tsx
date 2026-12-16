"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";

export interface NavLinkClientProps {
    href: string;
    icon: React.ReactNode;
    label: string;
}

export function NavLinkClient({ href, icon, label }: NavLinkClientProps) {
    const pathname = usePathname();
    const [isActive, setIsActive] = useState(false);

    useEffect(() => {
        setIsActive(pathname === href || (href !== "/dashboard" && pathname.startsWith(href)));
    }, [pathname, href]);

    return (
        <Link
            href={href}
            className={cn(
                "sidebar-link",
                isActive && "sidebar-link-active"
            )}
        >
            <span
                className={cn(
                    "transition-colors duration-150",
                    isActive ? "text-[#0075de]" : "text-[var(--ink-faint)]"
                )}
            >
                {icon}
            </span>
            <span>{label}</span>
        </Link>
    );
}
