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

## APK Types

This project can produce three different APK variants:

### Debug APK

- Path: `android/app/build/outputs/apk/debug/app-debug.apk`
- Purpose: local development and quick USB testing
- Install command:

```bash
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
```

### Unsigned Release APK

- Path: `release/app-release-unsigned.apk`
- Purpose: testing and archival only
- Note: this file is not the final distributable APK

### Signed Release APK

- Path: `release/app-release.apk`
- Purpose: the main APK to share and install directly on devices
- Status: signed and ready for direct installation testing

## Build APK In Android Studio

1. Wait for Gradle sync to finish.
2. Open Build > Build Bundle(s) / APK(s) > Build APK(s).
3. Use the APK type you need from the paths above.

## Current Release Artifact

The project currently contains these generated release build artifacts:

- `release/app-release.apk`
- `release/app-release-unsigned.apk`

`release/app-release.apk` is the signed release APK.

`release/app-release-unsigned.apk` is the unsigned build kept for testing and inspection.

Important:
The signed APK is the correct file to share for direct installation.

For this experimental repository, both APK files are committed to the repo so they can be downloaded directly from GitHub.

## GitHub Download

Current repository:

- `https://github.com/stoner-lab/todolist-android-app`

Current APK file in the repository:

- `release/app-release.apk`

Direct file URL:

- `https://raw.githubusercontent.com/stoner-lab/todolist-android-app/main/release/app-release.apk`

Note:
This file is signed and intended for direct installation testing.

## Install Signed APK On A Phone

### Method 1: Download And Install Directly On The Phone

1. Open this file URL on the phone:

- `https://raw.githubusercontent.com/stoner-lab/todolist-android-app/main/release/app-release.apk`

2. Download the APK.
3. If Android blocks the install, allow installs from the browser or file manager you used.
4. Open the downloaded APK and install it.

### Method 2: Install Over USB With ADB

1. Enable Developer Options on the phone.
2. Enable USB debugging.
3. Connect the device with USB.
4. Accept the debugging prompt on the phone.
5. Run:

```bash
adb devices
adb install -r release/app-release.apk
```

## Signed APK

Use this section for the current signed APK that can be shared directly.

- Current local signed artifact: `release/app-release.apk`
- Current local unsigned artifact: `release/app-release-unsigned.apk`
- Signed APK download URL: `https://raw.githubusercontent.com/stoner-lab/todolist-android-app/main/release/app-release.apk`

For now, users can download the signed file directly from the repository release folder.

## Install Debug APK Over USB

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
