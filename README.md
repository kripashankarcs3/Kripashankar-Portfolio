# Kripashankar Yadav — Portfolio

Personal portfolio: apps, AI agents and cloud/DevOps work.

Plain HTML, CSS and JavaScript. No build step and no dependencies to install.
The smooth-scroll library (Lenis) and the fonts load from a CDN.

## Structure

```
.
├── index.html            # the whole page
└── assets/
    ├── css/style.css     # styles: light and dark themes, layout, animations
    ├── js/app.js         # interactions: theme, nav, reveals, text effects, form
    └── img/              # images (profile photo)
```

## Run locally

Any static server works:

```bash
python -m http.server 8765
```

Then open http://localhost:8765.

## Updating styles or scripts

`index.html` links the CSS and JS with a version query (`style.css?v=29`).
After editing either file, raise the number so browsers load the new copy instead of a cached one.

## Deploy

Upload the folder as it is to any static host, such as Vercel, Netlify or GitHub Pages.

## License

© 2026 Kripashankar Yadav. All rights reserved. The code, design, text and images may not be copied or reused without permission. See [LICENSE](LICENSE).
