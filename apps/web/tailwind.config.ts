import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        tarmac: '#221F1C',
        'workshop-ash': '#EDEAE2',
        'indicator-amber': '#D98A1F',
        'coolant-teal': '#2F7D6B',
        'brake-rust': '#B3402F',
        'chrome-silver': '#9B968C',
        'ind-blue': '#1A3A8F',
      },
      fontFamily: {
        display: ['Barlow Condensed', 'sans-serif'],
        body: ['IBM Plex Sans', 'sans-serif'],
        data: ['IBM Plex Mono', 'monospace'],
      },
      borderRadius: {
        card: '8px',
        plate: '4px',
      },
    },
  },
  plugins: [],
};

export default config;
