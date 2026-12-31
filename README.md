# CSMO Esports

Responsive esports community UI for desktop and mobile, with a FastAPI backend.

## Preview

Open `index.html` through Live Server or another local static server. On localhost the preview can be opened without an account; edits in that mode are saved only in the browser.

## Backend and Google sign-in

Google sign-in is verified by the backend; the browser never treats an unverified Google profile as authenticated.

1. In Google Cloud, open the OAuth Web client used by the app. Keep `https://mirohalife.github.io` in **Authorized JavaScript origins** and add `https://csmo-backend.onrender.com/auth/google/callback` to **Authorized redirect URIs**.
2. The frontend defaults to `https://csmo-backend.onrender.com`. Redeploy the current `backend/` code to that Render service; its existing OpenAPI currently describes the older Telegram-only API.
3. In Render, set the service root directory to `backend`, build command to `pip install -r requirements.txt`, and start command to `python init_db.py && uvicorn app:app --host 0.0.0.0 --port $PORT`.
4. Set `GOOGLE_CLIENT_ID`, `APP_ORIGINS=https://mirohalife.github.io`, `FRONTEND_URL=https://mirohalife.github.io/csmo/`, and `OWNER_GOOGLE_EMAIL` to the verified Google account that should receive the creator role. To test the hosted API from the local preview, also allow `http://localhost:4173` and `http://127.0.0.1:4173` in `APP_ORIGINS`. Keep `.env` private; never publish it.
5. Persist SQLite by attaching a Render disk mounted at `/var/data` and setting `DB_PATH=/var/data/csmo.db`. On first startup, `init_db.py` copies an existing `csmo.db` into that path if needed. Without persistent storage, Render can discard profiles and moderation data on restart or redeploy.
6. Choose **Sign in with Google** in the app. Sign-in uses Google's redirect flow: the API verifies the Google credential and returns the browser to the app. The API URL can still be overridden on the sign-in screen if needed; if changed, add its `/auth/google/callback` URL as an authorized redirect URI in Google Cloud too.

The configured owner email is the only way to grant the initial creator role. Moderation endpoints independently check server-side permissions. The console supports player search, temporary/permanent bans, unbans and medal awards; the creator can also assign moderator and admin roles. A creator can attach an HTTPS demo link to a match; the public demo search filters by team, date and map.

## Features

- Responsive layout: desktop sidebar and scrollable, visually hidden mobile navigation scrollbar.
- Team and player search, ratings, match status filters, map cards and demo search.
- Editable player profile: avatar, game nickname, in-game ID, country and fixed-size biography; copyable game ID and linked Telegram handle.
- Six medal assets, server-stored awards and role-protected moderation tools.
- Google OAuth redirect sign-in, verified by the API; optional Telegram Mini App data is verified server-side and linked to the Google profile.

## Data notes

The standalone frontend still contains clearly marked preview team/match content. Scores for upcoming fixtures remain `— : —` until recorded; the preview does not invent final scores. Demo search stays empty until a moderator adds a real match demo URL. The backend stores profiles, moderation actions, medals and demo links in SQLite; it does not host demo files.
