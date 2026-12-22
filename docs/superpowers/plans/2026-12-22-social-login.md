# Social Login Implementation Plan

> Execute inline (superpowers:executing-plans).

**Goal:** LINE/Google sign-up and login on top of phone accounts.
**Spec:** docs/superpowers/specs/2026-12-22-social-login-design.md
**Constraints:** no new dependencies; CSP unchanged; no secrets in repo; Thai copy added to i18n/dict.json.
**Review focus:** abandoned pending link on a shared device; same identity linked twice; staff account; LINE in-app browser with Google; erased account leaving an identity behind.

## Task 1: server
`api/_lib/social.js` (providers, authorize URL, code exchange, ID token checks), `api/_lib/auth.js` (seal/unseal), `api/v1.js`
- GET auth/:provider/start[?mode=link], GET auth/:provider/callback
- GET auth/social/pending, POST auth/social/cancel
- auth/verify body.social links the pending identity
- POST me/line-consent {on}, DELETE me/social/:provider
- Test: tests/social.test.mjs (fake provider via `--import tests/helpers/fake-oauth.mjs`)

## Task 2: browser
`social.js`, `index.html`, `script.js`, `server-sync.js`, `profile.js`, `style.css`, `i18n/dict.json`

## Task 3: docs
`privacy.html`, `BACKEND.md` (env + console setup)
