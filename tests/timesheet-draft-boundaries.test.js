const test = require('node:test');
const assert = require('node:assert/strict');
const {validateDraft, makeDraft} = require('../shared/timesheet-draft');
const base = {date:'2028-02-29',currency:'AED',regularMinutes:480,overtimeMinutes:60,source:'scan',status:'draft'};
test('zero minutes and full-day boundary are valid drafts', () => {
  for (const [regularMinutes,overtimeMinutes] of [[0,0],[1440,0],[0,1440]]) {
    assert.equal(validateDraft({...base,regularMinutes,overtimeMinutes}),true);
  }
});
test('reject combined minutes exceeding one day', () => {
  assert.equal(validateDraft({...base,regularMinutes:1440,overtimeMinutes:1}),false);
});
test('scan cannot inject payroll or identity fields into factory output', () => {
  const draft = makeDraft({...base,status:'approved',workerId:'other',grossPay:999,role:'owner'});
  assert.deepEqual(draft,base);
});
test('factory rejects non-object inputs and arrays', () => {
  for (const input of [null,undefined,42,'scan',true,[]]) {
    assert.throws(() => makeDraft(input), /Invalid timesheet draft/);
  }
});
test('validator and factory reject inherited fields and decorated arrays', () => {
  for (const input of [Object.create(base), Object.assign([],base)]) {
    assert.equal(validateDraft(input),false);
    assert.throws(() => makeDraft(input), /Invalid timesheet draft/);
  }
});
test('own fields on null-prototype records remain supported', () => {
  const input = Object.assign(Object.create(null),base);
  assert.equal(validateDraft(input),true);
  assert.deepEqual(makeDraft(input),base);
});
test('direct validator rejects unauthorized extra fields', () => {
  for (const extra of [{workerId:'other'},{grossPay:999},{role:'owner'}]) {
    assert.equal(validateDraft({...base,...extra}),false);
  }
});
test('direct validator rejects hidden and symbol fields', () => {
  assert.equal(validateDraft(Object.defineProperty({...base},'hidden',{value:true})),false);
  assert.equal(validateDraft({...base,[Symbol('hidden')]:true}),false);
});
