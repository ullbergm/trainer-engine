/* Optional practice rules. No DOM, storage or dependency on a particular
   exam bank. A host supplies progress and a clock and owns its rewards. */
globalThis.TrainerGames = (() => {
  const day = 86400000;
  function level(history) {
    const rows=history.slice(-12);
    if (rows.length<5) return 'balanced';
    const rate=rows.filter(a=>a.hit).length/rows.length;
    return rate>=.85?'stretch':rate<.6?'guided':'balanced';
  }
  // Interleave cards in the learner's current difficulty band with weaker
  // material. Input order breaks ties, so the host can shuffle beforehand.
  function adaptive(rows,band) {
    const target=({guided:.15,balanced:.45,stretch:1})[band];
    const ranked=rows.slice().sort((a,b)=>b.weight-a.weight);
    const near=rows.slice().sort((a,b)=>Math.abs(a.weight-target)-Math.abs(b.weight-target));
    const used=new Set();
    const output=[];
    for (let i=0;i<rows.length;i++) {
      const list=i%4===3?ranked:near;
      while (list.length && used.has(list[0].id)) list.shift();
      if (!list.length) break;
      const row=list.shift();
      output.push(row.id);
      used.add(row.id);
    }
    return output;
  }
  function fast(ms,history) {
    if (!(ms>0)) return false;
    const sample=history.slice(-30).filter(r=>r.ms>0).map(r=>r.ms).sort((a,b)=>a-b);
    const threshold=sample.length<6?1100:Math.min(1800,Math.max(550,sample[Math.floor(sample.length/2)]*.3));
    return ms<threshold;
  }
  // A milestone requires a successful recall after an actual gap, rather
  // than simply owning the card for the specified number of days.
  function milestones(log) {
    const previous=new Map(), best=new Map();
    for (const {id,rating,ts} of log) {
      if (rating>1 && previous.has(id)) {
        const elapsed=(ts-previous.get(id))/day;
        const mark=[90,60,30,7].find(days=>elapsed>=days);
        if (mark && mark>(best.get(id)||0)) best.set(id,mark);
      }
      previous.set(id,ts);
    }
    return Object.fromEntries(best);
  }
  function streak(last,today,count,freezes) {
    const gap=Math.round((Date.parse(today)-Date.parse(last))/day)-1;
    if (gap<=0) return {count,freezes,used:0};
    if (count && gap<=freezes) return {count,freezes:freezes-gap,used:gap};
    return {count:0,freezes,used:0};
  }
  function contest(lives,round,rolls) {
    return lives.map((n,i)=>Math.max(0,n-Number(rolls[i]>Math.min(.94,.48+.075*i+.025*round))));
  }
  function groupPick(groups,picks) {
    return groups.findIndex(group=>group.length===picks.length && group.every(id=>picks.includes(id)));
  }
  return {level,adaptive,fast,milestones,streak,contest,groupPick};
})();
