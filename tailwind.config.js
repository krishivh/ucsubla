/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Brand — UCLA blue, used as an accent only
        brand: {
          DEFAULT: "#2774AE",
          hover: "#1F5E8F",
          subtle: "#EEF5FB",
          ring: "#9CC3E4",
        },
        gold: "#FFC72C",
        // Neutrals
        ink: {
          DEFAULT: "#111418",
          muted: "#4A5059",
          subtle: "#6B717B",
          faint: "#9AA0A8",
        },
        line: {
          DEFAULT: "#E6E8EB",
          soft: "#F1F2F4",
        },
        surface: "#F7F8F9",

        // Legacy aliases (kept so any older markup still resolves)
        uclaBlue: "#2774AE",
        darkSlate: "#111418",
        slateGray: "#6B717B",
        lightSlate: "#9AA0A8",
        border: "#E6E8EB",
        borderLight: "#F1F2F4",
        tagBg: "#F7F8F9",
        background: "#FFFFFF",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Helvetica Neue", "Arial", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(17,20,24,0.04), 0 4px 16px rgba(17,20,24,0.06)",
        float: "0 8px 28px rgba(17,20,24,0.12)",
        bar: "0 -1px 0 rgba(17,20,24,0.06), 0 -8px 24px rgba(17,20,24,0.04)",
      },
      maxWidth: {
        page: "1240px",
      },
    },
  },
  plugins: [],
};
