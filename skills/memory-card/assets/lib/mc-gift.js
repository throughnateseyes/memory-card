// mc-gift.js: the cover of a memory card that was made for somebody. bundle.mjs puts this file, as it is, into a packed level that has a
// dedication (--to, --from, --note); a level without one never sees it. It is a plain script, not a module, and it imports nothing, so the
// cover is on the screen before three.js has even been fetched, and it works with the lib of any project, old or new.
// What is written on it comes from a JSON block with the id mc-gift: { "to": "Mum", "from": "Nate", "note": "Christmas 2026", "art": "data:image/jpeg;base64,..." }
// One press or tap: the card is read, the film plays once through, and then the level is theirs, with a small invitation to walk in.
// The words are somebody's own text. They are only ever put on the page as text (textContent), never as HTML and never run.
(() => {
  const tag = document.getElementById('mc-gift'), Q = new URLSearchParams(location.search); if (!tag || Q.has('hold') || document.getElementById('gift')) return;
  let G = null; try { G = JSON.parse(tag.textContent); } catch { return; }
  const words = (v, most) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, most) : ''), to = words(G?.to, 80), from = words(G?.from, 80), note = words(G?.note, 200);
  const art = typeof G?.art === 'string' && /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(G.art) ? G.art : '';        // a picture and nothing else
  if (!to && !from && !note) return;
  const still = Q.has('front'), thumb = matchMedia('(pointer:coarse)').matches, calm = matchMedia('(prefers-reduced-motion:reduce)').matches, title = document.title;
  const el = (name, cls, text) => { const n = document.createElement(name); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const SLOT = '"MC Slot","Avenir Next","Trebuchet MS",system-ui,sans-serif', WIDE = '"MC Slot Wide","MC Slot","Avenir Next","Trebuchet MS",sans-serif', u = (n) => `calc(${n}*var(--u))`;

  const css = el('style'); css.id = 'gift-css'; css.textContent = `
#gift{--u:calc(min(440px,86vw,52vh)/340);--ink:#0c2f80;position:fixed;inset:0;z-index:40;display:grid;place-content:center;justify-items:center;gap:${u(30)};margin:0;padding:0 0 ${u(6)};overflow:hidden;cursor:pointer;color:#eaf6ff;font:600 ${u(15)}/1.35 ${SLOT};-webkit-font-smoothing:antialiased;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation;background:radial-gradient(90% 60% at 50% 112%,#5fdcff,#1c74dc 38%,transparent 72%),linear-gradient(#06123c,#0d3a9c);transition:opacity .8s}
#gift.still{--u:calc(min(84vw,62vh)/340);cursor:default}
#gift::before{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(#ffffff0d 1px,transparent 1px) 0 0/32px 32px,linear-gradient(90deg,#ffffff0d 1px,transparent 1px) 0 0/32px 32px;-webkit-mask:radial-gradient(circle at 50% 100%,#000,transparent 75%);mask:radial-gradient(circle at 50% 100%,#000,transparent 75%)}
.g-card{position:relative;width:${u(340)};filter:drop-shadow(0 ${u(20)} ${u(26)} rgba(0,8,44,.5)) drop-shadow(0 0 ${u(34)} rgba(110,205,255,.38));transform:rotate(-2deg);transition:transform .6s cubic-bezier(.2,.8,.2,1),filter .6s;animation:g-in .7s cubic-bezier(.2,.8,.2,1) both,g-float 7s ease-in-out .7s infinite}
@keyframes g-in{from{opacity:0;transform:translateY(${u(26)}) rotate(-5deg)}}@keyframes g-float{50%{transform:translateY(${u(-7)}) rotate(-1.2deg)}}
.g-body{position:relative;display:flex;flex-direction:column;gap:${u(13)};padding:${u(20)} ${u(20)} 0;border-radius:${u(26)};color:var(--ink);background:radial-gradient(130% 62% at 14% -14%,rgba(255,255,255,.96),rgba(255,255,255,0) 64%),linear-gradient(176deg,#eaf6ff,#cbe7ff 36%,#98ccff 74%,#b4ddff);box-shadow:inset 0 0 0 ${u(1.7)} #fff,inset 0 ${u(-18)} ${u(30)} rgba(30,120,255,.4),inset 0 ${u(3)} ${u(8)} rgba(255,255,255,.9);overflow:hidden;-webkit-mask:linear-gradient(225deg,transparent ${u(27)},#000 calc(${u(27)} + .6px));mask:linear-gradient(225deg,transparent ${u(27)},#000 calc(${u(27)} + .6px))}
.g-body::after{content:"";position:absolute;inset:0;pointer-events:none;border-radius:inherit;background:linear-gradient(225deg,transparent ${u(27)},#fff ${u(27)},#fff ${u(29.4)},rgba(120,190,255,.5) ${u(29.4)},transparent ${u(33)})}
.g-body::before{content:"";position:absolute;z-index:2;top:0;bottom:0;left:0;width:60%;pointer-events:none;background:linear-gradient(100deg,rgba(255,255,255,0) 20%,rgba(255,255,255,.7) 50%,rgba(255,255,255,0) 80%);transform:translateX(-110%)}#gift.read .g-body::before{animation:g-sweep 1.15s .12s ease-in-out}@keyframes g-sweep{to{transform:translateX(190%)}}
.g-cap{display:block;font:700 ${u(10.5)}/1.2 ${SLOT};letter-spacing:.2em;text-transform:uppercase;color:rgba(12,47,128,.6)}
.g-top{display:flex;align-items:center;gap:${u(8)};padding-right:${u(34)};min-height:${u(13)}}.g-top::before{content:"";width:${u(22)};height:${u(7)};border-radius:${u(4)};background:rgba(12,47,128,.2);box-shadow:inset 0 ${u(1)} ${u(1.5)} rgba(12,47,128,.4),0 ${u(1)} 0 rgba(255,255,255,.9)}
.g-art{position:relative;aspect-ratio:16/10;border-radius:${u(13)};overflow:hidden;background:#123a96;box-shadow:0 0 0 ${u(2.2)} var(--ink),0 ${u(1.5)} 0 ${u(3.4)} rgba(255,255,255,.95)}.g-art img{display:block;width:100%;height:100%;object-fit:cover}
.g-art::after{content:"";position:absolute;inset:0;background:linear-gradient(158deg,rgba(255,255,255,.3),rgba(255,255,255,0) 34%),linear-gradient(rgba(6,20,70,0) 70%,rgba(6,20,70,.22));box-shadow:inset 0 0 ${u(14)} rgba(4,18,70,.45)}
.g-for{display:grid;gap:${u(3)};min-width:0}.g-for strong{display:block;font:300 ${u(46)}/1.04 ${WIDE};letter-spacing:-.005em;overflow-wrap:anywhere;padding-bottom:${u(2)}}.g-for strong.m{font-size:${u(36)}}.g-for strong.l{font-size:${u(28)};line-height:1.1}.g-for strong.xl{font-size:${u(22)};line-height:1.16;font-weight:600}
.g-note{margin:${u(-4)} 0 0;font:600 ${u(16)}/1.32 ${SLOT};color:rgba(12,47,128,.86);overflow-wrap:anywhere}.g-note.big{margin:0;font:300 ${u(30)}/1.14 ${WIDE};color:var(--ink)}.g-note.long{font-size:${u(14)}}
.g-row{display:flex;align-items:flex-end;justify-content:space-between;gap:${u(14)};min-height:${u(26)};margin-top:auto}.g-body.bare{min-height:${u(250)}}.g-body.bare .g-top{margin-bottom:${u(22)}}.g-from{display:grid;gap:${u(3)};min-width:0}.g-from b{font:600 ${u(18)}/1.2 ${SLOT};overflow-wrap:anywhere}
.g-lamps{flex:none;display:grid;grid-template-columns:repeat(4,${u(11)});gap:${u(4)};padding:${u(7)};border-radius:${u(9)};background:linear-gradient(#0a2a7c,#1545a8);box-shadow:inset 0 ${u(1.5)} ${u(4)} rgba(0,8,50,.7),0 ${u(1.4)} 0 rgba(255,255,255,.9)}.g-lamps i{width:${u(11)};height:${u(11)};border-radius:${u(3.4)};background:rgba(150,205,255,.2)}
#gift.read .g-lamps i{animation:g-lamp .34s ease-out forwards}@keyframes g-lamp{to{background:linear-gradient(#fff,#cdeaff 48%,#8fd0ff 52%,#e3f5ff);box-shadow:0 0 ${u(9)} #8fdcff}}
.g-grip{height:${u(22)};margin:${u(3)} ${u(-20)} 0;background:repeating-linear-gradient(rgba(12,47,128,.17) 0 ${u(1.6)},rgba(255,255,255,.55) ${u(1.6)} ${u(2.6)},transparent ${u(2.6)} ${u(5.5)}) 50% ${u(1)}/42% 100% no-repeat}
.g-go{appearance:none;border:0;margin:0;cursor:pointer;min-height:${u(40)};padding:${u(9)} ${u(22)};border-radius:99px;color:#fff;font:600 max(13px,${u(14)})/1.2 ${SLOT};letter-spacing:.06em;text-shadow:0 1px 2px rgba(0,20,70,.6);background:rgba(10,38,120,.5);box-shadow:inset 0 0 0 1px rgba(210,236,255,.4);animation:g-breathe 2.6s ease-in-out 1s infinite;transition:opacity .3s}@keyframes g-breathe{50%{opacity:.42}}
.g-go:focus-visible{outline:2px solid #fff;outline-offset:3px}#gift.still .g-go{display:none}
#gift.read{cursor:default}#gift.read .g-card{animation:none;transform:translateY(${u(-8)});filter:drop-shadow(0 ${u(20)} ${u(26)} rgba(0,8,44,.5)) drop-shadow(0 0 ${u(44)} rgba(130,220,255,.72))}#gift.read .g-go{animation:none;background:none;box-shadow:none;letter-spacing:.14em;text-transform:uppercase;font-size:max(11px,${u(12)});cursor:default}#gift.slow .g-go{text-transform:none;letter-spacing:0;font-size:max(13px,${u(14)});max-width:84vw}
#gift.done{opacity:0;pointer-events:none}#gift.done .g-card{transform:translateY(${u(46)}) scale(.95);transition:transform .8s cubic-bezier(.5,0,.8,.4)}
#gift-dip{position:fixed;inset:0;z-index:19;background:#071a4e;opacity:0;pointer-events:none;transition:opacity .42s}#gift-dip.on{opacity:1}
#gift-in{position:fixed;left:50%;top:max(18px,env(safe-area-inset-top));z-index:21;transform:translateX(-50%);display:flex;align-items:center;gap:10px;max-width:calc(100vw - 28px);padding:9px 18px;border-radius:99px;pointer-events:none;white-space:nowrap;color:#fff;font:600 14px/1.2 ${SLOT};letter-spacing:.04em;text-shadow:0 1px 2px rgba(0,20,70,.6);background:rgba(10,38,120,.55);box-shadow:inset 0 0 0 1px rgba(210,236,255,.42),0 4px 18px rgba(0,14,60,.3);opacity:0;transition:opacity .7s}#gift-in.on{opacity:1}#gift-in span{color:#b6d6f7;font-weight:600;letter-spacing:.02em}
@media (prefers-reduced-motion:reduce){.g-card{animation:none}.g-go{animation:none}#gift.read .g-body::before{animation:none}#gift.read .g-lamps i{animation-duration:.01s}#gift,#gift.done .g-card,#gift-dip,#gift-in{transition:none}}
`;
  document.head.append(css);

  /* ---------- the card ---------- */
  const cover = el('div'), card = el('div', 'g-card'), body = el('div', 'g-body'), lamps = el('div', 'g-lamps'), go = el('button', 'g-go', thumb ? 'Tap to open' : 'Press any key');
  cover.id = 'gift'; if (still) cover.className = 'still'; go.type = 'button'; lamps.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 8; i++) { const l = el('i'); l.style.animationDelay = (calm ? 0 : 0.1 + i * 0.13) + 's'; lamps.append(l); }
  const top = el('div', 'g-top'); top.append(el('span', 'g-cap', 'Memory card')); body.append(top);
  if (art) { const frame = el('div', 'g-art'), pic = el('img'); pic.alt = ''; pic.decoding = 'sync'; pic.draggable = false; pic.src = art; frame.append(pic); body.append(frame); }
  const auto = (n) => { n.dir = 'auto'; return n; }, sized = (s) => { const n = [...s].length; return n > 34 ? 'xl' : n > 20 ? 'l' : n > 11 ? 'm' : ''; };
  const alone = from && !to && !note;                                                   // only who it is from: that is the big line
  if (to || alone) { const f = el('div', 'g-for'); f.append(el('span', 'g-cap', to ? 'For' : 'From'), auto(el('strong', sized(to || from), to || from))); body.append(f); }
  if (note) body.append(auto(el('p', 'g-note' + (to ? '' : ' big') + ([...note].length > 90 ? ' long' : ''), note)));
  const row = el('div', 'g-row'), by = el('div', 'g-from'); if (from && !alone) by.append(el('span', 'g-cap', 'From'), auto(el('b', '', from))); row.append(by, lamps); body.append(row, el('div', 'g-grip'));
  if (!art) body.classList.add('bare'); card.append(body); cover.append(card, go); cover.setAttribute('role', 'group');
  cover.setAttribute('aria-label', ['A memory card', to && 'for ' + to, from && 'from ' + from].filter(Boolean).join(', ') + '.' + (note ? ' ' + note : ''));
  document.body.append(cover); if (still) return;                                       // ?front: only the picture of the cover (bundle.mjs --front)

  /* ---------- one press: read the card, play the film once, then the level ---------- */
  let state = 'cover', opened = 0, sounded = false;
  const stage = () => window.__mc ?? null, failed = () => !!stage()?.error || document.getElementById('boot')?.classList.contains('bad'), ready = () => !!(stage()?.ready && stage().ui);
  // while the cover is up the world waits behind it: nothing moves, nothing is heard, and a phone stays cool
  const hold = setInterval(() => { if (state === 'film' || state === 'level') { clearInterval(hold); return; } const S = stage(); if (ready()) { if (document.title !== title) document.title = title; if (S.playing) S.pause(); } }, 200);
  const sound = () => { if (sounded) return; const S = stage(); if (S?.sound?.start && !S.sound.muted) { try { S.sound.start(); sounded = true; } catch { /* the next key or tap starts it */ } } };
  function open() { if (state !== 'cover') return; state = 'read'; opened = performance.now(); cover.classList.add('read'); go.textContent = 'Reading memory card'; go.setAttribute('role', 'status'); go.blur(); sound(); wait(); }
  function wait() {
    const waited = performance.now() - opened; if (failed()) { leave(); return; }        // the page's own message says what went wrong
    if (waited > (calm ? 700 : 1700) && ready()) { begin(); return; }
    if (waited > 12000 && !cover.classList.contains('slow')) { cover.classList.add('slow'); go.textContent = 'Still loading. This needs the internet, to fetch three.js.'; }
    setTimeout(wait, 120);
  }
  function leave() { cover.classList.add('done'); setTimeout(() => cover.remove(), 900); }
  function begin() {
    const S = stage(), U = S.ui; document.title = title; sound(); leave(); if (U.screen) U.close?.();                 // a pad's Start may have opened the menu behind the cover
    if (!S.hasFilm || !U.mode) { state = 'level'; if (U.mode) U.mode(U.base); else S.play(); if (S.player && U.base === 'play') invite(); return; }
    state = 'film'; U.mode('film'); U.root?.classList.add('sleepy');                 // their first time through, nothing is written over the film: the hints come back when they move
    if (!S.player) { state = 'level'; return; }                                         // a place that is only watched: the film goes round
    const dip = el('div'); dip.id = 'gift-dip'; document.body.append(dip); let going = false;
    const watch = () => { if (going) return; if (U.base !== 'film') { state = 'level'; dip.remove(); return; }     // they opened the menu and chose for themselves
      if (S.clock >= S.duration - 0.45) { going = true; dip.classList.add('on'); setTimeout(() => { state = 'level'; if (U.base === 'film' && !U.screen) U.mode('play'); dip.classList.remove('on'); setTimeout(() => dip.remove(), 600); if (U.base === 'play') invite(); }, calm ? 30 : 460); return; }
      requestAnimationFrame(watch); };
    requestAnimationFrame(watch);
  }
  // the invitation: small, at the top, gone with their first step
  function invite() {
    const n = el('div'); n.id = 'gift-in'; n.setAttribute('role', 'status'); n.append('Walk in', el('span', '', thumb ? 'Drag to move' : 'W A S D to move')); document.body.append(n); requestAnimationFrame(() => requestAnimationFrame(() => n.classList.add('on')));
    let over = false; const end = (after) => { if (over) return; over = true; removeEventListener('keydown', key, true); removeEventListener('pointerdown', tap, true); setTimeout(() => { n.classList.remove('on'); setTimeout(() => n.remove(), 800); }, after); };
    const key = (e) => { if (/^(Key[WASD]|Arrow)/.test(e.code)) end(900); }, tap = (e) => { if (e.pointerType !== 'mouse') end(1400); }; addEventListener('keydown', key, true); addEventListener('pointerdown', tap, true); setTimeout(() => end(0), 12000);
  }
  // any key opens it. While the cover is up, keys go no further: the level underneath must not walk, pause or open its menu
  addEventListener('keydown', (e) => {
    if (state !== 'cover' && state !== 'read') return; if (e.metaKey || e.ctrlKey || e.altKey) return; e.stopImmediatePropagation();
    if (/^(Shift|Control|Alt|Meta|CapsLock|Tab|F\d+)$/.test(e.key)) return; e.preventDefault(); if (!e.repeat) open();
  }, true);
  for (const k of ['keyup', 'keypress']) addEventListener(k, (e) => { if (state === 'cover' || state === 'read') e.stopImmediatePropagation(); }, true);
  cover.addEventListener('click', open);
  const pads = () => { if (state !== 'cover') return; let found = []; try { found = navigator.getGamepads?.() ?? []; } catch { /* not allowed here */ } for (const p of found) if (p?.buttons.some((b) => b.pressed)) { open(); return; } setTimeout(pads, 150); }; pads();
})();
