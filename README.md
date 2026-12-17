# WellSpace - Student Wellness & Support Portal

A front-end prototype built for **Data Wrangling & Feature Engineering - LO4 Part B: Mini-Project (Software Solution Planning and Git Implementation)**.

WellSpace gives students one place to find wellbeing resources, academic support, a short breathing exercise, appointment booking and contact information.

**Live site:** _add your GitHub Pages link here_

## Features

| ID | Feature | Where |
|----|---------|-------|
| FR01 | Landing page with introduction, 3D rotating image cube and quick links | `index.html`, `js/main.js` |
| FR02 | Wellbeing resources shown as a masonry photo gallery | `js/resources.js` |
| FR03 | Search and category filter for resources (gallery re-arranges itself) | `js/resources.js` |
| FR04 | Academic support cards in a sticky horizontal-scroll gallery | `index.html`, `js/academic.js` |
| FR05 | 3-step appointment form with validation (You, Session, Review) | `js/appointments.js` |
| FR06 | Saved requests shown in "My requests" (browser localStorage) | `js/appointments.js` |
| FR07 | Contact details, urgent help and FAQ accordion | `index.html`, `js/main.js` |
| Extra | Calm Corner: 2 x 30 second breathing timer with rolling counter and interactive water ripples | `js/calm.js`, `js/water.js` |
| Extra | Dark / light mode switch (remembered between visits) | `js/main.js` |

## Built with

- **HTML** - page structure and content
- **CSS** - two themes (beach day / cinematic night), glass panels, 3D cube, responsive layout
- **JavaScript** - search, filter, form steps and validation, breathing timer, water simulation
- **GSAP + ScrollTrigger** - animations and the sticky horizontal scroll (saved in `js/vendor`)
- **Lucide icons** - only the icons used are included in `js/icons.js`

## Project structure

```
student-wellness-portal/
├── index.html
├── README.md
├── css/
│   └── style.css
├── js/
│   ├── vendor/            # GSAP and ScrollTrigger
│   ├── icons.js           # SVG icons
│   ├── main.js            # theme, navigation, hero, scroll effects, FAQ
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

1. Download or clone the repository.
2. Open `index.html` in a browser, or use the VS Code **Live Server** extension.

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
