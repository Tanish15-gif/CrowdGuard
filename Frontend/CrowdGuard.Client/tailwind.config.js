/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: 'var(--background)',
        foreground: 'var(--foreground)',
        card: 'var(--card)',
        'card-foreground': 'var(--card-foreground)',
        primary: {
          DEFAULT: '#14b8a6',
          foreground: '#ffffff',
          50: '#f0fdfa',
          100: '#ccfbf1',
          500: '#14b8a6',
          600: '#0d9488',
          700: '#0f766e',
        },
        cyber: {
          teal: '#14b8a6',
          emerald: '#10b981',
          cyan: '#06b6d4',
          mint: '#34d399',
          dark: '#030a14',
          card: '#0a1628',
        },
        risk: {
          normal: '#10b981',
          moderate: '#f59e0b',
          high: '#f97316',
          critical: '#ef4444',
        },
        slate: {
          850: '#0d1527',
          900: '#081020',
          950: '#030712',
        }
      },
      animation: {
        'pulse-glow': 'pulse-glow 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'radar-sweep': 'radar-sweep 4s linear infinite',
        'ping-slow': 'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite',
      },
      keyframes: {
        'pulse-glow': {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.6', transform: 'scale(1.05)' },
        },
        'radar-sweep': {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        }
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.45)',
        'glass-hover': '0 12px 40px 0 rgba(0, 0, 0, 0.6)',
        'neon-teal': '0 0 18px rgba(20, 184, 166, 0.6)',
        'neon-emerald': '0 0 18px rgba(16, 185, 129, 0.6)',
        'neon-cyan': '0 0 18px rgba(6, 182, 212, 0.6)',
        'neon-red': '0 0 20px rgba(239, 68, 68, 0.6)',
      }
    },
  },
  plugins: [],
}
