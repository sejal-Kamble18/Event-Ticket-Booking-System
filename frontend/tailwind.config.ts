import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: { ink: '#091425', navy: '#10233d', emerald: '#007a6e', parchment: '#f8f5ee' },
      fontFamily: { display: ['Georgia', 'serif'], sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'] },
      boxShadow: { refined: '0 18px 50px rgba(9, 20, 37, 0.14)' },
    },
  },
  plugins: [],
} satisfies Config;
