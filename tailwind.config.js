/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        charcoal: {
          900: "#141414",
          850: "#1C1C1C",
          800: "#24282D",
          750: "#2A2E33",
          700: "#33383F",
        },
        gray: {
          muted: "#8CA0A3",
          light: "#D9D9D9",
          soft: "#A8B2B5",
        },
        tribe: {
          red: "#CC192C",
          orange: "#CC192C",
          gold: "#D4AF37",
        },
        glass: {
          bg: "rgba(36, 40, 45, 0.6)",
          border: "rgba(255, 255, 255, 0.08)",
          borderHover: "rgba(255, 255, 255, 0.16)",
          highlight: "rgba(255, 255, 255, 0.04)",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      fontSize: {
        xs: ["0.75rem", { lineHeight: "1.2" }],
        sm: ["0.875rem", { lineHeight: "1.4" }],
        base: ["1rem", { lineHeight: "1.5" }],
        lg: ["1.125rem", { lineHeight: "1.5" }],
        xl: ["1.25rem", { lineHeight: "1.4" }],
        "2xl": ["1.5rem", { lineHeight: "1.3" }],
        "3xl": ["1.875rem", { lineHeight: "1.2" }],
      },
      borderRadius: {
        card: "18px",
        pill: "9999px",
        button: "14px",
        glass: "20px",
      },
      boxShadow: {
        card: "0 4px 24px rgba(0,0,0,0.35)",
        glass: "0 8px 32px rgba(0,0,0,0.4)",
        glow: "0 0 24px rgba(204, 25, 44, 0.15)",
        "orange-glow": "0 0 20px rgba(204, 25, 44, 0.25)",
      },
      backdropBlur: {
        xs: "2px",
        sm: "4px",
        DEFAULT: "8px",
        md: "12px",
      },
      transition: {
        smooth: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        spring: "all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)",
        fast: "all 0.15s cubic-bezier(0.4, 0, 0.2, 1)",
      },
      animation: {
        "fade-in": "fadeIn 0.4s cubic-bezier(0.4, 0, 0.2, 1) forwards",
        "fade-in-up": "fadeInUp 0.5s cubic-bezier(0.4, 0, 0.2, 1) forwards",
        "slide-in-right": "slideInRight 0.35s cubic-bezier(0.4, 0, 0.2, 1) forwards",
        "scale-in": "scaleIn 0.3s cubic-bezier(0.4, 0, 0.2, 1) forwards",
        "pulse-soft": "pulseSoft 3s ease-in-out infinite",
        bounce: "bounce 0.6s cubic-bezier(0.28, 0.84, 0.42, 1) infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        fadeInUp: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideInRight: {
          "0%": { opacity: "0", transform: "translateX(12px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        scaleIn: {
          "0%": { opacity: "0", transform: "scale(0.95)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.6" },
        },
      },
    },
  },
  plugins: [],
}
