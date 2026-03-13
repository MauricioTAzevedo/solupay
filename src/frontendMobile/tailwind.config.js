// tailwind.config.js
/** @type {import('tailwindcss').Config} */
module.exports = {
    content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
    theme: {
      extend: {
        colors: {
          // Adicione suas cores customizadas aqui
          primary: '#3B82F6',
          secondary: '#1E40AF',
        },
      },
    },
    plugins: [],
  }