# Balmart Android app

This Android app wraps the live Balmart marketplace in an Android WebView.

- Website: https://balmart.balinzenzeaggrey.workers.dev
- Application ID: com.balmart.app
- Minimum Android version: Android 6.0 (API 23)
- Build output: app/build/outputs/apk/debug/app-debug.apk

The GitHub Actions workflow builds a debug APK and uploads it as the
`Balmart-Android-APK` artifact. This debug APK can be installed for testing;
a release build signed with a private Android signing key is required for
Google Play distribution.

The CI workflow installs the Android SDK platform and build-tools directly
with sdkmanager before running the Gradle build.

Build branch: android-app-foundation.


Launcher icon resources are included under app/src/main/res; rebuild after all icon resources are committed.
