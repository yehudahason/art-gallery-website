# Frontend Mentor - Art gallery website

![Design preview for the Art gallery website coding challenge](./preview.jpg)

## Welcome! 👋

This is a solution to the [Art gallery website challenge on Frontend Mentor](https://www.frontendmentor.io/challenges/art-gallery-website-yVdrZlxyA). Frontend Mentor challenges help you improve your coding skills by building realistic projects.

### Links

- My solution at: [GitHub Pages](https://yehudahason.github.io/art-gallery-website/)

## Author

- Frontend Mentor - [Yehuda Hason](https://www.frontendmentor.io/profile/yehudahason)

### Accessibility and regression checks

The website remains a static HTML, CSS and JavaScript project. The location
page uses Leaflet and OpenStreetMap, with a local static map as a fallback.

Install the development-only test dependencies and run the DOM tests:

```bash
npm ci
npm test
```

Run the browser checks for responsive layouts, keyboard navigation and automated
WCAG A/AA accessibility checks:

```bash
npx playwright install chromium
npm run test:browser
```

The browser tests use local project files and do not require the map or font
services to be online. For manual testing, open `index.html` using your usual
static development server.
