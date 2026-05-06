import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#070807",
        moss: "#9bbc7d",
        mint: "#bfe6be",
        fog: "#cdd8cf",
        clay: "#d4946f",
        berry: "#ad6a86"
      },
      boxShadow: {
        glow: "0 0 32px rgba(191, 230, 190, 0.18)"
      }
    }
  },
  plugins: []
};

export default config;
