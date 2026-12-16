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
adb shell am start -W -n "$pkg/.MainActivity" --ez test_eea true --ez reset_ump_consent true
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
grep -Ei 'UserMessagingPlatform.*(dismiss|consent_signal)|GulfAds' emulator-results/accept-log.txt | tail -40 || true
# Preserve consent preferences as evidence; no ad requests are made here.
adb shell run-as "$pkg" ls shared_prefs > emulator-results/accept-prefs-list.txt 2>&1 || true
adb shell run-as "$pkg" cat shared_prefs/${pkg}_preferences.xml > emulator-results/accept-prefs.xml 2>&1 || true
# Restart without clearing data or resetting UMP. Keep simulated EEA mode (no ads).
restart_and_capture() {
  local phase="$1"
  adb shell am force-stop "$pkg"
  adb logcat -c
  adb shell am start -W -n "$pkg/.MainActivity" --ez test_eea true
  local ready=false
  for attempt in $(seq 1 30); do
    adb logcat -d > "emulator-results/${phase}-restart-log.txt"
    if grep -Eq 'GulfAds.*(CONSENT_UPDATE_ERROR|CONSENT_FORM_ERROR|TEST_AD_LOADED|TEST_AD_FAILED)|FATAL EXCEPTION' "emulator-results/${phase}-restart-log.txt"; then
      echo "Unexpected consent/ad error during $phase restart" >&2
      return 1
    fi
    if grep -q 'CONSENT_FORM_CALLBACK 3' "emulator-results/${phase}-restart-log.txt"; then
      ready=true
      break
    fi
    sleep 2
  done
  [[ "$ready" == true ]]
  grep -q 'EEA_TEST_MODE' "emulator-results/${phase}-restart-log.txt"
  adb shell pidof "$pkg"
  adb exec-out screencap -p > "emulator-results/${phase}-restart.png"
  adb shell run-as "$pkg" cat shared_prefs/${pkg}_preferences.xml > "emulator-results/${phase}-restart-prefs.xml"
}
restart_and_capture accept
# Reset app for independent rejection path.
adb shell am force-stop "$pkg"
adb shell pm clear "$pkg"
adb logcat -c
adb shell am start -W -n "$pkg/.MainActivity" --ez test_eea true --ez reset_ump_consent true
sleep 60
adb exec-out screencap -p > emulator-results/reject-before.png
adb shell input tap 160 538
sleep 5
adb exec-out screencap -p > emulator-results/manage-options.png
adb shell uiautomator dump /sdcard/options.xml || true
adb pull /sdcard/options.xml emulator-results/options.xml || true
adb logcat -d > emulator-results/reject-log.txt
# Confirm default (no opt-in) choices on the reviewed Manage your data screen.
adb shell input tap 160 477
sleep 10
adb exec-out screencap -p > emulator-results/reject-after.png
adb logcat -d > emulator-results/reject-final-log.txt
adb shell run-as "$pkg" cat shared_prefs/${pkg}_preferences.xml > emulator-results/reject-prefs.xml
restart_and_capture reject
# Verify independent persisted consent outcomes and compare after restart.
python3 - <<'PY'
import xml.etree.ElementTree as ET
for path, accepted in [('accept', True), ('reject', False)]:
    root = ET.parse(f'emulator-results/{path}-prefs.xml').getroot()
    prefs = {e.attrib['name']: e.text or e.attrib.get('value', '') for e in root}
    assert prefs.get('IABTCF_gdprApplies') == '1', path
    assert prefs.get('IABTCF_TCString'), path
    purposes = prefs.get('IABTCF_PurposeConsents', '')
    vendors = prefs.get('IABTCF_VendorConsents', '')
    assert purposes and vendors, path
    assert ('1' in purposes and '1' in vendors) if accepted else (set(purposes) == {'0'} and set(vendors) == {'0'}), path
    restart_root = ET.parse(f'emulator-results/{path}-restart-prefs.xml').getroot()
    restarted = {e.attrib['name']: e.text or e.attrib.get('value', '') for e in restart_root}
    assert restarted.get('IABTCF_gdprApplies') == '1', path
    assert restarted.get('IABTCF_TCString'), path
    assert restarted.get('IABTCF_PurposeConsents') == purposes, (path, 'purposes changed after restart')
    assert restarted.get('IABTCF_VendorConsents') == vendors, (path, 'vendors changed after restart')
    print(path, 'persisted consent verified across restart', purposes)
PY
for log in accept-log reject-final-log; do
  grep -q 'CONSENT_FORM_CALLBACK 3' "emulator-results/$log.txt"
  if grep -Eq 'GulfAds.*(CONSENT_UPDATE_ERROR|CONSENT_FORM_ERROR|TEST_AD_LOADED|TEST_AD_FAILED)|FATAL EXCEPTION' "emulator-results/$log.txt"; then exit 1; fi
done
echo 'Consent evidence captured; screenshots require manual review.'
