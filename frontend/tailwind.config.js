export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"] },
      colors: {
        ink: "#261A1C",
        brand: {
          DEFAULT: "#7A0019",
          dark: "#580012",
          light: "#F8E9ED"
        },
        gold: {
          DEFAULT: "#F2C14E",
          pale: "#FFF7DF"
        }
      }
    }
  },
  plugins: []
};
