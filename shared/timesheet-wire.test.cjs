const assert = require('node:assert/strict');
const test = require('node:test');
const { makeDraft, validateDraft } = require('./timesheet-draft.js');
for (const currency of ['AED','SAR','KWD','OMR','QAR','BHD']) {
  test(`JSON transport preserves ${currency} draft`, () => {
    for (const source of ['manual','scan']) {
      const draft = makeDraft({date:'2026-12-24',currency,regularMinutes:480,overtimeMinutes:60,source});
      const received = JSON.parse(JSON.stringify(draft));
      assert.equal(validateDraft(received),true);
      assert.deepEqual(makeDraft(received),draft);
      assert.equal(validateDraft({...received,status:'approved'}),false);
      assert.equal(validateDraft({...received,role:'owner'}),false);
    }
  });
}
