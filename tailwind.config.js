/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#090b12',
        surface: '#111420',
        surface2: '#181c2e',
        surface3: '#1e2338',
        border: '#252a40',
        'border-light': '#323858',
        accent: '#6366f1',
        'accent-hover': '#818cf8',
        'accent-dim': 'rgba(99,102,241,0.12)',
        muted: '#6b7593',
        dim: '#414766',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', '"Cascadia Code"', 'monospace'],
      },
    },
  },
  plugins: [],
}
