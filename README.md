# RepoArch Boilerplate

MERN + TypeScript starter with a layered backend (routes → controllers → services → repositories, wired through interfaces) and a React + Vite + shadcn/ui frontend. Authentication and admin user management are included and hardened.

```
backend/   Express 5 · Mongoose 9 · zod · JWT (access + rotating refresh)
frontend/  React 19 · Vite · Tailwind · shadcn/ui · react-hook-form · axios
```

## Quick start

```bash
# backend
cd backend
cp .env.example .env          # fill in MONGO_URI and two different 32+ char secrets
npm install
SEED_ADMIN_EMAIL=you@example.com SEED_ADMIN_PASSWORD='Str0ngPass' npm run seed:admin
npm run dev                   # http://localhost:4000

# frontend
cd ../frontend
cp .env.example .env.local
npm install
npm run dev                   # http://localhost:5173
```

The API defaults to port **4000** (macOS uses 5000 for AirPlay).

| Backend script | |
|---|---|
| `npm run dev` | watch mode (tsx) |
| `npm run build` / `npm start` | compile to `dist/` (path aliases rewritten) and run |
| `npm run seed:admin` | create the first admin |
| `npm test` | security tests (`TEST_MONGO_URI=mongodb://127.0.0.1:27017/app_test npm test`) |
| `npm run lint` / `typecheck` | |

## Adding a module

1. `core/interface/models|repositories|services/` — interfaces
2. `models/` → `repositories/` (extend `BaseRepository`) → `services/` → `controllers/`
3. `validators/` — zod schemas (`.strict()`)
4. `routes/` — wire dependencies, then `authenticate`, `authorize(...roles)`, `validate({ body, params, query })`
5. Mount the router in `src/app.ts`

Roles live in `src/constants/roles.constant.ts`; edit them per project.

## Security model

**Authentication**
- Passwords: bcrypt (cost 12); 8–128 chars with a letter and a number.
- Access token: JWT, 15 min, HS256 pinned, issuer + audience checked. Frontend keeps it **in memory only**.
- Refresh token: JWT with unique `jti`, 7 days, in an `httpOnly; SameSite=Strict; Secure (prod)` cookie scoped to `/api/auth`. Stored **SHA-256 hashed**. Rotated on every refresh; replaying a rotated token after a 30 s grace window (two tabs refreshing together) revokes **all** the user's sessions.
- Account lockout: 5 wrong passwords → locked 15 min. Constant-time response for unknown emails (no user enumeration).
- Rate limits: 20 auth requests / 15 min / IP; 300 API requests / min / IP.
- `X-Requested-With` header required on cookie endpoints (CSRF guard on top of SameSite).

**Authorisation**
- Tokens carry only the user id. `authenticate` loads the user on every request, so **blocking a user or changing their role takes effect immediately**.
- Public registration is **off** by default (`ALLOW_PUBLIC_REGISTRATION`). When on, the role is never accepted from the client.
- Admin user management (`/api/users`): create, change role, block, reset password. Blocking, role or password change ends that user's sessions. Admins cannot block or demote themselves.

**Input & transport**
- zod validation on every request body; unknown fields rejected. Query parser set to `simple` (blocks `?a[$ne]=` operator injection).
- `helmet` security headers, CORS allow-list from env, 100 kb JSON limit, `x-powered-by` off, `Cache-Control: no-store` on API responses.
- Config validated at startup (missing/weak/identical secrets → refuses to start).
- Errors returned as `{ success: false, message, details? }`; internals hidden in production.
- Passwords and lockout fields are `select: false` and stripped from JSON.

**Repo hygiene**
- `.env` and `node_modules` are git-ignored; use `.env.example`.
