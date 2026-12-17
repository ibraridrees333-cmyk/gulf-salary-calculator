'use strict';
// Saudi Labour Law Art. 107: cash overtime only, for already classified hours.
// Caller supplies verified hourly wages; no assumptions about monthly divisor.
// https://www.hrsd.gov.sa/sites/default/files/2025-12/awareness-guide-on-the-rights-and-duties-of-employers-and-workers---1-.pdf#page=6
function saudiCashOvertime({basicHourly, actualHourly, overtimeHours}) {
  if (![basicHourly, actualHourly, overtimeHours].every(x => typeof x === 'number' && Number.isFinite(x) && x >= 0) || actualHourly < basicHourly) {
    throw new RangeError('Invalid hourly wages or overtime hours');
  }
  const result = (actualHourly + basicHourly * 0.5) * overtimeHours;
  if (!Number.isFinite(result)) throw new RangeError('Overtime overflow');
  return result;
}
module.exports = {saudiCashOvertime};
