# Spec 06: API Bootstrap, Plugins, and Auth

**Source:** `api/src/server.ts`, `api/src/app.ts`, `api/src/plugins/`

## Requirements
- R1. The API is a **Fastify** server built in `app.ts` and started in `server.ts`. Sentry is set up in `instrument.ts`.
- R2. **Plugin registration order:**
  1. redirect-with-message
  2. security
  3. accepts
  4. error-handling
  5. runtime-metrics
  6. CORS
  7. cookies
  8. CSRF
  9. GrowthBook (feature flags)
  10. mailer
  11. Swagger (dev only)
  12. auth
  13. not-found
  14. Prisma
  15. bouncer
  16. service-bearer-auth
- R3. **Session:** a cookie named `jwt_access_token`. It holds a signed JWT wrapping an access token, and the cookie is httpOnly, secure and lasts 30 days. `fastify.authorize` decodes it and sets `req.user`.
- R4. The **bouncer** plugin adds the guards `send401IfNoUser`, `redirectIfNoUser` and `redirectIfSignedIn`.
- R5. **Route groups by auth level:**
  - *Protected + CSRF:* runs `authorize`, then `csrfProtection`, then `send401IfNoUser`. Covers challenge, donate, socrates, certificate, settings and user routes.
  - *Protected redirect:* runs `redirectIfNoUser`. Covers the setting-redirect routes.
  - *Optional auth, no CSRF:* e.g. user GET routes.
  - *Public:* auth, sign-out, email subscription, public user/cert lookups, status, deprecated endpoints, Stripe and PayPal.
  - *Service auth:* `/apps/classroom`, with a bearer token.
  - *Exam environment:* its own token-validated routes.
- R6. In development, `auth-dev.ts` provides a local login that skips Auth0. Production uses Auth0 (`auth0.ts`).
