'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {qatarMinimumOrdinaryOvertime: calc} = require('../shared/qatar-overtime');
test('Article 74 ordinary overtime minimum', () => assert.equal(calc({basicHourly:10,ordinaryHours:2}),25));
test('fractional hours and wage', () => assert.equal(calc({basicHourly:7.5,ordinaryHours:0.5}),4.6875));
test('zero hours or wage', () => {
  assert.equal(calc({basicHourly:10,ordinaryHours:0}),0);
  assert.equal(calc({basicHourly:0,ordinaryHours:2}),0);
});
test('invalid or missing inputs', () => {
  for (const field of ['basicHourly','ordinaryHours']) {
    for (const value of [-1,NaN,Infinity,'2',null,undefined]) {
      assert.throws(() => calc({...{basicHourly:10,ordinaryHours:2},[field]:value}),RangeError);
    }
  }
  assert.throws(() => calc(),RangeError);
});
test('overflow rejected', () => assert.throws(() => calc({basicHourly:1e308,ordinaryHours:2}),RangeError));
