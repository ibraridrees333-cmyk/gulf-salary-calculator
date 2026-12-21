/* Shared offline timesheet draft model. No authentication or payroll authority. */
const draftFields = ['date','currency','regularMinutes','overtimeMinutes','source'];
function snapshot(input, fields, exact = false) {
  try {
    if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
    if (exact && Reflect.ownKeys(input).length !== fields.length) return null;
    const result = Object.create(null);
    for (const key of fields) {
      const descriptor = Object.getOwnPropertyDescriptor(input, key);
      if (!descriptor || !Object.prototype.hasOwnProperty.call(descriptor, 'value')) return null;
      result[key] = descriptor.value;
    }
    return result;
  } catch { return null; }
}
function validateDraft(input) {
  const d = snapshot(input, [...draftFields,'status'], true);
  if (!d) return false;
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
  const values = snapshot(input, draftFields);
  if (!values) throw new Error('Invalid timesheet draft');
  const d = {...values,status:'draft'};
  if (!validateDraft(d)) throw new Error('Invalid timesheet draft');
  return Object.freeze(d);
}
if (typeof module !== 'undefined') module.exports = {validateDraft,makeDraft};
