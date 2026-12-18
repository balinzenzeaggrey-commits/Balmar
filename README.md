# Balmart marketplace website

This is the clean, flat-file Balmart website package for the `Balmar` GitHub repository. The public brand is **Balmart**.

## Pages
- `index.html` — homepage
- `browse.html` — marketplace search and filters
- `product.html` — listing detail view
- `sell.html` — interactive seller application wizard; saves draft in the browser
- `login.html`, `dashboard.html`, `messages.html` — account and seller workspace screens
- `property.html`, `vehicles.html`, `services.html` — category pages
- `about.html`, `help.html` — information and support

## Important status
This package is a working front-end foundation with sample listings. It is not yet a production marketplace. Login, real listing creation, secure identity-document upload, application submission, OTP verification, SMSUG API calls, delivery webhooks, persistent database, live messaging, moderation and seller approval require a backend and service configuration. No SMSUG API key is included. Never put the SMSUG API key in browser JavaScript or public GitHub files.

## Deploy
The HTML files and `styles.css` / `app.js` are all in the repository root. For Cloudflare Pages, connect this GitHub repository and use the root directory `/`; no build command is required for this static version.

Sample listings are illustrative only. Replace them with real seller listings and authentic, licensed photography before public launch.
