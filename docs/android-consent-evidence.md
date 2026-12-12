# Android consent evidence — 2026-12-12

Scope: debug APK, simulated EEA, Android emulator; not production GDPR certification.

- Tested commit: `0ac0f94a3b304e997eb1afc9b1072b560412425d`.
- [Workflow run 12](https://github.com/ibraridrees333-cmyk/gulf-salary-calculator/actions/runs/48970599008): completed successfully; debug assembly, emulator step and artifact upload passed.
- Job 150620282432 logs at 11:53:41 UTC confirm independent persisted accept (`11111111111`) and reject (`00000000000`) purpose consent outcomes. Smoke script also asserts GDPR applies, nonempty TC string, vendor consent outcomes and form callback, and checks for specified ad/error log markers.
- [Evidence artifact](https://github.com/ibraridrees333-cmyk/gulf-salary-calculator/actions/runs/48970599008/artifacts/16615680885), expires 2027-03-12. SHA256 `15e85385949e415fa0ea7a4b593cbe656c7e0688d54827b37ee2c9c1a925aaf4` as reported by GitHub.

## Remaining gates (not verified)
- Review actual screenshots and preference XML; coordinate taps depend on fixed emulator size and consent UI layout.
- Verify consent persistence after restart, privacy options reopening and withdrawal, non-EEA behavior, offline/error behavior and fail-closed ad gating.
- Verify production configuration, SDK data collection, privacy policy, Play Data Safety declarations and release build separately. Absence of selected log markers does not prove absence of network requests.
- Do not enable real ads or publish without owner approval. No new paid CI run requested for this documentation update.
