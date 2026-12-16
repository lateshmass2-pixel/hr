import type { Config } from "tailwindcss"

const config = {
    darkMode: "class",
    content: [
        './pages/**/*.{ts,tsx}',
        './components/**/*.{ts,tsx}',
        './app/**/*.{ts,tsx}',
        './src/**/*.{ts,tsx}',
    ],
    prefix: "",
    theme: {
        container: {
            center: true,
            padding: "2rem",
            screens: {
                "2xl": "1400px",
            },
        },
        fontFamily: {
            sans: [
                'NotionInter',
                'var(--font-inter)',
                'Inter',
                '-apple-system',
                'system-ui',
                '"Segoe UI"',
                'Helvetica',
                'Arial',
                'sans-serif',
            ],
        },
        extend: {
            colors: {
                border: "hsl(var(--border))",
                input: "hsl(var(--input))",
                ring: "hsl(var(--ring))",
                background: "hsl(var(--background))",
                foreground: "hsl(var(--foreground))",
                primary: {
                    DEFAULT: "hsl(var(--primary))",
                    foreground: "hsl(var(--primary-foreground))",
                    active: "#005bab",
                },
                secondary: {
                    DEFAULT: "hsl(var(--secondary))",
                    foreground: "hsl(var(--secondary-foreground))",
                    indigo: "#213183",
                },
                destructive: {
                    DEFAULT: "hsl(var(--destructive))",
                    foreground: "hsl(var(--destructive-foreground))",
                },
                muted: {
                    DEFAULT: "hsl(var(--muted))",
                    foreground: "hsl(var(--muted-foreground))",
                },
                accent: {
                    DEFAULT: "hsl(var(--accent))",
                    foreground: "hsl(var(--accent-foreground))",
                },
                popover: {
                    DEFAULT: "hsl(var(--popover))",
                    foreground: "hsl(var(--popover-foreground))",
                },
                card: {
                    DEFAULT: "hsl(var(--card))",
                    foreground: "hsl(var(--card-foreground))",
                },
                // Notion Design System Tokens (DESIGN.md)
                notion: {
                    blue: "#0075de",
                    "blue-active": "#005bab",
                    indigo: "#213183",
                    canvas: "var(--bg-canvas)",
                    "canvas-soft": "var(--bg-canvas-soft)",
                    surface: "var(--bg-surface)",
                    sidebar: "var(--bg-sidebar)",
                    ink: "var(--ink)",
                    "ink-secondary": "var(--ink-secondary)",
                    "ink-muted": "var(--ink-muted)",
                    "ink-faint": "var(--ink-faint)",
                    hairline: "var(--hairline)",
                    sky: "#62aef0",
                    purple: "#d6b6f6",
                    "purple-deep": "#391c57",
                    pink: "#ff64c8",
                    orange: "#dd5b00",
                    "orange-deep": "#793400",
                    teal: "#2a9d99",
                    green: "#1aae39",
                    brown: "#523410",
                },
            },
            borderRadius: {
                lg: "12px",
                md: "8px",
                sm: "5px",
                xs: "4px",
                xl: "16px",
            },
            boxShadow: {
                "notion-1": "var(--shadow-level-1)",
                "notion-2": "var(--shadow-level-2)",
            },
            letterSpacing: {
                "display-1": "-2.125px",
                "display-2": "-1.875px",
                "heading-1": "-1px",
                "heading-2": "-0.625px",
                "heading-3": "-0.25px",
                title: "-0.125px",
                eyebrow: "0.125px",
            },
            keyframes: {
                "accordion-down": {
                    from: { height: "0" },
                    to: { height: "var(--radix-accordion-content-height)" },
                },
                "accordion-up": {
                    from: { height: "var(--radix-accordion-content-height)" },
                    to: { height: "0" },
                },
            },
            animation: {
                "accordion-down": "accordion-down 0.2s ease-out",
                "accordion-up": "accordion-up 0.2s ease-out",
            },
        },
    },
    plugins: [require("tailwindcss-animate")],
} satisfies Config

export default config
