#!/bin/sh
# sign the aligned v3.6 build with the vault keystore
# usage: KS_PASS from the vault entry "DomainTool keystore password" -> write-file, then run this
cd /downloads/v36-build
JAVA_HOME=/tmp/b/jdk-17.0.21.1+2
export JAVA_HOME
/tmp/b/bt/android-14/apksigner sign --ks mr2.jks --ks-key-alias mr \
  --ks-pass "pass:$KS_PASS" --key-pass "pass:$KS_PASS" \
  --out backpain-v36.apk aligned36.apk
