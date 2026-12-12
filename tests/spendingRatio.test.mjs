import test from 'node:test';
import assert from 'node:assert/strict';
import { spendingRatio } from '../src/utils/spendingRatio.ts';

test('income and current available balance are independent bases', () => {
  assert.equal(spendingRatio(9500, 18000).value.toFixed(1), '52.8');
  assert.equal(spendingRatio(9500, 25000).value, 38);
});
test('thresholds and overspend retain the actual percentage', () => {
  for (const [value, tone] of [[0,'green'],[59,'green'],[60,'yellow'],[79,'yellow'],[80,'orange'],[100,'orange'],[125,'red']]) {
    assert.deepEqual(spendingRatio(value, 100), { value, width: Math.min(value, 100), tone });
  }
});
test('nonpositive and invalid bases do not produce a percentage', () => {
  for (const base of [0,-10,Infinity,NaN]) assert.equal(spendingRatio(50,base),null);
});
