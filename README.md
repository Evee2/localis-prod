# Localis

A premium local business directory for Peoria, Arizona — built with React on the frontend and a fully serverless AWS backend (Lambda, API Gateway, DynamoDB).

Live API: `https://51aze361ca.execute-api.us-east-1.amazonaws.com`

## Features

- Public directory of local businesses, filterable by category and city, with live search
- Individual business detail pages with contact info, services, and social links
- Admin dashboard for creating, editing, and deleting listings — fully gated behind authentication
- Custom token-based authentication built on Node's built-in `crypto` module (no external auth service or JWT library)
- Every write operation is independently verified server-side, not just gated in the UI

## Tech stack

**Frontend:** React 18, React Router 6, Vite, Tailwind CSS
**Backend:** AWS Lambda (Node.js 22, ES modules), API Gateway (HTTP API), DynamoDB
**Auth:** Custom HMAC-SHA256 signed tokens, timing-safe credential comparison

## Project structure

```
src/
  components/     Shared UI: Navbar, Footer, BusinessCard, FilterBar, etc.
  pages/          Route-level pages: Home, Listings, BusinessDetail, Dashboard, AdminLogin, BusinessForm
  services/       API client (services/api.js) — all requests to the live backend
  utils/          Client-side helpers: token storage, URL validation, business filtering
  data/           Static category list

lambda/
  auth/login.js           Login handler — verifies credentials, issues a signed token
  businesses/              CRUD handlers for GET/POST/PUT/DELETE on /businesses
  utils/auth.js            Token creation/verification, credential checking (shared across functions)
```

## Local development

```
npm install
npm run dev
```

The frontend talks directly to the live AWS API — no local backend or environment setup needed to run it.

## Authentication model

Admin routes (`/admin/dashboard`, `/admin/business/new`, `/admin/business/:id/edit`) are protected on the frontend via a route guard, and — more importantly — every write endpoint (`POST`, `PUT`, `DELETE` on `/businesses`) independently verifies a signed bearer token before touching the database. The frontend guard is a UX convenience; the backend check is the actual security boundary.

Tokens are HMAC-SHA256 signed, JWT-shaped (`header.payload.signature`, base64url-encoded), and expire after 12 hours. Credential and signature comparisons use `crypto.timingSafeEqual` to avoid timing side-channel attacks.

## Backend architecture

| Route | Lambda | Auth required |
|---|---|---|
| `GET /businesses` | `getBusinesses` | No |
| `POST /businesses` | `createBusiness` | Yes |
| `PUT /businesses/{id}` | `updateBusiness` | Yes |
| `DELETE /businesses/{id}` | `deleteBusiness` | Yes |
| `POST /auth/login` | `login` | No (issues the token) |

All business data lives in a single DynamoDB table (`LocalisBusinesses`). Every write uses parameterized DynamoDB commands — no string-built queries, no injection surface.

## Known tradeoffs

This is a single-admin portfolio project, so a few choices favor simplicity over what a larger production system would do:

- Admin credentials are stored as plaintext Lambda environment variables (compared with timing-safe equality), not hashed — reasonable for one admin account, not how a multi-user system should store credentials.
- The Lambda execution role currently has broader DynamoDB access than strictly required (scoped to the account, not just this table).
- No rate-limiting on the login endpoint; mitigated by a strong randomly-generated password.

See `Localis_Prod_Engagement_Summary.md` in this repo for the full history of how this project was audited, secured, and deployed.
