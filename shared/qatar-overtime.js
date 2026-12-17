'use strict';
// Qatar Labour Law 14/2004, Article 74, checked 2026-12-17.
// https://officialgazette.gov.qa/legislations/800cf3cc-7799-4405-a5eb-c16408300d73
// Ordinary overtime only; caller verifies eligibility and basic hourly wage.
// Excludes night work, rest days, holidays, classification, divisor and rounding.
function qatarMinimumOrdinaryOvertime({basicHourly, ordinaryHours} = {}) {
  if (![basicHourly, ordinaryHours].every(x => typeof x === 'number' && Number.isFinite(x) && x >= 0)) {
    throw new RangeError('Invalid basic hourly wage or overtime hours');
  }
  const result = basicHourly * ordinaryHours * 1.25;
  if (!Number.isFinite(result)) throw new RangeError('Overtime overflow');
  return result;
}
module.exports = {qatarMinimumOrdinaryOvertime};
