# Tracking Gear 2

## Use the web app

If you already use version 1, export a JSON copy in Settings before updating. Replace the files at the original address with the **contents** of web/. Keep the same browser, domain and folder path to retain LocalStorage. Reload twice online to update the offline cache. For a new GitHub Pages site, put the contents of web/ at the published root. No build step is required. See web/README.md.

For a quick local trial, open the separate Tracking-Gear-2.html in a modern browser. Local file storage and permission support vary. The hosted web app is recommended for daily use. Different browser profiles, paths and Android installations have independent storage. Transfer between them via Settings → Export JSON backup and Import JSON backup.

## What's new

- Home → Pomodoro. Start a 25-minute focus block, pause or resume. After each completed block start the suggested 5-minute break, or a 15-minute break after four sessions that day. The clock uses an absolute deadline. Reopening after a deadline records one finished session, never multiple unattended blocks.
- Habits → select a habit → Reminder. Set local time, save, then enable notifications in Settings. Only unfinished scheduled habits are eligible. The browser checks while running. Background throttling, sleep or closing the tab may prevent alerts. Use the Android project for OS scheduling. No push server is required.
- Statistics shows the latest 28 calendar days compared with the prior 28, perfect days, strongest weekday by completion rate, focus minutes, a scrollable annual chart and six badges. Tap dates to review or correct check-ins. Badges are calculated from current history, so removing a habit may change them.
- Settings offers six accents alongside light and dark mode.
- Settings → Save to cloud drive creates a manual plaintext JSON snapshot. Select a trusted drive app in the share sheet or a synced folder in the system picker. If unavailable, upload the exported file yourself. Check your drive for the saved file. No account credentials or continuous sync. Import replaces current records after confirmation. In-progress timers are cleared and reminders need permission again.

## Android

Keep android/ and web/ beside each other. The app bundles web/ directly. Open android/ in Android Studio with JDK 17, SDK 35 and Gradle 8.11.1. No Gradle wrapper or signing keys are included. With Gradle installed and ANDROID_HOME set, run from android/:

    gradle :app:assembleDebug

The debug APK is generated under app/build/outputs/apk/debug/. Install on Android 8+ with an updated system WebView. Open once, import your backup if needed, and enable notifications. Long-press the launcher home screen → Widgets → Gear • Today or Gear • Focus. The first shows completed/scheduled habits. The second shows minutes with a four-session progress bar. Tap to open the dashboard or timer. Android schedules inexact alarms for the next reminder, timer or midnight. Battery management can delay them. Force-stopping the app can prevent reminders until it is reopened.

## Verification

From this folder run node tests/check.cjs with Node 20+ to exercise app logic using simulated browser interfaces. No Node runtime is required for deployment. Check Android builds, permission prompts, alert timing after reboot, widget updates, document picker round trips and browser installation on your actual device before relying on them.
