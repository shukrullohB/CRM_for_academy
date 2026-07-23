import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./features/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#F8FAFC",
        card: "#FFFFFF",
        border: "#E5E7EB",
        ink: "#111827",
        muted: "#64748B",
        primary: "#2563EB",
        "primary-hover": "#1D4ED8",
        success: "#16A34A",
        warning: "#F59E0B",
        danger: "#EF4444",
        ai: "#7C3AED",
        "ai-hover": "#6D28D9",
        "blue-50": "#EFF6FF",
        "blue-100": "#DBEAFE",
        "blue-200": "#BFDBFE",
        "violet-50": "#F5F3FF",
        "violet-100": "#EDE9FE",
        "violet-200": "#DDD6FE",
        "emerald-50": "#ECFDF5",
        "emerald-100": "#D1FAE5",
        "amber-50": "#FFFBEB",
        "amber-100": "#FEF3C7",
        "red-50": "#FEF2F2",
        "red-100": "#FEE2E2",
        "slate-50": "#F8FAFC",
        "slate-100": "#F1F5F9",
        "slate-200": "#E2E8F0",
        "slate-300": "#CBD5E1",
        "slate-500": "#64748B",
        "slate-700": "#334155",
        "slate-800": "#1E293B",
        "slate-900": "#0F172A",
        "slate-950": "#020617"
      },
      boxShadow: {
        soft: "0 18px 45px rgba(15, 23, 42, 0.08)",
        lift: "0 10px 28px rgba(15, 23, 42, 0.10)",
        "card-shadow": "0 1px 3px rgba(15, 23, 42, 0.06), 0 1px 2px rgba(15, 23, 42, 0.04)",
        "card-hover": "0 10px 28px rgba(15, 23, 42, 0.10), 0 4px 12px rgba(15, 23, 42, 0.06)",
        "premium": "0 4px 6px -1px rgba(15, 23, 42, 0.08), 0 2px 4px -1px rgba(15, 23, 42, 0.04)",
        "premium-hover": "0 10px 25px -2px rgba(15, 23, 42, 0.12), 0 4px 12px -2px rgba(15, 23, 42, 0.06)",
        "inner-glow": "inset 0 1px 2px rgba(15, 23, 42, 0.04)"
      },
      borderRadius: {
        xl2: "20px",
        "2xl": "16px",
        "3xl": "24px"
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
        mono: ["Fira Code", "ui-monospace", "SFMono-Regular", "Monaco", "Consolas", "monospace"]
      },
      fontSize: {
        "xs": ["0.75rem", { lineHeight: "1rem" }],
        "sm": ["0.875rem", { lineHeight: "1.25rem" }],
        "base": ["1rem", { lineHeight: "1.5rem" }],
        "lg": ["1.125rem", { lineHeight: "1.75rem" }],
        "xl": ["1.25rem", { lineHeight: "1.75rem" }],
        "2xl": ["1.5rem", { lineHeight: "2rem" }],
        "3xl": ["1.875rem", { lineHeight: "2.25rem" }],
        "4xl": ["2.25rem", { lineHeight: "2.5rem" }],
        "5xl": ["3rem", { lineHeight: "3.5rem" }],
        "6xl": ["3.75rem", { lineHeight: "1" }],
        "7xl": ["4.5rem", { lineHeight: "1" }],
        "8xl": ["6rem", { lineHeight: "1" }],
        "9xl": ["8rem", { lineHeight: "1" }]
      },
      transitionProperty: {
        "height": "height",
        "width": "width",
        "spacing": "margin, padding",
        "colors": "color, background-color, border-color, text-decoration-color, fill, stroke"
      },
      animation: {
        "shimmer": "shimmer 1.6s infinite",
        "pulse-soft": "pulse-soft 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "bounce-soft": "bounce-soft 1s infinite",
        "typing": "typing 1.4s ease-in-out 3",
        "fade-in": "fade-in 0.3s ease-out",
        "slide-up": "slide-up 0.4s ease-out"
      },
      keyframes: {
        shimmer: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(100%)" }
        },
        "pulse-soft": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.7" }
        },
        "bounce-soft": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-4px)" }
        },
        typing: {
          "0%": { width: "0" },
          "100%": { width: "100%" }
        },
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" }
        },
        "slide-up": {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" }
        }
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic": "conic-gradient(var(--tw-gradient-stops))",
        "premium-card": "linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.98) 100%)",
        "blue-gradient": "linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)",
        "violet-gradient": "linear-gradient(135deg, #7C3AED 0%, #6D28D9 100%)",
        "success-gradient": "linear-gradient(135deg, #16A34A 0%, #15803D 100%)",
        "warning-gradient": "linear-gradient(135deg, #F59E0B 0%, #D97706 100%)",
        "danger-gradient": "linear-gradient(135deg, #EF4444 0%, #DC2626 100%)"
      }}
  },
  plugins: []
};

export default config;
