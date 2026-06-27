/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Core dark theme + lime accent palette
        ink: "#0a0a0a",        // page background
        card: "#111111",       // card background
        cardHover: "#161616",
        lime: "#84cc16",       // primary lime green accent
        limeDim: "#65a30d",
      },
      fontFamily: {
        // Wired up via next/font CSS variable in layout.js
        grotesk: ["var(--font-space-grotesk)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pulseDots: {
          "0%, 100%": { opacity: "0.3" },
          "50%": { opacity: "1" },
        },
      },
      animation: {
        fadeIn: "fadeIn 0.4s ease-out both",
        pulseDots: "pulseDots 1.4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
