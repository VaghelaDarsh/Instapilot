# InstaPilot AI - Run Guide

This project is a monorepo with:
- `client` (React + Vite)
- `server` (Express + MongoDB)

## 1) Prerequisites

Install these first:
- Node.js 20+ (Node 24 is confirmed working)
- npm 10+
- MongoDB (local service or MongoDB Atlas URI)

## 2) Install dependencies

From the repo root:

```powershell
cd d:\Instapilot
npm install
```

## 3) Configure environment variables

Create `server/.env` using `server/.env.example` as a template.

### Option A: PowerShell copy

```powershell
Copy-Item server/.env.example server/.env
```

### Option B: Manual create

Create `server/.env` with:

```env
MONGO_URI=mongodb://localhost:27017/instapilot
JWT_SECRET=replace_with_a_long_random_secret
JWT_REFRESH_SECRET=replace_with_a_different_long_random_secret
PORT=5000
OPENAI_API_KEY=
# Optional (defaults to http://localhost:5173)
CLIENT_URL=http://localhost:5173
```

Notes:
- `OPENAI_API_KEY` is optional. If missing, AI endpoints return mock responses.
- `CLIENT_URL` is optional for local dev.

## 4) Start the app (client + server together)

From the repo root:

```powershell
npm run dev
```

This runs both workspaces concurrently:
- Client: Vite dev server
- Server: Express API with nodemon

## 5) Open the app

- Frontend: http://localhost:5173
- Backend base API: http://localhost:5000/api/v1
- Health endpoint: http://localhost:5000/api/v1/health

## 6) Optional: run services separately

### Server only

```powershell
npm run dev -w server
```

### Client only

```powershell
npm run dev -w client
```

## 7) Build frontend

From root:

```powershell
npm run build
```

## 8) Common Windows fix (npm scripts blocked)

If you get PowerShell execution-policy errors for npm:

```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned -Force
```

Then close and reopen terminal, and run:

```powershell
npm -v
node -v
npm run dev
```

## 9) Quick sanity checklist

- MongoDB is running and `MONGO_URI` is correct.
- `server/.env` exists and has JWT secrets.
- Ports `5173` and `5000` are free.
- You started from the repo root (`d:\Instapilot`).

## 10) Dummy database for initial login

Use MongoDB database `instapilot` and collection `users`.

For login, backend checks these fields in `users`:
- `email` (string, lowercase)
- `passwordHash` (bcrypt hash, not plain password)

### Fastest option (recommended): create first user via API

Start app first (`npm run dev`), then run:

```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:5000/api/v1/auth/register -ContentType 'application/json' -Body '{"fullName":"Demo Owner","companyName":"Demo Co","email":"demo@instapilot.ai","password":"Demo@12345","role":"owner"}'
```

Now login in UI with:
- Email: `demo@instapilot.ai`
- Password: `Demo@12345`

This creates the row in MongoDB `instapilot.users` automatically.

### Most reliable option: run seed script (upsert user directly)

From repo root:

```powershell
cd d:\Instapilot\server
node scripts/seedDemoUser.mjs
```

This upserts the same demo user in `instapilot.users` with a valid bcrypt hash.

### Manual table/collection insert (MongoDB Compass or mongosh)

1. Open database: `instapilot`
2. Open collection: `users`
3. Insert a document like this (note: password must be bcrypt-hashed):

```json
{
	"fullName": "Demo Owner",
	"companyName": "Demo Co",
	"email": "demo@instapilot.ai",
	"passwordHash": "<paste_bcrypt_hash_here>",
	"role": "owner",
	"twoFactorEnabled": false,
	"createdAt": { "$date": "2026-01-01T00:00:00.000Z" }
}
```

If you want your own password, generate hash from repo root:

```powershell
node -e "const bcrypt=require('bcrypt'); bcrypt.hash('Demo@12345',12).then(h=>console.log(h));"
```

Then replace `passwordHash` with printed value.
