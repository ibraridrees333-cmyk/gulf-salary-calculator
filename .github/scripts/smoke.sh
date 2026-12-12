#!/usr/bin/env bash
set -euo pipefail
mkdir -p emulator-results
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb logcat -c
adb shell am start -W -n com.gulfsalary.calculator/.MainActivity
sleep 60
adb exec-out screencap -p > emulator-results/launch.png
adb shell uiautomator dump /sdcard/window.xml
adb pull /sdcard/window.xml emulator-results/window.xml
adb logcat -d > emulator-results/logcat.txt
adb shell pidof com.gulfsalary.calculator
if grep -q 'FATAL EXCEPTION' emulator-results/logcat.txt; then exit 1; fi

grep -E 'GulfAds|TEST_AD_' emulator-results/logcat.txt > emulator-results/ad-status.txt || true
