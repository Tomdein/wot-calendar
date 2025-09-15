## app/static/event_types.json (optional, if you want to override defaults)
## admins.json
## Copy .env.example to .env and edit

## Notes & Usage

- **Run locally with Docker:**
  1. Fill `.env` from `.env.example` (set Discord values if you want messages).
  2. Put your admin nicks into `admins.json`.
  3. `docker compose up --build`
  4. API docs at `http://localhost:8000/docs`


- **Key constraints enforced:**
  - Only **admins** (from `admins.json`) can create/delete events.
  - **Max 1 event per day** (409 on conflict).
  - **Single-day** events only (model has one `day`).


- **Frontend expectations:**
  - Call `POST /setnick` with `{ "nick": "Alice" }` → returns `{ nick, isAdmin }`.
  - List events in a range: `GET /events?start=YYYY-MM-DD&end=YYYY-MM-DD`.
  - Create: `POST /events` with `{ day, time, type, nick }`.
  - Delete: `DELETE /events/{id}?nick=Alice`.


- **Discord linking:**
  - When enabled and posted to `/events/{event_id}/post_to_discord`, backend posts to webhook with `?wait=true`, captures message ID, and stores `discord_url` like `https://discord.com/channels/<guild>/<channel>/<message_id>`.