'use strict';
// Kuwait private-sector Labour Law 6/2010, Article 66, checked 2026-12-17.
// https://www.manpower.gov.kw/docs/LaborLaw/Labor_Law_Eng.pdf#page=23
// Caller verifies ordinary hourly remuneration under Article 56 and eligible hours.
// Excludes rest days, holidays, eligibility, hour limits, divisor and rounding.
function kuwaitMinimumOrdinaryOvertime({ordinaryHourly, ordinaryHours} = {}) {
  if (![ordinaryHourly, ordinaryHours].every(x => typeof x === 'number' && Number.isFinite(x) && x >= 0)) {
    throw new RangeError('Invalid ordinary hourly wage or overtime hours');
  }
  const result = ordinaryHourly * ordinaryHours * 1.25;
  if (!Number.isFinite(result)) throw new RangeError('Overtime overflow');
  return result;
}
module.exports = {kuwaitMinimumOrdinaryOvertime};
