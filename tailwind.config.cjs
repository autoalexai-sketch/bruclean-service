module.exports = {
  // The build script supplies a separate content list for each stylesheet.
  content: [],
  theme: {
    extend: {
      colors: {
        brand: {
          orange: '#ff5e14',
          orangeDark: '#e64d08',
          dark: '#1f242e',
          gray: '#717580',
          lightBg: '#f9fafb',
        },
      },
    },
  },
  // These utilities are toggled by inline JavaScript in the static pages.
  safelist: [
    'border-brand-orange', 'border-gray-200', 'flex', 'hidden', 'opacity-0',
    'opacity-100', 'translate-y-full', 'z-0', 'z-10',
  ],
};
