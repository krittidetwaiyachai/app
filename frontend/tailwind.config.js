/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}'
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Prompt"', '"Inter"', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          navy: '#1E2958', // Dark Blue from header
          red: '#EA3323',  // Red from header
          light: '#F3F4F6',
        },
        primary: {
          DEFAULT: '#1E2958',
          50: '#eef2ff',
          100: '#e0e7ff',
          500: '#1E2958',
          600: '#151e42',
        },
        secondary: {
          DEFAULT: '#EA3323',
          50: '#fef2f2',
          500: '#EA3323',
          600: '#c92a1c',
        }
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.5s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
