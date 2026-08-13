# Mirae Groups — Landing Page

A premium, portfolio-quality one-page landing page for **Mirae Groups**, a web development company.

Built with a sophisticated **lavender / violet / orchid** aesthetic — futuristic, elegant, and professional.

## Tech stack

- **HTML5** — semantic markup
- **CSS3** — custom design system with variables, glassmorphism, gradients, keyframe animations
- **Vanilla JavaScript** — no frameworks, no build step

Allowed external resources: Google Fonts (Inter + Space Grotesk) and Font Awesome 6.

## Features

- Sticky glassmorphic navbar with mobile hamburger menu + Services dropdown
- Animated abstract 3D hero visual (CSS orbs, rings, glass panels, floating chips, particles)
- Light / Dark mode toggle persisted in `localStorage`
- Feature cards with hover/tap disclosure panel ("Learn More")
- Services, About, Why Choose Us, animated Statistics (IntersectionObserver counters)
- Portfolio showcase, Testimonials, CTA, Contact (inline validation), Newsletter
- Premium footer, loading screen, scroll progress bar, back-to-top, cursor glow
- Scroll-reveal animations, card tilt, button ripple, smooth scrolling
- Fully responsive (1920 → 375px) and respects `prefers-reduced-motion`

## Run it

Just open `index.html` in a browser — no build or server required.

```bash
# optional: serve locally
python3 -m http.server 8000
# then visit http://localhost:8000
```

## File structure

```
landing-page/
├── index.html
├── style.css
├── script.js
├── assets/
│   ├── images/
│   └── icons/
└── README.md
```

## Notes

- The contact form and newsletter validate locally and **do not send email** (no backend).
- Brand name **Mirae Groups** is used consistently throughout.
