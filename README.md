# Dreamers and Doers — Updates Feed

A lightweight, mobile-first **Twitter-style feed** for the Dreamers and Doers app suite, with app info cards, day/night mode and replies.

## Features

- **Feed of posts** (newest first) loaded from `posts.json`
- **One post per app**: every app in `apps.json` gets its own post. If an app has no post in `posts.json` yet, one is generated automatically from `apps.json`.
- **App info card** inside each app post:
  - app name, category, content rating, “Free on Google Play”
  - full store description from Google Play, collapsed to a few lines with **Read more / Show less**
  - **Install on Google Play** and **App details** buttons
- **Day / night mode**: sun/moon button in the header; saved in `localStorage` (`dd-theme`) and applied before first paint (no flash)
- **Simulated live viewer count**: a slim bar at the top of the feed shows "X people online right now" (range 50–200) and drifts every few seconds like a real viewer counter — it's decorative, not real analytics
- **Replies**: tap the reply icon under a post to open the thread, type and send. Replies are saved in `localStorage` (`dd-feed-state`), so they persist on this device. Replies you add to `posts.json` with `"admin": true` show an **Admin** badge.
- **Likes** (saved locally) and **Share** (native share sheet / copy link)
- **Tabs**: News (all posts) · Releases
- Dark theme with orange accent `#FF8049`; light theme for day mode
- Desktop: 3-column layout. Mobile: single column with the tab filters (News · Releases) above the feed
- No build step, no external runtime dependencies

## Posting updates

Edit `posts.json` and add a post to the top of the `posts` array, then commit + push.

```json
{
  "posts": [
    {
      "id": "keyword-research-1",
      "text": "New on Google Play: Keyword Research — faster results and a cleaner layout.",
      "tag": "release",
      "app": "Open Youtube Keyword Tool",
      "date": "2026-12-28T10:30:00",
      "likes": 3,
      "retweets": 1,
      "replies": [
        { "text": "Thanks for the update!", "admin": true, "date": "2026-12-28T12:00:00" }
      ]
    }
  ]
}
```

| Field | Required | Notes |
| --- | --- | --- |
| `text` | Yes | Post body. URLs become links. Line breaks are kept. |
| `tag` | No | `release` · `news` (badge + tab). `dev` is still styled as a badge but has no tab of its own — show it in the News tab. |
| `app` | No | App name (case-insensitive, partial match ok) or package name. Shows the **app info card** from `apps.json`. |
| `pinned` | No | `true` floats the post to the top of the feed with a **Pinned** label. |
| `date` | No | ISO date/time. Put newest posts first. |
| `id` | No | Stable id, used to keep likes/replies on the right post. Auto-generated if omitted. |
| `likes`, `retweets` | No | Starting counts. |
| `replies` | No | List of replies. A plain string or `{ "text": "…" }` is shown as an **Admin** reply. `{ "name": "Sam", "text": "…", "date": "…" }` is shown as a normal reply. |

### App info (`apps.json`)

App info is pulled from the [Dreamers and Doers Google Play developer page](https://play.google.com/store/apps/developer?id=Dreamers+and+Doers) and stored in `apps.json`:

```json
{
  "apps": [
    {
      "name": "Open Youtube Keyword Tool",
      "pkg": "com.ytkeyword.research",
      "category": "Business",
      "rating": "50+",
      "desc": "Full store description…",
      "url": "https://play.google.com/store/apps/details?id=com.ytkeyword.research"
    }
  ]
}
```

`rating` is the Google Play content rating shown on the listing (e.g. `50+`, `10+`, `0+`). Edit `apps.json` to update any app’s info.

## Replies note

Replies typed on the page are stored in the visitor’s browser (`localStorage`), not on a server. To show official replies to everyone, add them to `posts.json` with `"admin": true`.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page markup |
| `style.css` | Styling, dark + light themes, responsive layout |
| `script.js` | Feed, app cards, day/night toggle, replies, likes, tabs |
| `apps.json` | App info for all 24 apps |
| `posts.json` | Posts and (optional) admin replies |

> `app_links.txt` is kept locally as a reference for the Play Store links and is excluded from the public repo via `.gitignore`.

## Local preview

Serve the folder (needed for `posts.json` / `apps.json` to load):

```bash
python -m http.server 8000
```

Then visit <http://localhost:8000>.

## Live site

<https://dreamersanddoersdevs.com/apps/>

Repository: <https://github.com/sid209/apps>
