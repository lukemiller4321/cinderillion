// Builds answer lists for prompts that pull from a data table instead of listing answers by hand.
// A prompt with "pool": "schools" takes its answers from data/schools.json, filtered by "where":
//   {"apps": [1, null], "wins": [0, 0]}   [min, max] is a number range; null means no limit
//   {"state": "TX"}                       a plain value must match exactly
//   {"state": ["OH", "IN", "MI"]}         a list of plain values matches any one of them
// Each school also gets "net" (wins minus losses), so {"net": [null, -1]} means a losing record, and "oneword".
// Bracket fields (1985–2026, First Four not counted): s16 (Sweet 16 trips since 2000), e8 (Elite Eight trips),
// seed1 (times a No. 1 seed), beat1 (wins over a No. 1 seed), otw (overtime wins), lostdd (losses as a 1–7 seed
// to a 10–16 seed). Also picks (players drafted 1990–2025) and dir (a compass word in the full name).
// Double-digit seed fields (1985–2026, First Four not counted): dd (wins as a 10–16 seed), dd13 (wins as a
// 13–16 seed), dd12 (first-round wins as a 12 seed), ddrun (most such wins in one tournament), ddlast (latest year).
// "miss": "{name} has never ..." replaces the automatic near-miss reason.
// A prompt with "pool": "draft" takes its answers from data/draft.json: every player drafted out of
// a college, 1990–2025. Each player row has these fields to filter on:
//   y (draft year), r (round), p (overall pick), s (school), d1 (true if the school is D-I today),
//   letter (first letter of the last name), first (first letter of the first name), stateword (true if the school's name has "State" in it),
//   and the school's own fields from schools.json: state, conf (today's conference), apps, wins, last.
// Every other school or player becomes a near miss, with a one-line fact explaining why it doesn't count.
// Optional: "est" overrides the popularity estimate for named answers; "place" names the state or region in misses.
(function(){
  const fits=(s,where)=>Object.entries(where||{}).every(([f,v])=>Array.isArray(v)&&typeof v[0]==='string'?v.includes(s[f])
    :Array.isArray(v)
    ?s[f]!=null&&(v[0]==null||s[f]>=v[0])&&(v[1]==null||s[f]<=v[1])
    :s[f]===v);
  const sfx=/ (jr\.?|sr\.?|ii|iii|iv)$/i;
  const lastName=n=>{const w=n.replace(sfx,'').trim().split(' ');return w[w.length-1]};
  const POOLS={
    schools:{
      name:s=>s.name,aka:s=>s.aka,
      row:s=>({...s,net:(s.wins||0)-(s.losses||0),oneword:!/\s/.test(s.name)}),
      // Famous programs are the answers most people reach for first.
      est:s=>Math.round((1+s.apps*.6+s.wins*.12)*10)/10,
      fact:(s,p)=>{
        if(!s.apps&&p.where&&p.where.apps)return `${s.name} has never made the men's tournament.`;
        if(p.miss)return p.miss.replace('{name}',s.name);
        if(p.where&&p.where.state&&!fits(s,{state:p.where.state}))return `${s.name} isn't in ${p.place||p.where.state}.`;
        if(!s.apps)return `${s.name} has never made the men's tournament.`;
        return `${s.name} is ${s.wins}–${s.losses} in ${s.apps} men's tournament trip${s.apps>1?'s':''}, most recently in ${s.last}.`;
      }},
    draft:{
      name:d=>d.n,aka:d=>d.aka,ppl:true,
      row:(d,ctx)=>{const sc=ctx.school[d.s]||{};
        return {...d,d1:!!ctx.school[d.s],state:sc.state,conf:sc.conf,apps:sc.apps,wins:sc.wins,last:sc.last,
          letter:lastName(d.n).normalize('NFD').charAt(0).toUpperCase(),first:d.n.normalize('NFD').charAt(0).toUpperCase(),stateword:/\bState\b/.test(d.s)}},
      // High picks, stars and recent drafts are the names people think of first.
      est:d=>{const b=d.r===1?1+Math.max(0,31-d.p)*.18:.6;return Math.round((d.f?b*3+4:b)*(1+(d.y-1990)*.012)*10)/10},
      fact:d=>`${d.n} was drafted out of ${d.s} in ${d.y} (No. ${d.p}${d.r===2?', second round':''}).`,
      // Famous names people will try that never went through the draft out of college.
      near:{"Kobe Bryant":"Kobe Bryant was drafted straight out of high school in 1996.","LeBron James":"LeBron James was drafted straight out of high school in 2003.","Kevin Garnett":"Kevin Garnett was drafted straight out of high school in 1995.","Tracy McGrady":"Tracy McGrady was drafted straight out of high school in 1997.","Dwight Howard":"Dwight Howard was drafted straight out of high school in 2004.","Amar'e Stoudemire":"Amar'e Stoudemire was drafted straight out of high school in 2002.","Dirk Nowitzki":"Dirk Nowitzki was drafted from Germany, not a college.","Giannis Antetokounmpo":"Giannis Antetokounmpo was drafted from Greece, not a college.","Nikola Jokić":"Nikola Jokić was drafted from Serbia, not a college.","Luka Dončić":"Luka Dončić was drafted from Real Madrid, not a college.","Victor Wembanyama":"Victor Wembanyama was drafted from France, not a college.","Tony Parker":"Tony Parker was drafted from France, not a college.","Ben Wallace":"Ben Wallace went undrafted out of Virginia Union.","Fred VanVleet":"Fred VanVleet went undrafted out of Wichita State.","Austin Reaves":"Austin Reaves went undrafted out of Oklahoma.","Udonis Haslem":"Udonis Haslem went undrafted out of Florida.","Jalen Green":"Jalen Green was drafted from the G League Ignite, not a college.","Amen Thompson":"Amen Thompson was drafted from Overtime Elite, not a college.",
        "Michael Jordan":"Michael Jordan was drafted in 1984, before 1990.","Patrick Ewing":"Patrick Ewing was drafted in 1985, before 1990.","Charles Barkley":"Charles Barkley was drafted in 1984, before 1990.","Hakeem Olajuwon":"Hakeem Olajuwon was drafted in 1984, before 1990.","David Robinson":"David Robinson was drafted in 1987, before 1990.","Karl Malone":"Karl Malone was drafted in 1985, before 1990.","John Stockton":"John Stockton was drafted in 1984, before 1990.","Scottie Pippen":"Scottie Pippen was drafted in 1987, before 1990.","Magic Johnson":"Magic Johnson was drafted in 1979, before 1990.","Larry Bird":"Larry Bird was drafted in 1978, before 1990.","Isiah Thomas":"Isiah Thomas was drafted in 1981, before 1990.","Reggie Miller":"Reggie Miller was drafted in 1987, before 1990.","James Worthy":"James Worthy was drafted in 1982, before 1990.","Sam Perkins":"Sam Perkins was drafted in 1984, before 1990.","Danny Manning":"Danny Manning was drafted in 1988, before 1990.","Sean Elliott":"Sean Elliott was drafted in 1989, before 1990."}}
  };
  window.expandPools=(prompts,pools)=>{
    const errs=[];
    const ctx={school:Object.fromEntries((pools.schools||[]).map(s=>[s.name,s]))};
    prompts.forEach(p=>{
      if(!p.pool)return;
      const rows=pools[p.pool],T=POOLS[p.pool];
      if(!rows||!T){errs.push(`${p.id}: unknown pool "${p.pool}".`);p.a=[];return}
      if(T.ppl)p.ppl=true;
      p.a=[];p.near={...(p.near||{})};
      // Fathers and sons (Gary Trent, Gary Trent Jr.) can't be told apart when typed, so they share one answer.
      const nk=n=>n.replace(sfx,'').normalize('NFD').toLowerCase().replace(/[^a-z]/g,''),seen=new Set(),byKey=new Map(),miss=[];
      rows.forEach(s=>{s=T.row(s,ctx);const n=T.name(s);
        if(fits(s,p.where)){const e=(p.est&&p.est[n])||T.est(s),had=byKey.get(nk(n));
          // When a father and son both fit, keep the better-known one's name and popularity.
          if(!had){const x=[n,e,T.aka(s)||''];seen.add(nk(n));byKey.set(nk(n),x);p.a.push(x)}else if(e>had[1]){had[0]=n;had[1]=e;had[2]=T.aka(s)||had[2]}}
        else miss.push(s);
      });
      // Misses come second, so a name that fits once (two players can share a name) is never a near miss.
      miss.forEach(s=>{const t=T.fact(s,p);[T.name(s),...String(T.aka(s)||'').split('|').filter(Boolean)].forEach(n=>{if(!seen.has(nk(n))&&!(n in p.near))p.near[n]=t})});
      for(const n in T.near||{})if(!seen.has(nk(n))&&!(n in p.near))p.near[n]=T.near[n];
      // The sleeper pick is the answer that feels clever but isn't, so it starts out popular.
      const top=Math.max(...p.a.map(x=>x[1])),sl=p.a.find(x=>x[0]===p.sleeper);
      if(sl&&!(p.est&&p.est[sl[0]]))sl[1]=Math.max(sl[1],Math.round(top*6)/10);
      for(const n in p.est||{})if(!p.a.some(x=>x[0]===n))errs.push(`${p.id}: est names "${n}", which isn't one of its answers.`);
    });
    return errs;
  };
  window.loadPools=async prompts=>{
    const need=new Set(prompts.filter(p=>p.pool).map(p=>p.pool)),pools={};
    if(need.has('draft'))need.add('schools'); // draft rows borrow each school's state and conference
    for(const name of need){
      const r=await fetch(`data/${name}.json`,{cache:'no-cache'});
      if(!r.ok)throw new Error(`data/${name}.json: ${r.status}`);
      pools[name]=(await r.json())[name]||[];
    }
    return pools;
  };
})();
