const test = require('node:test');
const assert = require('node:assert/strict');
const {validateDraft, makeDraft} = require('../shared/timesheet-draft');
const base = {date:'2028-02-29',currency:'AED',regularMinutes:480,overtimeMinutes:60,source:'manual',status:'draft'};
test('all six Gulf currencies', () => {
  for (const currency of ['AED','SAR','KWD','OMR','QAR','BHD']) assert.equal(validateDraft({...base,currency}),true);
});
test('reject invalid dates', () => {
  for (const date of ['2027-02-29','2028-02-30','2028-13-01','2028-2-01']) assert.equal(validateDraft({...base,date}),false);
});
test('reject invalid minutes', () => {
  for (const overtimeMinutes of [-1,0.5,NaN,Infinity,'60',961]) assert.equal(validateDraft({...base,overtimeMinutes}),false);
});
test('accept exact daily boundary', () => assert.equal(validateDraft({...base,overtimeMinutes:960}),true));
test('reject unknown currency, source and approval', () => {
  for (const patch of [{currency:'USD'},{source:'unknown'},{status:'approved'}]) assert.equal(validateDraft({...base,...patch}),false);
});
test('scan remains immutable draft and drops extra fields', () => {
  const d=makeDraft({...base,source:'scan',status:'approved',ownerId:'untrusted'});
  assert.equal(d.status,'draft'); assert.equal(d.source,'scan'); assert.equal(Object.isFrozen(d),true); assert.equal('ownerId' in d,false);
});
test('invalid input rejected by factory', () => assert.throws(()=>makeDraft({...base,regularMinutes:-1}),/Invalid timesheet draft/));
test('missing draft rejected', () => { for(const d of [null,undefined,{},42]) assert.equal(validateDraft(d),false); });
