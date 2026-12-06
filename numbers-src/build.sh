#!/bin/sh
# Rebuild: needs build-tools 34 + platform-34 android.jar in $B (default /tmp/b), JDK 11+.
# Keystore: restore mr2.jks from the vault ("DomainTool keystore mr2.jks (full b64 in username)", base64 -d)
# and KS_PASS from "DomainTool keystore password" (vault write-file). Nothing secret is printed.
set -e
B=${B:-/tmp/b}; BT=$B/android-14; AJ=$B/android-34/android.jar
cd "$(dirname "$0")"; rm -rf out && mkdir -p out/cls
$BT/aapt2 compile --dir res -o out/res.zip
$BT/aapt2 link -o out/base.apk -I $AJ --manifest AndroidManifest.xml --min-sdk-version 23 --target-sdk-version 34 --version-code 2 --version-name 1.1 out/res.zip
javac -source 8 -target 8 -bootclasspath $AJ -d out/cls java/com/mohamedragab/numbersfinder/MainActivity.java
$BT/d8 --release --lib $AJ --min-api 23 --output out out/cls/com/mohamedragab/numbersfinder/*.class
cd out && cp base.apk unsigned.apk && zip -q -j unsigned.apk classes.dex && cd ..
$BT/zipalign -f -p 4 out/unsigned.apk out/aligned.apk
$BT/apksigner sign --ks "$KS" --ks-key-alias mr --ks-pass "pass:$KS_PASS" --key-pass "pass:$KS_PASS" --out out/numbers-finder-v1.1.apk out/aligned.apk
