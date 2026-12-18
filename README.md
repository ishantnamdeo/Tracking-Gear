# Tracking Gear 2

A static habit tracker with no build step or server-side code. Inter is bundled under the SIL Open Font License.

## GitHub Pages

1. Extract the archive. Commit its contents to the root of a repository, keeping index.html at the top level and icons/ intact.
2. In repository Settings → Pages, choose Deploy from a branch, select main and / (root), and save.
3. Open the published HTTPS URL online once. On Android use the browser's Install app or Add to Home screen option. On iPhone use Safari → Share → Add to Home Screen.

For local testing, run python3 -m http.server 8000 inside the extracted folder if Python is available. Open http://localhost:8000/ in the same device's browser. Direct file opening does not support service workers. Increase the cache version in service-worker.js when updating assets.

## Daily use

Five editable habits start today with zero completions. Reset in Settings to start empty. Tap a row on Home to toggle it. Use the arrows for other weeks or tap a day in Statistics. Future dates are disabled. Use Habits to review streaks, edit or delete. Schedule edits take effect tomorrow. A missed scheduled day resets the current streak once that day ends. Off days are ignored. Statistics include today, and best habit uses rounded all-time completion percentage.

Data belongs to the browser and site path. It can be lost when site data is cleared or storage is evicted. Export JSON regularly. Import replaces the current list and preferences. Keep backups private. Avoid simultaneous edits in multiple tabs.

## Browser acceptance checks

- At 320 and 390 pixels wide, scroll the week and confirm the last habit is reachable above navigation.
- Create a weekday habit, change its icon and color, and check the schedule tomorrow. Toggle a past scheduled day and inspect the chart.
- Reload after changing the theme and name. Export, reset, and import the backup. Verify the original records return.
- After the service worker activates, enable offline mode, reload and record a completion. Reopen to check persistence.

## Version 2 shortcuts

Expand Pomodoro on Home to start focus or break intervals. Add reminder times in Habits and enable notifications under Settings. The browser app must remain running for reminders. Save to cloud drive opens the device share sheet, file picker or a fallback download. Pick your own cloud destination. Exported backups are plain JSON. Restore requires enabling alerts again and resets running timers. Android widgets require installing the Android build from the full project.
