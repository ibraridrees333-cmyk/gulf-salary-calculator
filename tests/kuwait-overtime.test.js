'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {kuwaitMinimumOrdinaryOvertime: calc} = require('../shared/kuwait-overtime');
test('Article 66 ordinary overtime minimum', () => assert.equal(calc({ordinaryHourly:4,ordinaryHours:2}),10));
test('fractional hours and remuneration', () => assert.equal(calc({ordinaryHourly:7.5,ordinaryHours:0.5}),4.6875));
test('zero hours or remuneration', () => {
  assert.equal(calc({ordinaryHourly:4,ordinaryHours:0}),0);
  assert.equal(calc({ordinaryHourly:0,ordinaryHours:2}),0);
});
test('invalid or missing inputs', () => {
  for (const field of ['ordinaryHourly','ordinaryHours']) {
    for (const value of [-1,NaN,Infinity,-Infinity,'2',null,undefined,true]) {
      assert.throws(() => calc({...{ordinaryHourly:4,ordinaryHours:2},[field]:value}),RangeError);
    }
  }
  assert.throws(() => calc(),RangeError);
});
test('overflow rejected', () => {
  assert.throws(() => calc({ordinaryHourly:1e308,ordinaryHours:2}),RangeError);
  assert.throws(() => calc({ordinaryHourly:Number.MAX_VALUE,ordinaryHours:1}),RangeError);
});
