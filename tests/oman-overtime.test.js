'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {omanMinimumOvertime: calc} = require('../shared/oman-overtime');
test('Article 71 daytime minimum', () => assert.equal(calc({basicHourly:4,dayHours:2,nightHours:0}),10));
test('Article 71 nighttime minimum', () => assert.equal(calc({basicHourly:4,dayHours:0,nightHours:2}),12));
test('mixed overtime', () => assert.equal(calc({basicHourly:4,dayHours:2,nightHours:2}),22));
test('fractional hours', () => assert.equal(calc({basicHourly:8,dayHours:0.5,nightHours:0.25}),8));
test('zero hours or wage', () => {
  assert.equal(calc({basicHourly:4,dayHours:0,nightHours:0}),0);
  assert.equal(calc({basicHourly:0,dayHours:2,nightHours:2}),0);
});
test('invalid or missing input in each field', () => {
  for (const field of ['basicHourly','dayHours','nightHours']) {
    for (const value of [-1,NaN,Infinity,'2',null,undefined]) {
      assert.throws(() => calc({...{basicHourly:4,dayHours:2,nightHours:2},[field]:value}),RangeError);
    }
  }
});
test('overflow rejected', () => assert.throws(() => calc({basicHourly:1e308,dayHours:2,nightHours:2}),RangeError));
