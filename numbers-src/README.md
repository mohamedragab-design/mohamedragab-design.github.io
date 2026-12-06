# Numbers Finder APK (com.mohamedragab.numbersfinder) v1.1 (versionCode 2)
Thin WebView shell for https://mohamedragab-design.github.io/numbers/ . wa.me / whatsapp / tel links open WhatsApp or the dialer; everything else stays in the WebView; back button goes back in history. Version label bottom-left.
Build: ./build.sh with build-tools 34 (android-14 folder), platform-34 android.jar in $B (default /tmp/b), JDK 17. Needs KS (mr2.jks restored from vault "DomainTool keystore mr2.jks (full b64 in username)") and KS_PASS (vault "DomainTool keystore password"). Key alias mr. Same signing key as the domain tool app. The key is not in the repo.
Output: assets/numbers-finder-v1.1.apk

v1.1: Instagram/Facebook/TikTok/X/LinkedIn/YouTube links open the native app (VIEW intent with package, then the app launch intent), and fall back to the WebView if neither works.
