// Plays the hosted build in real Chrome at phone size: taps through full rounds, screenshots each screen, checks layout.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const BASE = process.argv[2] || 'http://localhost:8765/';
const SHOTS = path.join(__dirname, 'shots'); fs.mkdirSync(SHOTS, { recursive: true });
const FONT_CSS = ['Regular:400','Medium:500','SemiBold:600','Bold:700'].map(x=>{const [n,w]=x.split(':');return `@font-face{font-family:'Hind';font-weight:${w};src:url(http://localhost:8765/__fonts/Hind-${n}.ttf)}`}).join('')+`@font-face{font-family:'Rozha One';font-weight:400;src:url(http://localhost:8765/__fonts/RozhaOne.ttf)}`;
const problems = [], seen = new Set();
const note = m => { problems.push(m); console.log('  PROBLEM:', m); };

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox','--disable-background-networking','--disable-component-update','--disable-sync','--no-first-run'] });
  async function session(vw, vh, label, fn) {
    const ctx = await browser.newContext({ viewport: { width: vw, height: vh }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    await page.route('**/*', r => { const u = r.request().url(); if (/fonts\.googleapis\.com/.test(u)) return r.fulfill({ contentType: 'text/css', body: FONT_CSS }); if (/^http:\/\/localhost:8765\//.test(u)) return r.continue(); return r.abort(); });
    page.on('pageerror', e => note(label + ' page error: ' + e.message));
    page.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|Failed to load resource/.test(m.text())) note(label + ' console: ' + m.text()); });
    console.log('session', label); await page.goto(BASE, { waitUntil: 'domcontentloaded' }); await page.waitForSelector('#app h1'); await page.evaluate(() => Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 3000))]));
    const S = () => page.evaluate(() => JSON.parse(localStorage.getItem('asli-nakli-v2')));
    const settle = () => page.waitForTimeout(420);
    async function check(name) {
      const m = await page.evaluate(() => {
        const vw = innerWidth, bad = [];
        if (document.scrollingElement.scrollWidth > vw + 1) bad.push('page scrolls sideways by ' + (document.scrollingElement.scrollWidth - vw) + 'px');
        document.querySelectorAll('#app *').forEach(el => { const r = el.getBoundingClientRect(); if (r.width && (r.right > vw + 1 || r.left < -1)) bad.push('off screen: ' + el.tagName + '.' + el.className + ' "' + (el.textContent || '').slice(0, 30) + '"'); });
        document.querySelectorAll('#app button, #app input, #app summary').forEach(el => { const r = el.getBoundingClientRect(); if (r.width && (r.height < 43.5 || r.width < 43.5)) bad.push('small tap target ' + Math.round(r.width) + 'x' + Math.round(r.height) + ': "' + (el.textContent || el.placeholder || '').slice(0, 30) + '"'); });
        document.querySelectorAll('#app button, #app .word, #app .bigname, #app h2, #app .n').forEach(el => { if (el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflow !== 'visible') bad.push('clipped text: ' + (el.textContent || '').slice(0, 30)); });
        return bad.slice(0, 6);
      });
      m.forEach(x => note(label + ' ' + name + ': ' + x));
      const key = label + '-' + name;
      if (!seen.has(key)) { seen.add(key); await page.screenshot({ path: path.join(SHOTS, key + '.png'), fullPage: true }); }
    }
    const tap = async (sel) => { await page.locator(sel).first().tap(); };
    await fn({ page, S, settle, check, tap });
    await ctx.close();
  }

  // ---------- main phone: full game with special roles ----------
  if (!process.env.ONLY_OFFLINE) await session(390, 844, 'phone', async ({ page, S, settle, check, tap }) => {
    await check('setup-empty');
    const names = ['Yash', 'Srijita', 'Maa', 'Papa', 'Krishnamurthy', 'Sweta'];
    await tap('[data-act=addp]'); // 6 players
    for (let i = 0; i < names.length; i++) await page.fill('#name-' + i, names[i]);
    await tap('#d-sp summary');
    for (const id of ['goddess', 'lovers', 'meme', 'revenger', 'duel', 'ghost', 'fool']) await tap(`[data-act=special][data-id=${id}]`);
    if (!(await page.locator('#d-sp').evaluate(e => e.open))) note('special roles panel closed itself after a tap');
    await tap('[data-act=level][data-l=both]');
    await tap('#d-cw summary'); await page.fill('#cw-a', 'Chintu'); await page.fill('#cw-b', 'Pintu'); await tap('[data-form=custom] button');
    await tap('[data-form=custom] button'); // empty add must warn, not crash
    if (!(await page.locator('.warn').count())) note('no warning for an empty custom pair');
    await tap('#d-how summary');
    await check('setup-filled');
    let s = await S();
    if (s.custom.length !== 1 || !s.cats.includes('custom')) note('custom pair not stored');
    if (s.players.slice(0, 6).map(p => p.name).join() !== names.join()) note('names not stored');

    for (let round = 0; round < 3; round++) {
      await tap(round === 0 ? '[data-act=start]' : '[data-act=next]'); await settle();
      s = await S(); const R0 = s.round;
      // deal
      for (let i = 0; i < R0.n; i++) {
        await check('pass');
        if (round === 0 && i === 0) {
          // reload on the word screen must hide the word again
          await tap('[data-act=showword]'); await settle(); await page.reload(); await page.waitForSelector('#app .bigname');
          if (await page.locator('.word').count()) note('word visible after reload'); await settle();
        }
        await tap('[data-act=showword]'); await settle();
        const shown = (await page.locator('.word').first().innerText()).trim();
        const want = R0.roles[i] === 'w' ? 'Mr. White' : (R0.roles[i] === 'c' ? R0.civ[0] : R0.imp[0]);
        if (shown !== want) note(`player ${i} saw "${shown}" but should see "${want}"`);
        await check(R0.roles[i] === 'w' ? 'word-mrwhite' : ((await page.locator('.note').count()) ? 'word-with-secret-role' : 'word'));
        // a fast double tap on Hide must not open the next player's word
        await page.locator('[data-act=hide]').tap(); await page.mouse.click(195, 600); await page.mouse.click(195, 700);
        if (i + 1 < R0.n && await page.locator('.word').count()) note('double tap exposed the next word');
        await settle();
      }
      // play until the round ends
      for (let guard = 0; guard < 40; guard++) {
        s = await S(); const R = s.round, scr = s.screen;
        if (scr === 'end') break;
        if (scr === 'talk') {
          await check('clues' + (R.log.length ? '-later' : ''));
          if (round === 0 && !R.log.length) { // forgot-my-word flow
            await tap('[data-act=forgot]'); await settle(); await check('reminder'); await page.locator('[data-act=peek]').first().tap(); await settle();
            await tap('[data-act=showword]'); await settle(); await tap('[data-act=hide]'); await settle();
            await tap('[data-act=scores]'); await settle(); await check('scores'); await tap('[data-act=back]'); await settle();
            await tap('[data-act=newgame]'); await settle(); await check('newgame'); await tap('[data-act=ngcancel]'); await settle();
          }
          // round 0: vote out Mr. White if there is one, to test the guess. Otherwise a random player.
          const alive = R.order; let v = alive[Math.floor(Math.random() * alive.length)];
          const w = alive.find(i => R.roles[i] === 'w'); if (round < 2 && w !== undefined) v = w;
          await tap(`[data-act=pick][data-i="${v}"]`); await settle(); await check('confirm-vote');
          await tap('[data-act=elim]'); await settle();
        } else if (scr === 'guess') {
          await check('mrwhite-guess');
          if (round === 0) { await page.fill('#guess', R.imp[0]); await tap('[data-form=guess] button'); await settle();   // wrong: the imposters' word
            s = await S(); if (s.screen !== 'reveal' || s.round.winner) note('wrong guess was accepted'); await check('wrong-guess'); }
          else { await page.fill('#guess', '  ' + (R.civ[1] || R.civ[0]).toLowerCase() + ' '); await tap('[data-form=guess] button'); await settle();
            s = await S(); if (s.round.winner !== 'white') note('correct guess was rejected'); }
        } else if (scr === 'reveal') {
          await check('reveal-' + (R.why || 'vote')); await tap('[data-act=cont]'); await settle();
        } else if (scr === 'revenge') {
          await check('revenge'); await page.locator('[data-act=revpick]').first().tap(); await check('revenge-picked'); await tap('[data-act=revgo]'); await settle();
        } else { note('stuck on screen ' + scr); break; }
      }
      s = await S(); if (s.screen !== 'end') note('round did not end');
      await check('end-' + s.round.winner);
      const sum = s.players.reduce((a, p) => a + p.played, 0); if (sum !== (round + 1) * s.round.n) note('rounds played not counted');
    }
    { // analytics events queued by the page: names, and never more than two properties each
      const ev = await page.evaluate(() => (window.vaq || []).filter(a => a[0] === 'event').map(a => ({ name: a[1].name, keys: Object.keys(a[1].data || {}), data: a[1].data || null })));
      const counts = {}; ev.forEach(e => { counts[e.name] = (counts[e.name] || 0) + 1; if (e.keys.length > 2) note('event ' + e.name + ' has ' + e.keys.length + ' properties'); });
      console.log('  events:', JSON.stringify(counts));
      const names = ['Yash', 'Srijita', 'Maa', 'Papa', 'Krishnamurthy', 'Sweta'];
      if (ev.some(e => names.some(n => JSON.stringify(e.data || '').includes(n)))) note('a player name leaked into an event');
      for (const need of ['round_dealt', 'round_setup', 'round_categories', 'round_finished', 'round_in_sitting', 'player_out']) if (!counts[need]) note('missing event ' + need);
      console.log('  sample:', JSON.stringify(ev.filter(e => ['round_setup', 'round_finished', 'player_out', 'round_in_sitting'].includes(e.name)).slice(-4).map(e => [e.name, e.data])));
    }
    await tap('[data-act=scores]'); await settle(); await check('ranking');
    await tap('[data-act=back]'); await settle(); await tap('[data-act=setup]'); await settle(); await check('setup-after');
    // remove players down to three and make sure roles stay valid
    for (let k = 0; k < 6; k++) { const b = page.locator('[data-act=remove]:not([disabled])').first(); if (await b.count()) await b.tap(); }
    s = await S(); const c = s.counts; if (c.civ < 2 || c.imp + c.white < 1 || c.civ + c.imp + c.white !== 3) note('bad counts after removing players ' + JSON.stringify(c));
  });

  // ---------- small and large screens ----------
  for (const [w, h, label] of process.env.ONLY_OFFLINE ? [] : [[320, 568, 'small'], [430, 932, 'large'], [820, 1180, 'tablet']]) {
    await session(w, h, label, async ({ page, S, settle, check, tap }) => {
      const long = ['Krishnamurthy Iyer', 'Dadi', 'Chintu', 'Bade Papa'];
      await tap('[data-act=dec][data-k=civ]');
      for (let i = 0; i < long.length; i++) await page.fill('#name-' + i, long[i].slice(0, 16));
      await tap('#d-sp summary'); await tap('#d-cw summary');
      await check('setup');
      await tap('[data-act=start]'); await settle(); await check('pass');
      await tap('[data-act=showword]'); await settle(); await check('word');
      for (let i = 0; i < 4; i++) { if (i) { await tap('[data-act=showword]'); await settle(); } await tap('[data-act=hide]'); await settle(); }
      await check('clues');
      await page.locator('[data-act=pick]').first().tap(); await settle(); await check('confirm');
      await tap('[data-act=elim]'); await settle(); await check('after-vote');
    });
  }

  // ---------- offline: second visit must work without a connection ----------
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } }); const page = await ctx.newPage();
    await page.route('**/*', r => { const u = r.request().url(); if (/fonts\.googleapis\.com/.test(u)) return r.fulfill({ contentType: 'text/css', body: FONT_CSS }); if (/^http:\/\/localhost:8765\//.test(u)) return r.continue(); return r.abort(); });
    let ok = true;
    try {
      await page.goto(BASE, { waitUntil: 'load' }); await page.waitForSelector('#app h1');
      await page.evaluate(() => Promise.race([navigator.serviceWorker.ready, new Promise((_, rej) => setTimeout(() => rej(new Error('no service worker')), 8000))]));
      await page.reload({ waitUntil: 'load' }); await page.waitForSelector('#app h1'); await page.waitForTimeout(1200);
      await page.unroute('**/*'); await ctx.setOffline(true);
      await page.reload({ timeout: 8000, waitUntil: 'domcontentloaded' }); await page.waitForSelector('#app h1', { timeout: 5000 });
      await page.locator('[data-act=start]').click(); await page.waitForSelector('.bigname', { timeout: 3000 });
    } catch (e) { ok = false; console.log('  offline error:', e.message.split('\n')[0]); }
    console.log('offline second visit works:', ok); if (!ok) note('offline visit failed');
    await ctx.close();
  }
  await browser.close();
  console.log('screens captured:', [...seen].length, '| problems:', problems.length);
  process.exit(problems.length ? 1 : 0);
})().catch(e => { console.error('TEST CRASH', e); process.exit(2); });
