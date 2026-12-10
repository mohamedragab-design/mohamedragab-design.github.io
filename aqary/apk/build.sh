#!/usr/bin/env bash
# Build the Aqary World APK from the current web assets.
# Needs: Android SDK build-tools 34 + platform android-34 + a JDK with javac.
#   SDK=/path/to/android-sdk  JKS=/path/to/aqary.jks  JKS_PASS=... JKS_ALIAS=aqary  ./build.sh 1.6 7
set -euo pipefail
VER="${1:?versionName e.g. 1.6}"; CODE="${2:?versionCode e.g. 7}"
SDK="${SDK:-/tmp/sdk}"; BT="$SDK/build-tools/34.0.0"; AJ="$SDK/platforms/android-34/android.jar"
JKS="${JKS:?path to keystore}"; JKS_PASS="${JKS_PASS:?keystore password}"; JKS_ALIAS="${JKS_ALIAS:-aqary}"
HERE="$(cd "$(dirname "$0")" && pwd)"; WEB="$(dirname "$HERE")"
cd "$HERE"
mkdir -p assets out
cp "$WEB/app.js" "$WEB/index.html" "$WEB/style.css" assets/
[ -f assets/logo.png ] || cp "$WEB/logo.png" assets/
[ -d assets/fonts ] || cp -r "$WEB/fonts" assets/
sed -i "s/android:versionCode=\"[0-9]*\"/android:versionCode=\"$CODE\"/; s/android:versionName=\"[0-9.]*\"/android:versionName=\"$VER\"/" AndroidManifest.xml
rm -rf out/c out/cls out/dex; mkdir -p out/c out/cls out/dex
"$BT/aapt2" compile --dir res -o out/c/res.zip
"$BT/aapt2" link -o out/base.apk -I "$AJ" --manifest AndroidManifest.xml -A assets --auto-add-overlay out/c/res.zip
javac -encoding UTF-8 -source 1.8 -target 1.8 -bootclasspath "$AJ" -d out/cls src/com/aqaryworld/app/MainActivity.java
"$BT/d8" --lib "$AJ" --min-api 23 --output out/dex out/cls/com/aqaryworld/app/*.class
( cd out && cp dex/classes.dex . && zip -q base.apk classes.dex )
"$BT/zipalign" -f -p 4 out/base.apk out/al.apk
"$BT/apksigner" sign --ks "$JKS" --ks-pass "pass:$JKS_PASS" --ks-key-alias "$JKS_ALIAS" --out "$HERE/Aqary-World-v$VER.apk" out/al.apk
"$BT/apksigner" verify "$HERE/Aqary-World-v$VER.apk" && echo "built Aqary-World-v$VER.apk (versionCode $CODE)"
