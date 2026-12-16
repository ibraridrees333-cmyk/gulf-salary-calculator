# Android consent evidence — 2026-12-12

Scope: debug APK, simulated EEA, Android emulator; not production GDPR certification.

- Tested commit: `0ac0f94a3b304e997eb1afc9b1072b560412425d`.
- [Workflow run 12](https://github.com/ibraridrees333-cmyk/gulf-salary-calculator/actions/runs/48970599008): completed successfully; debug assembly, emulator step and artifact upload passed.
- Job 150620282432 logs at 11:53:41 UTC confirm independent persisted accept (`11111111111`) and reject (`00000000000`) purpose consent outcomes. Smoke script also asserts GDPR applies, nonempty TC string, vendor consent outcomes and form callback, and checks for specified ad/error log markers.
- [Evidence artifact](https://github.com/ibraridrees333-cmyk/gulf-salary-calculator/actions/runs/48970599008/artifacts/16615680885), expires 2027-03-12. SHA256 `15e85385949e415fa0ea7a4b593cbe656c7e0688d54827b37ee2c9c1a925aaf4` as reported by GitHub.

## 2026-12-17 artifact review (verified offline)
- Downloaded the existing ZIP from workflow run 48970599008; computed SHA-256 matched the GitHub digest above exactly.
- Visually reviewed initial consent screens (`eea-3.png`, `eea-7.png`, `launch.png`), `after-consent.png`, `reject-before.png`, `manage-options.png` and `reject-after.png` at the recorded 320 × 640 emulator resolution.
- Initial screen offers consent and manage options; the manage-options screen shows a purpose toggle off and a confirm-choices action. Both post-decision screenshots show the calculator and a visible Privacy Choices button. This does not establish that reopening or withdrawal works.
- Independently parsed both preferences XML files. `IABTCF_gdprApplies=1` in both; accept purpose bits were all eleven ones and reject purpose bits all eleven zeros. Vendor consent bit strings each had length 1575 (accept: 146 one bits; reject: zero one bits). Both TC strings were nonempty (accept: 778 characters; reject: 515). These are stored test outcomes, not proof of lawful processing or absence of ad traffic.
- The review used the archived debug run only; no device rerun, release APK, real ad request, or paid CI job was initiated.

## Restart test preparation (not emulator-verified)
- The EEA test previously called UMP reset on every launch. Reset is now opt-in via the debug-only `reset_ump_consent` intent extra. Existing fresh accept/reject smoke flows explicitly request reset; subsequent restarts do not.
- The smoke script captures independent accept/reject restart logs, screenshots and preferences, and fails on consent/ad error markers or changed purpose/vendor bits. No real ad IDs are introduced; simulated EEA launches retain the existing no-ad path.
- Local checks: Bash syntax passed. An offline mock-adb run using the archived XML fixtures passed when the consent bits were preserved and correctly failed when rejection changed to acceptance. This is a test of the harness, not Android behavior. Run on a real emulator before closing the persistence gate.
- Official SDK guidance: https://developers.google.com/admob/android/privacy (request a session consent refresh; reset is for debugging only).

## Remaining gates (not verified)
- Test at additional screen sizes; coordinate taps depend on fixed emulator size and consent UI layout.
- Verify consent persistence after restart, privacy options reopening and withdrawal, non-EEA behavior, offline/error behavior and fail-closed ad gating.
- Verify production configuration, SDK data collection, privacy policy, Play Data Safety declarations and release build separately. Absence of selected log markers does not prove absence of network requests.
- Do not enable real ads or publish without owner approval. No new paid CI run requested for this documentation update.
