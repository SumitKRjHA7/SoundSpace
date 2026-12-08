# SoundSpace

A neon-inspired personal music organizer built with React + Vite.

## Run locally

1. Install Node.js (18+ recommended).
2. Extract this folder and open a terminal inside it.
3. Run:

```bash
npm install
npm run dev
```

4. Open the local URL printed by Vite (usually http://localhost:5173).

## Features

- Discover dashboard with animated neon visual treatment
- Genre filters, artist directory, search and source filters
- Add and remove tracks; save liked tracks
- Create playlists and add tracks to the first playlist using the + action
- Persistent library using browser localStorage
- Store Spotify / YouTube / local source links and open them in their original service
- Responsive layout with a persistent player-style control bar

## About playback and multiple services

This starter stores and organizes links from multiple services. It does **not** stream Spotify or YouTube audio inside the app yet. Spotify playback requires Spotify OAuth and an eligible Spotify playback setup; YouTube playback should use the YouTube IFrame Player API and comply with its terms. For actual local-file playback, add a file input and HTMLAudioElement flow. Do not put API secrets in frontend code; use a backend for OAuth token exchange.

## Suggested next integration steps

- YouTube: use the official IFrame Player API for supported video playback.
- Spotify: implement Authorization Code with PKCE and use Spotify Web API within its current developer policies.
- Local audio: upload/select files in the browser and play them with an HTML audio element. Browser localStorage is not a durable media store, so use IndexedDB for larger files.
