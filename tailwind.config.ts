import type { Config } from 'tailwindcss';
const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: { extend: { fontFamily: { tajawal: ['var(--font-tajawal)', 'sans-serif'] } } },
  plugins: [],
};
export default config;