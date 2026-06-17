/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['../renderer/index.html', '../renderer/src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        pageforge: {
          ember: 'var(--pf-accent)',
          ink: 'var(--pf-ink)',
          paper: 'var(--pf-paper)',
          panel: 'var(--pf-panel)',
          muted: 'var(--pf-muted)',
          line: 'var(--pf-line)'
        }
      },
      boxShadow: {
        panel: '0 18px 40px rgba(0, 0, 0, 0.24)'
      }
    }
  },
  plugins: []
};
