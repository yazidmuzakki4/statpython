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
        cream: {
          DEFAULT: '#F2F4E6',
          soft: '#F8F9F2',
        },
        sage: {
          DEFAULT: '#E4E9CC',
          mint: '#E9FFF5',
          lime: '#E9FEC6',
        },
        forest: {
          deep: '#093128',
          DEFAULT: '#0D4035',
          heading: '#2A4D2E',
          terminal: '#0B221D',
          terminalDark: '#081915',
        },
        olive: {
          DEFAULT: '#667F3B',
          soft: '#A1B14D',
        },
        lime: {
          kemakom: '#9DB238',
          bright: '#A4B938',
          gold: '#C3D061',
          acid: '#B4C32D',
        },
        teal: {
          kemakom: '#1DB9A1',
          dark: '#12806F',
        },
        ambercta: {
          DEFAULT: '#F57B10',
          hover: '#FD7A01',
          mid: '#FD9801',
          gold: '#EEC22B',
          yellow: '#FFEE5B',
        },
        ink: {
          DEFAULT: '#2D3A2D',
          muted: '#5D6B5D',
          dark: '#343A40',
        },
      },
      fontFamily: {
        sans: ['var(--font-poppins)', 'Poppins', 'sans-serif'],
        display: ['var(--font-raleway)', 'Raleway', 'sans-serif'],
        mono: ['var(--font-jetbrains)', 'JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        kemakom: '0 2px 12px rgba(9, 49, 40, 0.06)',
        'kemakom-hover': '0 6px 20px rgba(9, 49, 40, 0.12)',
        cta: '0 4px 14px rgba(245, 123, 16, 0.28)',
      },
    },
  },
  plugins: [],
};

export default config;
