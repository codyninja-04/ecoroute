import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Eco brand palette, kept in sync with the design spec in CLAUDE.md.
        brand: '#16A34A', // primary green
        eco: '#F0FDF4', // light green app background
        'badge-eco-bg': '#BBF7D0',
        'badge-eco-text': '#166534',
        'badge-fast-bg': '#DBEAFE',
        'badge-fast-text': '#1D4ED8',
        'badge-cheap-bg': '#FEF3C7',
        'badge-cheap-text': '#92400E',
        'carbon-high': '#FEE2E2',
        'carbon-zero': '#F0FDF4',
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
