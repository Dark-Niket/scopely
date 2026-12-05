import type { Config } from "tailwindcss";

/**
 * Design tokens are taken verbatim from the supplied Stitch export:
 * designs/stitch_scopely_ai_scope_clarifier/scopely_design_system.md
 */
const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        "brand-blue": "#0284C7",
        navy: "#1E293B",
        "secondary-text": "#64748B",
        border: "#E2E8F0",
        "border-strong": "#CBD5E1",
        primary: "#006398",
        "on-primary": "#FFFFFF",
        "primary-container": "#E7F2FF",
        "on-primary-container": "#003351",
        secondary: "#1E293B",
        "on-secondary": "#FFFFFF",
        "secondary-container": "#F1F5F9",
        "on-secondary-container": "#1E293B",
        background: "#F8FAFC",
        "on-background": "#1E293B",
        surface: "#FFFFFF",
        "on-surface": "#1E293B",
        "surface-subtle": "#F1F5F9",
        "on-surface-subtle": "#475569",
        outline: "#64748B",
        "outline-variant": "#E2E8F0",
        success: "#0C875E",
        "success-container": "#ECFDF5",
        "on-success-container": "#065F46",
        warning: "#B36205",
        "warning-container": "#FFFBEB",
        "on-warning-container": "#92400E",
        error: "#DC2626",
        "error-container": "#FEF2F2",
        "on-error-container": "#991B1B",
      },
      borderRadius: {
        sm: "4px",
        DEFAULT: "8px",
        md: "12px",
        lg: "16px",
        xl: "20px",
        full: "9999px",
      },
      spacing: {
        "gutter-xs": "4px",
        "gutter-sm": "8px",
        "gutter-md": "16px",
        "gutter-lg": "24px",
        "gutter-xl": "32px",
        section: "48px",
        "page-margin": "32px",
      },
      fontFamily: {
        display: ["var(--font-inter)", "sans-serif"],
        headline: ["var(--font-inter)", "sans-serif"],
        title: ["var(--font-inter)", "sans-serif"],
        body: ["var(--font-inter)", "sans-serif"],
        label: ["var(--font-inter)", "sans-serif"],
        mono: ["var(--font-jetbrains)", "monospace"],
      },
      fontSize: {
        "display-lg": ["48px", { lineHeight: "56px", letterSpacing: "-1.0px", fontWeight: "700" }],
        "display-lg-mobile": ["32px", { lineHeight: "38px", letterSpacing: "-0.5px", fontWeight: "700" }],
        "headline-lg": ["30px", { lineHeight: "36px", letterSpacing: "-0.5px", fontWeight: "700" }],
        "headline-md": ["22px", { lineHeight: "28px", letterSpacing: "-0.25px", fontWeight: "600" }],
        "headline-sm": ["18px", { lineHeight: "24px", letterSpacing: "-0.15px", fontWeight: "600" }],
        "title-md": ["16px", { lineHeight: "22px", letterSpacing: "0px", fontWeight: "600" }],
        "body-lg": ["16px", { lineHeight: "24px", letterSpacing: "0px", fontWeight: "400" }],
        "body-md": ["14px", { lineHeight: "21px", letterSpacing: "0px", fontWeight: "400" }],
        "body-sm": ["13px", { lineHeight: "18px", letterSpacing: "0px", fontWeight: "400" }],
        "label-lg": ["14px", { lineHeight: "20px", letterSpacing: "0px", fontWeight: "500" }],
        "label-md": ["12px", { lineHeight: "16px", letterSpacing: "0.1px", fontWeight: "500" }],
        "label-sm": ["11px", { lineHeight: "14px", letterSpacing: "0.3px", fontWeight: "600" }],
        "mono-sm": ["12px", { lineHeight: "16px", letterSpacing: "0px", fontWeight: "400" }],
      },
      transitionDuration: {
        "state-change": "120ms",
        "surface-enter": "200ms",
        "surface-exit": "150ms",
      },
      transitionTimingFunction: {
        "state-change": "ease-out",
        "surface-enter": "cubic-bezier(0.2, 0, 0, 1)",
        "surface-exit": "cubic-bezier(0.3, 0, 1, 1)",
      },
      maxWidth: {
        prose: "65ch",
      },
      keyframes: {
        "toast-in": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "panel-in": {
          from: { opacity: "0", transform: "translateY(-4px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "toast-in": "toast-in 160ms ease-out",
        "fade-in": "fade-in 200ms ease-out",
        "panel-in": "panel-in 200ms cubic-bezier(0.2, 0, 0, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
