/* Shared offline timesheet draft model. No authentication or payroll authority. */
const draftFields = ['date','currency','regularMinutes','overtimeMinutes','source'];
function hasOwnFields(input, fields) {
  return !!input && typeof input === 'object' && !Array.isArray(input) &&
    fields.every(key => {
      const descriptor = Object.getOwnPropertyDescriptor(input, key);
      return !!descriptor && Object.prototype.hasOwnProperty.call(descriptor, 'value');
    });
}
function validateDraft(d) {
  if (!hasOwnFields(d, [...draftFields,'status'])) return false;
  if (Reflect.ownKeys(d).length !== draftFields.length + 1) return false;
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
  if (!hasOwnFields(input, draftFields)) throw new Error('Invalid timesheet draft');
  const d = {date:input.date,currency:input.currency,regularMinutes:input.regularMinutes,
    overtimeMinutes:input.overtimeMinutes,source:input.source,status:'draft'};
  if (!validateDraft(d)) throw new Error('Invalid timesheet draft');
  return Object.freeze(d);
}
if (typeof module !== 'undefined') module.exports = {validateDraft,makeDraft};
