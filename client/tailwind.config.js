/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#8B5CF6",
        secondary: "#2563EB",
        accent: "#14B8A6",
        highlight: "#38BDF8",
        success: "#22C55E",
        warning: "#F59E0B",
        danger: "#F43F5E",
        background: "#070A12",
        surface: "#111827",
        ink: "#F8FAFC",
        muted: "#A8B3C7",
        slate: {
          50: "#101828",
          100: "#172033",
          200: "#243047",
          300: "#33415C",
          400: "#8996AD",
          500: "#A8B3C7",
          600: "#CBD5E1",
          700: "#E2E8F0",
          800: "#EEF2F7",
          900: "#F8FAFC",
          950: "#FFFFFF",
        },
      },
      boxShadow: {
        soft: "0 18px 60px rgba(0, 0, 0, 0.34)",
        glow: "0 18px 58px rgba(139, 92, 246, 0.28)",
        cyan: "0 18px 58px rgba(20, 184, 166, 0.20)",
      },
      backgroundImage: {
        "premium-radial":
          "radial-gradient(circle at 10% 8%, rgba(139, 92, 246, 0.28), transparent 34%), radial-gradient(circle at 86% 12%, rgba(20, 184, 166, 0.20), transparent 30%), radial-gradient(circle at 48% 110%, rgba(245, 158, 11, 0.08), transparent 28%), linear-gradient(180deg, #070A12 0%, #0D1322 52%, #070A12 100%)",
        "brand-gradient": "linear-gradient(135deg, #8B5CF6 0%, #2563EB 48%, #14B8A6 100%)",
        "aurora-gradient":
          "linear-gradient(120deg, rgba(139,92,246,.28), rgba(37,99,235,.16), rgba(20,184,166,.20), rgba(245,158,11,.10))",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
