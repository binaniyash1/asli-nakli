/* Each word is [shown word, plain-English helper or "", accepted spellings for Mr. White's guess] */
const DATA = JSON.parse(atob(window.__W));
const KEY = 'asli-nakli-v2', OLD_KEY = 'asli-nakli-v1';
const ROLE = {c:{label:'Civilian',cls:'civ'}, i:{label:'Imposter',cls:'imp'}, w:{label:'Mr. White',cls:'white'}};
const LIMIT = {civ:[2,19], imp:[0,6], white:[0,3]};
const MAXP = 20;
const LEGACY_CATS = ['khana','janwar','film','khel','tyohaar','jagah','ghar','rishte','mausam'];
const LEVELS = {easy:['Easy','Everyday words that children and grandparents know.'], hard:['Hard','Closer pairs and trickier words, with brands, places and famous names.'], both:['Mix','A mix of the easy and the hard words.']};
/* id, name, what it does, minimum players */
const SPECIALS = [
  ['goddess','Goddess of Justice','Decides tied votes, even after being voted out',0],
  ['lovers','The Lovers','Two secret lovers. If one is voted out, the other leaves too',5],
  ['meme','Mr. Meme','Each round one player must act out the clue without speaking',0],
  ['revenger','The Revenger','When voted out, may take one more player along',5],
  ['duel','The Duelists','Two secret rivals. The first one out loses 2 points, the other gains 2',5],
  ['ghost','The Ghost','Players who are voted out keep discussing and voting',0],
  ['fool','The Joy Fool','Scores 4 extra points if voted out first',0]
];

let S = {v:2, screen:'setup', level:'hard', counts:{civ:3,imp:1,white:1}, players:[], cats:DATA.map(c=>c.id), seen:DATA.map(c=>c.id), used:[], custom:[], special:{}, lastCat:null, round:null, rounds:0, back:'setup', prev:'setup'};
let armed = null, flash = null, lastChange = 0;
const ui = {open:{}};

const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const total = () => S.counts.civ + S.counts.imp + S.counts.white;
const rawName = i => (S.players[i] && S.players[i].name ? S.players[i].name.trim() : '');
const named = i => !!rawName(i);
function nm(i){
  const t = rawName(i); if(!t) return 'Player ' + (i + 1);
  let dup = 0; for(let k=0;k<i;k++) if(rawName(k).toLowerCase() === t.toLowerCase()) dup++;
  return dup ? t + ' (' + (dup + 1) + ')' : t;
}
const pick = a => a[Math.floor(Math.random() * a.length)];
/* anonymous usage counts on the hosted site; does nothing anywhere else and never sends names or words */
function track(name, data){ try{ if(typeof window.va === 'function') window.va('event', data ? {name, data} : {name}); }catch(e){} }
let GEO = null;   /* rough city and state worked out by the host from the connection, never stored with an address */
function findPlace(){
  if(typeof window.va !== 'function' || typeof fetch !== 'function') return;
  try{ const c = sessionStorage.getItem('an-geo'); if(c){ GEO = JSON.parse(c); return; } }catch(e){}
  fetch('/api/geo').then(r=>r.ok ? r.json() : null).then(g=>{
    if(!g) return;
    GEO = {city:g.city || 'Unknown', state:g.state || 'Unknown'};
    try{ sessionStorage.setItem('an-geo', JSON.stringify(GEO)); }catch(e){}
    track('visit', GEO);
  }).catch(()=>{});
}
function sittingRound(){ let n = 1; try{ n = (+sessionStorage.getItem('an-rounds') || 0) + 1; sessionStorage.setItem('an-rounds', String(n)); }catch(e){} return n; }
const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
function shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }

/* ---------- word pack ---------- */
const customCat = () => ({id:'custom', name:'Apne Shabd', en:'Your own words', pairs:S.custom.map(p=>[[p[0],'',[p[0]]],[p[1],'',[p[1]]]]), hard:[]});
const allCats = () => S.custom.length ? DATA.concat([customCat()]) : DATA;
function levelPairs(c){ if(c.id === 'custom') return c.pairs; return (S.level !== 'hard' ? c.pairs : []).concat(S.level !== 'easy' ? (c.hard || []) : []); }
function visibleCats(){ return allCats().filter(c=>levelPairs(c).length); }
function fixCats(){ const vis = visibleCats().map(c=>c.id); if(!S.cats.some(id=>vis.includes(id))) S.cats = allCats().map(c=>c.id); }
function pool(){
  const out = [];
  visibleCats().filter(c=>S.cats.includes(c.id)).forEach(c=>levelPairs(c).forEach(p=>out.push({k:c.id+':'+p[0][0]+'/'+p[1][0], c:c.id, p})));
  return out;
}
function pickPair(){
  const all = pool();
  let fresh = all.filter(x=>!S.used.includes(x.k));
  if(!fresh.length){ const ks = new Set(all.map(x=>x.k)); S.used = S.used.filter(k=>!ks.has(k)); fresh = all; }
  const other = fresh.filter(x=>x.c !== S.lastCat);      /* avoid the same category twice in a row */
  const x = pick(other.length ? other : fresh);
  S.used.push(x.k); S.lastCat = x.c;
  const flip = Math.random() < .5;
  return {civ:x.p[flip?1:0], imp:x.p[flip?0:1], cat:x.c};
}

/* ---------- saving ---------- */
function syncPlayers(){ while(S.players.length < total()) S.players.push({name:'',score:0,played:0}); }
function save(){ try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} }
function adopt(d){
  if(!d || !d.counts) return false;
  const current = d.v === 2;
  S = Object.assign(S, d); S.v = 2;
  if(!Array.isArray(d.seen)) S.seen = LEGACY_CATS.slice();
  if(!current){ S.used = []; S.round = null; S.screen = 'setup'; S.cats = DATA.map(c=>c.id); }
  return true;
}
function load(){
  for(const k of [KEY, OLD_KEY]){ try{ if(adopt(JSON.parse(localStorage.getItem(k)))) return; }catch(e){} }
}
function normalize(){
  if(!LEVELS[S.level]) S.level = 'hard';
  if(!Array.isArray(S.custom)) S.custom = [];
  S.custom = S.custom.filter(p=>Array.isArray(p) && p[0] && p[1]);
  if(!S.special || typeof S.special !== 'object') S.special = {};
  if(!Array.isArray(S.used)) S.used = [];
  const ids = allCats().map(c=>c.id);
  S.cats = (Array.isArray(S.cats) ? S.cats : []).filter(id=>ids.includes(id));
  S.seen = (Array.isArray(S.seen) ? S.seen : []).filter(id=>ids.includes(id));
  ids.forEach(id=>{ if(!S.seen.includes(id)){ S.seen.push(id); if(!S.cats.includes(id)) S.cats.push(id); } });
  fixCats();
  for(const k in LIMIT){ const v = +S.counts[k]; S.counts[k] = Math.min(LIMIT[k][1], Math.max(LIMIT[k][0], isFinite(v)?v:LIMIT[k][0])); }
  if(S.counts.imp + S.counts.white < 1) S.counts.imp = 1;
  while(total() > MAXP && S.counts.civ > 2) S.counts.civ--;
  if(!Array.isArray(S.players)) S.players = [];
  S.players.forEach(p=>{ p.score = +p.score || 0; p.played = +p.played || 0; });
  syncPlayers();
  const R = S.round;
  if(R && (!Array.isArray(R.civ) || !R.sp || !Array.isArray(R.queue))) S.round = null;   /* round saved by an older version */
  if(!VIEWS[S.screen]) S.screen = 'setup';
  if(S.screen !== 'setup' && S.screen !== 'scores' && !S.round) S.screen = 'setup';
  if(S.screen === 'word') S.screen = 'cover';
  if(S.screen === 'vote' && (S.round.picked === null || !S.round.alive[S.round.picked])) S.screen = 'talk';
  if((S.screen === 'reveal' || S.screen === 'guess' || S.screen === 'revenge') && S.round.out === null) S.screen = 'talk';
  if(S.screen === 'talk' && !S.round.order.length) makeOrder();
}

/* ---------- round logic ---------- */
function startRound(reason){
  syncPlayers();
  const c = S.counts, n = total(), on = S.special;
  const roles = shuffle([...Array(c.civ).fill('c'), ...Array(c.imp).fill('i'), ...Array(c.white).fill('w')]);
  const w = pickPair();
  const seat = shuffle([...Array(n).keys()]); let p = 0; const take = () => seat[p++ % n];
  const sp = {goddess:null, lovers:null, revenger:null, duel:null, fool:null, ghost:!!on.ghost, meme:!!on.meme};
  if(on.goddess) sp.goddess = take();
  if(n >= 5){
    if(on.lovers) sp.lovers = [take(), take()];
    if(on.revenger) sp.revenger = take();
    if(on.duel) sp.duel = [take(), take()];
  }
  if(on.fool) sp.fool = take();
  S.round = {n, roles, civ:w.civ, imp:w.imp, cat:w.cat, t0:Date.now(), alive:Array(n).fill(true), dealIdx:0, mode:'deal', showIdx:0, order:[], picked:null, out:null, why:null, guess:null,
    sp, memeNow:null, queue:[], log:[], firstOut:null, duelDone:null, revengeUsed:false, winner:null, gains:[], notes:[], guesser:null};
  S.screen = 'cover';
  if(reason !== 'reshuffle'){
    const active = SPECIALS.filter(s=>on[s[0]] && (!s[3] || n >= s[3])).map(s=>s[0]);
    const vis = visibleCats().filter(x=>S.cats.includes(x.id));
    track('round_dealt', {players:n, level:S.level});
    track('round_setup', {roles:c.civ + 'c-' + c.imp + 'i-' + c.white + 'w', specials:active.length ? active.join('+') : 'none'});
    track('round_categories', {count:vis.length, ownwords:vis.some(x=>x.id === 'custom') ? 'yes' : 'no'});
    if(GEO) track('round_place', GEO);
  }
}
function aliveList(){ const R = S.round, a = []; for(let i=0;i<R.n;i++) if(R.alive[i]) a.push(i); return a; }
function makeOrder(){
  const R = S.round, alive = aliveList();
  const starters = alive.filter(i=>R.roles[i] !== 'w');          /* Mr. White never speaks first */
  const s = pick(starters.length ? starters : alive), at = alive.indexOf(s);
  R.order = alive.slice(at).concat(alive.slice(0, at));
  R.memeNow = R.sp.meme ? pick(alive) : null;
}
function left(){
  const R = S.round, o = {c:0,i:0,w:0};
  R.roles.forEach((r,i)=>{ if(R.alive[i]) o[r]++; });
  return o;
}
const partner = (pair, i) => pair[0] === i ? pair[1] : pair[0];
/* Take the next player out of the queue: the voted player first, then a lover or a revenge target */
function nextOut(){
  const R = S.round, sp = R.sp;
  while(R.queue.length){
    const q = R.queue.shift(); if(!R.alive[q.i]) continue;
    R.alive[q.i] = false; R.out = q.i; R.why = q.why; R.guess = null; R.picked = null;
    R.log.push({i:q.i, why:q.why});
    track('player_out', {role:ROLE[R.roles[q.i]].label, cause:q.why});
    if(R.log.length === 1) R.firstOut = q.i;
    if(sp.duel && !R.duelDone && sp.duel.includes(q.i)) R.duelDone = {loser:q.i, winner:partner(sp.duel, q.i)};
    if(sp.lovers && sp.lovers.includes(q.i)){
      const o = partner(sp.lovers, q.i);
      if(R.alive[o] && !R.queue.some(x=>x.i === o)) R.queue.unshift({i:o, why:'lover'});
    }
    S.screen = R.roles[q.i] === 'w' ? 'guess' : 'reveal';
    return;
  }
  const l = left();
  if(l.i + l.w === 0) return finish('civ');
  if(l.c <= 1) return finish('inf');
  R.out = null; R.guess = null; R.picked = null;
  makeOrder(); S.screen = 'talk';
}
function revengeTargets(){ const R = S.round; return aliveList().filter(i=>!R.queue.some(q=>q.i === i)); }
function afterReveal(){
  const R = S.round;
  if(R.sp.revenger === R.out && !R.revengeUsed && revengeTargets().length){ R.revengeUsed = true; R.picked = null; S.screen = 'revenge'; return; }
  nextOut();
}
function finish(w){
  const R = S.round, sp = R.sp, gains = Array(R.n).fill(0), notes = [];
  R.roles.forEach((r,i)=>{
    if(w === 'civ' && r === 'c') gains[i] = 2;
    if(w === 'inf'){ if(r === 'i') gains[i] = 10; if(r === 'w') gains[i] = 6; }
  });
  if(w === 'white'){ R.guesser = R.out; gains[R.out] = 6; }
  if(R.duelDone){ gains[R.duelDone.loser] -= 2; gains[R.duelDone.winner] += 2; notes.push(`Duel: ${nm(R.duelDone.winner)} outlasted ${nm(R.duelDone.loser)}, so 2 points change hands.`); }
  else if(sp.duel) notes.push(`Duel: ${nm(sp.duel[0])} and ${nm(sp.duel[1])} both survived, so no points change hands.`);
  if(sp.fool !== null){
    if(R.firstOut === sp.fool){ gains[sp.fool] += 4; notes.push(`Joy Fool: ${nm(sp.fool)} was the first one out and scores 4 extra points.`); }
    else notes.push(`Joy Fool: ${nm(sp.fool)} was not the first one out, so no bonus.`);
  }
  gains.forEach((g,i)=>{ S.players[i].score += g; S.players[i].played++; });
  R.winner = w; R.gains = gains; R.notes = notes; R.queue = []; S.rounds++; S.screen = 'end';
  track('round_finished', {winner:w, minutes:R.t0 ? Math.max(0, Math.round((Date.now() - R.t0) / 60000)) : -1});
  track('round_in_sitting', {number:sittingRound()});
}
const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g,'');
function lev(a,b){
  const d = Array.from({length:a.length+1},(_,i)=>[i]);
  for(let j=1;j<=b.length;j++) d[0][j] = j;
  for(let i=1;i<=a.length;i++) for(let j=1;j<=b.length;j++)
    d[i][j] = Math.min(d[i-1][j]+1, d[i][j-1]+1, d[i-1][j-1] + (a[i-1]===b[j-1]?0:1));
  return d[a.length][b.length];
}
function nearest(g, word){
  let d = 99, ok = false;
  word[2].forEach(w=>{ const t = norm(w), x = g === t ? 0 : lev(g,t), tol = t.length <= 4 ? 0 : t.length <= 8 ? 1 : 2; if(x < d) d = x; if(x <= tol) ok = true; });
  return {d, ok};
}
/* A guess counts only if it is close enough to the civilians' word and closer to it than to the other word of the pair */
function matches(guess, word, other){
  const g = norm(guess); if(!g) return false;
  const a = nearest(g, word); if(!a.ok) return false;
  return !other || a.d < nearest(g, other).d;
}
function specialsOf(i){
  const sp = S.round.sp, t = [];
  if(sp.goddess === i) t.push('Goddess of Justice');
  if(sp.lovers && sp.lovers.includes(i)) t.push('Lover');
  if(sp.revenger === i) t.push('Revenger');
  if(sp.duel && sp.duel.includes(i)) t.push('Duelist');
  if(sp.fool === i) t.push('Joy Fool');
  return t;
}

/* ---------- views ---------- */
function bar(){
  return `<div class="bar"><span class="brand">Asli Nakli</span><span class="bar-r"><button class="pill" data-act="newgame">New game</button><button class="pill" data-act="scores">Scores</button></span></div>`;
}
const det = id => `id="${id}" ${ui.open[id] ? 'open' : ''}`;
function vSetup(){
  const c = S.counts, n = total(), inf = c.imp + c.white;
  const can = {
    civ:{down:c.civ > 2, up:n < MAXP && c.civ < LIMIT.civ[1]},
    imp:{down:c.imp > 0 && inf > 1, up:c.imp < LIMIT.imp[1] && c.civ > 2},
    white:{down:c.white > 0 && inf > 1, up:c.white < LIMIT.white[1] && c.civ > 2}
  };
  const row = (k,title,desc)=>`<div class="step"><div class="step-t"><span class="dot ${k}"></span><div><b>${title}</b><small>${desc}</small></div></div>
      <div class="step-c"><button class="rnd" data-act="dec" data-k="${k}" ${can[k].down?'':'disabled'} aria-label="Fewer ${title}">&minus;</button><output>${c[k]}</output><button class="rnd" data-act="inc" data-k="${k}" ${can[k].up?'':'disabled'} aria-label="More ${title}">+</button></div></div>`;
  let names = '';
  for(let i=0;i<n;i++) names += `<div class="prow"><span class="num">${i+1}</span><input id="name-${i}" data-name="${i}" type="text" maxlength="16" autocomplete="off" autocapitalize="words" placeholder="Type name" value="${esc(S.players[i].name||'')}" aria-label="Name of player ${i+1}"><button class="x" data-act="remove" data-i="${i}" ${n > 3 ? '' : 'disabled'} aria-label="Remove player ${i+1}">&times;</button></div>`;
  const levels = Object.keys(LEVELS).map(k=>`<button class="chip seg-b" data-act="level" data-l="${k}" aria-pressed="${S.level === k}">${LEVELS[k][0]}</button>`).join('');
  const chips = visibleCats().map(d=>`<button class="chip" data-act="cat" data-id="${d.id}" aria-pressed="${S.cats.includes(d.id)}">${esc(d.name)}<small>${esc(d.en)}</small></button>`).join('');
  const all = pool(), keys = new Set(all.map(x=>x.k)), played = S.used.filter(k=>keys.has(k)).length;
  const spOn = SPECIALS.filter(s=>S.special[s[0]]).length;
  const specials = SPECIALS.map(s=>`<button class="chip wide" data-act="special" data-id="${s[0]}" aria-pressed="${!!S.special[s[0]]}">${s[1]}<small>${s[2]}${s[3] && n < s[3] ? '. Needs ' + s[3] + ' or more players' : ''}</small></button>`).join('');
  const customs = S.custom.map((p,k)=>`<li><span class="n">${esc(p[0])} and ${esc(p[1])}</span><button class="x" data-act="cwdel" data-i="${k}" aria-label="Remove this pair">&times;</button></li>`).join('');
  return `
  <header class="stack" style="padding-top:10px">
    <div class="bar" style="align-items:flex-start"><h1>Asli<br>Nakli</h1><button class="pill" data-act="scores">Scoreboard</button></div>
    <p class="lede">The desi Undercover game. One phone, passed around the room, with words that everyone at the table knows.</p>
  </header>
  <section class="stack">
    <h3>Players</h3>
    <p class="soft">Type everyone's name in the order you are sitting.</p>
    ${names}
    <button class="btn btn-ghost" data-act="addp" ${n < MAXP ? '' : 'disabled'}>+ Add another player</button>
  </section>
  <section class="stack">
    <h3>Roles for ${plural(n,'player')}</h3>
    ${row('imp','Imposters','Get a similar but different word')}
    ${row('white','Mr. White','Gets no word at all')}
    ${row('civ','Civilians','Everyone else. All get the same word')}
    <p class="soft">Roles are dealt at random in every round, so nobody knows who is who.</p>
    ${inf >= c.civ ? `<p class="warn">That is a lot of imposters. The game works best when civilians are the bigger group.</p>` : ''}
    <button class="btn-text btn-left" data-act="balance">Suggest a balanced mix for ${plural(n,'player')}</button>
    <details ${det('d-sp')}>
      <summary>Special roles${spOn ? ': ' + spOn + ' on' : ' (optional)'}</summary>
      <div class="stack"><p class="soft">Extra twists from the original game. Tap the ones you want in play.</p>${specials}</div>
    </details>
  </section>
  <section class="stack">
    <h3>Word level</h3>
    <div class="seg">${levels}</div>
    <p class="soft">${LEVELS[S.level][1]}</p>
  </section>
  <section class="stack">
    <h3>Word categories</h3>
    <div class="chips">${chips}</div>
    <p class="soft">${flash === 'words' ? 'Done. Every word is back in the pack and freshly shuffled.' : `${all.length} word pairs in the pack, ${played} already played. No pair comes back until the whole pack has been played.`}</p>
    <button class="btn-text btn-left" data-act="resetwords">Reset and shuffle the word pack</button>
    <details ${det('d-cw')}>
      <summary>Your own word pairs${S.custom.length ? ': ' + S.custom.length : ''}</summary>
      <div class="stack">
        <p class="soft">Add two related words, such as family names or office jokes. The person who types them will recognise them in the game.</p>
        <form class="form" data-form="custom">
          <div class="pairin"><input id="cw-a" type="text" maxlength="30" autocomplete="off" placeholder="First word" aria-label="First word"><input id="cw-b" type="text" maxlength="30" autocomplete="off" placeholder="Similar word" aria-label="Similar word"></div>
          <button class="btn btn-ghost" type="submit">Add this pair</button>
        </form>
        ${flash === 'cwbad' ? `<p class="warn">Type two different words that are not already in your list.</p>` : ''}
        ${customs ? `<ul class="rows">${customs}</ul>` : ''}
      </div>
    </details>
  </section>
  <details ${det('d-how')}>
    <summary>How to play</summary>
    <ol>
      <li>Pass the phone around. Each person secretly reads their word.</li>
      <li>Civilians share one word. Imposters get a close cousin of that word and do not know they are imposters. Mr. White gets nothing and must bluff.</li>
      <li>Take turns saying one clue about your word, without giving it away.</li>
      <li>Vote one person out by tapping Vote out next to their name. The phone shows who they really were.</li>
      <li>Civilians win by removing every Imposter and Mr. White. Imposters win when only one civilian is left. A caught Mr. White can still steal the round by guessing the civilians' word.</li>
      <li>If the vote is tied, use rock paper scissors, or let the tied players give one more clue and vote again.</li>
    </ol>
    <div class="points"><span class="tag civ">Civilian win: 2 points</span><span class="tag white">Mr. White win: 6 points</span><span class="tag imp">Imposter win: 10 points</span></div>
  </details>
  <div class="sticky"><button class="btn btn-main" data-act="start">Deal the words</button></div>`;
}
function curIdx(){ const R = S.round; return R.mode === 'peek' ? R.showIdx : R.dealIdx; }
function vCover(){
  const R = S.round, i = curIdx(), name = esc(nm(i));
  const ask = R.mode === 'deal' && !named(i);
  return `${bar()}<div class="stack center" style="padding-top:4vh;gap:18px">
    <p class="soft">${R.mode === 'peek' ? 'Private peek' : 'Player ' + (R.dealIdx+1) + ' of ' + R.n}</p>
    <p class="lede">Pass the phone to</p>
    <p class="bigname">${ask ? 'the next player' : name}</p>
    <p class="soft" style="max-width:28ch">Make sure nobody else can see the screen.</p>
    ${ask
      ? `<form class="form" data-form="name" style="margin-top:8px"><input class="namein" id="myname" type="text" maxlength="16" autocomplete="off" autocapitalize="words" placeholder="Type your name" aria-label="Your name"><button class="btn btn-gold" type="submit">Show my word</button></form>`
      : `<button class="btn btn-gold" data-act="showword" style="margin-top:12px">I am ${name}. Show my word</button>`}
  </div>`;
}
function secretNotes(i){
  const sp = S.round.sp, n = [];
  if(sp.lovers && sp.lovers.includes(i)) n.push(`<b>You are a Lover.</b> Your secret partner is ${esc(nm(partner(sp.lovers, i)))}. If either of you is voted out, the other leaves too.`);
  if(sp.revenger === i) n.push(`<b>You are the Revenger.</b> If you are voted out, you may take one more player with you.`);
  if(sp.duel && sp.duel.includes(i)) n.push(`<b>You are a Duelist.</b> Your secret rival is ${esc(nm(partner(sp.duel, i)))}. Whoever is voted out first loses 2 points and the other gains 2.`);
  if(sp.fool === i) n.push(`<b>You are the Joy Fool.</b> If you are the first one voted out, you score 4 extra points.`);
  return n.map(x=>`<p class="note">${x}</p>`).join('');
}
function vWord(){
  const R = S.round, i = curIdx(), r = R.roles[i], name = esc(nm(i));
  const w = r === 'c' ? R.civ : R.imp;
  const body = r === 'w'
    ? `<span class="eyebrow">${name}, you are</span><div class="word">Mr. White</div><p>You have no word. Listen to the others, bluff with confidence, and try to work out what their word is.</p>`
    : `<span class="eyebrow">${name}, your secret word</span><div class="word">${esc(w[0])}</div>${w[1] ? `<div class="gloss">${esc(w[1])}</div>` : ''}<p>Remember it and keep it to yourself. Nobody knows yet who has the odd word, and that includes you.</p>`;
  return `${bar()}<div class="stack" style="padding-top:2vh;gap:22px">
    <div class="ticket pop">${body}${secretNotes(i)}</div>
    <button class="btn btn-main" data-act="hide">${R.mode === 'peek' ? 'Hide and go back' : (R.dealIdx + 1 >= R.n ? 'Hide and start the game' : 'Hide and pass the phone')}</button>
    ${r === 'w' ? '' : `<button class="btn-text" data-act="reshuffle">${armed === 'reshuffle' ? 'Tap again. Everyone will get a new word' : 'I do not know this word. Shuffle and deal again'}</button>`}
  </div>`;
}
function hiding(){
  const l = left(), t = [];
  if(l.i) t.push(`<span class="tag imp">${plural(l.i,'Imposter')}</span>`);
  if(l.w) t.push(`<span class="tag white">${l.w} Mr. White</span>`);
  t.push(`<span class="tag civ">${plural(l.c,'Civilian')}</span>`);
  return t.join('');
}
function vTalk(){
  const R = S.round, sp = R.sp, l = left(), ban = [], hidden = [];
  if(sp.goddess !== null) ban.push(`<span><b>Goddess of Justice:</b> ${esc(nm(sp.goddess))} decides any tied vote${R.alive[sp.goddess] ? '' : ', even though she is out'}.</span>`);
  if(R.memeNow !== null) ban.push(`<span><b>Mr. Meme:</b> ${esc(nm(R.memeNow))} must act out the clue this round without speaking.</span>`);
  if(sp.ghost && R.log.length) ban.push(`<span><b>Ghosts:</b> players who are out still discuss and vote.</span>`);
  if(sp.lovers) hidden.push('two Lovers'); if(sp.revenger !== null) hidden.push('a Revenger'); if(sp.duel) hidden.push('two Duelists'); if(sp.fool !== null) hidden.push('a Joy Fool');
  if(hidden.length) ban.push(`<span><b>Hidden in this round:</b> ${hidden.join(', ')}.</span>`);
  const out = R.log.map(e=>`<li class="out"><span class="n"><span>${esc(nm(e.i))}</span></span><span class="tag ${ROLE[R.roles[e.i]].cls}">${ROLE[R.roles[e.i]].label}</span></li>`).join('');
  return `${bar()}
  <div class="stack">
    <h2>Clues, then vote</h2>
    <ol class="how">
      <li>Each person says one clue about their word, in the order below.</li>
      <li>Talk it over and point at the person you suspect.</li>
      <li>Tap <b>Vote out</b> next to the person who got the most votes.</li>
    </ol>
  </div>
  ${ban.length ? `<div class="banner">${ban.join('')}</div>` : ''}
  <ol class="order">${R.order.map(i=>`<li><span class="nm">${esc(nm(i))}${R.memeNow === i ? '<small>Mr. Meme: act it out</small>' : ''}</span><button class="vo" data-act="pick" data-i="${i}" aria-label="Vote out ${esc(nm(i))}">Vote out</button></li>`).join('')}</ol>
  <div class="stack">
    <h3>Still in the game</h3>
    <div class="points" style="margin:0">${hiding()}</div>
    ${l.w ? `<p class="soft">If Mr. White is voted out, they get one guess at the civilians' word, and a correct guess wins them the round.</p>` : ''}
    <p class="soft">If the vote is tied, ${sp.goddess !== null ? 'the Goddess of Justice decides' : 'use rock paper scissors, or let the tied players give one more clue and vote again'}.</p>
  </div>
  ${out ? `<div class="stack"><h3>Already out</h3><ul class="rows">${out}</ul></div>` : ''}
  <div class="stack">
    <button class="btn btn-ghost" data-act="forgot">Someone forgot their word</button>
    <button class="btn btn-ghost" data-act="reshuffle">${armed === 'reshuffle' ? 'Tap again to deal a new word to everyone' : 'Shuffle words and deal again'}</button>
    <button class="btn-text" data-act="stop">${armed === 'stop' ? 'Tap again to stop. No points will be given' : 'Stop this round'}</button>
  </div>`;
}
function whoButtons(act, list){
  const R = S.round;
  return list.map(i=>`<button class="who" data-act="${act}" data-i="${i}" aria-pressed="${R.picked === i}">${esc(nm(i))}</button>`).join('');
}
function vPeekPick(){
  const R = S.round, list = R.sp.ghost ? [...Array(R.n).keys()] : aliveList();
  return `${bar()}
  <div class="stack"><h2>Who needs a reminder?</h2><p>Tap your name, then look at the phone alone.</p></div>
  <div class="grid">${whoButtons('peek', list)}</div>
  <button class="btn btn-ghost" data-act="totalk">Back to clues</button>`;
}
function vVote(){
  const R = S.round, name = esc(nm(R.picked)), l = left();
  return `${bar()}
  <div class="stack center" style="padding-top:3vh;gap:14px">
    <p class="lede">The group is voting out</p>
    <p class="bigname">${name}</p>
    <p class="soft" style="max-width:30ch">Tap yes only when the group has agreed. The phone will then show who ${name} really was.${l.w ? ' If it is Mr. White, they get one guess at the word.' : ''}</p>
  </div>
  <div class="stack">
    <button class="btn btn-main" data-act="elim">Yes, vote out ${name}</button>
    <button class="btn btn-ghost" data-act="totalk">No, go back</button>
  </div>`;
}
function whyLine(){
  const R = S.round, name = esc(nm(R.out));
  if(R.why === 'lover') return `<p class="why">${name} was the other Lover and leaves with a broken heart.</p>`;
  if(R.why === 'revenge') return `<p class="why">The Revenger takes ${name} along.</p>`;
  return '';
}
function aftermath(){
  const R = S.round, sp = R.sp, i = R.out, t = [];
  if(sp.lovers && sp.lovers.includes(i) && R.queue.some(q=>q.why === 'lover')) t.push(`${esc(nm(i))} was secretly a Lover, so ${esc(nm(partner(sp.lovers, i)))} has to leave too.`);
  if(sp.revenger === i && !R.revengeUsed && revengeTargets().length) t.push(`${esc(nm(i))} was the Revenger and may now take one more player along.`);
  return t.map(x=>`<p class="note">${x}</p>`).join('');
}
function vReveal(){
  const R = S.round, i = R.out, r = R.roles[i];
  const line = r === 'c' ? 'An innocent civilian is out. The real troublemakers are still at the table.'
    : r === 'i' ? 'Well caught. That word was the odd one out.'
    : `The guess was &ldquo;${esc(R.guess && R.guess.text ? R.guess.text : 'no guess')}&rdquo;, and that is not the word. Mr. White is out.`;
  return `${bar()}<div class="stack" style="padding-top:2vh;gap:26px">
    <div class="ticket pop">${whyLine()}<span class="eyebrow">${esc(nm(i))} was</span><div class="word role-${ROLE[r].cls}">${r === 'w' ? 'Mr. White' : (r === 'i' ? 'an ' : 'a ') + ROLE[r].label}</div><p>${line}</p>${aftermath()}</div>
    <button class="btn btn-main" data-act="cont">Continue</button>
  </div>`;
}
function vGuess(){
  const R = S.round, name = esc(nm(R.out));
  return `${bar()}<div class="stack" style="padding-top:2vh;gap:24px">
    <div class="ticket pop">${whyLine()}<span class="eyebrow">${name} was</span><div class="word">Mr. White</div>
      <p>${name} gets one guess. Say out loud what you think the civilians' word is, then type it here in Hindi or English. A correct guess wins the round for Mr. White.</p>
      <form class="form" data-form="guess">
        <input class="guess-in" id="guess" type="text" autocomplete="off" autocapitalize="words" maxlength="40" placeholder="Type the guess" aria-label="Mr. White's guess">
        <button class="btn btn-main" type="submit">Check the guess</button>
      </form>
    </div>
    <button class="btn-text" data-act="skipguess">No guess. Carry on</button>
  </div>`;
}
function vRevenge(){
  const R = S.round, name = esc(nm(R.out));
  return `${bar()}
  <div class="stack"><h2>${name} takes revenge</h2><p>${name} was the Revenger. Choose one player to take out of the game with you, or leave quietly.</p></div>
  <div class="grid">${whoButtons('revpick', revengeTargets())}</div>
  <div class="stack">
    <button class="btn btn-main" data-act="revgo" ${R.picked === null ? 'disabled' : ''}>${R.picked === null ? 'Choose a player' : 'Take ' + esc(nm(R.picked)) + ' along'}</button>
    <button class="btn btn-ghost" data-act="revskip">Take nobody</button>
  </div>`;
}
function vEnd(){
  const R = S.round, hasI = R.roles.includes('i'), hasW = R.roles.includes('w');
  let title, sub;
  if(R.winner === 'civ'){ title = 'Civilians win!'; sub = 'Everyone who was hiding has been caught.'; }
  else if(R.winner === 'white'){ title = 'Mr. White wins!'; sub = esc(nm(R.guesser)) + ' was caught, then guessed the word correctly.'; }
  else { title = hasI && hasW ? 'Imposters and Mr. White win!' : hasI ? 'Imposters win!' : 'Mr. White wins!'; sub = 'Only one civilian was left standing.'; }
  const rows = R.roles.map((r,i)=>{ const g = R.gains[i], extra = specialsOf(i);
    return `<li class="${R.alive[i] ? '' : 'out'}"><span class="n"><span>${esc(nm(i))}</span>${extra.length ? `<small>${extra.join(', ')}</small>` : ''}</span><span class="tag ${ROLE[r].cls}">${ROLE[r].label}</span><span class="pts">${g ? (g > 0 ? '+' : '&minus;') + Math.abs(g) : '&middot;'}<small>${S.players[i].score} in all</small></span></li>`; }).join('');
  const cell = (label,w)=>`<div><small>${label}</small><b>${esc(w[0])}</b>${w[1] ? `<span>${esc(w[1])}</span>` : ''}</div>`;
  return `${bar()}
  <div class="stack"><h2 style="font-size:40px">${title}</h2><p>${sub}</p></div>
  <div class="words" style="${hasI ? '' : 'grid-template-columns:1fr'}">
    ${cell('Civilians had', R.civ)}
    ${hasI ? cell('Imposters had', R.imp) : ''}
  </div>
  ${R.notes.length ? `<div class="banner">${R.notes.map(x=>`<span>${esc(x)}</span>`).join('')}</div>` : ''}
  <ul class="rows">${rows}</ul>
  <div class="stack">
    <button class="btn btn-main" data-act="next">Next round, new word</button>
    <button class="btn btn-ghost" data-act="scores">See the ranking</button>
    <button class="btn btn-ghost" data-act="setup">New game with other players or roles</button>
  </div>`;
}
function vScores(){
  const n = total(), list = [];
  for(let i=0;i<n;i++) list.push({i, s:S.players[i].score||0, p:S.players[i].played||0});
  list.sort((a,b)=>b.s - a.s || a.i - b.i);
  const best = list.length && list[0].s > 0 ? list[0].s : null;
  let rank = 0, prev = null;
  const rows = list.map((x,k)=>{ if(x.s !== prev){ rank = k + 1; prev = x.s; }
    return `<li class="${x.s === best ? 'top' : ''}"><span class="rank">${rank}</span><span class="n">${esc(nm(x.i))}<small>${plural(x.p,'round')} played</small></span><span class="pts">${x.s < 0 ? '&minus;' + (-x.s) : x.s}</span></li>`; }).join('');
  return `<div class="bar"><span class="brand">Asli Nakli</span><button class="pill" data-act="back">Back</button></div>
  <div class="stack"><h2>Scoreboard</h2><p class="soft">${S.rounds ? plural(S.rounds,'round') + ' finished so far.' : 'No rounds finished yet. Points appear here after the first round.'}</p></div>
  <ul class="rows">${rows}</ul>
  <div class="points" style="margin:0"><span class="tag civ">Civilian win: 2</span><span class="tag white">Mr. White win: 6</span><span class="tag imp">Imposter win: 10</span></div>
  <div class="stack">
    <button class="btn btn-gold" data-act="back">Back to the game</button>
    <button class="btn-text" data-act="reset">${armed === 'reset' ? 'Tap again to set every score to zero' : 'Reset all scores'}</button>
  </div>`;
}
function vNewGame(){
  const live = S.round && !S.round.winner;
  return `<div class="bar"><span class="brand">Asli Nakli</span><button class="pill" data-act="ngcancel">Back</button></div>
  <div class="stack"><h2>Start a new game?</h2>
    <p>${live ? 'The round you are playing will be closed and nobody gets points for it.' : 'You will go back to the first screen.'} You can change the players and roles before dealing again.</p></div>
  <div class="stack">
    <button class="btn btn-main" data-act="ngkeep">New game, keep the scores</button>
    <button class="btn btn-gold" data-act="ngreset">New game, scores back to zero</button>
    <button class="btn btn-ghost" data-act="ngcancel">Cancel and go back</button>
  </div>`;
}
const VIEWS = {newgame:vNewGame, setup:vSetup, cover:vCover, word:vWord, talk:vTalk, peekpick:vPeekPick, vote:vVote, reveal:vReveal, guess:vGuess, revenge:vRevenge, end:vEnd, scores:vScores};
let lastScreen = null;
function render(){
  document.getElementById('app').innerHTML = (VIEWS[S.screen] || vSetup)();
  if(S.screen !== lastScreen){ window.scrollTo(0,0); lastScreen = S.screen; lastChange = Date.now(); }
}

/* ---------- actions ---------- */
function bump(k,d){
  const c = S.counts, inf = c.imp + c.white;
  if(k === 'civ'){
    if(d > 0){ if(total() >= MAXP || c.civ >= LIMIT.civ[1]) return; c.civ++; }
    else { if(c.civ <= 2) return; c.civ--; }
  } else if(d > 0){
    if(c[k] >= LIMIT[k][1] || c.civ <= 2) return; c[k]++; c.civ--;
  } else {
    if(c[k] <= 0 || inf <= 1) return; c[k]--; c.civ++;
  }
  syncPlayers();
}
const A = {
  inc(el){ bump(el.dataset.k, 1); },
  dec(el){ bump(el.dataset.k, -1); },
  addp(){ bump('civ', 1); },
  remove(el){
    const i = +el.dataset.i, c = S.counts; if(total() <= 3) return;
    S.players.splice(i, 1);
    if(c.civ > 2) c.civ--; else if(c.imp >= c.white) c.imp--; else c.white--;
    syncPlayers();
  },
  balance(){
    const n = total(), white = n >= 12 ? 2 : n >= 5 ? 1 : 0, imp = n >= 10 ? 3 : n >= 7 ? 2 : 1;
    S.counts = {civ:n - imp - white, imp, white};
  },
  special(el){ const id = el.dataset.id; if(SPECIALS.some(s=>s[0] === id)) S.special[id] = !S.special[id]; },
  level(el){ if(LEVELS[el.dataset.l]){ S.level = el.dataset.l; fixCats(); } },
  cat(el){
    const id = el.dataset.id, on = S.cats.includes(id);
    const vis = visibleCats().map(c=>c.id);
    if(on && S.cats.filter(x=>vis.includes(x)).length === 1) return;
    S.cats = on ? S.cats.filter(x=>x !== id) : S.cats.concat(id);
  },
  cwdel(el){ S.custom.splice(+el.dataset.i, 1); S.cats = S.cats.filter(id=>id !== 'custom' || S.custom.length); fixCats(); },
  resetwords(){ S.used = []; S.lastCat = null; flash = 'words'; },
  start(){ startRound('start'); },
  reshuffle(){
    if(armed !== 'reshuffle'){ armed = 'reshuffle'; return true; }
    const R = S.round, from = S.screen; let word = null;
    /* the only word ever reported is a built-in pack word that a player marked as unknown, never a typed one */
    if(from === 'word' && R.cat !== 'custom'){ const r = R.roles[curIdx()]; if(r !== 'w') word = (r === 'c' ? R.civ : R.imp)[0]; }
    track('reshuffle', word ? {from, word} : {from});
    startRound('reshuffle');
  },
  showword(){ S.screen = 'word'; },
  hide(){
    const R = S.round;
    if(R.mode === 'peek'){ R.mode = 'deal'; S.screen = 'talk'; return; }
    R.dealIdx++;
    if(R.dealIdx >= R.n){ makeOrder(); S.screen = 'talk'; } else S.screen = 'cover';
  },
  totalk(){ S.round.picked = null; S.screen = 'talk'; },
  forgot(){ S.round.picked = null; S.screen = 'peekpick'; track('forgot_word'); },
  peek(el){ const R = S.round; R.mode = 'peek'; R.showIdx = +el.dataset.i; S.screen = 'cover'; },
  pick(el){ const R = S.round, i = +el.dataset.i; if(!R.alive[i]) return; R.picked = i; S.screen = 'vote'; },
  elim(){
    const R = S.round; if(R.picked === null || !R.alive[R.picked]) return;
    R.queue = [{i:R.picked, why:'vote'}]; nextOut();
  },
  skipguess(){ S.round.guess = {text:'', ok:false}; S.screen = 'reveal'; track('mrwhite_guess', {result:'skipped'}); },
  cont(){ afterReveal(); },
  revpick(el){ const R = S.round, i = +el.dataset.i; if(R.alive[i]) R.picked = i; },
  revgo(){ const R = S.round; if(R.picked === null || !R.alive[R.picked]) return; R.queue.push({i:R.picked, why:'revenge'}); nextOut(); },
  revskip(){ nextOut(); },
  next(){ startRound('next'); },
  setup(){ S.round = null; S.screen = 'setup'; },
  scores(){ S.back = S.screen; S.screen = 'scores'; track('scoreboard_opened'); },
  back(){ S.screen = S.round && S.back && S.back !== 'scores' && VIEWS[S.back] ? S.back : 'setup'; },
  reset(){ if(armed !== 'reset'){ armed = 'reset'; return true; } S.players.forEach(p=>{ p.score = 0; p.played = 0; }); S.rounds = 0; },
  stop(){ if(armed !== 'stop'){ armed = 'stop'; return true; } S.round = null; S.screen = 'setup'; track('round_stopped'); },
  newgame(){ S.prev = S.screen; S.screen = 'newgame'; },
  ngkeep(){ S.round = null; S.screen = 'setup'; track('new_game', {scores:'kept'}); },
  ngreset(){ S.players.forEach(p=>{ p.score = 0; p.played = 0; }); S.rounds = 0; S.round = null; S.screen = 'setup'; track('new_game', {scores:'reset'}); },
  ngcancel(){ S.screen = S.round && S.prev && VIEWS[S.prev] && S.prev !== 'newgame' ? S.prev : 'setup'; }
};
document.addEventListener('click', e=>{
  const el = e.target.closest('[data-act]'); if(!el || el.disabled) return;
  const act = el.dataset.act, fn = A[act]; if(!fn) return;
  if(Date.now() - lastChange < 350) return;      /* a stray double tap must never open the next player's word */
  flash = null;
  const keep = fn(el); if(!keep) armed = null;
  save(); render();
  if(act === 'addp'){ const inp = document.getElementById('name-' + (total() - 1)); if(inp) inp.focus(); }
});
document.addEventListener('input', e=>{
  const el = e.target; if(el.dataset && el.dataset.name !== undefined){ S.players[+el.dataset.name].name = el.value; save(); }
});
document.addEventListener('toggle', e=>{ if(e.target.id) ui.open[e.target.id] = e.target.open; }, true);
document.addEventListener('submit', e=>{
  e.preventDefault();
  const kind = e.target.dataset.form, R = S.round;
  flash = null;
  if(kind === 'name'){
    if(Date.now() - lastChange < 350) return;
    const v = document.getElementById('myname').value.trim();
    if(v) S.players[R.dealIdx].name = v;
    S.screen = 'word';
  } else if(kind === 'guess'){
    const text = document.getElementById('guess').value.trim();
    if(!text) return;
    R.guess = {text, ok:matches(text, R.civ, R.imp)};
    track('mrwhite_guess', {result:R.guess.ok ? 'right' : 'wrong'});
    if(R.guess.ok) finish('white'); else S.screen = 'reveal';
  } else if(kind === 'custom'){
    const a = document.getElementById('cw-a').value.trim().replace(/\s+/g,' '), b = document.getElementById('cw-b').value.trim().replace(/\s+/g,' ');
    const has = S.custom.some(p=>(norm(p[0]) === norm(a) && norm(p[1]) === norm(b)) || (norm(p[0]) === norm(b) && norm(p[1]) === norm(a)));
    if(!norm(a) || !norm(b) || norm(a) === norm(b) || has || S.custom.length >= 200) flash = 'cwbad';
    else { S.custom.push([a, b]); if(!S.cats.includes('custom')) S.cats.push('custom'); if(!S.seen.includes('custom')) S.seen.push('custom'); track('own_words_added', {total:S.custom.length}); }
    ui.open['d-cw'] = true;
  } else return;
  armed = null; save(); render();
  if(kind === 'custom' && flash !== 'cwbad'){ const f = document.getElementById('cw-a'); if(f) f.focus(); }
});

function boot(d){
  if(!adopt(d)) load();
  normalize(); render(); lastChange = 0; findPlace();
}
try{ window.claude && window.claude.hot && window.claude.hot.snapshot && window.claude.hot.snapshot(()=>S); }catch(e){}
if(window.claude && window.claude.hot && window.claude.hot.ready) window.claude.hot.ready(boot);
else boot((window.claude && window.claude.hot && window.claude.hot.data) || {});
