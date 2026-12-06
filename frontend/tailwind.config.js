/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#FBFBFA",
        inset: "#F4F3F1",
        ink: {
          DEFAULT: "#1F2328",
          muted: "#57606A",
        },
        accent: {
          DEFAULT: "#0071E3",
          hover: "#005BB5",
          tint: "#F0F7FF",
        },
      },
      boxShadow: {
        card: "0 1px 2px rgba(15, 23, 42, 0.04)",
      },
      fontFamily: {
        sans: ["IBM Plex Sans", "system-ui", "sans-serif"],
        mono: ["IBM Plex Mono", "monospace"],
      },
    },
  },
  plugins: [],
};
