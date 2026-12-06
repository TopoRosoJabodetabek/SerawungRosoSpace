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
          royal: '#2866A6',
          gold: '#FFB61B',
          goldDeep: '#E99A00',
          goldLight: '#FFE08A',
          softBlue: '#EAF1F8',
          ivory: '#FFF9ED',
          charcoal: '#263548',
          slate: '#64748B',
          softGold: '#FFF0CC',
          teal: '#3F7D68',
        },
      },
      backgroundImage: {
        'ksi-ocean': 'linear-gradient(120deg, #0B2746 0%, #103C6F 50%, #2866A6 100%)',
        'ksi-horizon': 'linear-gradient(120deg, #103C6F 0%, #2563A6 50%, #6D9CCB 100%)',
        'ksi-gold-grad': 'linear-gradient(120deg, #E99A00 0%, #FFB61B 55%, #FFE08A 100%)',
        'ksi-midnight': 'linear-gradient(135deg, #0B2746 0%, #103C6F 40%, #477BAF 100%)',
        'ksi-ambient': 'linear-gradient(135deg, #EAF1F8 0%, #FFFFFF 55%, #FFF9ED 100%)',
      },
      keyframes: {
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px) scale(1)' },
          '50%': { transform: 'translateY(-12px) scale(1.03)' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'float-slow': 'floatSlow 7s ease-in-out infinite',
        'fade-up': 'fadeUp 0.5s ease-out both',
      },
    },
  },
  plugins: [],
};

export default config;
