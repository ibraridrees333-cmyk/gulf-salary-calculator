'use strict';
// Oman Royal Decree 53/2023, Article 71, checked 2026-12-17.
// https://mol.gov.om/Laborlaw
// Ordinary cash overtime only; caller supplies verified basic hourly wage
// and preclassified eligible hours. Excludes Article 72, holidays, rest days,
// compensatory leave, consent, hour limits, wage divisor and rounding.
function omanMinimumOvertime({basicHourly, dayHours, nightHours}) {
  if (![basicHourly, dayHours, nightHours].every(x => typeof x === 'number' && Number.isFinite(x) && x >= 0)) {
    throw new RangeError('Invalid basic hourly wage or overtime hours');
  }
  const result = basicHourly * dayHours * 1.25 + basicHourly * nightHours * 1.5;
  if (!Number.isFinite(result)) throw new RangeError('Overtime overflow');
  return result;
}
module.exports = {omanMinimumOvertime};
