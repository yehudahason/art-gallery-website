# Frontend Mentor - Art gallery website

This is my solution to the [Art gallery website challenge on Frontend Mentor](https://www.frontendmentor.io/challenges/art-gallery-website-yVdrZlxyA).

A responsive, accessible two-page website for the Modern Art Gallery, built with vanilla HTML, CSS, and JavaScript.

## Overview

### The challenge

Users should be able to:

- View the optimal layout on mobile, tablet, and desktop screens.
- Navigate between the homepage and the location page.
- Explore the gallery's location using an interactive map.
- See hover and keyboard focus states for interactive elements.
- Navigate the website using a keyboard and assistive technologies.

### Screenshot

![Screenshot of the Art Gallery website](./screenshot.png)

### Links

- [Live site](https://yehudahason.github.io/art-gallery-website/index.html)
- [Frontend Mentor challenge](https://www.frontendmentor.io/challenges/art-gallery-website-yVdrZlxyA)

## My process

### Built with

- Semantic HTML5
- CSS custom properties
- Flexbox and CSS Grid
- Mobile-first responsive design
- Responsive images with the `picture` element
- Vanilla JavaScript
- [Leaflet](https://leafletjs.com/) and [OpenStreetMap](https://www.openstreetmap.org/)
- Node.js test runner, jsdom, Playwright, and axe-core

### Accessibility

- Semantic landmarks and a logical heading hierarchy.
- Descriptive alternative text for gallery images.
- Accessible names for navigation and social media links.
- Visible keyboard focus indicators and high-contrast mode support.
- Improved color contrast for interactive elements.
- Keyboard-accessible map controls and a skip-map link.
- A static map fallback when the interactive map is unavailable.

### What I learned

- Creating responsive layouts and art-directed images without a frontend framework.
- Improving keyboard navigation and screen reader support while preserving the original design.
- Using progressive enhancement to provide a usable map fallback.
- Writing regression tests for semantics, accessibility, and responsive behavior.

## Running locally

Clone the repository and open the project with a static development server.

```bash
git clone https://github.com/yehudahason/art-gallery-website.git
cd art-gallery-website
```

No build step or production dependencies are required.

## Testing

Install the development dependencies and run the DOM and map regression tests:

```bash
npm ci
npm test
```

Install Chromium and run the browser tests:

```bash
npx playwright install chromium
npm run test:browser
```

The browser suite checks responsive layouts, keyboard navigation, the static map fallback, and automated WCAG A/AA accessibility rules using axe-core. Tests use local project files and do not depend on external map or font services.

## Author

- GitHub - [Yehuda Hason](https://github.com/yehudahason)
- Frontend Mentor - [@yehudahason](https://www.frontendmentor.io/profile/yehudahason)
