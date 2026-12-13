# Aura

Calm music player (Expo / React Native). Opens on the full-screen player; the Library holds 4 included tracks and your own audio files.

## Run
    npm install
    npx expo run:android   # or run:ios

## Publish + build on GitHub
    GITHUB_TOKEN=ghp_xxx ./scripts/publish.sh aura-player public

Creates the repo, pushes, and `.github/workflows/build-android.yml` builds a release APK
(Actions > run > Artifacts). Push a tag such as `v1.0.0` to also attach it to a Release.
Token needs `repo` + `workflow` scopes. The APK is debug-signed: fine for installing directly, not for Play Store.
