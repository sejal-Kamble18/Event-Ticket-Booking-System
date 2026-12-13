import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0A1628',
        gold: { DEFAULT: '#F5B800', dark: '#C98F00' },
        paper: '#FFFFFF',
        sand: '#f1eee8',
        navy: '#0A1628',
        accent: { DEFAULT: '#F5B800', light: '#F7C93D' },
        forest: '#0A1628',
        mist: '#F6F8FA',
      },
      fontFamily: { display: ['Plus Jakarta Sans', 'ui-sans-serif', 'system-ui', 'sans-serif'], sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'], mono: ['JetBrains Mono', 'ui-monospace', 'monospace'] },
      borderRadius: { '4xl': '2rem' },
      boxShadow: { refined: '0 18px 50px rgba(9, 20, 37, 0.14)' },
    },
  },
  plugins: [],
} satisfies Config;
