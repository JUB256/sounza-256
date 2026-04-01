/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        sounza: {
          bg: '#0a0a0f',
          surface: '#111118',
          card: '#1a1a24',
          border: '#2a2a3a',
          accent: '#6c63ff',
          'accent-hover': '#8b85ff',
          'accent-dim': '#6c63ff33',
          text: '#e8e8f0',
          muted: '#8888a0',
          success: '#1db954',
        },
      },
      fontFamily: {
        display: ['Clash Display', 'DM Sans', 'system-ui', 'sans-serif'],
        body: ['DM Sans', 'system-ui', 'sans-serif'],
      },
      animation: {
        'spin-slow': 'spin 4s linear infinite',
        'pulse-accent': 'pulseAccent 2s ease-in-out infinite',
        'slide-up': 'slideUp 0.3s ease-out',
        'fade-in': 'fadeIn 0.2s ease-out',
        'equalizer': 'equalizer 1.2s ease-in-out infinite',
      },
      keyframes: {
        pulseAccent: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(108, 99, 255, 0.4)' },
          '50%': { boxShadow: '0 0 0 10px rgba(108, 99, 255, 0)' },
        },
        slideUp: {
          from: { transform: 'translateY(20px)', opacity: 0 },
          to: { transform: 'translateY(0)', opacity: 1 },
        },
        fadeIn: {
          from: { opacity: 0 },
          to: { opacity: 1 },
        },
        equalizer: {
          '0%, 100%': { transform: 'scaleY(0.3)' },
          '50%': { transform: 'scaleY(1)' },
        },
      },
    },
  },
  plugins: [],
}
