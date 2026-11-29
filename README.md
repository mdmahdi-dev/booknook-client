# BookNook — client

Next.js 16 App Router front end for the BookNook online library, backed by the sibling Express API in `../booknook-server`.

Stack: Next.js 16 (App Router, `cacheComponents`), React 19, Tailwind v4, shadcn/ui **base-nova** (`@base-ui/react`), [Better Auth](https://www.better-auth.com) with the MongoDB adapter (email/password + Google OAuth), Swiper, Sonner.

See `AGENTS.md` for the full architecture map, feature inventory, and verification notes.

## Getting started

1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in your values:

   | Variable | Purpose |
   | --- | --- |
   | `MONGODB_URI`, `DB_NAME` | MongoDB connection used by Better Auth |
   | `BETTER_AUTH_URL` | Origin the app is opened on — **must match the browser URL**, default `http://localhost:3000` |
   | `BETTER_AUTH_SECRET` | 32+ char Better Auth secret (server-only) |
   | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google OAuth Web client (optional — without them the Google button returns a friendly "not configured" message) |
   | `NEXT_PUBLIC_API_URL` | Sibling Express API base URL (falls back to `http://localhost:5000`) |
   | `IMGBB_API_KEY` | Optional, book-cover uploads via `app/api/upload/route.ts` |

   `.env.local` is gitignored — never commit or print its values.

3. Start the sibling API (`../booknook-server`), then:

```bash
npm run dev
```

Open http://localhost:3000.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server (Turbopack) |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint 9 flat config |
| `npx next typegen && npx tsc --noEmit` | Typecheck (run typegen first; `.next/dev/types` is generated) |

There is no test runner configured — don't add `npm test`.

## Google OAuth

Everything lives in the **one** existing Better Auth instance, `lib/auth.ts`:

```ts
socialProviders: {
  google: {
    clientId: googleClientId,      // process.env.GOOGLE_CLIENT_ID (trimmed)
    clientSecret: googleClientSecret, // process.env.GOOGLE_CLIENT_SECRET
  },
},
```

The "Continue with Google" button (`components/auth/google-button.tsx`) calls:

```ts
authClient.signIn.social({ provider: "google", callbackURL, errorCallbackURL });
```

and Better Auth's client SDK performs the redirect to Google itself.

### Exact redirect URI

```
http://localhost:3000/api/auth/callback/google
```

It is derived from `BETTER_AUTH_URL` (`${BETTER_AUTH_URL}/api/auth/callback/google`) and must match Google Cloud Console **byte for byte** (no trailing slash, same scheme/port as the URL you open).

### Google Cloud Console setup

1. **APIs & Services → OAuth consent screen** — External (unless on Google Workspace), fill in the app name/support email, and add your Google account under **Test users** while the app stays in *Testing*.
2. **APIs & Services → Credentials → Create credentials → OAuth client ID → Web application**.
3. **Authorized JavaScript origins**: `http://localhost:3000`
4. **Authorized redirect URIs**: `http://localhost:3000/api/auth/callback/google`
5. Copy the Client ID and Client secret into `.env.local` as `GOOGLE_CLIENT_ID=` / `GOOGLE_CLIENT_SECRET=` (active lines, not comments), then **restart the dev server** — env files are read at startup.

### Troubleshooting

| Symptom | Cause / fix |
| --- | --- |
| "Google sign-in is not configured on this server…" | `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` missing from `.env.local`, commented out with `#`, or the server wasn't restarted after editing. |
| "Provider not found" (HTTP 404) | The provider is not registered — same cause as above; also check you're on the latest `lib/auth.ts`. |
| Google error page "redirect_uri_mismatch" | Console URI differs from `http://localhost:3000/api/auth/callback/google`, or `BETTER_AUTH_URL` doesn't match the origin you opened the app on. |
| Google error page "invalid_client" | Wrong/replaced Client ID or secret in `.env.local`. |
| "Google sign-in was cancelled." | The user declined consent (expected, handled via `errorCallbackURL`). |

Email/password sign-in and registration are independent of this setup and keep working regardless.

## Learn More

- [Next.js Documentation](https://nextjs.org/docs) — framework features and API.
- [Better Auth — Social / OAuth providers](https://www.better-auth.com/docs/authentication/social-signin)
- [Next.js GitHub repository](https://github.com/vercel/next.js) — contributions welcome.
