# Moonpetal 1.3
19 December 2026 · Personal garden journal

## Before replacing an earlier version

1. In the original app choose More → Export backup. Keep the original JSON somewhere private, outside the website folder. Keep a copy of the old application too.
2. Close all other Moonpetal tabs and Home Screen windows. Avoid running both releases against the same browser storage.
3. For an existing site, replace its app files with the contents of this ZIP at the same address. Keep the filenames and folder structure. For GitHub Pages, use the site's configured publishing folder. Use a dedicated trusted origin for private records. Other scripts running on the same origin could access local data. Never commit a JSON backup or private records.
4. Open the HTTPS site while online. Check More → About Moonpetal for version 1.3. If the previous build is still visible, close all copies and reopen online to allow the previous service worker to retire. Avoid clearing website data.
5. Review an old entry in Journal, your habits and your totals. If using another address or browser, choose More → Import backup. Restoring replaces the current profile's records. It does not merge them.
6. For Home Screen use, open the hosted site in iPhone Safari and use Share → Add to Home Screen. Check the installed app's records separately and import the backup there if needed. Export again after confirming the upgrade. Keep the old export.

The separately supplied Moonpetal-1.3.html is a self-contained alternative for trying the app on desktop. Download it and open it in a browser that runs JavaScript. Local-file storage varies across browsers and file locations. The hosted edition is the intended iPhone version. Files do not sync. The separate HTML file needs no other assets and uses no service worker.

## Finding your way

- Garden opens the current scene. Tap the glowing lights or the flower guide to see which records affect each plant. Tap the moon for its approximate phase. Tap the mailbox to reread the welcome letter. Add your name under More to personalise the greeting. This optional preference stays in local storage and any exports.
- Log adds water, steps, exercise, mood, periods, sleep, self-care and weight. Each step entry adds to today's total. To correct a cumulative count, edit the existing entry. Weigh-ins accept optional measurements and notes. Sleep belongs to the wake date and uses the elapsed clock hours across at most one midnight. It does not adjust for clock changes.
- Create habits and tasks in Log. An unfinished task remains visible. Archiving a habit keeps historical ticks. Use Journal to untick a specific completion. Undated legacy tasks remain in Log. Edit to assign a known date.
- Journal shows recorded periods in pink and entries as dots. Select a date to review records, change them or add backdated entries. A period with no end runs through today or until the next record. Edit it to enter the actual end date.
- Progress includes weekly and monthly recaps, trend lines, goals and all weigh-ins. Use the arrows for previous periods. Set your own weight target in More. No target is prefilled. Weight is hidden on the garden by default.
- More controls daily affirmations, cycle estimates, goals, backups and recovery. One local affirmation appears each day on a 21-day rotation. There are no notifications.

## Artwork in 1.3

The garden combines eight night paintings. The trees, banks and pond follow individual scores using soft boundaries around the landscape. The small lights open the plant panels. Use the flower guide if a light is hard to locate. The eight individual plant illustrations in each panel show the progression separately.

The mailbox is painted into the bank on the right. Its unread flag, envelope and door remain interactive overlays. The garden is a two-dimensional scene. At very different neighbouring growth levels the lighting or foliage can change across a transition.

Replace the complete set of files together. Do not mix stylesheets, scripts or cache files from older versions. If the old app persists, close all open copies and reopen online. Keep an independent JSON backup before updating.

## How the garden responds

The scene begins with a still pond and moonlit banks. Each plant now has eight individual illustrations. Tap its light to see its current picture and stage strip. The first partial contribution starts Seedling. After that each whole day of progress advances one stage, up to Flourishing at seven. The order is Dormant, Seedling, Sprouting, Developing, Budding, Flowering, Blooming and Flourishing. For the pond, these names describe the lilies growing across the water.

The garden uses the same rolling seven-day window. A linked habit, any exercise for sunflowers or a day reaching the water goal for the pond contributes one day. The willow and wildflowers use the proportion of the current water and step goals, capped at one per day. A linked habit can also fill that day's contribution. Older days gradually leave the calculation. No record is penalised. Current goals and habit links apply when viewing past garden development. Seasons use Northern Hemisphere months. Reduced-motion settings suppress decorative animation.

## Optional cycle estimates

Off by default. More → Show calendar estimates in Log → Save settings. The separate irregular bleeding or hormonal contraception option pauses estimates. Keep it selected if bleeding is irregular or you use hormonal contraception. Estimates also pause if the app finds overlapping periods. Recorded periods remain available.

The app uses the last three to six intervals between period starts. It adds the shortest and longest to the latest start, then counts back 10–16 days for a possible ovulation range and adds five earlier days for possible fertility. It pauses if starts are insufficient, an earlier period remains open, recent intervals fall outside 21–35 days, vary by more than seven days or the projected range has passed. These are conservative display rules chosen for this app. They are not clinically validated thresholds. No temperature, hormone or cervical mucus observations are used.

Calendar estimates cannot establish whether you ovulated, confirm pregnancy or identify safe days. Do not use these dates for contraception. Bleeding patterns with a hormonal coil or PCOS may be especially misleading.

Background reading checked 19 December 2026

- [NHS menstrual cycle and fertility](https://www.nhs.uk/conditions/periods/fertility-in-the-menstrual-cycle/)
- [NHS natural family planning](https://www.nhs.uk/contraception/methods-of-contraception/natural-family-planning/)
- [NHS hormonal coil](https://www.nhs.uk/contraception/methods-of-contraception/ius-hormonal-coil/what-is-it/)
- [ASRM, Optimizing natural fertility, 2022](https://www.asrm.org/practice-guidance/practice-committee-documents/optimizing-natural-fertility-a-committee-opinion-2021/)

## Storage and recovery

Version 1.3 retains moonpetal.data.v1 and schema 2 from version 1.0. No migration from 1.0, 1.1 or 1.2 is needed. Saving More adds an optional prefs.letterName field. The following upgrade notes apply to the early prototype. It retains the prototype fields and adds drinks, walks, feelings, weight, care, sleep, targets, times, archive, mail and prefs. Daily water, steps and latest mood remain available in their original maps. Old totals become one entry per date. Unknown times remain blank. Existing dates are preserved, including any previously misdated UTC records. New records use the device's local date. Deleted historical habits without surviving names cannot be reconstructed.

Before the first upgrade or a restore that replaces existing data, the previous JSON is stored as moonpetal.data.v1.recovery. More offers download and restore controls for that copy. A subsequent restore can replace it. If the saved JSON is invalid or the browser lacks space, export the stored data and preserve the file before troubleshooting. Recovery shares the same browser storage, so it cannot protect against clearing site data. A full deletion removes both keys. Backups are unencrypted.

For rollback, use the original pre-upgrade JSON with the original app. The original app cannot interpret the new event lists. A rollback to the old export excludes subsequent changes. Preserve a new export first.

## What to check before relying on this release

The garden was rendered using illustrative scores. Functional and device testing remain with the owner. No on-device test or deployment has been performed. Use disposable records in an empty, separate browser profile. Never publish a backup, including a test backup. A clean browser profile lets you try a restore without replacing real records.

### First session

- [ ] Open More and check the version. Set the letter name and save. Check that weight is hidden and cycle estimates start off in a new profile.
- [ ] Log 250 ml and 125 ml, then add 2,000 and 500 steps. Check for 375 ml and 2,500 steps. Edit 125 ml to 150 ml and check the total is now 400 ml.
- [ ] Open the mailbox, read the letter and reopen it after closing and relaunching. Check the moon and all eight plant panels. Try reduced motion.
- [ ] Record two moods at different times, an overnight sleep from 23:00 to 07:30, an exercise, a task and self-care. Check both moods and 8 h 30 m of sleep in Journal.
- [ ] Tick a habit, archive it and restore it in More. Verify its previous completion. Edit an entry and try closing it without saving.
- [ ] Add two dated weigh-ins and a personal goal. Check the graphs, date lists, visibility setting and weekly and monthly range buttons.

### History and edge cases

- [ ] Backdate records across a month boundary, then jump between months in Journal. Open days with and without records. Confirm that deleting an entry adjusts its totals.
- [ ] Add a week of daily water goals and linked habits. Check the willow, pond and guide. Remove a few entries and check growth again.
- [ ] For a synthetic calendar example, enter four non-overlapping four-day periods starting 84, 56, 28 and 0 days ago, leaving the latest end blank. Enable estimates only in this test profile. The next estimated start should be 28 days after the last start, possible ovulation 12–18 days after that last start and possible fertile days 7–18 days after that last start. These are arithmetic checks only. Select the pause option and confirm the estimates disappear.
- [ ] Try overlapping periods and incorrect end dates. Check that no invalid record is saved.
- [ ] For a longer history, add records across six months, including days with multiple entries. Review January to December transitions, charts, scrolling, keyboard behaviour, enlarged text, VoiceOver and the Home Screen safe areas.

### Backup, update and offline use

- [ ] Export from More to Files. Change a disposable record. Restore the saved JSON and verify that the earlier values return. The recovery copy should represent the state before restore.
- [ ] Try a file containing only {}. Confirm that it is refused and your disposable records remain.
- [ ] Close all tabs and reopen. After a full online visit, use airplane mode and reopen from the Home Screen. Verify the artwork, forms, saving and next online launch.
- [ ] Only then move real records, preserving an independent backup. If the hosting address changes, export from the old address before transitioning.

The 1.3 asset cache is scoped to the site. Change its version in sw.js for future releases. If a previously installed worker still controls the site, close all copies and reopen online. Avoid clearing browser storage.
