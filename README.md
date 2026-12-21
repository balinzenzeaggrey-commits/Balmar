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

## Authentication foundation
The `login.html` page and `auth.js` use the Balmart Supabase project and provide:
- Email + password registration and sign-in.
- Phone number + password registration and sign-in (Ugandan local numbers are normalized to +256).
- Email confirmation and phone OTP verification flows.
- Google and Apple OAuth entry points.
- Email password reset and password update.
- A single Supabase identity shared by browser clients on Android and iPhone.

Before enabling this for customers, configure and test the providers in Supabase Authentication:
1. Confirm email/password sign-up and email confirmations, and set the production Site URL / redirect allow-list to the Balmart website URL.
2. Configure an SMS provider and its credentials for phone OTP; do not put SMS secrets in this repository.
3. Create Google OAuth credentials and configure the Google provider callback in Supabase.
4. Create an Apple Services ID / Sign in with Apple configuration and configure the Apple provider callback in Supabase.
5. Test email, phone, Google and Apple flows on Android and iPhone browsers and in the native wrappers.

Google and Apple buttons are wired in the client, but OAuth cannot succeed until the corresponding provider credentials are configured in Supabase. Phone verification likewise requires a working SMS provider. Phone password recovery is not yet implemented; email password recovery is available.

## Important status
This package remains a front-end foundation with sample listings, not a production marketplace. Real listing creation, secure identity-document upload, application submission, SMSUG delivery webhooks, persistent marketplace data, live messaging, moderation and seller approval still require further backend work. No SMSUG API key is included. Never put an SMSUG API key or Supabase secret/service-role key in browser JavaScript or public GitHub files.

## Deploy
The HTML files and `styles.css` / `app.js` are all in the repository root. For Cloudflare Pages, connect this GitHub repository and use the root directory `/`; no build command is required for this static version.

Sample listings are illustrative only. Replace them with real seller listings and authentic, licensed photography before public launch.
