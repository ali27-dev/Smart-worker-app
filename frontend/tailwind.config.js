/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#151A21",
        paper: "#F6F7F5",
        amber: { DEFAULT: "#F2A900", dark: "#C68900" },
        teal: { DEFAULT: "#0F6E66", light: "#E4F3F1" },
        brick: { DEFAULT: "#B23A2E", light: "#FBEAE8" },
        line: "#DADDE1",
      },
      fontFamily: {
        display: ["'Barlow Semi Condensed'", "sans-serif"],
        body: ["Inter", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      borderRadius: {
        card: "10px",
      },
    },
  },
  plugins: [],
};
