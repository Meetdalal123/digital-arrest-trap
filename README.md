# 48 Hours: The Digital Arrest Trap

A mobile-first, zero-bloat interactive web simulation built for a university presentation on **"Digital Arrest Scams: State Duty, Bank Liability and Compensation for Victims (Article 21)"**.

## Quick Start (Local / Offline Demo)
- Simply open `index.html` in any browser (or serve with `npx serve .`).
- Without Firebase keys, the app runs seamlessly in **Local Demo Mode** using `localStorage` + `BroadcastChannel` (open two tabs to see live leaderboard syncing between a phone-sized player tab and the Presenter View tab).
- Use **Clear Leaderboard** (behind the Presenter PIN and a confirmation prompt) inside Presenter View to reset.

## Live Classroom Sync (30+ Student Phones → Projector)
1. Create a free Firebase project at https://console.firebase.google.com/
2. Go to **Build → Realtime Database → Create Database**.
3. Register a Web App in **Project Settings** and copy the `firebaseConfig` object.
4. Paste your values into [`firebase-config.js`](firebase-config.js). (Optionally change `APP_ROOM_ID` for each class session.)
5. Deploy the static folder on GitHub Pages, Netlify Drop, Vercel, or Firebase Hosting, and generate a QR code for the live URL on your opening slide.

> **Performance note:** The Firebase v10 SDK is loaded dynamically *only* when real credentials are present in `firebase-config.js`. In local mode, zero external network requests are made.

### Recommended Realtime Database Rules
For a temporary classroom presentation session (change `APP_ROOM_ID` per class and delete the session node afterward):
```json
{
  "rules": {
    "sessions": {
      "$roomId": {
        "entries": {
          ".read": true,
          ".write": true,
          "$playerKey": {
            ".validate": "newData.hasChildren(['name', 'rollNo', 'score', 'balance'])"
          }
        },
        "active": {
          ".read": true,
          ".write": true
        },
        "events": {
          ".read": true,
          ".write": true
        }
      }
    }
  }
}
```
*(Lock down rules or delete the session node right after your presentation.)*

## Files
- `index.html` — All views (Entry, Game, End Screen, Presenter View) and round-specific takeover overlays.
- `styles.css` — Civic/judicial responsive design system, dark interrogation mode for Round 3 → 4, zero-spoiler option styling, and takeover animations.
- `firebase-config.js` — Firebase Realtime Database config placeholders & session room ID.
- `js/data.js` — All 7 escalation rounds, balanced options, micro-debrief cards, and presenter talking points.
- `js/sync.js` — Firebase live sync with seamless `localStorage` + `BroadcastChannel` fallback & class analytics.
- `js/app.js` — Core game loop, timers, speed/streak scoring, haptic & takeover effects, and leaderboard UI.
