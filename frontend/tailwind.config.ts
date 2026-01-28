import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        /* Client palette: white primary, no black */
        "page-bg": "#F5F7FA",
        "content-card": "#FFFFFF",
        "text-primary": "#343A40",
        "text-secondary": "#6B7280",
        "text-muted": "#9CA3AF",
        "border-light": "#E5E7EB",
        "border-medium": "#D1D5DB",
        "brand-green": "#00C29F",
        "brand-purple": "#722EDC",
        "brand-teal": "#33D9B2",
        "panel-dark": "#1E3A5F",
        "accent-orange": "#FFA500",
        "accent-blue": "#17A2B8",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 3px 0 rgb(0 0 0 / 0.06), 0 1px 2px -1px rgb(0 0 0 / 0.04)",
        "card-lg": "0 4px 6px -1px rgb(0 0 0 / 0.07), 0 2px 4px -2px rgb(0 0 0 / 0.05)",
      },
    },
  },
  plugins: [require("daisyui")],
  daisyui: {
    themes: [
      {
        client: {
          primary: "#00C29F",
          "primary-content": "#FFFFFF",
          secondary: "#722EDC",
          "secondary-content": "#FFFFFF",
          accent: "#33D9B2",
          "accent-content": "#343A40",
          neutral: "#343A40",
          "base-100": "#FFFFFF",
          "base-200": "#F5F7FA",
          "base-300": "#E5E7EB",
          "base-content": "#343A40",
          error: "#EF4444",
          "error-content": "#FFFFFF",
          success: "#00C29F",
          warning: "#FFA500",
          info: "#17A2B8",
        },
      },
    ],
  },
};
export default config;
