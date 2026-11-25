import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontSize: {
        base: ["1.25rem", "1.8rem"],
      },
    },
  },
  plugins: [],
};

export default config;
