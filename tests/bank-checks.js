/* Checks on a question's choices that are worth testing on their own, apart
 * from the validator that runs them over a bank (tests/validate-bank.js).
 * Synced from the trainer-engine repo; do not edit in an app repo. */

// A choice that is a number, alone or with a unit: "371", "1,500 feet",
// "$250", "12.5%", "0.04". Returns the figure's digits either side of the
// decimal point and whatever surrounds it, or null for anything else
// (ranges, fractions, times, prose).
function parseNumeric(choice) {
  const m = /^\s*(\D*?)(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?(\D*)$/.exec(String(choice));
  if (!m) return null;
  const [, before, whole, frac = '', after] = m;
  // A letter before the figure makes it a label ("Class 3", "Rule 12").
  if (/[a-z]/i.test(before)) return null;
  return { whole: whole.replace(/,/g, ''), frac, unit: (before + '|' + after).trim().toLowerCase() };
}

// The coarsest round step a whole number sits on: the largest of 1, 2, 5,
// 10, 20, 50, 100, ... that divides it. 371 -> 1, 135 -> 5, 250 -> 50,
// 500 -> 500. People inventing a figure reach for a coarse step; a figure
// read off a table lands wherever it lands. Quarter steps are left out on
// purpose: 25 among 15, 35 and 45 is one more rung of the same ladder, not
// a rounder figure than its neighbours.
const STEPS = [];
for (let k = 1; k <= 1e12; k *= 10) STEPS.push(k, 2 * k, 5 * k);
STEPS.sort((a, b) => b - a);
function step(n) {
  return STEPS.find(s => n % s === 0) || 1;
}

// How far apart the steps must be before the difference is a pattern a
// test-taker would see rather than an accident of the figures.
const TELL_RATIO = 5;

/* The numeric tell: every choice is a figure in the same unit, and the
 * correct one stands apart from all the others in how round it is. "371
 * feet" among 100, 250 and 500 can be picked by anyone who notices it is the
 * one the author did not make up, and so can "600" among 585, 615 and 630.
 * Returns 'precise' when the answer is much the most exact figure, 'round'
 * when it is much the roundest, and null when there is no tell (or the
 * choices are not all figures in one unit).
 */
function numericTell(q) {
  if (!q || !Array.isArray(q.choices) || q.choices.length < 3) return null;
  const parsed = q.choices.map(parseNumeric);
  if (parsed.some(x => !x)) return null;
  if (new Set(parsed.map(x => x.unit)).size > 1) return null;
  // Line the decimals up, so 0.5 and 0.25 compare as 50 and 25.
  const places = Math.max(...parsed.map(x => x.frac.length));
  const values = parsed.map(x => Number(x.whole + x.frac.padEnd(places, '0')));
  // Zero sits on every step, so it says nothing about how round the rest are.
  if (values.some(v => !Number.isSafeInteger(v) || v === 0)) return null;
  const steps = values.map(step);
  const mine = steps[q.answer];
  const others = steps.filter((_, i) => i !== q.answer);
  if (mine * TELL_RATIO <= Math.min(...others)) return 'precise';
  if (mine >= TELL_RATIO * Math.max(...others)) return 'round';
  return null;
}

module.exports = { numericTell, parseNumeric, step };
