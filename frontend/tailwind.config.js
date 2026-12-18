/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          950: "#07111F",
          900: "#0D1B2A",
          800: "#12263A",
          700: "#20364A",
        },
        cyan: {
          brand: "#25C7E8",
        },
        blue: {
          brand: "#4B83F5",
        },
        ink: {
          primary: "#F4F7FB",
          muted: "#9AABBD",
        },
        status: {
          warning: "#E9B44C",
          error: "#E16A6A",
          success: "#42B883",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
      },
    },
  },
  plugins: [],
};
