# Balmart Android app

This is the official Android wrapper for the live Balmart buyer-and-seller marketplace.

- Website: https://balmar.balinzenzeaggrey.workers.dev
- Application ID: com.balmart.app
- Minimum Android version: Android 6.0 (API 23)
- APK output: app/build/outputs/apk/debug/app-debug.apk

The app opens the live marketplace, keeps same-site navigation inside the app,
supports browser storage for sign-in sessions, and opens the Android file picker
for seller product and identity-document uploads.

GitHub Actions builds an installable debug APK. A private release signing key
is required before publishing a production release on Google Play.
