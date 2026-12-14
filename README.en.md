<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="icons/logo-dark.png">
  <img src="icons/logo.png" width="280" alt="RUNN">
</picture>

### A running log for every runner

Log a run in seconds, follow a training plan that fits you, and see exactly how far you have come.<br>
Running, walking and cycling all go in one log. No account needed: your data stays on your device.

<h3>
  <a href="https://www.runn.io.vn">🏃 Open the app → www.runn.io.vn</a>
</h3>

![PWA](https://img.shields.io/badge/PWA-installable-0E2551?style=for-the-badge)
![Offline](https://img.shields.io/badge/offline-yes-1366D6?style=for-the-badge)
![No build](https://img.shields.io/badge/build-none-FF7C1D?style=for-the-badge)
![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-5B5BD6?style=for-the-badge)
![Vercel](https://img.shields.io/badge/deploy-Vercel-111111?style=for-the-badge)

<a href="README.md">🇻🇳 Tiếng Việt</a> · <b>🇬🇧 English</b>

<b><a href="#-highlights">Highlights</a></b> ·
<b><a href="#-getting-started">Getting started</a></b> ·
<b><a href="#-features">Features</a></b> ·
<b><a href="#-how-the-numbers-are-calculated">How it calculates</a></b> ·
<b><a href="#-privacy-and-data">Privacy</a></b> ·
<b><a href="#-for-developers">Developers</a></b>

</div>

<br>

> [!NOTE]
> The app's interface is available in **Vietnamese and English**: you pick one the first time you open it, and can switch in **Settings → Appearance**. This README quotes the on-screen labels in Vietnamese with the English label in brackets, for example **Nhập nhanh** (Quick log). Everything is translated, including training plans and push notifications; only what you type yourself (notes, shoe and race names) stays as written.

<table>
  <tr>
    <td align="center" width="25%"><img src="docs/screenshots/home.png" width="190" alt="Home"><br><sub><b>Home</b> · today's session</sub></td>
    <td align="center" width="25%"><img src="docs/screenshots/plan.png" width="190" alt="Training plan"><br><sub><b>Plan</b> · a 12-week block</sub></td>
    <td align="center" width="25%"><img src="docs/screenshots/log.png" width="190" alt="Quick log for a bike ride"><br><sub><b>Quick log</b> · type 2 numbers, done</sub></td>
    <td align="center" width="25%"><img src="docs/screenshots/stats.png" width="190" alt="Stats, Overview"><br><sub><b>Stats</b> · this week</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/stats-menu.png" width="190" alt="Stats section menu"><br><sub><b>11 stats sections</b> · one menu</sub></td>
    <td align="center"><img src="docs/screenshots/bike.png" width="190" alt="This week's cycling goal"><br><sub><b>Cycling</b> · weekly goal</sub></td>
    <td align="center"><img src="docs/screenshots/bike-dark.png" width="190" alt="12-week cycling chart, dark theme"><br><sub><b>Cycling</b> · 12 weeks, hit or miss</sub></td>
    <td align="center"><img src="docs/screenshots/load.png" width="190" alt="Training load"><br><sub><b>Training load</b> · don't ramp up too fast</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/fitness.png" width="190" alt="Fitness over time"><br><sub><b>Fitness</b> · when you'll hit your goal</sub></td>
    <td align="center"><img src="docs/screenshots/pace-dark.png" width="190" alt="Pace trend, dark theme"><br><sub><b>Pace</b> · cool-weather equivalent</sub></td>
    <td align="center"><img src="docs/screenshots/home-dark.png" width="190" alt="Home, dark theme"><br><sub><b>Dark theme</b></sub></td>
    <td align="center" valign="middle">
      <h3>🏃 🚶 🚴</h3>
      <sub>Run, walk and ride<br>in one log, each sport<br>counted where it belongs</sub>
    </td>
  </tr>
</table>

> [!TIP]
> **What's new**
> - 🚴 **Cycling** is now a sport of its own: log it by **speed in km/h**, with a **separate weekly km goal**, a progress ring and a 12-week chart coloured by goal hit / missed. Cycling km never count toward running km, but they do keep your day streak alive.
> - 📊 **Tidier stats**: one section at a time, picked from a dropdown grouped into 4 categories, with previous / next buttons.

---

## ✨ Highlights

<table>
  <tr>
    <td width="50%" valign="top">
      <h4>📍 Know what to run today</h4>
      Home shows today's session, the pace to run it at and your progress for the week. Back from the run, tap <b>Đánh dấu đã chạy</b> (Mark as done) and that's it.
    </td>
    <td width="50%" valign="top">
      <h4>🗓️ A plan that fits you</h4>
      Pick one of 5 levels, from beginner to competitive, or enter a goal time and the app <b>generates a plan for you</b> from your last 4 weeks of running.
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h4>🔄 Self-adjusting plan</h4>
      Sick, busy, or improving faster than expected: the app suggests cutting volume or adjusting paces, and tells you why.
    </td>
    <td valign="top">
      <h4>⚡ Log a run in seconds</h4>
      Enter any 2 of distance / pace / time. Or take a Strava screenshot and let AI read it, even a whole batch at once.
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h4>📈 See whether you're improving</h4>
      A weekly fitness line, 5K / 10K / Half / Full predictions, and an estimated date you'll reach your goal for the next race.
    </td>
    <td valign="top">
      <h4>🛡️ Train more safely</h4>
      Training load compares this week with the previous 4 to warn you when you ramp up too fast, plus your easy-running share against the 80/20 rule.
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h4>🌡️ Fair to the weather</h4>
      Each run is tagged with temperature and humidity, and its pace converted to a cool-weather equivalent, so summer heat doesn't hide real progress.
    </td>
    <td valign="top">
      <h4>🚴 Cycling has its own place</h4>
      Log rides in km/h, set a separate weekly km goal, and see which of the last 12 weeks you hit it. Never mixed into running km or race predictions.
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h4>📊 11 stats sections, one menu</h4>
      Overview, volume, load, pace, fitness, cycling, records, goals, shoes, AI report and Ask AI, one section at a time so it stays readable.
    </td>
    <td valign="top">
      <h4>🔒 Private</h4>
      No account, no server holding your log. Photos never leave your device unless you choose to have AI read them.
    </td>
  </tr>
</table>

---

## 🚀 Getting started

**1. Open and install the app.** Go to [www.runn.io.vn](https://www.runn.io.vn) and add it to your home screen so it works like a real app:

| Device | How to install |
| --- | --- |
| 🤖 Android (Chrome) | Menu ⋮ → **Install app** (or **Add to Home screen**) |
| 🍎 iPhone / iPad (Safari) | **Share** button → **Add to Home Screen** |
| 💻 Desktop (Chrome, Edge) | The install icon at the end of the address bar |

**The first time you open the app**, choose the interface language: 🇻🇳 Tiếng Việt or 🇬🇧 English. You can change it anytime in **Settings → Appearance**.

**2. Create the race you're training for.** Home → **+ Tạo giải mới** (New race) → enter a name, date and distance, then pick a plan (see the table below). You don't have to follow a plan: choose "Không dùng giáo án" (No plan) and just log freely.

**3. Log your sessions.** Tap **Đánh dấu đã chạy** (Mark as done) on Home, or open **Nhập nhanh** (Quick log) to record numbers, a photo, shoes and notes. Walks and rides are logged there too.

**4. Optional extras** in **Cài đặt** (Settings): paste a free Gemini API key to read Strava screenshots and ask AI, pick your city to tag weather automatically, and turn on morning run reminders.

> [!IMPORTANT]
> Your data lives only in your browser. Every so often, go to **Cài đặt → Sao lưu** (Settings → Backup) and export a file, in case you switch devices or the browser clears its storage.

### Choosing a plan

| Plan | Length | Runs/week | Peak km/week | Who it's for |
| --- | :-: | :-: | :-: | --- |
| 🌱 **Level 1 · Starter** | 8 weeks | 3 | 16 | New to running, or returning after a long break; can't yet run 30 minutes non-stop |
| 🌿 **Level 2 · Basic** | 10 weeks | 4 | 31 | Running regularly for a few months; 5 km non-stop is comfortable |
| 🌳 **Level 3 · Intermediate** | 12 weeks | 4 | 43 | 30–45 km/week, at least one race finished |
| 🔥 **Level 4 · Advanced** | 14 weeks | 5 | 73 | 50–70 km/week, can handle two quality sessions a week |
| 🏆 **Level 5 · Competitive** | 16 weeks | 6 | 101 | Over 70 km/week, chasing age-group places |
| 📘 **Classic 12-week 10K cycle** | 12 weeks | 4 (or 3) | 29 | The classic 10K plan, switchable between 4 and 3 runs a week |
| 🎯 **Custom plan from your goal** | 6–20 weeks | 3–6 | yours | Enter a goal, e.g. 10K in 52:30, and the app builds it |

Every plan is split into phases: **base → endurance build → race-specific → taper → race week**.

<div align="right"><a href="#top">↑ Back to top</a></div>

---

## 🧭 Features

<table>
  <tr>
    <td align="center"><a href="#-home">🏠<br><b>Home</b></a></td>
    <td align="center"><a href="#-plan">📅<br><b>Plan</b></a></td>
    <td align="center"><a href="#-quick-log">⚡<br><b>Quick log</b></a></td>
    <td align="center"><a href="#-stats">📊<br><b>Stats</b></a></td>
    <td align="center"><a href="#-cycling">🚴<br><b>Cycling</b></a></td>
    <td align="center"><a href="#-race-page">🏁<br><b>Race page</b></a></td>
    <td align="center"><a href="#-settings">🔧<br><b>Settings</b></a></td>
    <td align="center"><a href="#-run-reminders">🔔<br><b>Reminders</b></a></td>
  </tr>
</table>

### 🏠 Home

| | |
| --- | --- |
| **Next session** | Merged from every race that has a plan. Shows the session name, description, a pace suggested from your own results, and this week's progress, e.g. "2/4 buổi · 13/35,5 km" (2/4 sessions · 13/35.5 km). |
| **Mark as done** | One tap right on Home, with fireworks. The card reads "✓ Đã xong hôm nay" (Done for today) and moves on to the next session. |
| **Log numbers** | Opens Quick log on the session's date; saving ticks the session automatically. |
| **First-run guide** | New users see a three-step card (log your first run → set a weekly goal → create a race), each step struck through as it is done. It disappears once you have logged 3 runs, or you can dismiss it with **Ẩn hướng dẫn** (Hide this guide). |
| **Backup nudge** | More than 3 weeks since your last export (or no export yet) brings up a card with the km and sessions you would lose. **Sao lưu ngay** (Back up now) exports on the spot, **Để sau** (Later) silences it for a week. It only shows once you have 5 sessions or at least one race. |
| **Quick summary** | Week streak, km this week, total km, km columns for the last 8 weeks. Tap to open Stats. |
| **Motivational quote** | 200 quotes; tap for another. |
| **Races** | Cards with a countdown, the plan and a progress bar; tap to open the race page. Create a new race right here. |

### 📅 Plan

- **Overview card**: days to race, sessions and km done, a weekly km chart (planned vs. run). Tap a column to jump to that week.
- **Plan adjustment suggestions**: proposals to cut volume or change paces, with the reason and the list of sessions that will change. Tap **Áp dụng** (Apply), or turn on **apply suggestions automatically whenever the app opens**. See [how it works](#self-adjusting-plan).
- **Month calendar** with dots coloured by session type: easy, quality, long, race, done, missed. Tap a day to see its session and log entries.
- **Week list** for the whole plan, each session with a checkbox, notes and suggested pace.
- **Edit a session**: change its type, name, km or description; **Về bản gốc** (Reset) restores the original. **Delete a session**: it moves to "Buổi đã xoá" (Deleted sessions) and can be restored any time. The underlying plan template is never touched.
- **Move run days** for the whole plan or just for a busy week.

### ⚡ Quick log

- **A compact one-screen form**: date (with Today / Yesterday buttons) → distance, pace, time → type (run / walk / ride / other) → shoes → notes. Enter **any 2 of the 3 numbers** and the third is calculated.
- **Cycling**: choose **Đạp xe** (Ride) and the pace field becomes **speed in km/h** (2–120 km/h), the shoe field is locked since riding doesn't wear running shoes, and the save button reads "Lưu buổi đạp xe" (Save ride).
- **Ticks the plan session for you**: if that day has an unfinished session, "Đánh dấu xong buổi…" (Mark session done) is pre-checked.
- **Read Strava screenshots with AI**: pick, drag-and-drop or paste (Ctrl+V) a screenshot; Gemini reads distance, pace, time and date, and tells runs, walks and rides apart. For rides, the app works out the speed from distance and time.
- **Batch import**: pick many screenshots at once, one row each to review, read 3 at a time in parallel. Rows that look like a run you already saved (same date, same km) are unticked automatically. Ride rows switch their pace column to km/h.
- **Share straight from Strava** (Android, app installed): in Strava tap Share image → choose "Nhật ký chạy", the app opens with the image and reads it.
- **Automatic weather**: every run and walk gets temperature and humidity, plus a line like "≈ 6:05/km khi trời mát" (≈ 6:05/km in cool weather).
- **Works offline**: image reading and weather lookups are queued and finished automatically once you're back online.
- **Multi-line notes**: the note field is a growing text box you can break lines in; the log shows up to two lines of it.
- **Shoes**: choose shoes per run; the app warns when a pair reaches 80% and 100% of its replacement mileage.
- **Bring the whole history across in one go**: instead of screenshotting run by run, download your Strava archive and import its `activities.csv` in [Settings → Import from Strava](#-settings).
- **Searchable, filterable log**: search notes, shoes and dates without typing Vietnamese accents ("dau goi" finds "đau gối"); filter by type, date range, km, shoes, has photo; sort by newest, oldest, longest, fastest. Each week's total shows running km and cycling km separately. Every entry has **Sửa** (Edit) and **Xoá** (Delete).

### 📊 Stats

The page shows one section at a time. Pick a section from the **dropdown** pinned to the top of the page; each entry has an icon and a one-line description. Previous / next buttons sit at the bottom, and a **horizontal swipe** anywhere on the page moves between sections too. The app remembers the last section you viewed, and a link like `stats.html#shoes` opens that section directly.

<table>
  <tr>
    <th width="22%">Group</th>
    <th width="22%">Section</th>
    <th>What it shows</th>
  </tr>
  <tr>
    <td rowspan="2">🔵 <b>Overview</b></td>
    <td><b>Overview</b></td>
    <td>This week's progress ring against your km/week goal (or your 8-week average), km per day; km and sessions this month vs. the same point last month, week streak, 30-day average pace, total distance, total time</td>
  </tr>
  <tr>
    <td><b>Activity calendar</b></td>
    <td>A daily heatmap; current and longest day streak. Days with only a ride get an orange outline</td>
  </tr>
  <tr>
    <td rowspan="5">🟠 <b>Training</b></td>
    <td><b>Volume</b></td>
    <td>Km per week or month over 12 periods, an average line, and trend notes (increases over 10%, completion rate of quality and long sessions)</td>
  </tr>
  <tr>
    <td><b>Training load</b></td>
    <td>7-day load vs. the previous 4 weeks, a 0.8–1.3 safe zone, 28-day intensity mix</td>
  </tr>
  <tr>
    <td><b>Pace trend</b></td>
    <td>Every run plus a 5-run average over 120 days; toggle between actual pace and the <b>cool-weather equivalent</b>; hot-and-humid vs. cool runs compared</td>
  </tr>
  <tr>
    <td><b>Fitness</b></td>
    <td>A 10K prediction for each of the last 26 weeks, the 8-week trend, and the estimated <b>date you'll reach your goal</b> for the next race</td>
  </tr>
  <tr>
    <td><b>Cycling</b></td>
    <td>This week's cycling km goal, total km, speed, a 12-week chart. See <a href="#-cycling">details below</a></td>
  </tr>
  <tr>
    <td rowspan="3">🟣 <b>Achievements</b></td>
    <td><b>Records</b></td>
    <td>5K, 10K, Half and Full PRs detected from your log; distance distribution and longest run; predicted time, pace, error range and confidence for 4 distances, plus suggested pace zones (easy, tempo, interval, marathon pace)</td>
  </tr>
  <tr>
    <td><b>Year in review</b></td>
    <td>A whole year on one screen: total km, sessions, total time, average pace, km per month, longest run, best month, active days, longest day streak and the PRs set that year; step between years. <b>Xem trước ảnh tổng kết</b> (Preview review image) builds a 1080×1350 portrait image and shows it right there, so you can look before you <b>Tải ảnh về</b> (Save the image) or share it</td>
  </tr>
  <tr>
    <td><b>Goals</b></td>
    <td>Km/week, sessions/week, km/month, cycling km/week and time goals, each with a progress bar</td>
  </tr>
  <tr>
    <td rowspan="2">⚫ <b>Tools</b></td>
    <td><b>Shoes</b></td>
    <td>Km per pair, wear level, estimated weeks left, bulk-assign runs without shoes, retire old pairs</td>
  </tr>
  <tr>
    <td><b>AI report</b></td>
    <td>A 5-part report (overview, strengths, watch-outs, predictions and strategy, next week's suggestions) and free-form <b>Ask AI</b>, e.g. "How long should my long run be this week?". The AI only uses numbers the app has already calculated</td>
  </tr>
</table>

### 🚴 Cycling

<table>
  <tr>
    <td width="34%" align="center" valign="top"><img src="docs/screenshots/bike.png" width="230" alt="This week's cycling goal"></td>
    <td valign="top">

**This week's goal**, at the top of the Cycling section:

- 🟠 A **progress ring**, e.g. "22,4 / 50 km". When you hit the goal the ring closes and a **Đã đạt** (Achieved) badge appears.
- **% of goal**, the **km still to go** split into how much to ride per remaining day (or "+X km over goal").
- **Consecutive weeks hit** and the longest such streak.
- **7 columns, Mon → Sun**, with km per day this week.
- Set the goal with **chips** for 30 / 50 / 80 / 100 / 150 km, a **suggested chip = average of your last 4 weeks with riding**, or any number you type. You can set it here or in the Goals section.

</td>
  </tr>
  <tr>
    <td align="center" valign="top"><img src="docs/screenshots/bike-dark.png" width="230" alt="12-week cycling chart"></td>
    <td valign="top">

**The last 12 weeks**:

- Total km, **average speed** (total km ÷ total time of rides that have a time), longest ride, fastest ride (5 km or more), total time.
- Km per week. With a goal set: weeks you **hit** it are solid orange with a ✓, weeks you **missed** are pale, this week is striped because it isn't over yet, and the goal is a **dashed line** labelled on the axis; the summary says e.g. "Đạt mục tiêu 6/11 tuần đã qua" (Goal hit 6 of the past 11 weeks).
- A table of recent rides with km/h.

Cycling km are **kept separate**: they don't count toward running km, the running km/week goal, the week streak, training load or race predictions. A day with a ride still keeps your **day streak**.

</td>
  </tr>
</table>

### 🏁 Race page

A countdown to race day, a progress bar, the next session, a weekly km chart, default weekdays for each session type, and a **Tham khảo** (Reference) tab with pace levels, A/B/C goals and training principles. At the bottom, **Quản lý giải** (Manage race) lets you edit the name, date and distance, switch plans (including regenerating a custom plan), or delete the race. Deleting a race never deletes your log.

### 🔧 Settings

| | |
| --- | --- |
| 🎨 **Theme** | Light, dark, or follow the system; language Tiếng Việt / English |
| 🤖 **Automatic Strava reading** | Gemini API key (free from [Google AI Studio](https://aistudio.google.com/apikey)), model name, a connection test |
| 🌤️ **Weather on your runs** | Search a city or use your current location, choose the hour you usually run, backfill weather for older runs, optionally include weather in the morning notification |
| 🔔 **Phone reminders** | On/off, reminder time while the app is open, send a test, check the server |
| 💾 **Storage** | How much space photos take, roughly how many more fit, whether storage is persistent |
| 📦 **Backup and restore** | One JSON file with all races, plans, log entries with photos, shoes and goals. Restoring **merges** into what you have, deleting nothing |
| 📥 **Import from Strava** | Pick the `activities.csv` file from your Strava archive to bring back your whole run, walk and ride history. The app previews how many sessions it will add before saving anything; sessions you already have (same day, less than 150 m apart) are skipped |

### 🔔 Run reminders

A push notification at **6:30 a.m.** (Vietnam time), even with the app closed, for every race that has a plan:

| Today | Notification |
| --- | --- |
| A run is scheduled and not ticked | "Hôm nay có buổi chạy" (You have a run today) with the session name. With **Kèm thời tiết sáng nay** (Include this morning's weather) on: temperature and humidity at your run hour, the heat slowdown, the pace to run, and a suggestion to swap a quality session for an easy run when it's too hot |
| Today's session is already done | Nothing |
| Rest day in the plan | "Hôm nay không có buổi chạy" (No run today) with a strength exercise (15 ideas: push-ups, squats, planks…) |
| No active plan | Nothing |

Besides run reminders, roughly **every 3 weeks** the app sends a backup reminder when the last export is more than 21 days old (the day is picked at random between 18 and 24 days, so it does not always land on the same weekday). Devices receiving push are reminded by the server, devices without push remind themselves, so you never get it twice.

> [!NOTE]
> On iPhone, notifications only work once the app has been added to the home screen and opened from that icon (iOS 16.4 or later).

<div align="right"><a href="#top">↑ Back to top</a></div>

---

## 🧮 How the numbers are calculated

Every number is computed by the app with transparent rules, right on your device. **The AI only explains those numbers; it never calculates any of its own.**

### Race predictions

Riegel's formula `T = t × (D / d)^e`, with e = 1.06 (5K, 10K), 1.07 (Half), 1.08 (Full).

- Only runs with both distance (2.5 km or more) and time, at a pace between 2:30 and 12:00 /km, from the last 120 days.
- For each distance, the effort giving the best result is used, but only from runs at least 1/4 of that distance.
- Half and Full get up to 15% added if your longest run in the last 60 days is under 60% (Half) or 50% (Full) of the distance.
- Confidence (low / medium / high) depends on the number of recent runs and the length of the source run.

**Pace zones** come from the predicted 10K pace: easy ×1.14–1.28, tempo ×1.03–1.05, interval ≈ 5K pace.

### Fitness over time

The 10K prediction is recalculated at the end of each of the last 26 weeks, each time using only runs up to that week. A linear regression over the last 8 weeks gives the rate of improvement (seconds per week), used to estimate when you'll reach your A goal and your predicted time on race day.

### Training load

Each run becomes **equivalent km** = km × an intensity factor: easy 1.0 · long 1.2 · quality 1.5 · race 1.6.

- Runs linked to a plan use that session's type. Free runs: 6% or more faster than your own 120-day median pace counts as quality; at least 1.5× your median distance (minimum 12 km) counts as a long run.
- **Ratio** = load of the last 7 days ÷ the weekly average of the 4 weeks before. It needs an average of at least 8 equivalent km per week.

| Ratio | Zone |
| --- | --- |
| under 0.8 | 🔵 Unloading |
| 0.8 – 1.3 | 🟢 Safe zone |
| 1.3 – 1.5 | 🟠 Ramping fast |
| over 1.5 | 🔴 Ramping too fast |

> [!CAUTION]
> This is a trend indicator to help avoid sudden jumps in load, not an injury diagnosis.

### Heat adjustment

Based on the **temperature + dew point** (°F) rule familiar to runners. Dew point is used instead of humidity because it reflects whether sweat can still evaporate.

| Temperature + dew point | Slowdown | Label |
| --- | --- | --- |
| ≤ 100°F | 0% | 🟢 Cool |
| 110 / 120°F | 0.5% / 1% | 🟢 Cool |
| 130 / 140 / 150°F | 2% / 3% / 4.5% | 🟡 Warm |
| 160 / 170°F | 6% / 8% | 🟠 Hot and humid |
| 180°F and above | 10%, plus 0.2% per °F, capped at 15% | 🔴 Very hot and humid |

Linearly interpolated between the steps. Example: a summer morning at 29°C with a 25°C dew point gives about 6%, so a 6:30 pace is roughly 6:07 in cool weather.

### Self-adjusting plan

Only sessions **not yet run** are touched; race sessions, the final race week and sessions you edited yourself are left alone. Every change has an **Undo** (Hoàn tác).

- **Volume, next 7 days**: 10+ days off → about 55% of plan; last week under 60% of plan → about 110% of what you ran (not below 75% of plan); last week 30% / 50% above the previous 4-week average → cut 8% / 15%. At 80% or less, quality sessions become easy runs. Once the condition clears, the app suggests restoring the original sessions.
- **Pace, next 21 days**: session paces are compared with your predicted pace zones and only changed when off by more than 5% (easy) or 3–4% (quality), at most 15% at a time, and only when prediction confidence isn't "low".

### Custom plan from your goal

- **Pace**: the goal is converted to an equivalent 10K pace (Riegel), then the same ratios as the pace zones above are applied. Easy pace follows your current fitness if you are slower than the goal, since easy runs at a far-off goal pace would be too fast.
- **Volume**: starts at your average of the last 4 weeks (minimum 10 / 15 / 25 / 40 km for 5K / 10K / Half / Full), grows by at most about 10% a week up to a peak of 28 / 40 / 55 / 75 km (no more than 2× the start).
- **Rhythm**: every 4th week drops to 80%; the last 2–3 weeks taper to 72%, 55%, 40% of peak; long runs top out at 10 / 15 / 21 / 32 km.
- **Quality sessions** change by phase: fartlek and hill strides in base, intervals and tempo in the build, race-pace work in the specific phase, and one **time trial** to check the goal.
- Needs at least 6 weeks to race day. A generated plan has the same structure as the built-in ones, so editing, deleting and self-adjustment all work as usual.

### Streaks, PRs, shoes and the cycling goal

- **Week streak**: consecutive weeks meeting your sessions/week goal, or km/week goal, or the default of 3 runs a week. Rest days in the plan don't break it. The current week doesn't count as broken until it's over.
- **Day streak**: consecutive days with activity up to today (or yesterday if nothing is logged today yet). Rides count, walks don't.
- **PR**: a run with a time and a distance within ±5% of 5 / 10 / 21.1 / 42.2 km.
- **Shoes**: km = km run before using the app + the runs assigned to that pair. Replace at 700 km by default, with a reminder from 80%.
- **Cycling goal**: one cycling km/week goal at a time; its week streak is counted separately and never affects the running week streak. The suggestion = average km of your last 4 weeks with riding, rounded to 5 km.

PRs, streaks, shoe km, predictions and load are all **recomputed from the log every time**, so editing or deleting a run corrects every number automatically.

### Which sport counts where

| | 🏃 Run | 🚶 Walk | 🚴 Ride | ➕ Other |
| --- | :-: | :-: | :-: | :-: |
| Km per week / month, total km, km & session goals, week streak | ✅ | | | ✅ |
| Day streak | ✅ | | ✅ | ✅ |
| PRs, predictions, pace trend, fitness, training load | ✅ | | | |
| Shoe km | ✅ | ✅ | | |
| Cycling section in Stats, cycling km/week goal | | | ✅ | |

Rides store pace in min/km like every other entry and are converted to km/h only for display and input, so the backup format is unchanged.

<div align="right"><a href="#top">↑ Back to top</a></div>

---

## 🔐 Privacy and data

| Data | Where it lives | Does it leave your device? |
| --- | --- | --- |
| Races, plans, goals, shoes, settings | Browser `localStorage` | 🟢 No |
| Run log and photos | IndexedDB `bn-runs` | 🟢 No. **Photos never leave your device**, except when you choose to have Gemini read them |
| Images sent for AI reading | Google Gemini | 🟡 Yes, when you pick an image and have an API key. Sent straight from the browser to Google, never through the app's server |
| Numbers for the AI report and Ask AI | Google Gemini | 🟡 Yes, when you ask for an analysis or a question. Aggregated numbers only, no photos |
| Weather | Open-Meteo | 🟡 Coordinates rounded to about 10 km, and run dates |
| The Strava `activities.csv` file | Read in the browser only | 🟢 No |
| The year-in-review image | Drawn on a canvas in the browser | 🟢 No |
| Push reminders | The app's Upstash Redis | 🟡 Training dates with session names, types, paces, done flags, timezone, the date of your last backup (date only), and the push endpoint. Plus rounded coordinates if weather in notifications is on. Turning reminders off deletes the record |

- The Gemini API key stays in the browser and is **not** included in backup files. It's a good idea to restrict the key to the app's domain in Google AI Studio.
- The app asks for **persistent storage** so the browser doesn't clear data when space runs low, but not every browser grants it. Export a backup now and then.
- Switching devices: export on the old one, restore on the new one.

---

## 📲 Installable and offline

- **Works offline**: the service worker keeps the whole app shell. The app opens instantly from cache while the new version downloads in the background; when it's ready, the app shows "Đã có bản mới" (Update available) and reloads.
- **Splash screen** only on a cold start, dismissed as soon as data is ready (at least 1 s, at most 2.5 s).
- **Shortcuts**: long-press the icon on Android to jump straight to **Quick log** or **Plan**.
- **Receives shared images** from other apps (Android).
- **Two-tier notifications**: server push at 6:30; without a configured server, local reminders (Periodic Background Sync on Android; iOS only while the app is open).
- **Light / dark** themes, portrait only, text selection blocked outside input fields, and the OS **reduced motion** setting is respected (no fireworks).

<div align="right"><a href="#top">↑ Back to top</a></div>

---

## 💻 For developers

### Architecture

- **No framework, no bundler, no build step.** Plain HTML, CSS and ES5 JavaScript. Zero browser-side dependencies.
- Every file in `js/` is an IIFE assigned to a global, taking its dependencies as arguments:

  ```js
  window.Blocks = (function (Core, Templates) { 'use strict'; /* … */ })(window.Core, window.Templates);
  ```

- Each HTML page loads the modules it needs with `<script src>` **in dependency order**: `core.js` and `nav.js` first, data modules in the middle, the page controller last.
- **Library modules** export one object. **Page controllers** (`dashboard.js` and the `*-page.js` files) export nothing, run their own `boot()` and own all DOM on their page.
- `api/` holds Vercel serverless functions (Node); `package.json` exists only for them.
- UI text and code comments are in Vietnamese.
- **Bilingual UI**: `i18n.js` and `lang-en.js` load first on every page. When English is chosen, `i18n.js` translates the page in the DOM (on every re-render) from the dictionary in `lang-en.js`: exact pairs plus patterns with placeholders such as `'Còn {n} ngày': '{n} {n|day|days} to go'`. New UI text needs an entry in `lang-en.js`. User-entered content (notes...) sits inside `translate="no"`.

```mermaid
flowchart TB
  html["6 HTML pages<br/>index · plan · log · stats · settings · race"] --> ctl["Page controllers<br/>dashboard.js · *-page.js"]
  ctl --> lib["Library modules<br/>runlog · blocks · goals · predict · load · charts · …"]
  lib --> core["core.js · nav.js"]
  lib --> ls[("localStorage<br/>races, plans, goals, shoes")]
  lib --> idb[("IndexedDB bn-runs<br/>log and photos")]
  lib -. "images, computed numbers" .-> gem(["Google Gemini"])
  lib -. "rounded coordinates" .-> om(["Open-Meteo"])
  ctl -. "reminder subscription" .-> api["api/ on Vercel"]
  api --> redis[("Upstash Redis")]
  api -- "6:30 every morning" --> push(["Web Push"])
```

### Project layout

```
index.html        Home                          → js/dashboard.js
plan.html         Plan                          → js/plan-page.js
log.html          Quick log                     → js/log-page.js
stats.html        Stats                         → js/stats-page.js
settings.html     Settings                      → js/settings-page.js
race.html         A single race (?id=…)         → js/race-page.js
style.css         All styles, light/dark colour variables on :root
sw.js             Service worker: offline cache, push, background reminders, share target
manifest.json     PWA manifest (shortcuts, share_target)
quotes.js         200 motivational quotes
rest-tips.json    Rest-day exercise ideas (English version: rest-tips.en.json)
icons/            Logo and app icons
docs/screenshots/ README screenshots

js/
  i18n.js         Bilingual UI: language picker, in-DOM translation
  lang-en.js      English dictionary for i18n.js
  core.js         Shared helpers: dates, safe storage, toast, fireworks, service worker registration
  nav.js          Bottom navigation bar shared by every page
  templates.js    Built-in plans (5 levels + classic) and the goal-based plan generator
  blocks.js       Applies a plan to a race: sessions, ticks, notes, edited / deleted sessions
  races.js        Race data
  race-form.js    Create / edit / delete races, attach / switch / drop plans (shared by Home and race page)
  runlog.js       Log in IndexedDB, PRs, day streak, week streak, which sport counts where
  goals.js        Goals (including cycling km/week) and the week-streak rule
  predict.js      Race predictions and pace zones
  load.js         Training load
  adapt.js        Self-adjusting plan
  weather.js      Open-Meteo weather and heat adjustment
  shoes.js        Running shoes
  charts.js       Hand-rolled HTML/SVG charts (columns, goal line, lines, heatmap, bars, tooltip)
  vision.js       Gemini: Strava screenshot reading, AI report, Q&A
  notify.js       Local reminders and Web Push subscription
  backup.js       JSON backup / restore, tracks when you last backed up
  strava.js       Turns a Strava activities.csv into log entries
  migrate.js      One-time migration from the very old schema (bn27-* keys)

api/              Vercel serverless functions
  vapid.js        Returns the public VAPID key
  subscribe.js    Saves / deletes a push subscription with the session list
  cron.js         Runs every morning and sends notifications (with weather if enabled)
  test-push.js    Sends a test notification right away
  health.js       Reports whether the server is configured (variable names only, never values)
lib/
  store.js        Subscription store on Upstash Redis (REST)
  heat.js         Weather and heat adjustment for cron — table must match js/weather.js
  text.js         Push-notification text in the user's chosen language
vercel.json       Cache headers and cron schedule
```

### Data model

| Concept | What it is | Where it's stored |
| --- | --- | --- |
| **Template** | The shape of a training cycle (weeks, phases, weekly volume), without dates | Built into the code; generated plans in `app-templates` |
| **Block** | One application of a template to a race: start date, sessions done, notes, edited / deleted / auto-adjusted sessions | `app-blocks` |
| **Race** | Name, date, distance, A/B/C goals, optionally one linked block | `app-races` |
| **Run** | One run, walk, ride or other activity (`kind`: `run` / `walk` / `bike` / `other`), optionally with photo, shoes, weather and a link to a plan session | IndexedDB `bn-runs` |
| **Goal** | Km/week, sessions/week, km/month, cycling km/week (`bike_weekly_km`) or a time goal | `app-goals` |

- Editing a session never touches the template: changes live in `block.edits`, `block.removed` and `block.adj`. Always read sessions through `Blocks.sessionsOf()`.
- A session's id is `'w' + week index + day key`, the key for ticks, notes, edits and log links.
- PRs, streaks, shoe km, predictions and load are **never stored**; they're always recomputed from the log.
- Which sport counts where goes through `RunLog` helpers (`countsKm`, `countsDay`, `usesShoes`, `isBike`), never scattered `kind` checks.

<details>
<summary><b>Every storage key</b></summary>

| Key | Contents |
| --- | --- |
| `app-races`, `app-blocks`, `app-templates` | Races, applied plans, generated plans |
| `app-goals`, `app-shoes`, `app-shoe-def` | Goals, shoes, default shoes |
| `app-wx` | Rounded location, run hour, weather-in-notification flag |
| `app-lang` | UI language (`vi` / `en`); when missing, the language picker is shown |
| `app-theme`, `app-stats-vol`, `app-stats-pace`, `app-stats-view`, `app-adapt-auto` | UI preferences |
| `app-gemini-key`, `app-gemini-model` | Gemini (not backed up) |
| `app-ai-report`, `app-ai-chat` | AI report and Q&A history |
| `app-pending` | Queue of work that needs the network (image reading, weather) |
| `app-last-backup`, `app-backup-snooze`, `app-backup-nudge` | Last backup date, when "Later" expires, the next backup-reminder date |
| `app-start-done` | The first-run guide was dismissed |
| `bn27-notify` | Reminder settings |
| `app-migrated-v2`, remaining `bn27-*` | Data and flags from the very old version — read-only, deliberately never deleted |
| Caches `bn27-cache-vNN`, `bn27-state`, `bn27-fonts`, `bn27-share` | App shell, background-reminder state, fonts, pending shared images |
| Redis `bn27:subs` | Push subscriptions (max 50) |

The `bn27-*` names are a legacy of the first version. They're kept so existing users don't lose data or subscriptions; renaming them would need a migration step.

</details>

### Running locally

```bash
npx serve
# or
python -m http.server
```

Open `http://localhost:<port>/index.html`. `api/` only runs on Vercel; locally the app detects there's no server and falls back to local reminders. Everything else works normally.

### Adding or renaming a JS file

1. Add a `<script src>` to every page that needs it, in the right place in the dependency order.
2. Add it to the `CORE` array in `sw.js`.
3. **Bump `CACHE` in `sw.js`** (`bn27-cache-vNN`).

> [!WARNING]
> Step 3 is needed for **any meaningful change**, not just new files: the service worker serves the cached version first, so without a bump returning users keep seeing the old one.

Adding a new field to a run means updating both `hydrate` and `record` in `runlog.js`, and the export and restore code in `backup.js`.

### Deploying and enabling push notifications

The repo is connected to Vercel: **pushing to `main` deploys automatically**.

Local reminders work out of the box. Push notifications need a one-time setup:

1. **Create a Redis store**: Vercel → project → **Storage** → **Create Database** → **Upstash Redis** (Free plan) → connect it to the project for all 3 environments. The code picks up `KV_REST_API_*` or `UPSTASH_REDIS_REST_*`, with or without a prefix, and ignores read-only tokens.
2. **Add environment variables** under Project Settings → Environment Variables:

   | Variable | Meaning |
   | --- | --- |
   | `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` | Web Push key pair. Generate with `npx web-push generate-vapid-keys` |
   | `VAPID_SUBJECT` | In the form `mailto:you@example.com` |
   | `CRON_SECRET` | Protects `/api/cron` from arbitrary calls |

3. **Redeploy**: Vercel only loads environment variables when a deployment is created.
4. In the app: **Cài đặt → Nhắc chạy → Kiểm tra máy chủ** (Settings → Reminders → Check server) should say "Máy chủ sẵn sàng" (Server ready); then **Bật nhắc nhở** (Enable) → **Gửi thử** (Send test).

**Reminder time**: cron `30 23 * * *` UTC = 6:30 a.m. Vietnam time. Vercel's Hobby plan allows cron **once a day**, so the cron time is the notification time; change `schedule` in `vercel.json` to move it. The server stores each device's timezone so "today" is correct wherever the user is.

**Test from the command line:**

```bash
# send to every subscribed device
curl -X POST https://<domain>/api/test-push -H "Authorization: Bearer <CRON_SECRET>"

# run the real morning cron flow
curl https://<domain>/api/cron -H "Authorization: Bearer <CRON_SECRET>"
```

The response looks like `{"ok":true,"total":1,"sent":1,"skipped":0,"dropped":0,"withWx":1}`; `withWx` is the number of notifications that included weather.

### Technical notes

- **Service worker**: the app shell (HTML/CSS/JS/JSON) is served from cache immediately and refreshed in the background (stale-while-revalidate); icons and fonts are cached long-term. Everything under `/api/` and every request to another domain (Gemini, Open-Meteo) goes straight to the network, never through the cache.
- **Fast image reading**: called straight from the browser to Gemini (default model `gemini-3.5-flash-lite`); images are downscaled to 960px for upload in parallel with a 1400px copy for storage, JSON output is forced through a schema with `temperature: 0`, and the page `preconnect`s to Google on load.
- **`api/cron.js` doesn't gate on the user's chosen hour**: with a once-a-day cron, that gate would mean never sending whenever the chosen hour is later than the cron time. Identical coordinates and hours query Open-Meteo only once; if Open-Meteo fails, the notification still goes out without the weather line.
- **Share target**: `POST ./share` is stashed by the service worker in the `bn27-share` cache, then redirected to `log.html?share=1`; the Quick log page picks up the images and clears the cache.
- **Weather**: recent days (10) come from Open-Meteo's forecast API, older days from the ERA5 archive (about 5 days behind); older runs are batched into ranges of at most 120 days per request.

<div align="right"><a href="#top">↑ Back to top</a></div>

---

## 🩺 Troubleshooting

<details>
<summary><b>The app still shows the old version after a deploy</b></summary>

An old service worker is holding the cache. Normally the app detects the new version and reloads. If it's stuck: on desktop open F12 → Application → Service Workers → Unregister, then Ctrl+Shift+R; on a phone remove the icon from the home screen and install again.
</details>

<details>
<summary><b>Changed an environment variable on Vercel and nothing happened</b></summary>

Redeploy. Environment variables are only loaded when a deployment is created.
</details>

<details>
<summary><b>"Check server" says the Upstash store is missing</b></summary>

The store isn't connected, or it is but you haven't redeployed. The error line lists the variable names the server can see, so you can compare.
</details>

<details>
<summary><b>Send test fails with 403</b></summary>

The VAPID keys changed after this device subscribed. Turn reminders off and on again to resubscribe.
</details>

<details>
<summary><b>iPhone doesn't get notifications</b></summary>

Safari only allows notifications once the app is added to the home screen and opened from that icon, on iOS 16.4 or later.
</details>

<details>
<summary><b>Strava screenshots aren't read</b></summary>

Check the API key under Settings → Test connection. "Model not found" means change the model name. A quota error means wait a few minutes. If you're offline, just save the run: the app reads the image again once you're back online.
</details>

<details>
<summary><b>My rides don't add to my weekly km</b></summary>

That's by design: cycling km are tracked separately in **Stats → Cycling** and the cycling km/week goal, never added to running km. See [which sport counts where](#which-sport-counts-where). If a session was saved with the wrong type, tap **Sửa** (Edit) in the log and change it.
</details>

<details>
<summary><b>Photos or data disappeared</b></summary>

Browsers may clear IndexedDB when the device runs low on space. Check Storage in Settings to see whether your data is persistent, and restore from your latest backup.
</details>

<details>
<summary><b>Data from the very old version (bn27-* keys) doesn't show up</b></summary>

Open Home at least once so `migrate.js` runs. It reads the old data in the same browser and rebuilds it as races, plans and log entries in the new structure.
</details>

---

<div align="center">

<img src="icons/icon-192.png" width="48" alt="">

**RUNN · Nhật ký chạy**<br>
<sub>Made for runners in Vietnam · your data stays on your device</sub>

[www.runn.io.vn](https://www.runn.io.vn) · [↑ Back to top](#top)

</div>
