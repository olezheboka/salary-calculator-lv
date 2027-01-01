/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // The form and the result sit side by side from this width up.
      screens: {
        wide: '900px',
      },
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'system-ui', '-apple-system', '"Segoe UI"', 'sans-serif'],
      },
      // White, grey and one blue accent.
      colors: {
        page: '#f3f4f6',
        field: '#f1f3f6',
        seg: '#eceff3',
        line: '#e1e5ea',
        tint: '#eff4ff',
        ink: {
          DEFAULT: '#111827',
          soft: '#5a6473',
        },
        accent: {
          DEFAULT: '#2563eb',
          strong: '#1d4ed8',
          pale: '#dbe6ff',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgb(17 24 39 / 0.04), 0 12px 32px rgb(17 24 39 / 0.06)',
        hero: '0 12px 28px rgb(29 78 216 / 0.24)',
        seg: '0 1px 2px rgb(17 24 39 / 0.12)',
      },
    },
  },
  plugins: [],
}
