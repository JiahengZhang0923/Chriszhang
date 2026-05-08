import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#fff1f3',
          100: '#ffe4e8',
          200: '#ffcbd4',
          300: '#ff9fb1',
          400: '#ff5e7f',
          500: '#ff365f',
          600: '#eb234f',
          700: '#c61742',
          800: '#a4163b',
          900: '#891738'
        },
        ink: '#1f1720',
        soft: '#6d6272',
        surface: '#fff8f9',
        line: '#f2dfe4'
      },
      boxShadow: {
        soft: '0 10px 30px rgba(157, 23, 59, 0.08)',
        card: '0 20px 60px rgba(157, 23, 59, 0.10)'
      },
      backgroundImage: {
        hero: 'radial-gradient(circle at top left, rgba(255, 94, 127, 0.16), transparent 35%), radial-gradient(circle at top right, rgba(255, 203, 212, 0.6), transparent 30%), linear-gradient(180deg, #fff8f9 0%, #ffffff 55%)'
      }
    }
  },
  plugins: []
};

export default config;
