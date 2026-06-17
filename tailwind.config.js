/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', 'Inter', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
      },
      colors: {
        neon: {
          violet: '#a855f7',
          fuchsia: '#e879f9',
          cyan: '#22d3ee',
          lime: '#a3e635',
        },
      },
      boxShadow: {
        glow: '0 0 40px -8px rgba(232,121,249,0.45)',
        'glow-cyan': '0 0 40px -8px rgba(34,211,238,0.45)',
        'glow-violet': '0 0 50px -10px rgba(168,85,247,0.5)',
        'glow-sm': '0 0 20px -6px rgba(232,121,249,0.4)',
      },
      keyframes: {
        gradient: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        floaty: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.55' },
          '50%': { opacity: '1' },
        },
        dash: {
          to: { strokeDashoffset: '0' },
        },
        sweep: {
          '0%': { transform: 'translateX(-120%)' },
          '100%': { transform: 'translateX(120%)' },
        },
      },
      animation: {
        gradient: 'gradient 6s ease infinite',
        floaty: 'floaty 5s ease-in-out infinite',
        'fade-up': 'fadeUp 0.5s ease both',
        'pulse-glow': 'pulseGlow 3s ease-in-out infinite',
        dash: 'dash 1.4s ease forwards',
        sweep: 'sweep 2.5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
