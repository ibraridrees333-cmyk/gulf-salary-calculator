#!/usr/bin/env bash
set -euo pipefail
mkdir -p emulator-results
pkg=com.gulfsalary.calculator
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb shell pm clear "$pkg"
# Enable emulator networking and wait for Android to acquire a default network.
adb shell svc wifi enable
adb shell svc data enable
for attempt in $(seq 1 30); do
  if adb shell dumpsys connectivity | grep -Eq 'Active default network: [0-9]+'; then
    break
  fi
  sleep 2
done
# Record connectivity evidence without requesting ads.
{
  adb shell date
  adb shell dumpsys connectivity
  adb shell settings get global http_proxy
  adb shell 'ping -c 1 -W 3 fundingchoicesmessages.google.com' || true
  curl -sS -I --max-time 15 https://fundingchoicesmessages.google.com/ || true
  adb shell dumpsys package "$pkg" | grep -E 'INTERNET|ACCESS_NETWORK_STATE' || true
} > emulator-results/network.txt 2>&1
adb logcat -c
adb shell am start -W -n "$pkg/.MainActivity" --ez test_eea true
# Capture evidence repeatedly rather than assuming a fixed delay proves UI.
for i in $(seq 1 12); do
  sleep 5
  adb exec-out screencap -p > "emulator-results/eea-$i.png"
done
adb exec-out screencap -p > emulator-results/launch.png
adb shell uiautomator dump /sdcard/window.xml || true
adb pull /sdcard/window.xml emulator-results/window.xml || true
adb logcat -d > emulator-results/logcat.txt
grep -E 'GulfAds|TEST_AD_|ConsentDebugSettings' emulator-results/logcat.txt > emulator-results/ad-status.txt || true
cat emulator-results/ad-status.txt
adb shell pidof "$pkg"
if grep -q 'FATAL EXCEPTION' emulator-results/logcat.txt; then exit 1; fi
grep -q 'EEA_TEST_MODE' emulator-results/ad-status.txt
if grep -Eq 'CONSENT_UPDATE_ERROR|CONSENT_FORM_ERROR|TEST_AD_LOADED|TEST_AD_FAILED' emulator-results/ad-status.txt; then
  echo 'Consent test error or unexpected ad request' >&2
  exit 1
fi
grep -q 'CONSENT_STATUS 2' emulator-results/ad-status.txt
grep -q 'CONSENT_FORM_AVAILABLE true' emulator-results/ad-status.txt
# UI evidence is separate from SDK status; require visible consent-related controls.
if ! grep -Eiq 'text="[^"]*(consent|agree|reject|privacy choices|manage options|do not consent)[^"]*"' emulator-results/window.xml || ! grep -Eiq 'text="[^"]*(consent|agree|reject|manage options|do not consent)[^"]*"' emulator-results/window.xml; then
  echo 'Consent popup UI not verified; inspect screenshots' >&2
  exit 1
fi
echo 'Consent-related UI detected; screenshots and accept/reject still require review.'
