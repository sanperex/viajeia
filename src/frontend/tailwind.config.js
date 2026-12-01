/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // Esmeralda profundo de la selva colombiana
        selva: {
          50: "#ecfdf6", 100: "#d1fae9", 200: "#a6f3d4", 300: "#6be6bb", 400: "#2fcf9b",
          500: "#0fb583", 600: "#06926b", 700: "#067559", 800: "#085d48", 900: "#084d3d", 950: "#032b22",
        },
        // Azul Caribe (San Andrés, Rosario)
        caribe: {
          50: "#ecfeff", 100: "#cff9fe", 200: "#a5f1fc", 300: "#67e4f9", 400: "#22cbee",
          500: "#06aed4", 600: "#088ab2", 700: "#0e6f90", 800: "#155a75", 900: "#164b63", 950: "#082f43",
        },
        // Arena cálida del Caribe y la Guajira
        arena: {
          50: "#fdfaf3", 100: "#f9f1de", 200: "#f2e1bb", 300: "#e9cb8e", 400: "#dfaf5f",
          500: "#d6973f", 600: "#c27b33", 700: "#a15f2c", 800: "#834c2b", 900: "#6b3f26",
        },
        tinta: { 900: "#0b1512", 800: "#111f1a", 700: "#182a24" },
      },
      fontFamily: {
        sans: ["'Plus Jakarta Sans'", "system-ui", "sans-serif"],
        display: ["'Fraunces'", "Georgia", "serif"],
      },
      boxShadow: {
        glass: "0 8px 32px -8px rgba(6, 78, 59, 0.18)",
        card: "0 20px 45px -20px rgba(8, 77, 61, 0.45)",
        glow: "0 0 0 4px rgba(15, 181, 131, 0.18)",
      },
      keyframes: {
        fadeUp: { "0%": { opacity: 0, transform: "translateY(10px)" }, "100%": { opacity: 1, transform: "translateY(0)" } },
        shimmer: { "0%": { backgroundPosition: "-400px 0" }, "100%": { backgroundPosition: "400px 0" } },
        pulseRing: { "0%": { transform: "scale(0.9)", opacity: 0.7 }, "100%": { transform: "scale(1.6)", opacity: 0 } },
        bounceDot: { "0%, 80%, 100%": { transform: "scale(0.6)", opacity: 0.4 }, "40%": { transform: "scale(1)", opacity: 1 } },
      },
      animation: {
        "fade-up": "fadeUp 0.45s cubic-bezier(0.22, 1, 0.36, 1) both",
        shimmer: "shimmer 1.4s linear infinite",
        "pulse-ring": "pulseRing 1.4s cubic-bezier(0.22, 1, 0.36, 1) infinite",
        "bounce-dot": "bounceDot 1.2s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
