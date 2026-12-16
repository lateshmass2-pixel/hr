import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { HemsProvider } from "@/context/HemsContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { Toaster } from "sonner";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "HEMS — Workspace & HR Platform",
  description: "Calm, AI-native HR & Employee Management Workspace",
};

const themeInitScript = `
(function() {
  try {
    var raw = localStorage.getItem('hems-ui-prefs');
    var prefs = raw ? JSON.parse(raw) : {};
    var mode = prefs.themeMode || 'light';
    var resolved = mode === 'system'
      ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
      : mode;
    var root = document.documentElement;
    if (resolved === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    root.dataset.theme = resolved;
    root.dataset.sidebarTheme = prefs.sidebarTheme || 'match';
    root.dataset.density = prefs.density || 'comfortable';
    root.dataset.pageWidth = prefs.pageWidth || 'standard';
    root.dataset.stickers = prefs.stickerAccents === false ? 'off' : 'on';
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={inter.variable}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body
        className={cn(
          "min-h-screen bg-[var(--bg-canvas-soft)] text-[var(--ink)] font-sans antialiased text-[15px] leading-[1.33] selection:bg-[#0075de]/15 selection:text-[#0075de] flex flex-col",
          inter.className
        )}
        suppressHydrationWarning
      >
        <ThemeProvider>
          <HemsProvider>
            <Toaster richColors position="top-right" />
            <div className="flex-1 flex flex-col">
              {children}
            </div>
          </HemsProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
