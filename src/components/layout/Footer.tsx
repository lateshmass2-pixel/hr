import Link from "next/link"

export function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-[var(--bg-canvas-soft)] text-[var(--ink-secondary)] border-t border-[var(--hairline)]">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex items-center gap-3">
            <span className="text-sm font-bold tracking-tight text-[var(--ink)]">HEMS</span>
            <span className="text-xs text-[var(--ink-faint)]">•</span>
            <p className="text-xs text-[var(--ink-muted)]">
              HR & Employee Management Workspace
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-[var(--ink-muted)]">
            <Link href="/dashboard" className="hover:text-[var(--ink)] transition-colors">
              Dashboard
            </Link>
            <Link href="/dashboard/projects" className="hover:text-[var(--ink)] transition-colors">
              Projects
            </Link>
            <Link href="/dashboard/hiring" className="hover:text-[var(--ink)] transition-colors">
              Hiring
            </Link>
            <Link href="/dashboard/settings?tab=appearance" className="hover:text-[var(--ink)] transition-colors">
              Appearance
            </Link>
            <span className="text-[var(--ink-faint)]">
              &copy; {currentYear} HEMS
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}
