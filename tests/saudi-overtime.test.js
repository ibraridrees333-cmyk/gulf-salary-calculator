'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {saudiCashOvertime: calc} = require('../shared/saudi-overtime');
test('HRSD official example', () => assert.ok(Math.abs(calc({basicHourly:4000/240,actualHourly:6000/240,overtimeHours:3})-100)<1e-9));
test('equal wages', () => assert.equal(calc({basicHourly:20,actualHourly:20,overtimeHours:2}),60));
test('zero hours', () => assert.equal(calc({basicHourly:20,actualHourly:25,overtimeHours:0}),0));
test('invalid values', () => {
 for(const x of [-1,NaN,Infinity,'2',null]) assert.throws(()=>calc({basicHourly:20,actualHourly:25,overtimeHours:x}),RangeError);
 assert.throws(()=>calc({basicHourly:30,actualHourly:25,overtimeHours:1}),RangeError);
 assert.throws(()=>calc({basicHourly:1e308,actualHourly:1e308,overtimeHours:2}),RangeError);
});
