# Simple HTML Promo Page

A lightweight, mobile-first promo page for the **Dreamers and Doers** app suite.

## Features

- **Play Store–style app page**: icon, name, developer, category, rating, install count, screenshots strip, ratings breakdown, a sample review, and a live tester progress bar
- Tapping any app switches the detail panel to that app and selects it in the list
- **Apps grouped by category** with a sticky, tappable filter bar plus search:
  - 🎯 SEO & Marketing (3)
  - 📈 Business & Market Data (2)
  - 🤖 AI & Productivity (3)
  - 🎮 Games (6)
  - 📚 Lifestyle (3)
- Single-column, compact app rows — one app per row, optimized for phones
- Fixed bottom navigation (Home / Games / Apps / Search / Feedback)
- Live "people online" counter with a pulsing indicator
- Per-app star rating (out of 5) and tester count
- Tester goal tracker (overall + per-app) with animated progress bars
- **Feedback column** with a mandatory 1-week minimum testing period before a tester can submit, plus an honesty confirmation checkbox
- Each "Install" button links directly to the app's Google Play Store listing
- No build step and no external runtime dependencies

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page markup |
| `style.css` | Styling and responsive layout |
| `script.js` | Live counter, ratings, tester counts |

> `app_links.txt` is kept locally as a reference for the Play Store links and is excluded from the public repo via `.gitignore`.

## Local preview

Open `index.html` in any browser, or serve it locally:

```bash
python -m http.server 8000
```

Then visit <http://localhost:8000>.

## Live site

<https://dreamersanddoersdevs.com/apps/>

Repository: <https://github.com/sid209/apps>
