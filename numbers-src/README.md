# Numbers Finder APK (com.mohamedragab.numbersfinder) v1.8 (versionCode 9)
Thin WebView shell for https://mohamedragab-design.github.io/numbers/ . wa.me / whatsapp / tel links open WhatsApp or the dialer; everything else stays in the WebView; back button goes back in history. Version label bottom-left.
Build: ./build.sh with build-tools 34 (android-14 folder), platform-34 android.jar in $B (default /tmp/b), JDK 17. Needs KS (mr2.jks restored from vault "DomainTool keystore mr2.jks (full b64 in username)") and KS_PASS (vault "DomainTool keystore password"). Key alias mr. Same signing key as the domain tool app. The key is not in the repo.
Output: assets/numbers-finder-v1.8.apk

v1.1: Instagram/Facebook/TikTok/X/LinkedIn/YouTube links open the native app (VIEW intent with package, then the app launch intent), and fall back to the WebView if neither works.

v1.2: every link to a site outside the app (job ads, application pages, company sites) opens in the phone's real browser instead of the in-app WebView, so forms and logins work normally. The web page dropped its in-app frame for the same reason.

v1.3: the application screen can hand a full email to a mail app with the CV attached (JS bridge NApp.shareCv, CvProvider content:// uri, CV downloaded once into cache).

v1.4: the CV is never hosted. Pressing send opens the phone's file picker, and the chosen file goes straight into the mail app as the attachment.

v1.8: same app, version bump (the page it opens changed: mobile layout fixes, region chips).

v1.5: keeps the hosted CV (his call) and both attach routes - shareCv downloads it and hands it to the mail app, pickSend takes a file from the phone.
