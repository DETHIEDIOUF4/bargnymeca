import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0b1220',
        navy: { DEFAULT: '#0f172a', 2: '#1e293b' },
        sand: '#f4f6f8',
        paper: '#ffffff',
        amber: { DEFAULT: '#0d9488', 2: '#0f766e' },
        rust: '#ea580c',
        muted: '#64748b',
        line: '#e2e8f0',
        ok: '#059669',
      },
      boxShadow: {
        card: '0 1px 2px rgba(15,23,42,0.06), 0 8px 24px rgba(15,23,42,0.04)',
      },
    },
  },
  plugins: [],
};

export default config;
