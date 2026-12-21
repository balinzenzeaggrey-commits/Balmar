# Balmart iOS shell

This is the first native iOS wrapper for the existing Balmart website. It loads the production Cloudflare Workers URL in Apple's WKWebView and keeps the current website, Supabase backend and account flows as the single source of truth.

## Build

1. Install Xcode and XcodeGen.
2. From this directory run `xcodegen generate`.
3. Open `Balmart.xcodeproj` in Xcode, select the Balmart scheme and an iPhone simulator, then Build/Run.

The GitHub Actions workflow builds a simulator app without code signing and uploads it as an artifact.

## Important release requirements

The simulator artifact is not an installable iPhone IPA. Distribution to a physical iPhone, TestFlight or the App Store requires an Apple Developer account, signing certificates and provisioning profiles. Those credentials must be added securely to the build environment by the account owner; never commit them to this repository.

The website remains the source of app functionality. This wrapper does not magically complete unfinished marketplace backend features. The current database has the marketplace foundation, but production listings, identity verification, OTP and messaging still need end-to-end integration and testing.
