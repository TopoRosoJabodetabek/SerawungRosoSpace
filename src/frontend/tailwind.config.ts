import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        heading: ['var(--font-jakarta)', 'system-ui', 'sans-serif'],
      },
      colors: {
        ksi: {
          navy: '#103C6F',
          deep: '#0B2746',
          gold: '#FFB61B',
          softBlue: '#EAF1F8',
          ivory: '#FFF9ED',
          charcoal: '#263548',
          slate: '#64748B',
          softGold: '#FFF0CC',
          teal: '#3F7D68',
        },
      },
    },
  },
  plugins: [],
};

export default config;
