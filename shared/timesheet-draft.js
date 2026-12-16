/* Shared offline timesheet draft model. No authentication or payroll authority. */
function validateDraft(d) {
  if (!d || typeof d !== 'object') return false;
  if (!['AED','SAR','KWD','OMR','QAR','BHD'].includes(d.currency)) return false;
  if (typeof d.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(d.date)) return false;
  const date = new Date(d.date + 'T00:00:00Z');
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0,10) !== d.date) return false;
  return Number.isInteger(d.regularMinutes) && Number.isInteger(d.overtimeMinutes) &&
    d.regularMinutes >= 0 && d.overtimeMinutes >= 0 &&
    d.regularMinutes + d.overtimeMinutes <= 1440 &&
    ['manual','scan'].includes(d.source) && d.status === 'draft';
}
function makeDraft(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Invalid timesheet draft');
  const d = {date:input.date,currency:input.currency,regularMinutes:input.regularMinutes,
    overtimeMinutes:input.overtimeMinutes,source:input.source,status:'draft'};
  if (!validateDraft(d)) throw new Error('Invalid timesheet draft');
  return Object.freeze(d);
}
if (typeof module !== 'undefined') module.exports = {validateDraft,makeDraft};
