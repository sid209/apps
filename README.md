# Dreamers and Doers — Updates Feed

A lightweight, mobile-first **Twitter-style feed** for the Dreamers and Doers app suite, plus the list of all 17 free apps.

## Features

- **Feed of posts** (newest first) loaded from `posts.json` — post any release or development update you want
- Each post shows: avatar, author, handle, date, text (links auto-linkified), an optional type tag (**Release**, **Development**, **News**), an optional app chip linking to its Google Play page, and an optional "View on Google Play" link
- **Tabs**: All · Releases · Development · News
- **Our apps** section below the feed: 17 apps, one per row, with search + Filters (Apps / Games + type pills), all wrapping on screen
- Dark theme, orange accent `#FF8049`
- Desktop: 3-column Twitter layout (sidebar, feed, right rail). Mobile: single column with a fixed bottom nav (Feed, Releases, Dev, Apps)
- No build step, no external runtime dependencies

## Posting updates

Edit `posts.json` and add a post to the top of the `posts` array, then commit + push.

```json
{
  "posts": [
    {
      "text": "Just shipped a new update for Keyword Research — faster results and a cleaner layout.",
      "tag": "release",
      "app": "Keyword Research",
      "date": "2026-12-28T10:30:00",
      "link": "Keyword Research",
      "linkText": "View on Google Play"
    }
  ]
}
```

| Field | Required | Notes |
| --- | --- | --- |
| `text` | Yes | Post body. URLs inside become links. Line breaks are kept. |
| `tag` | No | `release` · `dev` · `news` (controls the badge and the tab it appears under in those tabs) |
| `app` | No | App name (matched against the 17 apps, case-insensitive, partial match ok). Shows a chip linking to its Play Store page. |
| `date` | No | ISO date/time, e.g. `2026-12-28T10:30:00`. Posts display in the order you write them, so put the newest first. |
| `link` | No | External URL, or an app name (or `"play"`-style link) to show a "View on Google Play" link under the post. |
| `linkText` | No | Label for the `link` (default: "View on Google Play"). |

If `posts` is empty, the page shows a "No posts yet" placeholder.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page markup |
| `style.css` | Styling and responsive layout |
| `script.js` | Feed rendering, tabs, apps search/filter |
| `posts.json` | **Your posts live here** |

> `app_links.txt` is kept locally as a reference for the Play Store links and is excluded from the public repo via `.gitignore`.

## Local preview

Serve the folder (needed for `posts.json` to load):

```bash
python -m http.server 8000
```

Then visit <http://localhost:8000>.

## Live site

<https://dreamersanddoersdevs.com/apps/>

Repository: <https://github.com/sid209/apps>
