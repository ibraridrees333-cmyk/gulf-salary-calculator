const assert = require('node:assert/strict');
const test = require('node:test');
const { makeDraft, validateDraft } = require('./timesheet-draft.js');
const base = {date:'2024-02-29',currency:'AED',regularMinutes:480,overtimeMinutes:60,source:'manual'};
for (const currency of ['AED','SAR','KWD','OMR','QAR','BHD']) {
  test(`valid draft: ${currency}`, () => {
    const draft = makeDraft({...base,currency});
    assert.equal(validateDraft(draft),true);
    assert.equal(Object.isFrozen(draft),true);
    assert.equal(draft.status,'draft');
  });
}
for (const patch of [{date:'2023-02-29'},{currency:'USD'},{regularMinutes:-1},{overtimeMinutes:0.5},{regularMinutes:1440},{source:'unknown'}]) {
  test(`invalid input: ${JSON.stringify(patch)}`, () => {
    assert.throws(() => makeDraft({...base,...patch}), /Invalid timesheet draft/);
    assert.equal(validateDraft({...base,...patch,status:'draft'}),false);
  });
}
test('daily boundary and scan source', () => {
  assert.equal(validateDraft(makeDraft({...base,regularMinutes:1440,overtimeMinutes:0,source:'scan'})),true);
});
test('accessors rejected without invocation', () => {
  let calls = 0;
  const input = {...base};
  Object.defineProperty(input,'currency',{get(){calls++; return 'AED';}});
  assert.throws(() => makeDraft(input), /Invalid timesheet draft/);
  Object.defineProperty(input,'status',{value:'draft'});
  assert.equal(validateDraft(input),false);
  assert.equal(calls,0);
});
test('constructor strips authority fields; validator rejects them', () => {
  const draft = makeDraft({...base,status:'approved',role:'owner'});
  assert.equal(draft.status,'draft');
  assert.equal(Object.hasOwn(draft,'role'),false);
  assert.equal(validateDraft({...draft,role:'owner'}),false);
  assert.equal(validateDraft({...draft,status:'approved'}),false);
});
