'use client';

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { useTheme } from "@/context/ThemeContext";

interface PageContainerProps {
    children: React.ReactNode;
    className?: string;
}

export function PageContainer({ children, className }: PageContainerProps) {
    const { pageWidth, density } = useTheme();

    return (
        <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className={cn(
                "mx-auto w-full transition-all duration-200",
                pageWidth === 'full' ? "max-w-full" : "max-w-[1200px]",
                density === 'compact' ? "space-y-5 p-4 md:p-6" : "space-y-7 p-6 md:p-8",
                className
            )}
        >
            {children}
        </motion.div>
    );
}
