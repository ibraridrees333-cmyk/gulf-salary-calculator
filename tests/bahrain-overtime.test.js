'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {bahrainMinimumOvertime: calc} = require('../shared/bahrain-overtime');
test('Article 54 daytime minimum', () => assert.equal(calc({dueHourly:10,dayHours:2,nightHours:0}),25));
test('Article 54 nighttime minimum', () => assert.equal(calc({dueHourly:10,dayHours:0,nightHours:2}),30));
test('mixed overtime', () => assert.equal(calc({dueHourly:10,dayHours:2,nightHours:2}),55));
test('fractional hours', () => assert.equal(calc({dueHourly:8,dayHours:0.5,nightHours:0.25}),8));
test('zero hours', () => assert.equal(calc({dueHourly:10,dayHours:0,nightHours:0}),0));
test('invalid or missing input in each field', () => {
  for (const field of ['dueHourly','dayHours','nightHours']) {
    for (const value of [-1,NaN,Infinity,'2',null,undefined]) {
      assert.throws(() => calc({...{dueHourly:10,dayHours:2,nightHours:2},[field]:value}),RangeError);
    }
  }
});
test('overflow rejected', () => assert.throws(() => calc({dueHourly:1e308,dayHours:2,nightHours:2}),RangeError));
