# Foodies

Foodies is a meal discovery app based on the CSC480 project report. It supports searchable food listings, budget and preference recommendations, a documented recommendation fallback sequence, food details, favorites, Surprise Me, and food catalog administration.

## Run locally

```bash
npm install
npm run dev
```

The app stores its local development catalog and accounts in `data/foodies.json`, created on first run with sample food records. The API is implemented as Next.js Route Handlers under `app/api`.

## MySQL schema

The report specifies MySQL. The app uses `mysql2` and switches to MySQL when `MYSQL_HOST` or `DATABASE_URL` is configured; otherwise it uses the local JSON adapter. Copy `.env.example` to `.env.local`, set the MySQL credentials and an `ADMIN_EMAIL`, create the database, and apply `database/schema.sql`. The first catalog request seeds the sample menu in MySQL. The admin email is promoted to the administrator role; other new accounts are regular users. For a hosted database that requires TLS, use the `MYSQL_HOST` variables and set `MYSQL_SSL=true`; provide its CA PEM as `MYSQL_SSL_CA` when required. Never commit `.env.local` or expose database credentials in client code.

## API

- `GET /api/foods` — list food records
- `POST /api/foods` — create a food record
- `PUT /api/foods` — update a food record
- `DELETE /api/foods` — remove a food record by `id`
- `GET /api/recommend?budget=200&category=Thai&meal=Lunch&spice=Mild` — recommend matching food, with fallbacks that relax spice, then meal, then category
- `GET /api/favorites`, `POST /api/favorites`, `DELETE /api/favorites` — list, save, and remove favorite food IDs

Login and account creation use scrypt password hashes and HTTP-only session cookies. Catalog create/update/delete routes require the account matching `ADMIN_EMAIL`. Favorites are user-specific. For production, configure HTTPS and rotate the session secret/credentials according to your deployment practices.
