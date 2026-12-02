# Pocket Gallery

A mobile app for exploring the open collection of the Cleveland Museum of Art.
Search artworks, look at the pictures big, read about the works and save your favourites.
Built with React Native and Expo for the UI Programming course (Savonia, autumn 2026).

**Expo SDK version: 58** (`expo ~58.1.1`, React Native 0.88). Works in Expo Go for SDK 58.

## How to run the app

You need Node.js 22.13 or newer (or 24.3+) and the Expo Go app (SDK 58) on your phone.

```bash
git clone <this repository>
cd pocket-gallery
npm install
npx expo start
```

Scan the QR code with Expo Go (Android) or the camera (iPhone, signed in to the same Expo account
as `npx expo login`). If the phone cannot reach the computer over Wi-Fi, use USB on Android:

```bash
adb reverse tcp:8081 tcp:8081
npx expo start --localhost --android
```

The phone needs internet for searching. Saved works also open without internet.

### Browser (only for quick layout tests)

`npx expo start --web` also runs the app in Chrome, Edge or Firefox (`metro.config.js` adds the
headers the database needs, as in lesson 8). The museum's single-artwork address does not send a
CORS header, so in a browser a work that is not saved may not open. On a phone this is not a problem.

## Features

- **Search** the collection (works with a picture and a CC0 licence), 20 results at a time, "Show 20 more".
- **Detail** screen with a big picture and all facts the museum has. Missing facts are not shown.
- **Comfort view** (for Raili): tap the picture to see it full screen with a big Close button.
- **Save and remove** with an Undo bar. Saved works and their pictures are stored on the phone
  (SQLite with Drizzle) and open without a network.
- **Settings**: High contrast and Data saver (pictures in the result list load only when tapped).
  Both are saved in the database.
- **Continue** (for Mikko): after a restart the app opens at the last search.
- Loading, empty, error and success states everywhere, with a way to recover.

## Code structure

```
src/
  app/          screens (Expo Router: every file is a screen) – no fetch, no SQL
    (tabs)/     Search (index.tsx), Saved, Settings
    artwork/    [id].tsx – detail screen
  components/   reusable UI pieces (ArtworkRow, AppButton, StateView, UndoBar, ComfortView …)
  hooks/        state and logic for the screens (useArtworkSearch, useArtwork, useSaved, useSettings)
  api/          museum.ts – the only file that talks to the museum API
  db/           schema.ts, client.ts, saved.ts, settings.ts – SQLite with Drizzle
  theme/        theme.ts – colours, text sizes and spacing (normal and high contrast)
  utils/        plain-language error messages, local copies of saved pictures
design/         sketches made before the screen code
```

The pattern is MVVM: `api` and `db` are the model, the hooks are the view models and the screens
and components are the view.

## Data source

Artworks and pictures: [Cleveland Museum of Art Open Access API](https://openaccess-api.clevelandart.org)
(CC0). No API key is needed.
