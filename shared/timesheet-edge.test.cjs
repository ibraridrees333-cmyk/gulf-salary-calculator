const assert = require('node:assert/strict');
const test = require('node:test');
const { makeDraft, validateDraft } = require('./timesheet-draft.js');
const base = {date:'2024-02-29',currency:'AED',regularMinutes:480,overtimeMinutes:60,source:'scan'};
test('inherited required fields are rejected', () => {
  const input = Object.create(base);
  assert.throws(() => makeDraft(input), /Invalid timesheet draft/);
  assert.equal(validateDraft(Object.create({...base,status:'draft'})),false);
});
test('symbol and non-enumerable extra fields are rejected by validator', () => {
  const draft = {...makeDraft(base),[Symbol('role')]:'owner'};
  assert.equal(validateDraft(draft),false);
  const hidden = {...makeDraft(base)};
  Object.defineProperty(hidden,'role',{value:'owner'});
  assert.equal(validateDraft(hidden),false);
});
test('non-finite and coerced minute values are rejected', () => {
  for (const field of ['regularMinutes','overtimeMinutes']) {
    for (const value of [NaN,Infinity,-Infinity,'60',null,true]) {
      const input = {...base,[field]:value};
      assert.throws(() => makeDraft(input), /Invalid timesheet draft/);
      assert.equal(validateDraft({...input,status:'draft'}),false);
    }
  }
});
