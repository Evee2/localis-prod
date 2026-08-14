# Localis Prod — What We Did and How

A study reference covering the full pass on Localis Prod: the audit, the authentication system we built, the bugs we fixed, the AWS deployment, and the security review. Organized in the order it actually happened, with the reasoning behind each decision so it's useful for learning, not just a changelog.

---

## 1. Starting point: the audit

Before touching any code, we audited the existing project to understand what was real versus placeholder.

Findings:
- The frontend (`src/services/api.js`) correctly called a live API at `https://51aze361ca.execute-api.us-east-1.amazonaws.com` using `fetch()`.
- The `package.json` incorrectly listed `@aws-sdk/client-dynamodb` and `@aws-sdk/lib-dynamodb` as **frontend** dependencies. Those packages talk to DynamoDB directly and only belong in Lambda code — bundling them into the browser app was dead weight.
- The three write-side Lambda functions (`createBusiness`, `updateBusiness`, `deleteBusiness`) had **no authentication at all**. Anyone who found the API URL could create, edit, or delete listings.
- `AdminLogin.jsx` was a static form with no real submit handler — a placeholder.
- `App.jsx` had zero route guards on any `/admin/*` page. Visiting `/admin/dashboard` directly worked for anyone, authenticated or not.
- `src/data/businesses.js` held 8 fake demo businesses with 555 phone numbers, left over from before the real API existed.

**Lesson:** always separate "looks done" from "is done." The UI looked complete; the security model didn't exist yet.

---

## 2. Building real authentication

We built a lightweight, self-contained auth system rather than pulling in a library or a service like Cognito. Here's how it works and why.

### The signing scheme (`lambda/utils/auth.js`)

We built a JWT-*shaped* token using only Node's built-in `crypto` module — no npm package needed for Lambda:

- A token has three parts: `header.payload.signature`, base64url-encoded, same shape as a real JWT so it's easy to inspect on jwt.io while debugging.
- The payload holds `{ sub: username, iat: issued-at, exp: expires-at }`. Tokens are valid for 12 hours.
- The signature is `HMAC-SHA256(header + "." + payload, secret)`. Anyone without the secret can't forge a valid signature.
- Verifying a token means recomputing the expected signature and comparing it to the one on the token, then checking `exp` hasn't passed.

**Why timing-safe comparison matters:** we used `crypto.timingSafeEqual()` instead of `===` for comparing signatures and credentials. A normal string comparison exits early on the first mismatched character, so measuring how *long* a comparison takes can leak how many characters were correct — an attacker can exploit that timing difference to guess secrets one character at a time. `timingSafeEqual` always takes the same amount of time regardless of where the mismatch is.

### The login endpoint (`lambda/auth/login.js`)

Takes a username/password, checks them against `ADMIN_USERNAME`/`ADMIN_PASSWORD` environment variables (timing-safe comparison again), and if they match, issues a signed token using `JWT_SECRET`. Returns a generic "Incorrect username or password" on failure — deliberately not saying *which* field was wrong, so an attacker can't enumerate valid usernames.

### Protecting the write endpoints

`requireAuth(event, responseHeaders)` in `auth.js` became the first line of every write handler (`createBusiness`, `updateBusiness`, `deleteBusiness`). It pulls the `Authorization: Bearer <token>` header, verifies it, and returns a ready-made 401 response if it's missing, malformed, or expired.

### The frontend side

- `src/utils/auth.js` stores the token in `sessionStorage` (not `localStorage`) — it's cleared when the tab closes, which shrinks the window where a stolen token would still be useful.
- `isAuthenticated()` does a cheap client-side check (decode the payload, check `exp`) so the UI can redirect instantly without a network round trip. This is explicitly **not** the real security boundary — it's just for a responsive UI. The Lambda functions independently re-verify the signature on every write, so even if someone bypassed the frontend check entirely, the backend still enforces auth.
- `ProtectedRoute.jsx` wraps `/admin/dashboard`, `/admin/business/new`, and `/admin/business/:id/edit`, redirecting to `/admin/login` if there's no valid token, and remembering where the user was headed so they land back there after signing in.
- `AdminLogin.jsx` got a real controlled form wired to the login endpoint, with error display and a redirect-after-login flow.

**Lesson:** in any client/server system, the client-side check is convenience, the server-side check is security. Never trust a lock that only exists in the browser.

---

## 3. Bugs fixed during the first pass

- **Missing CORS header:** `createBusiness.js`'s CORS config didn't include `Authorization` in `Access-Control-Allow-Headers`, which would've made the browser block the auth header entirely.
- **No image fallback:** `BusinessCard.jsx` would show a broken image icon if `imageUrl` was empty or failed to load. Added an inline SVG placeholder and an `onError` handler.
- **No empty state:** `FeaturedBusinesses.jsx` rendered nothing if zero businesses were marked featured, instead of a friendly message.
- **Stale hardcoded filters:** `FilterBar.jsx` imported a fixed category/city list from the old fake-data file. Categories and cities are now derived live from whatever's actually in the database (`useMemo` in `Listings.jsx`), so filters never go stale.
- **Unauthenticated Dashboard:** `Dashboard.jsx` was a fully functional admin CRUD UI with no login wall, hitting the live delete endpoint. Fixed by the `ProtectedRoute` work above, plus added a sign-out button and a `window.confirm()` guard before delete.

One judgment call worth noting: I initially rewrote the site's Peoria-specific marketing copy ("Built for Peoria") to generic "Phoenix metro area" language, reasoning from live test data spanning multiple cities. I reversed that on my own after re-reading `WhyLocalis.jsx` and recognizing "Built for Peoria" is a deliberate positioning choice, not an oversight — the fix that stayed is dynamic filter derivation, not a copy rewrite.

---

## 4. Git history and delivery

Rather than starting a fresh git repo, we built on top of the project's real, pre-existing commit history so the timeline stays honest (no single giant "add everything" commit). Each concern got its own semantic commit message. The project was zipped and delivered with full `.git` history intact so it could be inspected, diffed, or pushed to GitHub later.

---

## 5. Deep QA pass (bugs/inconsistencies sweep)

You asked for a dedicated pass looking for anything that would hinder future development, plus a specific ask: make the navbar sticky.

**Sticky navbar, root cause:** the `<header>` already had `position: sticky` applied — it looked broken, but the actual bug was one level up. `App.jsx`'s outer wrapper div had `overflow-hidden` on it (used to clip three decorative background gradient layers). This is a well-known CSS gotcha: **any ancestor with `overflow: hidden/scroll/auto` breaks `position: sticky` for everything inside it**, whether or not real overflow is happening. Fix: moved `overflow-hidden` onto a dedicated wrapper containing *only* the decorative layers, so the header/main/footer are no longer inside an overflow-clipped ancestor.

**Anchor-link scroll offset:** once sticky actually worked, clicking "Categories" or "About" in the nav would scroll those section headings to the very top of the viewport — directly underneath the now-fixed header. Added `scroll-margin-top` to the `#categories` and `#about` sections so they land visibly below the header instead of behind it.

**A stat that no longer matched reality:** the homepage hero had a hardcoded "8+ trusted listings" badge from the old demo data. The live database has 4 real businesses. Rather than just changing the number, `Home.jsx` now fetches the actual count from the API and passes it down, with a generic fallback while loading — so it can never silently drift out of date again.

**Misleading self-serve links:** "Add a Business" (navbar) and "Submit a listing" (homepage CTA) both linked to `/admin/business/new`, which is now behind login. A public visitor clicking either would hit a login wall out of nowhere, implying self-service that doesn't exist. Removed both (Admin Login is already in the nav) and repointed the homepage CTA to "Browse the directory" instead.

---

## 6. AWS deployment

This is where we went from "code that's ready" to "infrastructure that's actually running it."

### Setting up access

Installed AWS CLI v2 on your Mac and confirmed you already had working IAM credentials configured (an access-key-based profile, not the newer browser SSO flow) — so no separate login step was needed, just verification via `aws sts get-caller-identity`.

### Discovering the real state of things

Before changing anything, we listed what was actually live:
- **Lambda functions that existed:** only `getBusinesses` and `createBusiness`. `updateBusiness` and `deleteBusiness` had code written locally but were **never deployed** — the live site could list and create businesses, but not edit or delete them.
- **API Gateway routes that existed:** `GET /businesses` and `POST /businesses` only.
- **CORS config:** allowed only the `content-type` header and `GET/POST/OPTIONS` methods — meaning even after deploying auth-aware Lambda code, the browser would've silently blocked the `Authorization` header from ever being sent.

### What we built

1. **Packaged each Lambda function** as `index.mjs` + `auth.mjs` (ES module extension, so Node doesn't need a bundled `package.json` to know it's using `import`/`export` syntax).
2. **Updated `createBusiness`** with the new auth-checking code, preserving its existing `BUSINESSES_TABLE_NAME` environment variable and adding `JWT_SECRET`.
3. **Created `updateBusiness` and `deleteBusiness`** as new functions (they'd never existed live), reusing the existing IAM execution role since it already had full DynamoDB access.
4. **Created `login`** as a new function with `JWT_SECRET`, `ADMIN_USERNAME`, and `ADMIN_PASSWORD` environment variables.
5. **Wired up three new API Gateway routes:** `PUT /businesses/{id}`, `DELETE /businesses/{id}`, `POST /auth/login`, each pointing at an `AWS_PROXY` Lambda integration matching the pattern the existing routes already used.
6. **Granted API Gateway permission to invoke each new function** (`aws lambda add-permission`) — a step that's easy to miss when wiring things up manually via CLI instead of the console, and causes confusing 500 errors if skipped.
7. **Fixed the CORS config** to allow the `authorization` header and `PUT`/`DELETE` methods.

### Verifying it actually worked

Ran a full end-to-end test against the live API: wrong password rejected (401), correct login issued a token (200), creating a business without a token was rejected (401), creating with a token succeeded (201), updating and deleting with a token both succeeded (200) — and the test record was deleted afterward so no junk data was left behind.

**Lesson:** "the code is correct" and "the infrastructure matches the code" are two different claims. We only confirmed the second one by actually listing what was live and testing against it, not by assuming the deploy would just work.

---

## 7. Security re-audit

After deployment, we went back through every file — frontend and Lambda — specifically hunting for anything exploitable.

**Fixed:** `business.socialLink` was rendered as a raw clickable link in two places on the business detail page with no validation. Only an authenticated admin can set that field, so this isn't exploitable by random visitors, but a `javascript:` URI stored in that field would execute on click if it were ever entered (e.g., a malicious link pasted into the admin form by mistake). Added `safeExternalUrl()`, which only allows `http`/`https` URLs through as clickable links — anything else renders as plain text.

**Confirmed solid (no changes needed):**
- No `dangerouslySetInnerHTML`, `eval`, or raw `innerHTML` anywhere — no path for injected HTML/script to run.
- Every DynamoDB write uses parameterized commands (`PutCommand`/`UpdateCommand`/`DeleteCommand`), not string-built queries — no injection risk.
- Every write endpoint independently re-verifies the token server-side, not just the frontend route guard.
- Timing-safe comparison used everywhere secrets are checked.
- No secrets anywhere in git history; `.gitignore` correctly excludes `.env` files.
- CORS allows any origin (`*`), which is safe here specifically because auth is a manually-attached Bearer token, not a cookie — there's no ambient credential for a malicious site to ride on (this is what makes cookie-based auth vulnerable to CSRF and token-based auth generally isn't).

**Known tradeoffs, not fixed (flagged for awareness):**
- The Lambda execution role has `AmazonDynamoDBFullAccess` — account-wide DynamoDB access, not scoped to just the `LocalisBusinesses` table. Pre-existing from before this engagement. Larger blast radius than necessary if a function were ever compromised.
- `ADMIN_PASSWORD` is stored as plain text in a Lambda environment variable and compared directly (timing-safe, but not hashed). Reasonable for a single-admin portfolio project; not how a multi-user production system would store credentials.
- No rate-limiting on the login endpoint. Not a real risk currently since the password is a random 16-character string, but worth knowing if it's ever changed to something guessable.

---

## Where things stand now

Live and working: public listing browsing, category/city filtering derived from real data, business detail pages, a real login system, and a fully authenticated admin dashboard that can create, edit, and delete listings — all enforced server-side, not just in the UI.

Admin login: username `evelyn`, password was generated for you during setup (`z5gTL7jJt8hdj2hx` — save this somewhere like a password manager, and know you can rotate it any time via `aws lambda update-function-configuration --function-name login`).

Git history: 12 real, semantically-organized commits, delivered as a zip with full `.git` history so you can push it to GitHub whenever you're ready.

Open, optional follow-up: scoping the IAM role down to just the `LocalisBusinesses` table instead of account-wide DynamoDB access.
