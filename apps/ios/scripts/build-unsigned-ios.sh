#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
if [[ "$(uname -s)" != "Darwin" ]]; then
  echo 'iPhone device builds require macOS + Xcode. Use the included GitHub Actions workflow.' >&2
  exit 1
fi
export CI=1
export EXPO_NO_TELEMETRY=1
export NODE_BINARY="$(command -v node)"
node --version
xcodebuild -version
npx expo prebuild --platform ios --no-install
pod install --project-directory=ios
mkdir -p build
xcodebuild \
  -workspace ios/InkPhrase.xcworkspace \
  -scheme InkPhrase \
  -configuration Release \
  -sdk iphoneos \
  -destination 'generic/platform=iOS' \
  -derivedDataPath "$ROOT/build/DerivedData" \
  -archivePath "$ROOT/build/InkPhrase.xcarchive" \
  archive CODE_SIGN_IDENTITY='' CODE_SIGNING_REQUIRED=NO CODE_SIGNING_ALLOWED=NO \
  2>&1 | tee build/xcodebuild.log

APP="$ROOT/build/InkPhrase.xcarchive/Products/Applications/InkPhrase.app"
test -d "$APP"
EXECUTABLE=$(/usr/libexec/PlistBuddy -c 'Print CFBundleExecutable' "$APP/Info.plist")
PLATFORM=$(/usr/libexec/PlistBuddy -c 'Print DTPlatformName' "$APP/Info.plist")
[[ "$PLATFORM" == "iphoneos" ]] || { echo 'Refusing to package a simulator build.' >&2; exit 1; }
xcrun lipo -archs "$APP/$EXECUTABLE" | grep -qw arm64
test -s "$APP/main.jsbundle"
STAGING="$(mktemp -d "$ROOT/build/package.XXXXXX")"
mkdir -p "$STAGING/Payload"
ditto "$APP" "$STAGING/Payload/InkPhrase.app"
ditto -c -k --keepParent "$STAGING/Payload" "$ROOT/build/InkPhrase-unsigned.ipa"
shasum -a 256 build/InkPhrase-unsigned.ipa > build/InkPhrase-unsigned.ipa.sha256
echo 'Created build/InkPhrase-unsigned.ipa. Sign it with your own Apple Account using AltStore Classic before installation.'
