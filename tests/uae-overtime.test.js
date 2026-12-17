'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {uaeMinimumOvertime: calc} = require('../shared/uae-overtime');
const base = {basicHourly: 8, ordinaryHours: 2, nightHours: 2, shiftWorker: false};
test('Article 19 ordinary overtime', () => assert.equal(calc({...base, nightHours: 0}), 20));
test('Article 19 eligible night overtime', () => assert.equal(calc({...base, ordinaryHours: 0}), 24));
test('mixed overtime', () => assert.equal(calc(base), 44));
test('shift worker exception', () => assert.equal(calc({...base, shiftWorker: true}), 40));
test('fractional and zero inputs', () => {
  assert.equal(calc({...base, ordinaryHours: 0.5, nightHours: 0.25}), 8);
  assert.equal(calc({...base, basicHourly: 0}), 0);
  assert.equal(calc({...base, ordinaryHours: 0, nightHours: 0}), 0);
});
test('invalid numeric fields', () => {
  for (const field of ['basicHourly', 'ordinaryHours', 'nightHours']) {
    for (const value of [-1, NaN, Infinity, '2', null, undefined]) {
      assert.throws(() => calc({...base, [field]: value}), RangeError);
    }
  }
});
test('shift status must be explicit boolean', () => {
  for (const value of [undefined, null, 0, 1, 'false', 'true']) {
    assert.throws(() => calc({...base, shiftWorker: value}), RangeError);
  }
});
test('overflow rejected', () => assert.throws(() => calc({...base, basicHourly: 1e308}), RangeError));
