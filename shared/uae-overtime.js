'use strict';
// UAE Federal Decree-Law 33/2021, Article 19(2)-(3), checked 2026-12-17.
// https://mohre.gov.ae/en/guidance-and-awareness-portal-new/employee-companies/dear-worker-know-your-rights
// Caller verifies eligibility, basic hourly wage and non-overlapping overtime buckets.
// Night hours are 22:00–04:00; shift workers do not receive the Article 19(3) premium.
// Excludes holidays, rest days, divisors, rounding and contractual premiums.
function uaeMinimumOvertime({basicHourly, ordinaryHours, nightHours, shiftWorker} = {}) {
  if (![basicHourly, ordinaryHours, nightHours].every(x => typeof x === 'number' && Number.isFinite(x) && x >= 0) || typeof shiftWorker !== 'boolean') {
    throw new RangeError('Invalid hourly wage, overtime hours or shift status');
  }
  const result = basicHourly * ordinaryHours * 1.25 + basicHourly * nightHours * (shiftWorker ? 1.25 : 1.5);
  if (!Number.isFinite(result)) throw new RangeError('Overtime overflow');
  return result;
}
module.exports = {uaeMinimumOvertime};
