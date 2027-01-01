const assert = require('node:assert/strict');
require('../js/game-rules.js');
const rules=globalThis.TrainerGames;
const history=Array.from({length:12},()=>({hit:true,ms:4000}));
assert.equal(rules.level([]),'balanced');
assert.equal(rules.level(history),'stretch');
assert.equal(rules.level(history.map(()=>({hit:false}))),'guided');
assert.equal(rules.fast(600,history),true);
assert.equal(rules.fast(1200,history),false);
assert.equal(rules.fast(0,[]),false);
const cards=[.1,.4,.9,1.3,1.6].map((weight,id)=>({weight,id}));
assert.deepEqual(rules.adaptive(cards,'guided'),[0,1,2,4,3]);
assert.deepEqual(rules.adaptive(cards,'stretch'),[2,3,1,4,0]);
assert.deepEqual(rules.streak('2026-12-30','2027-01-01',9,1),{count:9,freezes:0,used:1});
assert.deepEqual(rules.streak('2026-12-30','2027-01-02',9,1),{count:0,freezes:1,used:0});
assert.deepEqual(rules.streak('2026-12-31','2027-01-01',9,1),{count:9,freezes:1,used:0});
const log=[0,8,38,102,193].map(day=>({ts:day*86400000,rating:3,id:'x'}));
for (const [i,n] of [7,30,60,90].entries()) {
  assert.deepEqual(rules.milestones(log.slice(0,i+2)),{x:n});
}
assert.deepEqual(rules.milestones([log[0],{...log[1],rating:1}]),{});
assert.deepEqual(rules.contest([3,3,0],1,[.6,.6,1]),[2,2,0]);
assert.deepEqual(rules.contest([3,3,0],15,[.6,.6,1]),[3,3,0]);
assert.equal(rules.groupPick([[1,2],[3,4]],[4,3]),1);
assert.equal(rules.groupPick([[1,2],[3,4]],[1,3]),-1);
console.log('Game rules OK');
