/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#00458e', // Logo Dark Blue
          light: '#005bbd',
          dark: '#002f61',
        },
        secondary: {
          DEFAULT: '#f48120', // Logo Orange
          light: '#ff9c4d',
          dark: '#c46618',
        },
        accent: {
          DEFAULT: '#00b4d8', // Light Blue accent
          glow: 'rgba(0, 69, 142, 0.5)',
        },
        surface: {
          DEFAULT: '#0b0f19',
          light: '#111827',
          lighter: '#1f2937',
        }
      },
      fontFamily: {
        heading: ['Outfit', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
      }
    },
  },
  plugins: [],
}
