# Saudi cash overtime — narrow calculation prototype
Verified 2026-12-17 against HRSD Article 107 and the December 2025 awareness guide: https://www.hrsd.gov.sa/sites/default/files/2025-12/awareness-guide-on-the-rights-and-duties-of-employers-and-workers---1-.pdf#page=6

The helper accepts independently verified basic and actual hourly wages and already classified overtime hours. It does not determine eligibility, statutory limits, monthly divisors, rounding, compensatory leave or sector exceptions. It is not connected to the UI or payroll. The official example uses 4000/240 and 6000/240 for three hours, yielding approximately SAR 100. Run `node --test tests/saudi-overtime.test.js` before integration.
