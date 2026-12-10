RABI MOVIES - In-App Vioo Player Test Update

This update changes movie-card taps so they open an in-app player page instead of opening Blogger.
It adds a "Test Vioo Player" button using the Vioo embed URL supplied by the user:
https://vioo.cc/embed/QAl2q

For Blogger posts, this update only detects iframe embeds hosted on vioo.cc / www.vioo.cc.
It does not load arbitrary third-party iframe sources. The video host can still block embedding,
so playback is not guaranteed.

HOW TO INSTALL THE UPDATE (Android):
1. Open your GitHub repository: https://github.com/boysbeast67-ui/rabi-movies
2. Open app.js, tap the pencil (Edit), replace all its contents with the supplied app.js, and Commit changes.
3. Open sw.js, tap the pencil (Edit), replace all its contents with the supplied sw.js, and Commit changes.
4. Wait about 1-2 minutes, then open https://boysbeast67-ui.github.io/rabi-movies/ in Chrome.
5. If the old version remains, close the app fully, open the site in Chrome, refresh, then reopen the installed app.

Files to upload: app.js and sw.js only.
