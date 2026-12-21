const assert = require('node:assert/strict');
const test = require('node:test');
const { makeDraft, validateDraft } = require('./timesheet-draft.js');
const base = {date:'2024-02-29',currency:'AED',regularMinutes:480,overtimeMinutes:60,source:'scan',status:'draft'};
test('does not invoke get trap',()=>{
 const input=new Proxy(base,{get(){throw Error('get trap');}});
 assert.deepEqual(makeDraft(input),base);
 assert.equal(validateDraft(input),true);
});
test('invalid descriptor cannot be masked by get trap',()=>{
 const input=new Proxy({...base,regularMinutes:-1},{get(t,k){return base[k];}});
 assert.equal(validateDraft(input),false);
 assert.throws(()=>makeDraft(input),/Invalid timesheet draft/);
});
test('throwing descriptor trap fails closed',()=>{
 const input=new Proxy(base,{getOwnPropertyDescriptor(){throw Error('trap');}});
 assert.equal(validateDraft(input),false);
 assert.throws(()=>makeDraft(input),/Invalid timesheet draft/);
});
