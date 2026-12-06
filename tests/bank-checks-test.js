#!/usr/bin/env node
/* Unit tests for tests/bank-checks.js.
 * Synced from the trainer-engine repo; do not edit in an app repo. */
const assert = require('assert');
const { numericTell, parseNumeric, step } = require('./bank-checks.js');

const q = (choices, answer) => ({ choices, answer });

// --- parsing ---
assert.deepStrictEqual(parseNumeric('371'), { whole: '371', frac: '', unit: '|' });
assert.strictEqual(parseNumeric('1,500 feet').whole, '1500');
assert.strictEqual(parseNumeric('1,500 feet').unit, '| feet');
assert.strictEqual(parseNumeric('$250').unit, '$|');
assert.deepStrictEqual(parseNumeric('12.5%'), { whole: '12', frac: '5', unit: '|%' });
assert.strictEqual(parseNumeric('Class 3'), null, 'a label is not a figure');
assert.strictEqual(parseNumeric('10 to 15 feet'), null, 'a range is not one figure');
assert.strictEqual(parseNumeric('1/4 inch'), null, 'a fraction is not parsed');
assert.strictEqual(parseNumeric('Never'), null);

// --- the round step a figure sits on ---
assert.strictEqual(step(371), 1);
assert.strictEqual(step(135), 5);
assert.strictEqual(step(40), 20);
assert.strictEqual(step(125), 5);
assert.strictEqual(step(250), 50);
assert.strictEqual(step(500), 500);
assert.strictEqual(step(18000), 2000);
assert.strictEqual(step(20000), 20000);

// --- the tell ---
assert.strictEqual(numericTell(q(['100', '250', '371', '500'], 2)), 'precise',
  'the one figure nobody would invent');
assert.strictEqual(numericTell(q(['100 feet', '250 feet', '371 feet', '500 feet'], 2)), 'precise');
assert.strictEqual(numericTell(q(['585', '615', '600', '635'], 2)), 'round',
  'the one round figure among exact ones');
assert.strictEqual(numericTell(q(['100', '250', '371', '500'], 0)), null,
  'an odd distractor is not a tell for the answer');
assert.strictEqual(numericTell(q(['348', '371', '396', '412'], 1)), null,
  'distractors restated at the answer\'s precision');
assert.strictEqual(numericTell(q(['45', '55', '65', '75'], 1)), null, 'all alike');
assert.strictEqual(numericTell(q(['5 mph', '10 mph', '15 mph', '20 mph'], 2)), null,
  'an even ladder of figures');
assert.strictEqual(numericTell(q(['60 psi', '100 psi', '125 psi', '150 psi'], 2)), null,
  'a quarter step is a round figure too');
assert.strictEqual(numericTell(q(['15 mph', '25 mph', '35 mph', '45 mph'], 1)), null,
  'one rung of an even ladder');
assert.strictEqual(numericTell(q(['100 feet', '250 yards', '371 feet', '500 feet'], 2)), null,
  'mixed units compare nothing');
assert.strictEqual(numericTell(q(['Red', 'Green', '371', 'Blue'], 2)), null,
  'not every choice is a figure');
assert.strictEqual(numericTell(q(['True', 'False'], 0)), null, 'two choices sit out');
assert.strictEqual(numericTell(q(['1,000', '2,500', '3,712', '5,000'], 2)), 'precise',
  'thousands separators');
assert.strictEqual(numericTell(q(['0.5', '0.25', '0.1', '0.2'], 1)), null,
  'decimals line up before they are compared');
assert.strictEqual(numericTell(q(['0.5', '0.137', '1.0', '2.5'], 1)), 'precise');
assert.strictEqual(numericTell(q(['0', '10', '37', '50'], 2)), null, 'zero sits out');
assert.strictEqual(numericTell(null), null);
assert.strictEqual(numericTell({ choices: 'nope', answer: 0 }), null);

console.log('bank checks OK');
