/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors:{
        red : {
          500: "#A31008"
        },
        graywhite: "#968C8C"
      }
    },
  },
  plugins: [require('tailwindcss-primeui')]
}

