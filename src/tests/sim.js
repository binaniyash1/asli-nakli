const fs=require('fs');
const el={innerHTML:'',value:''};
global.window={scrollTo(){}};global.localStorage={getItem(){return null},setItem(){}};
global.document={getElementById(){return el},addEventListener(){}};
global.atob=s=>Buffer.from(s,'base64').toString();
eval(fs.readFileSync('/tmp/check.js','utf8')+`
const fail=m=>{throw new Error(m)};
render();
// 1. every level: whole pack with no repeated pair or word, guess rule correct for every pair
const sizes={};
for(const L of ['easy','hard','both']){
  A.level({dataset:{l:L}}); A.resetwords();
  const N=pool().length, pairs=new Set(), words=new Set(); sizes[L]=N; let sameCat=0,last=null;
  for(let t=0;t<N;t++){
    S.counts={civ:3,imp:1,white:1}; A.start(); const R=S.round;
    const k=[R.civ[0],R.imp[0]].sort().join('/');
    if(pairs.has(k)) fail(L+' pair repeated '+k);
    if(words.has(R.civ[0])||words.has(R.imp[0])) fail(L+' word repeated '+k);
    pairs.add(k); words.add(R.civ[0]); words.add(R.imp[0]);
    if(S.lastCat===last) sameCat++; last=S.lastCat;
    R.civ[2].forEach(g=>{ if(!matches(g,R.civ,R.imp)) fail('right guess rejected '+g); });
    R.imp[2].forEach(g=>{ if(matches(g,R.civ,R.imp)) fail('wrong guess accepted '+g); });
  }
  console.log(L.padEnd(5),'rounds with no repeated pair or word:',pairs.size,'of',N,'| same category twice in a row:',sameCat);
}
// 2. random full games with every special role switched on and off
let wins={civ:0,inf:0,white:0}, seen={lover:0,revenge:0,duel:0,fool:0,neg:0}, games=0;
A.level({dataset:{l:'both'}});
for(let t=0;t<6000;t++){
  const n=3+Math.floor(Math.random()*10); S.counts={civ:n-1,imp:1,white:0}; syncPlayers();
  for(let k=0;k<5;k++) A[pick(['inc','dec'])]({dataset:{k:pick(['imp','white','civ'])}});
  if(S.counts.civ<2||S.counts.imp+S.counts.white<1) fail('bad counts');
  S.special={}; SPECIALS.forEach(s=>{ if(Math.random()<.6) S.special[s[0]]=true; });
  const before=S.players.map(p=>p.score);
  render(); A.start(); render();
  const R=S.round, N=R.n;
  if(R.roles.length!==N) fail('roles');
  for(let i=0;i<N;i++){ render(); A.showword(); render(); A.hide(); render(); }
  let g=0, elimCount=0;
  while(S.screen!=='end'&&g++<200){
    render();
    if(S.screen==='talk'){
      if(R.order.length!==aliveList().length) fail('order');
      if(R.roles[R.order[0]]==='w' && aliveList().some(i=>R.roles[i]!=='w')) fail('Mr. White speaks first');
      if((el.innerHTML.match(/data-act="pick"/g)||[]).length!==R.order.length) fail('vote buttons');
      if(Math.random()<.1){ A.forgot(); render(); A.peek({dataset:{i:R.order[0]}}); render(); A.showword(); render(); A.hide(); render(); continue; }
      const v=pick(R.order); A.pick({dataset:{i:v}}); render(); if(S.screen!=='vote') fail('no confirm');
      if(Math.random()<.15){ A.totalk(); continue; }
      const l0=left(); A.elim(); elimCount++;
      if(R.alive[v]) fail('voted player still in');
    } else if(S.screen==='guess'){
      if(R.roles[R.out]!=='w') fail('guess for non white');
      if(Math.random()<.35){ R.guess={text:R.civ[0],ok:matches(R.civ[0],R.civ,R.imp)}; if(!R.guess.ok) fail('guess'); finish('white'); }
      else A.skipguess();
    } else if(S.screen==='reveal'){
      if(R.why==='lover') seen.lover++; if(R.why==='revenge') seen.revenge++;
      A.cont();
    } else if(S.screen==='revenge'){
      if(R.sp.revenger!==R.out) fail('revenge by non revenger');
      const ts=revengeTargets(); if(!ts.length) fail('no targets');
      if(Math.random()<.8){ A.revpick({dataset:{i:pick(ts)}}); render(); A.revgo(); } else A.revskip();
    } else fail('unexpected screen '+S.screen);
  }
  if(S.screen!=='end') fail('game did not end');
  render(); games++; wins[R.winner]++;
  // invariants
  const l=left();
  if(R.winner==='civ' && l.i+l.w!==0) fail('civ win with infiltrators alive');
  if(R.winner==='inf' && (l.c>1 || l.i+l.w===0)) fail('inf win wrong');
  if(R.sp.lovers){ const [a,b]=R.sp.lovers; if(a===b) fail('lover pair'); if(R.winner!=='white' && R.alive[a]!==R.alive[b]) fail('lovers split'); }
  if(R.sp.duel && R.sp.duel[0]===R.sp.duel[1]) fail('duel pair');
  let exp=Array(N).fill(0);
  R.roles.forEach((r,i)=>{ if(R.winner==='civ'&&r==='c')exp[i]=2; if(R.winner==='inf'){ if(r==='i')exp[i]=10; if(r==='w')exp[i]=6; } });
  if(R.winner==='white') exp[R.guesser]=6;
  if(R.sp.duel){ const d=R.sp.duel.map(i=>R.log.findIndex(e=>e.i===i)); const out=d.map(x=>x>=0);
    if(out[0]||out[1]){ let loser = !out[1] ? 0 : !out[0] ? 1 : (d[0]<d[1]?0:1); exp[R.sp.duel[loser]]-=2; exp[R.sp.duel[1-loser]]+=2; seen.duel++; } }
  if(R.sp.fool!==null && R.log.length && R.log[0].i===R.sp.fool){ exp[R.sp.fool]+=4; seen.fool++; }
  for(let i=0;i<N;i++){ if(R.gains[i]!==exp[i]) fail('gain mismatch p'+i+' '+R.gains[i]+' vs '+exp[i]); if(S.players[i].score!==before[i]+exp[i]) fail('score'); if(exp[i]<0) seen.neg++; }
  A.scores(); render(); A.back(); render(); if(S.screen!=='end') fail('back from scores');
}
console.log('full games:',games,wins,'| lover exits:',seen.lover,'revenge exits:',seen.revenge,'duels settled:',seen.duel,'joy fool bonuses:',seen.fool);
// 3. own word pairs
S.custom=[]; S.cats=DATA.map(c=>c.id);
const add=(a,b)=>{ S.custom.push([a,b]); if(!S.cats.includes('custom'))S.cats.push('custom'); };
add('Chintu','Pintu'); add('Office Chai','Canteen Coffee'); normalize();
S.cats=['custom']; A.resetwords(); const got=new Set();
for(let t=0;t<2;t++){ A.start(); got.add(S.round.civ[0]); got.add(S.round.imp[0]); if(!matches(S.round.civ[0],S.round.civ,S.round.imp)) fail('custom guess'); }
if(got.size!==4) fail('custom words not dealt '+[...got]);
A.setup(); render(); if(!el.innerHTML.includes('Apne Shabd')) fail('custom chip');
A.cwdel({dataset:{i:0}}); A.cwdel({dataset:{i:0}}); render(); if(S.cats.includes('custom')||!pool().length) fail('custom removal');
console.log('own word pairs: ok | duplicate names:', (S.players[0].name='Asha',S.players[1].name='asha',nm(1)));
`);
