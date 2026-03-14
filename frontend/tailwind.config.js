/** TailwindCSS конфигурация - цветовая схема мессенджера */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Более спокойная фиолетово-серая палитра
        brand: {
          50: '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          300: '#c4b5fd',
          400: '#a78bfa',
          500: '#8b5cf6',
          600: '#7c3aed',
          700: '#6d28d9',
          800: '#5b21b6',
          900: '#4c1d95',
        },
        surface: {
          dark: '#101116',
          DEFAULT: '#151720',
          light: '#1d202b',
          lighter: '#252938',
        },
        bubble: {
          own: '#8b5cf6',
          ownHover: '#7c3aed',
          other: '#1d202b',
          otherHover: '#252938',
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      scrollbar: {
        width: '6px',
        track: '#2c3138',
        thumb: '#4b5563',
      },
    },
  },
  plugins: [],
};
