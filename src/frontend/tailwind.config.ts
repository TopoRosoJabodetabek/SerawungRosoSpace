import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        roso: {
          ink: '#0b1120',
          slate: '#1e293b',
          emerald: '#10b981',
          amber: '#f59e0b',
          sky: '#38bdf8',
        },
      },
      backgroundImage: {
        'roso-radial':
          'radial-gradient(circle at 15% 15%, rgba(16, 185, 129, 0.18), transparent 45%), radial-gradient(circle at 85% 20%, rgba(56, 189, 248, 0.16), transparent 45%), radial-gradient(circle at 50% 85%, rgba(245, 158, 11, 0.12), transparent 50%)',
      },
    },
  },
  plugins: [],
};

export default config;
