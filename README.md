# Simple HTML Promo Page

A lightweight, mobile-first promo page for the **Dreamers and Doers** app suite.

## Features

- **17 free apps** in a single-column list with search and filters (shown by default, collapsible via the Filters button):
  - Apps (11): SEO & Marketing (3), Business & Market Data (2), AI & Productivity (3), Lifestyle (3)
  - Games (6): Puzzle (3), Arcade (2), Casual (1)
- One app per row with name, developer, and a direct Google Play **Install** link
- **Review form** with:
  - App selection
  - Days-tested field with a mandatory **7-day minimum**
  - Star rating out of 5
  - Review text
  - Honesty confirmation checkbox
- Reviews are saved locally in `localStorage` under `app-promo-feedback`
- Text only — no images or emoji
- No build step and no external runtime dependencies

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page markup |
| `style.css` | Styling and responsive layout |
| `script.js` | Search/filter and review form logic |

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
