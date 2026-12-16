// =============================================================================
// HEMS Design Tokens — Notion Paper-Calm & Dark Workspace System (DESIGN.md)
// =============================================================================

export const theme = {
    colors: {
        brand: {
            primary: '#0075de',        // Notion Blue — primary CTA & active signal
            primaryActive: '#005bab',  // Pressed Blue
            secondary: '#213183',      // Deep Indigo "night" hero band
            accent: '#e8f3fc',         // Soft Blue tint
            highlight: '#0075de',
        },
        background: {
            milk: '#f6f5f4',           // Warm Paper canvas
            white: '#ffffff',          // Pure White surface
            surface: '#ffffff',
        },
        text: {
            primary: '#191918',        // Ink
            secondary: '#31302e',      // Warm Charcoal
            muted: '#615d59',          // Stone
            faint: '#a39e98',          // Ash
        },
        stickers: {
            sky: '#62aef0',
            purple: '#d6b6f6',
            purpleDeep: '#391c57',
            pink: '#ff64c8',
            orange: '#dd5b00',
            orangeDeep: '#793400',
            teal: '#2a9d99',
            green: '#1aae39',
            brown: '#523410',
        },
        chart: {
            primary: '#0075de',
            secondary: '#62aef0',
            accent: '#2a9d99',
            muted: '#d6b6f6',
        },
    },
    background: "bg-[var(--bg-canvas-soft)]",
    heroGradient: "bg-[#213183]",
    card: "bg-[var(--bg-surface)] rounded-[12px] border border-[var(--hairline)] transition-all duration-200 hover:shadow-[var(--shadow-level-1)]",
    primaryButton: "bg-[#0075de] text-white hover:bg-[#005bab] rounded-full transition-all duration-150 active:scale-95 font-medium",
    secondaryButton: "border border-[var(--hairline)] text-[var(--ink)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] rounded-[8px] transition-colors duration-150 font-medium",

    shadows: {
        hero: '0 6px 24px rgba(33, 49, 131, 0.16)',
        card: 'var(--shadow-level-1)',
        inner: 'inset 0 1px 2px rgba(0, 0, 0, 0.04)',
    },
    borderRadius: {
        card: '12px',
        button: '8px',
        pill: '9999px',
        input: '4px',
    },
}

export const cardStyles = theme.card;
export const primaryButtonStyles = theme.primaryButton;
export const secondaryButtonStyles = theme.secondaryButton;
