# WellSpace - Student Wellness & Support Portal

![Tests](https://github.com/armadilu/student-wellness-portal/actions/workflows/tests.yml/badge.svg)

A front-end prototype built for **Data Wrangling & Feature Engineering - LO4 Part B**, and improved in **LO5 Part B** with automated tests, documentation and continuous integration.

WellSpace gives students one place to find wellbeing resources, academic support, a short breathing exercise, appointment booking and contact information.

**Live site:** _add your GitHub Pages link here_

## Features

| ID | Feature | Where |
|----|---------|-------|
| FR01 | Landing page with introduction, 3D rotating image cube and quick links | `index.html`, `js/main.js` |
| FR02 | Wellbeing resources shown as a masonry photo gallery | `js/resources.js` |
| FR03 | Search and category filter for resources (gallery re-arranges itself) | `js/resources.js`, `js/validation.js` |
| FR04 | Academic support cards in a sticky horizontal-scroll gallery | `index.html`, `js/academic.js` |
| FR05 | 3-step appointment form with validation (You, Session, Review) | `js/appointments.js`, `js/validation.js` |
| FR06 | Saved requests shown in "My requests" (browser localStorage) | `js/appointments.js`, `js/validation.js` |
| FR07 | Contact details, urgent help and FAQ accordion | `index.html`, `js/main.js` |
| Extra | Calm Corner: 2 x 30 second breathing timer with rolling counter and interactive water ripples | `js/calm.js`, `js/water.js` |
| Extra | Dark / light mode switch (remembered between visits) | `js/main.js` |

## Built with

- **HTML** - page structure and content
- **CSS** - two themes (beach day / cinematic night), glass panels, 3D cube, responsive layout
- **JavaScript** - search, filter, form steps and validation, breathing timer, water simulation
- **GSAP + ScrollTrigger** - animations and the sticky horizontal scroll (saved in `js/vendor`)
- **Lucide icons** - only the icons used are included in `js/icons.js`
- **Jest** - automated unit tests (development only, not loaded by the website)
- **GitHub Actions** - runs the tests on every push

## Project structure

```
student-wellness-portal/
├── index.html
├── README.md
├── package.json           # test set-up (Jest)
├── docs/
│   └── USER_GUIDE.md      # how to use the site, for students
├── tests/
│   └── validation.test.js # 29 automated unit tests
├── .github/workflows/
│   └── tests.yml          # GitHub Actions workflow
├── css/
│   └── style.css
├── js/
│   ├── vendor/            # GSAP and ScrollTrigger
│   ├── icons.js           # SVG icons
│   ├── main.js            # theme, navigation, hero, scroll effects, FAQ
│   ├── validation.js      # form, search and storage rules (tested)
│   ├── resources.js       # resource data, masonry gallery, search and filter
│   ├── academic.js        # sticky horizontal gallery, glowing cards
│   ├── water.js           # interactive water ripples
│   ├── calm.js            # breathing timer and rolling counter
│   └── appointments.js    # 3-step form, validation, saved requests
└── assets/
    ├── video/             # hero, calm and sunset background videos (MP4)
    └── images/photos/     # optional: your own photos (see the note inside)
```

## How to run

1. Download or clone the repository:
   ```
   git clone https://github.com/armadilu/student-wellness-portal.git
   ```
2. Open `index.html` in a browser, or use the VS Code **Live Server** extension.

No installation is needed to use the website. For how to use each feature, see the [User Guide](docs/USER_GUIDE.md).

## Running the tests

The tests need [Node.js](https://nodejs.org) 18 or newer.

```
npm install
npm test
```

There are 29 unit tests for `js/validation.js`, grouped into normal, boundary and invalid-input cases. A GitHub Actions workflow (`.github/workflows/tests.yml`) runs them automatically on every push, and the badge at the top of this page shows the latest result.

## Technical notes

### How the code is organised

- **Presentation:** `index.html` and `css/style.css`.
- **Logic:** one JavaScript file per feature. They are loaded in order at the bottom of `index.html`, so `icons.js` and `validation.js` come before the files that use them.
- **Rules:** `js/validation.js` holds every check the site makes (form fields, dates, search matching, reading saved data). It has no links to the page itself, which is what makes it testable. In the browser it is available as `window.WellSpaceRules`. In Node it is loaded with `require()`.
- **Data:** the resources are a list at the top of `js/resources.js`. Appointment requests are saved in the browser's localStorage under the key `wellnessRequests`, and the theme under `wellspace-theme`.

### Form rules

| Field | Rule |
|---|---|
| Name | At least 2 letters. Letters from any language, spaces, hyphens, apostrophes and full stops are allowed. |
| Student ID | `S` followed by at least 3 digits, e.g. S1024 |
| Email | Must look like name@domain.ending |
| Service | Must be chosen from the list |
| Date | Today or later, at most 90 days ahead, and not a Friday or Saturday (services run Sunday to Thursday) |

### Adding a new resource

Add an object to the `resources` list in `js/resources.js` with `title`, `category` (mental, physical, financial or social), `description`, `info`, `keywords`, `image`, `icon` and `ratio`. The gallery, search and filter pick it up automatically.

## Accessibility and performance

- Respects the "reduce motion" setting: animations, the water effect and the rotating cube are turned off.
- Background GIFs were converted to MP4 (27 MB down to about 2 MB), and videos pause when they are off screen.
- The water simulation only runs while the Calm Corner is visible.
- Works on desktop and mobile. On phones the horizontal gallery becomes a swipeable row.

## Limitations

This is a front-end prototype. There is no back-end or database, so appointment requests are only saved in the student's own browser, and there is no real login.

## Credits

- UI ideas adapted from open-source React components (card navigation, masonry gallery, glowing edge card, animated stepper, rolling counter), rebuilt here in plain HTML, CSS and JavaScript.
- Photos: [Unsplash](https://unsplash.com) (free to use under the Unsplash licence), loaded from Unsplash's image server.
- Icons: [Lucide](https://lucide.dev) (ISC licence).
- Animation: [GSAP](https://gsap.com).

## Author

Aamina Khan
