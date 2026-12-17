'use strict';
// Bahrain private-sector Labour Law 36/2012, Art. 54, checked 2026-12-17.
// https://lloc.gov.bh/Legislation/HTM/K3612
// Statutory minimum only; caller supplies verified due hourly wage and
// already classified ordinary overtime hours. No divisor, rounding,
// eligibility, rest-day/holiday or contractual premium determination.
function bahrainMinimumOvertime({dueHourly, dayHours, nightHours}) {
  if (![dueHourly, dayHours, nightHours].every(x => typeof x === 'number' && Number.isFinite(x) && x >= 0)) {
    throw new RangeError('Invalid hourly wage or overtime hours');
  }
  const result = dueHourly * dayHours * 1.25 + dueHourly * nightHours * 1.5;
  if (!Number.isFinite(result)) throw new RangeError('Overtime overflow');
  return result;
}
module.exports = {bahrainMinimumOvertime};
