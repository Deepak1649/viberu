# VibeRu full-stack MVP

Dating demo (`vibe-connect`) paired with a production-oriented **Express + Prisma + PostgreSQL + Socket.IO** API (`server`).

## Prerequisites

- Node.js 22+
- PostgreSQL 16 (or Docker)

## 1. Database

From the repo root:

```bash
docker compose up -d postgres
```

Copy `.env.example` to `server/.env` and adjust `DATABASE_URL` if needed.

## 2. Backend

```bash
cd server
npm install
npx prisma migrate deploy
npx prisma db seed
npm run dev
```

API listens on **http://localhost:4000** (REST + Socket.IO on the same port).

Seed accounts (password `password123`): `demo@vibe.co`, `aria@vibe.co`, `kai@vibe.co`, `noor@vibe.co`. Aria and Kai share a mutual match with chat history.

## 3. Frontend

```bash
cd vibe-connect
cp ../.env.example .env
# Edit .env: set VITE_API_URL and VITE_SOCKET_URL to http://localhost:4000
npm install
npm run dev
```

Open **http://localhost:5173**.

## Architecture notes

- **Auth**: JWT Bearer tokens (sessionStorage); refresh-token and OAuth placeholders are straightforward additions.
- **Uploads**: Multer → storage adapter (`LocalStorageAdapter` default; `CloudinaryStorageAdapter` stub).
- **Matching**: Modular compatibility scoring in `server/src/modules/compatibility`; persisted `Match` rows on mutual likes.
- **Chat**: Messages stored in PostgreSQL; Socket.IO broadcasts `message_new` and `typing` events.

## Docker

Only PostgreSQL is containerized by default. To dockerize the Node apps later, add Dockerfiles under `server/` and `vibe-connect/` and extend `docker-compose.yml`.
