#!/bin/bash
# The download: SIGN_IDENTITY="Developer ID Application: …" NOTARY_PROFILE=comma ./release.sh 1.0.0
# Builds for Apple silicon and Intel, makes build/Comma-<version>.dmg and signs it. With NOTARY_PROFILE (a name saved by
# `xcrun notarytool store-credentials`) Apple checks it too, so that it opens without a warning. Needs uv, for dmgbuild.
set -euo pipefail
cd "$(dirname "$0")"
VERSION=$1
: "${SIGN_IDENTITY:?name a Developer ID}"
export VERSION SIGN_IDENTITY
ARCHS="arm64 x86_64" ./build.sh
DMG="build/Comma-$VERSION.dmg"
uvx --from dmgbuild==1.6.5 dmgbuild -s mac/dmg.py Comma "$DMG"
codesign --force --sign "$SIGN_IDENTITY" --timestamp "$DMG"
if [ -n "${NOTARY_PROFILE:-}" ]; then
  xcrun notarytool submit "$DMG" --keychain-profile "$NOTARY_PROFILE" --wait
  xcrun stapler staple "$DMG"
  spctl --assess --type open --context context:primary-signature --verbose=2 "$DMG"
else
  echo "Not notarized: macOS will warn people who download it." >&2
fi
shasum -a 256 "$DMG"
