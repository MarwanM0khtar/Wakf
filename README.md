# Daily Tracker — المتابع اليومي

A personal tracker for daily awrad (أوراد), dhikr, habits, study tasks and one-off to-dos.
Plain **HTML + CSS + vanilla JavaScript** — no build step, no libraries, no account, no server.
Everything is stored in your browser (`localStorage`) and works fully **offline**.

## Features

- **Create anything**: title, note, free-form category, recurrence (Daily / Weekly on chosen days / One-time) and a numeric daily target.
- **Counters**: `+1`, `+10` (targets ≥ 30), `−`, and a one-tap quick-complete / undo.
- **Two statuses for every wird**: **Completed** (the check button, turns green) or **Not completed** (the "لم يتم الإنجاز" button).
- **Missed Wird tracking**: choosing *Not completed* opens a dialog asking why. A reason is required; it is saved with the wird and the date, and you can edit or undo it later.
- **Missed Wird History** (tab "الفائتة"): every missed wird with its Hijri date, name, status and reason — newest first.
- **Hijri date** (Umm al-Qura) next to the Gregorian date, and a fixed greeting: *صلِّ على النبي يا {your name}*.
- **Arabic & English**: full RTL layout, Arabic plural forms, Arabic-Indic digits. Default is Arabic; the `EN` / `ع` button switches and remembers your choice.
- **Automatic daily reset**: progress is stored per calendar day (local device date), so each new day starts fresh while history and streaks are kept.
- **Profile**: completion rate, streaks, 7-day chart, per-category breakdown, 12-week heatmap, day-by-day activity log.
- **Light / dark theme**: follows your OS with a manual toggle.
- **Backup**: export / import a JSON file from the Profile tab (includes missed-wird records).

## Project structure

```
index.html   Semantic markup (views, dialogs, icon sprite)
style.css    Design tokens (:root), monochrome + green states, light/dark, RTL-safe responsive layout
app.js       Translations, state, scheduling, counters, missed wirds, stats, rendering, events
README.md    This file
```

## Run locally (VS Code)

Open the folder in VS Code and open `index.html` in a browser (double-click works), or use the *Live Server* extension.
No install, no internet connection and no configuration are needed.

## Deploy to GitHub Pages (optional)

```bash
git init
git add .
git commit -m "Daily Tracker"
git branch -M main
git remote add origin https://github.com/<your-user>/<your-repo>.git
git push -u origin main
```

On GitHub: **Settings → Pages → Deploy from a branch → `main` / `(root)` → Save**.
Data still lives only in each visitor's own browser.

## How the data works

Stored in `localStorage` under `dailytracker.v1` (theme: `dailytracker.theme`, language: `dailytracker.lang`):

```js
{
  profile: { name, motto, createdAt },
  items:   [{ id, title, note, category, recur: 'daily'|'weekly'|'once', days: [0-6], target, createdAt, archivedAt, doneOn }],
  log:     { 'YYYY-MM-DD': { [itemId]: { c: count, t: target, n: title, g: category } } },
  missed:  { 'YYYY-MM-DD': { [itemId]: { reason, title, category, at } } }
}
```

- Dates are stored as Gregorian `YYYY-MM-DD` keys internally; the interface shows them as Hijri dates.
- `missed` is keyed by date, then by wird, so **a wird can have only one missed record per day**.
- Marking a wird as completed removes that day's missed record; marking a completed wird as *Not completed* clears that day's completion (the dialog warns first). Partial counter progress is kept.
- A missed record stores the wird's name, so the history stays readable even if you later rename or delete the wird.
- A "perfect day" = every item due that day was completed; the current streak counts consecutive perfect days (today never breaks it while in progress).
- One-time items stay on *Today* until completed, then count on the day they were finished.
- Deleting an item that has history keeps the history.

## Notes & limits

- **Hijri date:** uses the Umm al-Qura calendar from your browser. It can differ by a day from the moon-sighting date announced in your country.
  Set `HIJRI_OFFSET_DAYS` at the top of `app.js` to `-1` or `1` to correct it. The date changes at midnight, not at Maghrib.
- **Digits:** Arabic mode shows Arabic-Indic digits (٠١٢٣). For 0-9 digits, change `NUMBER_LOCALE.ar` at the top of `app.js` to `'ar-EG-u-nu-latn'`.
- Data is per browser and per device. Use **Export / Import** to move it. Clearing your browser's site data erases it, so export a backup now and then.
- Editing an item's recurrence or weekdays applies to its whole history in the stats; counts and targets already recorded are not changed.
