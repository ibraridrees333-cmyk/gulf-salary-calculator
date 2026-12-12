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
# UMP WebView is visually present but accessibility dump is empty on this emulator.
# Coordinates are based on the reviewed 320x640 screenshot; fail if size differs.
adb shell wm size | tee emulator-results/display-size.txt
grep -q '320x640' emulator-results/display-size.txt
adb shell input tap 160 477
sleep 8
adb exec-out screencap -p > emulator-results/after-consent.png
adb logcat -d > emulator-results/accept-log.txt
grep -Ei 'UserMessagingPlatform.*(dismiss|consent_signal)|GulfAds' emulator-results/accept-log.txt | tail -40 || true || true
# Preserve consent preferences as evidence; no ad requests are made here.
adb shell run-as "$pkg" ls shared_prefs > emulator-results/accept-prefs-list.txt 2>&1 || true
adb shell run-as "$pkg" cat shared_prefs/${pkg}_preferences.xml > emulator-results/accept-prefs.xml 2>&1 || true
# Reset app for independent rejection path.
adb shell am force-stop "$pkg"
adb shell pm clear "$pkg"
adb logcat -c
adb shell am start -W -n "$pkg/.MainActivity" --ez test_eea true
sleep 60
adb exec-out screencap -p > emulator-results/reject-before.png
adb shell input tap 160 538
sleep 5
adb exec-out screencap -p > emulator-results/manage-options.png
adb shell uiautomator dump /sdcard/options.xml || true
adb pull /sdcard/options.xml emulator-results/options.xml || true
adb logcat -d > emulator-results/reject-log.txt
echo 'Consent tap and manage-options evidence captured; manual review required.'
exit 1
