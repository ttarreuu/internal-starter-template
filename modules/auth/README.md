# auth

**Purpose:** sign-in/sign-up/password reset behind an `AuthProvider` interface, plus shared auth schemas and safe redirects.

**Dependencies:** `@webscale/core`, `zod`. Adapter `supabase.ts`: `@supabase/ssr`, `@supabase/supabase-js` (peer).

**Public API**

| Export | From | Notes |
|---|---|---|
| `AuthProvider`, `AuthIdentity`, `EmailOtpType` | `auth` | interface feature code depends on |
| `signInSchema`, `signUpSchema`, `forgotPasswordSchema`, `resetPasswordSchema`, `passwordSchema` | `auth` | Zod, Indonesian messages |
| `safeRedirectPath(next, fallback)` | `auth` | only same-site relative paths, blocks open redirects |
| `createSupabaseAuth(config)` | `auth/supabase` | `AuthProvider` implementation |
| `createSupabaseServerClient(config)` | `auth/supabase` | raw client (used by Next.js `proxy.ts` for session refresh) |
| `toAuthAppError(error)` | `auth/supabase` | Supabase error codes → `AppError` with safe messages |

**Config:** `{ url, publishableKey, cookies: { getAll, setAll } }`. Use the publishable/anon key, never the service-role key.

**Usage (Next.js):** see `starters/web-application/src/lib/supabase.ts` (cookies wiring) and `src/proxy.ts` (session refresh).

```ts
const auth = await getAuthProvider();
const identity = await auth.getIdentity(); // verified via getClaims()
```

**Integration:** app profiles (role, active flag) live in the app database keyed by `identity.id`; see `starters/web-application/src/lib/auth.ts`. Another provider (Auth.js, Clerk, custom) = new file implementing `AuthProvider`.

**Testing:** `auth.test.ts` covers redirect safety, schemas and error mapping. The adapter itself is verified end-to-end against a Supabase project, not unit-tested.
