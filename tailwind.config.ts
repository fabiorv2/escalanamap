import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: "#1F497D",
        morning: "#FFF2CC",
        lunch: "#DDEBF7",
        afternoon: "#E2EFDA",
        ink: "#172033",
      },
      boxShadow: {
        panel: "0 18px 50px rgba(23, 32, 51, 0.08)",
      },
    },
  },
  plugins: [],
} satisfies Config;
