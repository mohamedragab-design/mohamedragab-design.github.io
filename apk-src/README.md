# Back pain / domain-marketing app, Android source (v3.6)

Files here are the sources needed to rebuild the APK. The signing key is NOT here (vault only).

- MainActivity.java: decompiled from the published v3.5 APK with jadx, then patched for v3.6 (openSocialApp tries startActivity in try/catch, then getLaunchIntentForPackage, then in-app browser; UA DomainToolApp/3.6; LOAD_NO_CACHE).
- AndroidManifest.xml: v3.6 manifest (versionCode 9, versionName 3.6, <queries> block for the social apps).
- apktool.yml: apktool project file from the decoded v3.5 APK.
- sign.sh: signs the aligned APK. Needs the keystore restored from the vault (login "DomainTool keystore mr2.jks (full b64 in username)", base64 -d to mr2.jks) and the password file from the vault entry "DomainTool keystore password" (vault write-file). It reads both locally and prints nothing secret.

Rebuild outline (what was done for v3.6):
1. Get the published APK: https://mohamedragab-design.github.io/assets/backpain-v35.apk
2. apktool d it, replace smali for MainActivity with a build of MainActivity.java (javac against platform-34 android.jar, then d8), replace AndroidManifest.xml, apktool b.
3. Keep resources.arsc STORED (not compressed) or install fails with "App not installed" on targetSdk 30+.
4. zipalign -p 4, then sign.sh. Verify with apksigner verify and aapt dump badging.
5. Upload to assets/backpain-v36.apk and compare sha256 from the live URL.

Published v3.6: sha256 e9909546101ac493f7845b8d4a756442009342bc7733e17ccca59780efb301ff, 255733 bytes, cert aea2f39af99e2d811497f1dadf10727694d41032204679b2a19e4364637a667b.
Note: step 2 compile commands were run by hand and are not scripted yet.
