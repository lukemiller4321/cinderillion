// Picks each day's prompts. Shared by the game (index.html) and the checker (check.html),
// so both always agree on which prompts a date gets.
(function(){
  // A random number generator seeded by a string, so the same date always gives the same order.
  const rng=seed=>{let h=1779033703;for(const c of seed)h=Math.imul(h^c.charCodeAt(0),3432918353),h=h<<13|h>>>19;return()=>{h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^=h>>>16)>>>0)/4294967296}};
  window.shuffleIds=(arr,seed)=>{const r=rng(seed),o=[...arr];for(let i=o.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[o[i],o[j]]=[o[j],o[i]]}return o};
  // A set of n prompts: the ones listed first, then from `order`, with at most one prompt per cat
  // (so one kind of prompt doesn't crowd a day). Falls back to ignoring cat only if the bank runs short.
  window.pickSet=(byId,first,order,n)=>{
    const ids=[],cats=new Set();
    const add=(id,capped)=>{const p=byId[id];if(!p||ids.length>=n||ids.includes(id)||(capped&&p.cat&&cats.has(p.cat)))return;ids.push(id);if(p.cat)cats.add(p.cat)};
    first.forEach(id=>add(id,false));
    order.forEach(id=>add(id,true));
    order.forEach(id=>add(id,false));
    return ids;
  };
  // A date's set: the schedule if it lists the date, topped up from a date-seeded shuffle of the bank.
  // `prompts` must be the playable prompts (ones with answers), in prompts.json order.
  window.dailySet=(prompts,schedule,date,n)=>{
    const byId=Object.fromEntries(prompts.map(p=>[p.id,p]));
    return pickSet(byId,(schedule||{})[date]||[],shuffleIds(prompts.map(p=>p.id),date),n);
  };
})();
