# Vilakku

A Tamil Hindu calendar for families abroad. iPhone app, built with Expo (SDK 58).

## Put it on your iPhone

GitHub's Mac machines build the app and send it to TestFlight on every push to `main`, the same way as Kan. You do not need a Mac or an Expo account.

One-time setup:

1. In App Store Connect: Apps, +, New App. Platform iOS, name Vilakku, bundle ID `ca.afflu.vilakku`, SKU `vilakku`. If the bundle ID is not listed, register it first at developer.apple.com under Identifiers, with App Groups turned on.
2. In this repository on GitHub: Settings, Secrets and variables, Actions. Add the same four secrets as `kan-reader`: `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8` and `APPLE_TEAM_ID`. The key needs Admin access.
3. Run the "iPhone app" workflow, then install the build from the TestFlight app.

## Look at it before that

    npm install
    npm run web

This opens the app in a browser. Widgets and reminders work only on an iPhone.

## Where things are

- `src/shared/engine.js`: sun, moon and Tamil dates for any city
- `src/shared/model.js`: the days kept after a death, and star birthdays
- `src/shared/data.js`: the words: festivals, steps, life ceremonies
- `src/logic.js`: puts those together, and plans the widget and reminders
- `src/screens.js`, `src/sheets.js`, `src/ui.js`: what you see
- `widgets/NextDay.js`: the home screen and lock screen widget

`npm test` checks the dates against published calendars.

## App Store

The listing text is in `docs/APP_STORE.md` and the privacy policy is in `docs/PRIVACY.md`.

## Not done yet

- Family details stay on one phone. Sharing between family members needs accounts and a server.
- Tamil text beyond festival names.
- Amma has not reviewed the customs.
