/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Layout colors
        'layout-bg': {
          light: '#ffffff',
          dark: '#0e1113',
        },
        'main-bg': {
          light: '#eef1f3',
          dark: '#000000',
        },
        'text-primary': {
          light: '#000000',
          dark: '#ffffff',
        },
        'text-secondary': {
          light: '#313639',
          dark: '#b8c4cd',
        },
        'text-time': {
          light: '#5F686E',
          dark: '#87939b',
        },
        'text-user': {
          light: '#000000',
          dark: '#b8c4cd',
        },
        'text-tab': {
          light: '#576f76',
          dark: '#748791',
        },
        // Tab colors
        'tab-hover': {
          light: '#f6f8f9',
          dark: '#181c1f',
        },
        'tab-active': {
          light: '#e5ebee',
          dark: '#2a3236',
        },
        'tab-hover-dark': {
          light: '#e5ebee',
          dark: '#2a3236',
        },
        // Input colors
        'input-bg': {
          light: '#ffffff',
          dark: '#0e1113',
        },
        'input-text': {
          light: '#000000',
          dark: '#ffffff',
        },
        // Content colors
        'content-bg': {
          light: '#ffffff',
          dark: '#0e1113',
        },
        'content-title': {
          light: '#000000',
          dark: '#ffffff',
        },
        // Border colors
        'border-layout': {
          light: '#00000033',
          dark: '#ffffff33',
        },
        'border-content': {
          light: '#00000019',
          dark: '#ffffff19',
        },
        // Button colors
        'btn-interact': {
          light: '#e4e8ec',
          dark: '#222629',
        },
        'btn-join': {
          light: '#0a449b',
          dark: '#115bca',
        },
        // Notification colors
        'notif-bg': {
          light: '#eef1f3',
          dark: '#21272a',
        },
       
        // Brand colors
        'brand-orange': '#FF6B35',
        'brand-yellow': '#FFBF0B',
      },
    },
  },
  plugins: [],
};
