# Todo List Android App

Todo List is an Android app packaged with Capacitor. The UI is built with Next.js, exported as static files, and synced into the native Android project.

## Features

- Add tasks
- Edit tasks
- Mark tasks as done or undone
- Delete one task or an entire recurring series
- Set an optional due date
- Repeat tasks daily, weekly, monthly, yearly, or by custom interval
- Switch between list and calendar views
- Store task data locally on the device

## Product Direction

- Primary platform: Android
- In-app language: English
- Phone-first layout
- Minimal interface focused on task actions

## Stack

- Next.js static export
- React and TypeScript
- Tailwind CSS
- Capacitor Android
- react-calendar
- react-datepicker
- date-fns

## Requirements

- Node.js and npm
- JDK 11 or newer
- Android Studio
- Android SDK
- ADB for USB install

## Install

```bash
npm install
```

## Android Build Flow

```bash
npm run build
npx cap sync android
npx cap open android
```

This builds the app into `out/`, copies it into `android/app/src/main/assets/public`, and opens the Android project.

## Build APK In Android Studio

1. Wait for Gradle sync to finish.
2. Open Build > Build Bundle(s) / APK(s) > Build APK(s).
3. Use the APK at `android/app/build/outputs/apk/debug/app-debug.apk`.

## Current Release Artifact

The project currently contains this generated release build artifact:

- `release/app-release-unsigned.apk`

This file is a release APK, but it is not signed yet.

Important:
The unsigned APK is stored in the repository for testing and inspection, but it is not the final signed package for production distribution.

For this experimental repository, the unsigned APK is committed to the repo so it can be downloaded directly from GitHub.

## GitHub Download

Current repository:

- `https://github.com/stoner-lab/todolist-android-app`

Current APK file in the repository:

- `release/app-release-unsigned.apk`

Direct file URL:

- `https://raw.githubusercontent.com/stoner-lab/todolist-android-app/main/release/app-release-unsigned.apk`

Note:
This file is unsigned. Keep it for testing or archival purposes. If you want a user-ready APK, generate and publish a signed release build.

## Signed APK Placeholder

Use this section when you have a signed APK hosted for users to download directly.

- Current local release artifact: `release/app-release-unsigned.apk`
- Signed APK placeholder path: `release/app-release.apk`
- APK download URL placeholder: `https://your-domain.example/downloads/app-release.apk`
- Replace the placeholder values above after signing the APK and uploading it to a public location.

For now, experimental users can download the unsigned file directly from the repository release folder.

## Install APK Over USB

1. Enable Developer Options on the phone.
2. Enable USB debugging.
3. Connect the device with USB.
4. Accept the debugging prompt on the phone.
5. Run:

```bash
adb devices
adb install android/app/build/outputs/apk/debug/app-debug.apk
```

If the app is already installed, use:

```bash
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
```

## Update Workflow

Whenever the app UI or task logic changes:

```bash
npm run build
npx cap sync android
```

Then rebuild or rerun from Android Studio.

## Troubleshooting

### Missing `capacitor.settings.gradle`

If Android Studio reports that `android/capacitor.settings.gradle` is missing:

```bash
Remove-Item -Recurse -Force android
npx cap add android
npm run build
npx cap sync android
```

Then reopen the Android project.

### Unsupported `proguard-android.txt`

If Gradle reports that `getDefaultProguardFile('proguard-android.txt')` is unsupported, make sure `android/app/build.gradle` uses:

```gradle
proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
```

## Notes

- Android uses the exported `out/` folder as the app content.
- Local task data is stored in WebView storage on the device.
