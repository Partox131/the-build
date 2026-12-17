{
const G = window.GAME;
const BROKERS = [
  "wss://broker.hivemq.com:8884/mqtt",
  "wss://broker.emqx.io:8084/mqtt",
  "wss://test.mosquitto.org:8081/mqtt"
];
const NS = "psdq26";
const $app = document.getElementById("app");
const $net = document.getElementById("net");
const qs = new URLSearchParams(location.search);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const LS = {
  get(k){ try { return JSON.parse(localStorage.getItem(k)); } catch(e){ return null; } },
  set(k,v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} },
  del(k){ try { localStorage.removeItem(k); } catch(e){} }
};
const rid = n => Array.from({length:n}, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.random()*32|0]).join("");
const shuffle = a => { a = a.slice(); for (let i=a.length-1;i>0;i--){ const j=Math.random()*(i+1)|0; [a[i],a[j]]=[a[j],a[i]]; } return a; };
const COLORS = ["#e8231f","#1d4ed8","#0f766e","#7c3aed","#c2410c","#be185d","#15803d","#0369a1","#a16207","#4338ca","#b91c1c","#047857"];
const colorOf = id => COLORS[[...String(id)].reduce((a,c)=>a+c.charCodeAt(0),0) % COLORS.length];
const initials = n => String(n||"?").trim().split(/\s+/).map(w=>w[0]).slice(0,2).join("").toUpperCase();
const photo = name => (G.photos||{})[name];
const av = (id,name) => photo(name) ? `<img class="av" src="${esc(photo(name))}" alt="">` : `<span class="av" style="background:${colorOf(id)}">${esc(initials(name))}</span>`;
const fmt = n => Math.round(n).toLocaleString("en-US");
const money = (n, cur) => (cur === "CAD" ? "CA$" : cur === "USD" ? "US$" : "$") + Number(n).toFixed(2);


/* ---------- Music: original upbeat game-show loop, synthesized live ---------- */
const Music = (() => {
  let ctx, master, timer, on = false, step = 0, nextT = 0;
  const BPM = 132, SIX = 60/BPM/4;           // one 16th note
  const f = m => 440 * Math.pow(2, (m-69)/12);
  // 8 bars, chord roots (MIDI) and chord tones
  const CH = [[48,[60,64,67]],[45,[57,60,64]],[41,[57,60,65]],[43,[59,62,67]],
              [48,[60,64,67]],[45,[57,60,64]],[41,[57,60,65]],[43,[59,62,65,67]]];
  // lead: 16 steps per bar, null = rest
  const L = [
    [72,null,76,null,79,null,76,null,84,null,null,79,null,76,null,null],
    [76,null,72,null,69,null,72,null,76,null,null,72,null,69,null,null],
    [77,null,null,77,null,76,null,77,81,null,null,77,null,72,null,null],
    [79,null,79,null,81,null,79,null,77,null,76,null,74,null,71,null],
    [72,null,76,null,79,null,76,null,84,null,null,86,null,84,null,null],
    [81,null,79,null,76,null,79,null,81,null,null,84,null,81,null,null],
    [77,null,81,null,84,null,81,null,89,null,null,84,null,81,null,null],
    [86,null,84,null,83,null,79,null,83,null,86,null,91,null,null,null]];
  function osc(type, fr, t, d, g, cut){
    const o = ctx.createOscillator(), v = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(fr, t);
    let node = o;
    if (cut){ const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.setValueAtTime(cut, t); lp.frequency.exponentialRampToValueAtTime(cut/4, t+d); o.connect(lp); node = lp; }
    v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(g, t+0.008); v.gain.exponentialRampToValueAtTime(0.0001, t+d);
    node.connect(v); v.connect(master); o.start(t); o.stop(t+d+0.05);
  }
  let noiseBuf;
  function noise(t, d, g, hp){
    if (!noiseBuf){ noiseBuf = ctx.createBuffer(1, ctx.sampleRate*0.5, ctx.sampleRate); const x = noiseBuf.getChannelData(0); for (let i=0;i<x.length;i++) x[i] = Math.random()*2-1; }
    const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), v = ctx.createGain();
    s.buffer = noiseBuf; fl.type = "highpass"; fl.frequency.value = hp;
    v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(0.0001, t+d);
    s.connect(fl); fl.connect(v); v.connect(master); s.start(t); s.stop(t+d+0.02);
  }
  function kick(t){ const o = ctx.createOscillator(), v = ctx.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(45, t+0.12); v.gain.setValueAtTime(0.55, t); v.gain.exponentialRampToValueAtTime(0.0001, t+0.22); o.connect(v); v.connect(master); o.start(t); o.stop(t+0.25); }
  function play(i, t){
    const bar = (i >> 4) % 8, st = i % 16, [root, tones] = CH[bar];
    if (st % 4 === 0) kick(t);
    if (st === 4 || st === 12) { noise(t, 0.16, 0.22, 1500); osc("triangle", 190, t, 0.08, 0.12); }
    if (st % 2 === 0) noise(t, 0.04, 0.07, 8000); else noise(t, 0.025, 0.035, 9000);
    if (st % 2 === 0) osc("sawtooth", f(root - (st % 4 === 2 ? -12 : 0)), t, SIX*1.8, 0.10, 900);   // pumping octave bass
    if (st === 2 || st === 6 || st === 10 || st === 14) tones.forEach(m => osc("sawtooth", f(m), t, SIX*1.3, 0.035, 2600)); // brass stabs
    const n = L[bar][st]; if (n) { osc("square", f(n), t, SIX*2.2, 0.045, 4000); osc("sine", f(n+12), t, SIX*1.5, 0.02); }
    if (bar === 7 && st >= 12) osc("sawtooth", f(tones[st-12] || 72) , t, SIX, 0.03, 3000);
  }
  function schedule(){ while (nextT < ctx.currentTime + 0.25){ play(step, nextT); nextT += SIX; step++; } }
  return {
    get on(){ return on; },
    want(){ return LS.get("dq-music") !== false; },
    start(){
      try {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
        ctx.resume();
        if (on) return;
        master = ctx.createGain(); master.gain.value = 0.6 * this.vol;
        const comp = ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination);
        on = true; LS.set("dq-music", true);
        step = 0; nextT = ctx.currentTime + 0.1;
        timer = setInterval(schedule, 60);
      } catch(e){ on = false; }
    },
    stop(){ on = false; clearInterval(timer); LS.set("dq-music", false); if (master){ master.disconnect(); master = null; } },
    toggle(){ on ? this.stop() : this.start(); },
    fanfare(){
      try {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume();
        const out = ctx.createGain(); out.gain.value = 0.7 * this.vol + 0.05; out.connect(ctx.destination);
        const t0 = ctx.currentTime + 0.05;
        const hit = (m, t, d, g) => [0, 7, 12].forEach((iv, j) => {
          const o = ctx.createOscillator(), v = ctx.createGain(), lp = ctx.createBiquadFilter();
          o.type = "sawtooth"; o.frequency.value = 440 * Math.pow(2, (m + iv - 69)/12) * (j === 1 ? 1.003 : 1);
          lp.type = "lowpass"; lp.frequency.value = 3200;
          v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(g, t+0.02); v.gain.setValueAtTime(g, t+d*0.7); v.gain.exponentialRampToValueAtTime(0.0001, t+d);
          o.connect(lp); lp.connect(v); v.connect(out); o.start(t); o.stop(t+d+0.05);
        });
        [[60,0,.18],[60,.2,.18],[60,.4,.18],[64,.6,.5],[62,1.15,.18],[64,1.35,.18],[67,1.55,1.4]].forEach(([m,t,d]) => hit(m, t0+t, d, 0.09));
        for (let i = 0; i < 24; i++){ const t = t0 + 1.55 + i*0.045; const b = ctx.createBuffer(1, 2400, ctx.sampleRate), x = b.getChannelData(0); for (let k=0;k<x.length;k++) x[k]=(Math.random()*2-1)*Math.pow(1-k/x.length,2); const sN = ctx.createBufferSource(), v = ctx.createGain(); v.gain.value = 0.12*(1-i/24); sN.buffer = b; sN.connect(v); v.connect(out); sN.start(t); }
      } catch(e){}
    },
    get vol(){ const v = LS.get("dq-vol"); return typeof v === "number" ? v : 0.35; },
    setVol(v){ LS.set("dq-vol", v); if (master) master.gain.setTargetAtTime(0.6 * v, ctx.currentTime, 0.05); }
  };
})();

function confetti(n = 160){
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let layer = document.getElementById("confetti");
  if (!layer){ layer = document.createElement("div"); layer.id = "confetti"; document.body.appendChild(layer); }
  const cols = ["#f6c445","#d7261e","#2fbf63","#4dd2ff","#ffffff","#ff7ac8"];
  for (let i = 0; i < n; i++){
    const c = document.createElement("i");
    const w = 6 + Math.random()*8;
    c.style.cssText = `left:${Math.random()*100}%;width:${w}px;height:${w*(Math.random()<.5?0.45:1.6)}px;background:${cols[i%cols.length]};animation-duration:${3+Math.random()*3.5}s;animation-delay:${Math.random()*2.5}s;--dx:${(Math.random()*2-1)*160}px;--r:${(Math.random()*2-1)*1080}deg;border-radius:${Math.random()<.3?"50%":"2px"}`;
    layer.appendChild(c);
    c.addEventListener("animationend", () => c.remove());
  }
}
let celebrated = -1;
function celebrate(key){
  if (celebrated === key) return; celebrated = key;
  confetti(); setTimeout(() => confetti(120), 2600); setTimeout(() => confetti(90), 5600);
}

function net(msg){ if (msg){ $net.textContent = msg; $net.hidden = false; } else $net.hidden = true; }

function connect(bi, room, onMsg, onUp){
  const url = qs.get("mq") || BROKERS[bi] || BROKERS[0];
  const c = mqtt.connect(url, { clientId: NS + "_" + rid(10), clean: true, reconnectPeriod: 2000, connectTimeout: 8000, keepalive: 20 });
  c.on("connect", () => { net(); onUp && onUp(); });
  c.on("reconnect", () => net("Reconnecting…"));
  c.on("offline", () => net("Offline. Reconnecting…"));
  c.on("error", () => {});
  c.on("message", (t, m) => { let d; try { d = JSON.parse(m.toString()); } catch(e){ return; } onMsg(t, d); });
  return c;
}

/* ============================================================
   HOST
   ============================================================ */
function buildSteps(){
  const steps = [{t:"lobby"}];
  G.rounds.forEach((r, ri) => {
    steps.push({t:"intro", ri});
    if (r.type === "finish" || r.type === "finale"){
      r.items.forEach((_, ii) => { steps.push({t:"submit",ri,ii},{t:"vote",ri,ii},{t:"reveal",ri,ii}); });
    } else if (r.type === "bet"){
      r.items.forEach((_, ii) => { steps.push({t:"wager",ri,ii},{t:"ask",ri,ii},{t:"reveal",ri,ii}); });
    } else {
      r.items.forEach((_, ii) => { steps.push({t:"ask",ri,ii},{t:"reveal",ri,ii}); });
    }
    if (r.type !== "finale") steps.push({t:"board", ri});
  });
  steps.push({t:"podium"});
  return steps;
}
function makeOptions(){
  const opts = {};
  G.rounds.forEach((r, ri) => {
    if (r.type !== "whoasked") return;
    const pool = [...new Set([...(G.decoys||G.people||[]), ...r.items.map(i=>i.asker)])];
    r.items.forEach((it, ii) => {
      const others = shuffle(pool.filter(p => p !== it.asker)).slice(0, 3);
      opts[ri+":"+ii] = shuffle([it.asker, ...others]);
    });
  });
  return opts;
}
const keyOf = s => s.ri+":"+s.ii;

function host(){
  let S = LS.get("dq-host");
  const fresh = () => ({ room: rid(5), bi: +(qs.get("b")||0), step: 0, players: {}, ans: {}, deltas: {}, res: {}, opts: makeOptions(), entries: {} });
  if (!S || qs.has("new")) { S = fresh(); }
  const steps = buildSteps();
  if (S.step >= steps.length) S.step = steps.length - 1;
  let client, pubTimer, connected = false;
  const save = () => LS.set("dq-host", S);
  const topicS = () => `${NS}/${S.room}/s`, topicA = () => `${NS}/${S.room}/a`;
  const joinUrl = () => { const u = new URL(location.href); u.search = `?r=${S.room}` + (S.bi ? `&b=${S.bi}` : "") + (qs.get("mq") ? `&mq=${encodeURIComponent(qs.get("mq"))}` : ""); u.hash = ""; return u.toString(); };

  function start(){
    connected = false;
    client = connect(S.bi, S.room, onAction, () => {
      connected = true;
      client.subscribe(topicA(), {qos:1});
      publish(true);
      render();
    });
    setTimeout(() => { if (!connected) render(); }, 9000);
  }
  function switchBroker(){
    try { client.end(true); } catch(e){}
    S.bi = (S.bi + 1) % BROKERS.length; save(); start(); render();
  }

  const cur = () => steps[S.step];
  const score = (upto = Infinity) => {
    const sc = {};
    for (const id in S.players) sc[id] = 0;
    for (const k in S.deltas){
      const si = +k.split("@")[1];
      if (si >= upto) continue;
      for (const id in S.deltas[k]) sc[id] = (sc[id]||0) + S.deltas[k][id];
    }
    return sc;
  };
  const ansKey = (t, s) => t + ":" + keyOf(s);
  const curAns = () => { const s = cur(); return S.ans[ansKey(s.t, s)] || {}; };

  function onAction(t, a){
    if (!a || typeof a.pid !== "string" || a.pid.length > 40) return;
    const pid = a.pid;
    if (a.type === "join"){
      const name = String(a.name||"").trim().slice(0, 24);
      if (!name) return;
      if (!S.players[pid]) S.players[pid] = { name, at: Date.now() };
      else S.players[pid].name = name;
      save(); schedule(); render(); return;
    }
    if (!S.players[pid]) return;
    const s = cur();
    if (a.step !== S.step) { schedule(); return; }
    if (!["ask","submit","vote","wager"].includes(s.t)) return;
    const k = ansKey(s.t, s);
    S.ans[k] = S.ans[k] || {};
    if (S.ans[k][pid]) { schedule(); return; }   // first answer locks
    let v = a.v;
    const r = G.rounds[s.ri], it = r.items[s.ii];
    if (s.t === "submit") { if (r.type === "finale" && !(S.finalists||[]).includes(pid)) return; v = String(v||"").trim().slice(0, 160); }
    else if (s.t === "vote") { v = +v; const e = S.entries[keyOf(s)]||[]; if (!e[v] || (e[v].pid === pid && r.type !== "finale")) return; }
    else if (s.t === "wager") { const max = Math.max(score(S.step)[pid]||0, 300); v = Math.max(0, Math.min(max, Math.round(+v||0))); }
    else if (r.type === "price") { v = Math.max(0, +v); if (!isFinite(v)) return; }
    else if (r.type === "slider") { v = Math.max(0, Math.min(100, Math.round(+v))); if (!isFinite(v)) return; }
    else { v = +v; const n = r.type === "whoasked" ? 4 : (it.options||[]).length; if (!(v >= 0 && v < n)) return; }
    if (v === "" ) return;
    S.ans[k][pid] = { v, ts: Date.now() };
    save(); schedule(); render();
  }

  function compute(){
    const s = cur(); if (s.t !== "reveal") return;
    const r = G.rounds[s.ri], it = r.items[s.ii], k = keyOf(s);
    const d = {}, res = {};
    const A = S.ans["ask:"+k] || {};
    const ids = Object.keys(A);
    if (r.type === "whoasked"){
      const opts = S.opts[k], correct = opts.indexOf(it.asker);
      const right = ids.filter(id => A[id].v === correct).sort((a,b) => A[a].ts - A[b].ts);
      right.forEach((id, i) => d[id] = Math.max(500, 1000 - 50*i));
      res.correct = correct; res.counts = opts.map((_, i) => ids.filter(id => A[id].v === i).length); res.fastest = right[0];
    } else if (r.type === "majority" || r.type === "wyr" || r.type === "crown"){
      const counts = it.options.map((_, i) => ids.filter(id => A[id].v === i).length);
      const mx = Math.max(...counts), mn = Math.min(...counts.filter(c=>c>0));
      res.counts = counts;
      if (r.type === "majority" || r.type === "crown"){
        res.win = counts.map(c => c === mx && c > 0);
        ids.forEach(id => d[id] = res.win[A[id].v] ? (r.type === "crown" ? 1000 : 500) : 0);
      } else {
        const tie = counts.every(c => c === counts[0]);
        res.win = counts.map(c => !tie && c === mn);
        ids.forEach(id => d[id] = 200 + (res.win[A[id].v] ? 300 : 0));
      }
    } else if (r.type === "price"){
      const diffs = ids.map(id => ({id, g: A[id].v, df: Math.abs(A[id].v - it.answer)})).sort((a,b) => a.df - b.df);
      const P = [1000, 700, 500, 300, 200];
      let rank = 0;
      diffs.forEach((x, i) => { if (i > 0 && x.df > diffs[i-1].df) rank = i; d[x.id] = P[rank] || 50; });
      res.list = diffs.slice(0, 8).map(x => ({id:x.id, g:x.g}));
      res.wild = diffs.length ? diffs[diffs.length-1].id : null;
    } else if (r.type === "slider"){
      const vals = ids.map(id => A[id].v);
      const avg = vals.length ? vals.reduce((a,b)=>a+b,0)/vals.length : 50;
      ids.forEach(id => d[id] = Math.round(Math.max(0, 1000 - 20*Math.abs(A[id].v - avg))));
      res.avg = Math.round(avg*10)/10; res.vals = ids.map(id => ({id, v:A[id].v}));
    } else if (r.type === "bet"){
      const W = S.ans["wager:"+k] || {}, sc = score(S.step);
      for (const id in S.players){
        const w = W[id] ? W[id].v : 0;
        const right = A[id] && A[id].v === it.answer;
        if (right) d[id] = w + 100; else if (w) d[id] = -Math.min(w, Math.max(0, sc[id]||0));
      }
      res.correct = it.answer; res.counts = it.options.map((_, i) => ids.filter(id => A[id].v === i).length);
    } else {
      const fin = r.type === "finale";
      const E = S.entries[k] || [], V = S.ans["vote:"+k] || {};
      const votes = E.map(() => 0);
      for (const id in V) votes[V[id].v]++;
      const mx = Math.max(0, ...votes);
      if (!fin){
        E.forEach((e, i) => d[e.pid] = 100 + votes[i] * 200);
        E.forEach((e, i) => { if (mx > 0 && votes[i] === mx) d[e.pid] += 300; });
      }
      res.items = E.map((e, i) => ({text:e.text, pid:e.pid, votes:votes[i], win: mx > 0 && votes[i] === mx})).sort((a,b) => b.votes - a.votes);
    }
    S.deltas["d:"+k+"@"+S.step] = d;
    S.res[k] = res;
  }

  function champ(){
    const fi = G.rounds.findIndex(r => r.type === "finale");
    if (fi < 0) return null;
    const R = S.res[fi+":0"]; if (!R || !R.items) return null;
    const w = R.items.filter(x => x.win);
    return w.map(x => ({text: x.text, pid: x.pid, name: (S.players[x.pid]||{}).name, votes: x.votes}));
  }
  function go(n){
    const ni = Math.max(0, Math.min(steps.length-1, S.step + n));
    if (ni === S.step) return;
    S.step = ni;
    const s = cur();
    if (s.t === "intro" && G.rounds[s.ri].type === "finale"){
      const sc = score(S.step);
      S.finalists = Object.keys(S.players).sort((a,b) => (sc[b]||0) - (sc[a]||0) || S.players[a].at - S.players[b].at).slice(0, 3);
    }
    if (s.t === "vote"){
      const k = keyOf(s), sub = S.ans["submit:"+k] || {};
      if (!S.entries[k] || S.entries[k].length !== Object.keys(sub).length)
        S.entries[k] = shuffle(Object.keys(sub).map(pid => ({pid, text: sub[pid].v})));
    }
    if (s.t === "reveal") compute();
    if (s.t === "podium"){ celebrate("host"); if (Music.on || Music.want()) Music.fanfare(); }
    save(); publish(); render();
  }

  function pubState(){
    const s = cur(), sc = score(S.step + 1);
    const o = { v:1, room:S.room, step:S.step, t:s.t, ts:Date.now() };
    o.players = Object.entries(S.players).map(([id,p]) => [id, p.name, sc[id]||0]);
    if (s.t === "intro" && G.rounds[s.ri].type === "finale") o.finalists = S.finalists || [];
    if (s.t === "podium") o.champ = champ();
    if (s.ri !== undefined){
      const r = G.rounds[s.ri];
      o.round = { n: s.ri+1, of: G.rounds.length, type: r.type, title: r.title, blurb: r.blurb };
    }
    if (s.ii !== undefined){
      const r = G.rounds[s.ri], it = r.items[s.ii], k = keyOf(s);
      o.item = { q: s.t === "wager" ? "" : it.q, n: s.ii+1, of: r.items.length };
      if (r.type === "whoasked") o.item.options = S.opts[k];
      if (it.cur) o.item.cur = it.cur;
      else if (it.options && s.t !== "wager") o.item.options = it.options;
      if (["ask","submit","vote","wager"].includes(s.t)) o.done = Object.keys(curAns());
      if (r.type === "finale") o.finalists = S.finalists || [];
      if (s.t === "vote") o.entries = (S.entries[k]||[]).map(e => e.text);
      if (s.t === "reveal"){
        o.res = S.res[k] || {};
        o.d = S.deltas["d:"+k+"@"+S.step] || {};
        if (r.type === "price") { o.res = {...o.res, answer: it.answer, note: it.note}; }
        if (r.type === "finish" || r.type === "finale") o.res = {...o.res, items: (o.res.items||[]).map(x => ({text:x.text, votes:x.votes, win:x.win, name:(S.players[x.pid]||{}).name}))};
      }
      if (s.t === "wager" || (s.t === "ask" && r.type === "bet")){
        const base = score(S.step - (s.t === "ask" ? 1 : 0));
        o.max = {}; for (const id in S.players) o.max[id] = Math.max(base[id]||0, 300);
      }
    }
    if (s.t === "board" || s.t === "podium"){
      const prev = score(S.step - 0), ri = s.ri;
      if (s.t === "board"){
        const st = steps.findIndex(x => x.t === "intro" && x.ri === ri);
        const before = score(st);
        o.gain = {}; for (const id in S.players) o.gain[id] = (prev[id]||0) - (before[id]||0);
      }
    }
    return o;
  }
  function publish(force){
    if (!client || !connected) return;
    clearTimeout(pubTimer);
    client.publish(topicS(), JSON.stringify(pubState()), {qos:1, retain:true});
  }
  function schedule(){ clearTimeout(pubTimer); pubTimer = setTimeout(publish, 200); }
  setInterval(() => publish(), 8000);

  function qrSvg(txt){
    const q = qrcode(0, "M"); q.addData(txt); q.make();
    return q.createSvgTag({cellSize: 8, margin: 2, scalable: true});
  }
  function chipsFor(ids){
    return `<div class="chips">${Object.entries(S.players).map(([id,p]) => `<span class="chip ${ids ? (ids.includes(id) ? "on" : "off") : ""}">${av(id,p.name)}${esc(p.name)}</span>`).join("")}</div>`;
  }
  const nameOf = id => (S.players[id]||{}).name || "?";
  function bars(labels, counts, win){
    const mx = Math.max(1, ...counts);
    return `<div class="bars">${labels.map((l, i) => `<div class="bar ${win && win[i] ? "win" : ""}"><span class="lb">${esc(l)}</span><span class="tr"><span class="fl" style="display:block;width:${counts[i]/mx*100}%"></span></span><span>${counts[i]}</span></div>`).join("")}</div>`;
  }
  function boardHtml(limit, gain){
    const sc = score(S.step + 1);
    const rows = Object.keys(S.players).sort((a,b) => (sc[b]||0) - (sc[a]||0)).slice(0, limit);
    return `<div class="board">${rows.map((id, i) => `<div class="brow ${i===0?"top":""}"><span>#${i+1}</span><span style="display:flex;gap:10px;align-items:center">${av(id,nameOf(id))}${esc(nameOf(id))}</span><span class="dl">${gain && gain[id] ? (gain[id] > 0 ? "+" : "") + fmt(gain[id]) : ""}</span><span class="pts">${fmt(sc[id]||0)}</span></div>`).join("")}</div>`;
  }

  let pendingRender = false;
  function render(){
    if (document.activeElement && document.activeElement.id === "vol") { pendingRender = true; return; }
    const s = cur(), np = Object.keys(S.players).length;
    const url = joinUrl();
    let main = "", next = "Next";
    const r = s.ri !== undefined ? G.rounds[s.ri] : null;
    const it = r && s.ii !== undefined ? r.items[s.ii] : null;
    const k = s.ii !== undefined ? keyOf(s) : null;
    const done = Object.keys(curAns());
    const head = it ? `<div class="rnum">${esc(r.title)} · ${s.ii+1} of ${r.items.length}</div>` : "";

    if (s.t === "lobby"){
      main = `<div class="lobby"><div style="display:grid;gap:20px">
        <span class="tag">${esc(G.team)} · last call of the year</span>
        <h2>Welcome to the Dumbest Question of 2026!</h2>
        <p class="blurb">Scan the code with your phone, tap your photo, and wait for the first round. ${G.rounds.length} rounds. One champion.</p>
        <div class="progress">${np} player${np===1?"":"s"} in</div>${chipsFor()}</div>
        <div class="qrbox"><div class="qr" style="width:min(100%,380px)">${qrSvg(url)}</div><div class="url">${esc(url.replace(/^https?:\/\//,""))}</div></div></div>`;
      next = "Start the game";
    } else if (s.t === "intro" && r.type === "finale"){
      const sc = score(S.step), F = S.finalists || [];
      const card = (id, i) => id ? `${photo(nameOf(id)) ? `<img src="${esc(photo(nameOf(id)))}" alt="">` : ""}<span class="big">#${i+1}</span>${esc(nameOf(id))}<br>${fmt(sc[id]||0)}` : "";
      main = `<div class="rnum">Round ${s.ri+1} of ${G.rounds.length} · Plot twist</div><h2 class="rtitle" style="font-size:clamp(40px,5.5vw,84px)">Only the top 3 can write the Dumbest Question of 2026</h2><div class="pod"><div class="p2">${card(F[1],1)}</div><div class="p1">${card(F[0],0)}</div><div class="p3">${card(F[2],2)}</div></div><p class="blurb">The finalists write a question on their phones. Then everyone votes. The question with the most votes is crowned.</p>`;
      next = "Finalists, start writing";
    } else if (s.t === "intro"){
      main = `<div class="rnum">Round ${s.ri+1} of ${G.rounds.length}</div><h2 class="rtitle">${esc(r.title)}</h2><p class="blurb">${esc(r.blurb)}</p>`;
      next = r.type === "bet" ? "Open wagers" : "First question";
    } else if (s.t === "ask"){
      const opts = r.type === "whoasked" ? S.opts[k] : it.options;
      main = `${head}<h2 class="question" ${it.q.length > 90 || r.type === "crown" ? 'style="font-size:clamp(28px,3.6vw,54px)"' : ""}>${esc(it.q)}</h2>`;
      if (r.type === "price") main += `<p class="blurb">Guess the price on your phone, in ${it.cur === "CAD" ? "Canadian" : "US"} dollars.</p>`;
      else if (r.type === "slider") main += `<div class="scale"><span>0 · Hard disagree</span><span>100 · Fully agree</span></div>`;
      else if (opts) main += `<div class="opts" ${r.type === "crown" ? 'style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))"' : ""}>${opts.map(o => `<div class="opt" ${r.type === "crown" ? 'style="font-size:19px;font-weight:600"' : ""}>${photo(o) ? `<img src="${esc(photo(o))}" alt="" style="width:64px;height:64px;border-radius:50%;object-fit:cover;vertical-align:middle;margin-right:12px;border:3px solid #111">` : ""}${esc(o)}</div>`).join("")}</div>`;
      main += `<div class="progress">${done.length} of ${np} answered</div>${chipsFor(done)}`;
      next = "Reveal";
    } else if (s.t === "submit" && r.type === "finale"){
      const F = S.finalists || [];
      main = `${head}<h2 class="question">The finalists are writing…</h2><p class="blurb">Everyone else, get ready to vote.</p><div class="progress">${F.filter(id => done.includes(id)).length} of ${F.length} finalists submitted</div><div class="chips">${F.map(id => `<span class="chip ${done.includes(id) ? "on" : ""}">${av(id,nameOf(id))}${esc(nameOf(id))}</span>`).join("")}</div>`;
      next = "Start voting";
    } else if (s.t === "submit"){
      main = `${head}<h2 class="question">${esc(it.q)}</h2><p class="blurb">Write yours on your phone. Entries stay anonymous until the reveal.</p><div class="progress">${done.length} of ${np} submitted</div>${chipsFor(done)}`;
      next = "Start voting";
    } else if (s.t === "vote"){
      const E = S.entries[k] || [];
      main = `${head}<h2 class="question" style="font-size:clamp(28px,3.4vw,48px)">${esc(it.q)}</h2><div class="entries">${E.map(e => `<div class="entry">${esc(e.text)}</div>`).join("") || "<p>No entries.</p>"}</div><div class="progress">${done.length} of ${np} voted</div>`;
      next = "Reveal votes";
    } else if (s.t === "wager"){
      main = `<h2 class="question">Place your bets.</h2><p class="blurb">Wager any amount up to your score (everyone can bet at least 300). The question appears after betting closes.</p><div class="progress">${done.length} of ${np} wagered</div>${chipsFor(done)}`;
      next = "Show the question";
    } else if (s.t === "reveal"){
      const R = S.res[k] || {}, D = S.deltas["d:"+k+"@"+S.step] || {};
      main = `${head}<h2 class="question" style="font-size:clamp(22px,2.6vw,38px)">${esc(it.q)}</h2>`;
      if (r.type === "whoasked"){
        main += `<div class="crown" style="display:flex;gap:24px;align-items:center;justify-content:center;flex-wrap:wrap">${photo(it.asker) ? `<img src="${esc(photo(it.asker))}" alt="" style="width:130px;height:130px;border-radius:50%;object-fit:cover;border:5px solid #111">` : ""}<span>Asked by <span style="color:var(--r)">${esc(it.asker)}</span></span></div>`;
        main += bars(S.opts[k], R.counts||[], (S.opts[k]||[]).map((_,i)=>i===R.correct));
        if (R.fastest) main += `<p class="blurb">Fastest correct: ${esc(nameOf(R.fastest))}</p>`;
      } else if (r.type === "crown"){
        const wi = (R.win||[]).map((w,i)=>w?i:-1).filter(i=>i>=0);
        main = `<div class="crown">The Dumbest Question of 2026</div>` + wi.map(i => `<div class="crown" style="display:flex;gap:24px;align-items:center;justify-content:center;flex-wrap:wrap;font-size:clamp(20px,2.2vw,32px)">${photo(it.askers[i]) ? `<img src="${esc(photo(it.askers[i]))}" alt="" style="width:120px;height:120px;border-radius:50%;object-fit:cover;border:5px solid #111">` : ""}<span style="max-width:30ch;text-align:left">“${esc(it.options[i])}”<br><span style="color:var(--y)">${esc(it.askers[i])}</span></span></div>`).join("");
        main += bars(it.askers, R.counts||[], R.win);
        main += `<p class="blurb">Everyone who voted with the team earns double: 1,000 points.</p>`;
      } else if (r.type === "majority" || r.type === "wyr"){
        main += bars(it.options, R.counts||[], R.win);
        main += `<p class="blurb">${r.type === "majority" ? "The crowd has spoken. Matching the top answer earns 500." : (R.win||[]).some(Boolean) ? "Everyone gets 200. The brave minority gets 500." : "Dead even. Everyone gets 200."}</p>`;
      } else if (r.type === "price"){
        main += `<div class="crown">Actual price: <span style="color:var(--y)">${money(it.answer, it.cur)}</span></div>${it.note ? `<p class="blurb" style="margin:0 auto;text-align:center">${esc(it.note)}</p>` : ""}`;
        main += `<div class="board">${(R.list||[]).map((x,i) => `<div class="brow ${i===0?"top":""}"><span>#${i+1}</span><span>${esc(nameOf(x.id))}</span><span class="dl">+${fmt(D[x.id]||0)}</span><span class="pts">${money(x.g, it.cur)}</span></div>`).join("")}</div>`;
        if (R.wild && (R.list||[]).length > 2) main += `<p class="blurb">Wildest guess award: ${esc(nameOf(R.wild))} with ${money((S.ans["ask:"+k][R.wild]||{}).v, it.cur)}</p>`;
      } else if (r.type === "slider"){
        main += `<div class="scale"><span>0 · Hard disagree</span><span>Team average: ${R.avg}</span><span>100 · Agree</span></div><div class="track"><div class="avg" style="left:${R.avg}%"></div>${(R.vals||[]).map(x => `<span class="pin" style="left:${x.v}%" title="${esc(nameOf(x.id))}">${av(x.id,nameOf(x.id))}</span>`).join("")}</div>`;
        main += boardHtml(5, D);
      } else if (r.type === "bet"){
        main += bars(it.options, R.counts||[], it.options.map((_,i)=>i===it.answer));
        const ids = Object.keys(D).sort((a,b) => D[b]-D[a]);
        main += `<div class="chips">${ids.map(id => `<span class="chip ${D[id]>0?"on":""}">${av(id,nameOf(id))}${esc(nameOf(id))} ${D[id]>0?"+":""}${fmt(D[id])}</span>`).join("")}</div>`;
      } else {
        main += `<div class="entries">${(R.items||[]).map(x => `<div class="entry ${x.win?"win":""}">${esc(x.text)}<b>${esc(nameOf(x.pid))} · ${x.votes} vote${x.votes===1?"":"s"}</b></div>`).join("")}</div>`;
        if (r.type === "finale") main = `<div class="crown">The Dumbest Question of 2026</div>` + main.replace(/<h2 class="question"[^]*?<\/h2>/, "");
      }
      next = "Next";
    } else if (s.t === "board"){
      const st = steps.findIndex(x => x.t === "intro" && x.ri === s.ri), before = score(st), now = score(S.step+1), gain = {};
      for (const id in S.players) gain[id] = (now[id]||0) - (before[id]||0);
      main = `<div class="rnum">After round ${s.ri+1} of ${G.rounds.length}</div><h2 class="rtitle" style="font-size:clamp(44px,6vw,90px)">Scoreboard</h2>${boardHtml(10, gain)}`;
      next = s.ri === G.rounds.length - 1 ? "Crown the champion" : "Next round";
    } else if (s.t === "podium"){
      const sc = score(S.step+1), ids = Object.keys(S.players).sort((a,b) => (sc[b]||0)-(sc[a]||0));
      const p = i => ids[i] ? `${photo(nameOf(ids[i])) ? `<img src="${esc(photo(nameOf(ids[i])))}" alt="">` : ""}<span class="big">#${i+1}</span>${esc(nameOf(ids[i]))}<br>${fmt(sc[ids[i]]||0)}` : "";
      const C = champ() || [];
      main = `<div class="crown">Champion of Dumb Questions 2026</div>` + (C.length ? C.map(c => `<div class="champ"><span class="tag win">Winner</span>${photo(c.name) ? `<img src="${esc(photo(c.name))}" alt="">` : ""}<div><div class="cq">“${esc(c.text)}”</div><div class="cn">${esc(c.name || "?")} · ${c.votes} vote${c.votes===1?"":"s"}</div></div></div>`).join("") : `<p class="blurb" style="text-align:center;margin:0 auto">No votes were cast in the finale.</p>`) + `<h3 class="big" style="font-size:36px;margin-top:10px">Final scores</h3>${boardHtml(16)}`;
      next = "";
    }

    const mini = s.t !== "lobby" && s.t !== "podium" ? `<div class="mini"><div class="qr">${qrSvg(url)}</div>Late? Scan to join</div>` : "";
    $app.innerHTML = `<div class="host ${mini ? "hasmini" : ""}">
      <div><div class="hbar"><h1>${esc(G.title)}</h1><span>Room</span><span class="code">${esc(S.room)}</span><span>${np} playing</span><span>${connected ? "● live" : "○ connecting"}</span></div>
      <div class="lights"></div></div>
      <div class="hmain">${connected || s.t !== "lobby" ? "" : `<p class="err">Can't reach the game server yet. If this lasts, try another server below.</p>`}${main}</div>
      <div class="hfoot"><button id="back">Back</button><button id="menu">Host menu</button><button id="mus" class="musicbtn ${Music.on ? "on" : ""}">${Music.on ? "Music on" : "Music off"}</button><label class="vol" title="Music volume">Volume <input type="range" id="vol" min="0" max="100" value="${Math.round(Music.vol*100)}" aria-label="Music volume"></label><span class="sp"></span><span class="muted">Step ${S.step+1} of ${steps.length} · arrow keys work too</span>${next ? `<button class="pri" id="next">${esc(next)} ▸</button>` : ""}</div>
    </div>${mini}
    <dialog id="dlg" style="border:3px solid #111;border-radius:16px;padding:20px;max-width:440px"><h3 style="font-size:28px;margin-bottom:10px">Host menu</h3>
      <div style="display:grid;gap:10px">
      <button id="copy">Copy join link</button>
      <button id="brk">Switch game server (now ${S.bi+1} of ${BROKERS.length})</button>
      <button id="kick">Remove a player…</button>
      <button id="reset" class="pri">Start a brand new game</button>
      <button id="close">Close</button></div><p id="mmsg" class="muted"></p></dialog>`;
    const on = (id, fn) => { const e = document.getElementById(id); if (e) e.onclick = fn; };
    on("next", () => { if (S.step === 0 && Music.want()) Music.start(); go(1); }); on("mus", () => { Music.toggle(); render(); });
    const vol = document.getElementById("vol"); if (vol){ vol.oninput = () => Music.setVol(vol.value/100); vol.onchange = () => { if (pendingRender){ pendingRender = false; setTimeout(render, 50); } }; } on("back", () => go(-1));
    const dlg = document.getElementById("dlg");
    on("menu", () => dlg.showModal()); on("close", () => dlg.close());
    on("copy", async () => { try { await navigator.clipboard.writeText(url); document.getElementById("mmsg").textContent = "Copied."; } catch(e){ document.getElementById("mmsg").textContent = url; } });
    on("brk", () => { dlg.close(); switchBroker(); });
    on("kick", () => {
      const list = Object.entries(S.players);
      document.getElementById("mmsg").innerHTML = list.length ? "Tap a name to remove:<br>" + list.map(([id,p]) => `<button data-k="${esc(id)}" style="margin:4px;min-height:40px;padding:6px 12px">${esc(p.name)}</button>`).join("") : "No players yet.";
      document.querySelectorAll("[data-k]").forEach(b => b.onclick = () => { delete S.players[b.dataset.k]; save(); publish(); render(); });
    });
    on("reset", () => {
      if (dlg.dataset.sure !== "1"){ dlg.dataset.sure = "1"; document.getElementById("reset").textContent = "Tap again to wipe scores and start over"; return; }
      try { client.publish(topicS(), "", {retain:true}); client.end(true); } catch(e){}
      LS.del("dq-host"); location.search = "";
    });
  }
  document.addEventListener("keydown", e => {
    if (document.querySelector("dialog[open]")) return;
    if (e.target && e.target.tagName === "INPUT") return;
    if (e.key === "ArrowRight" || e.key === "PageDown") go(1);
    if (e.key === "ArrowLeft" || e.key === "PageUp") go(-1);
  });
  save(); start(); render();
  window.__host = { S, steps, go, onAction };
}

/* ============================================================
   PLAYER
   ============================================================ */
function player(room){
  const bi = +(qs.get("b")||0);
  const me = LS.get("dq-me-"+room) || { pid: rid(12), name: "" };
  let lastHtml = "";
  let st = null, client, connected = false, pending = null, draft = {}, lastStep = -1, sentAt = 0;
  const save = () => LS.set("dq-me-"+room, me);
  const send = a => { if (client && connected) client.publish(`${NS}/${room}/a`, JSON.stringify({...a, pid: me.pid}), {qos:1}); sentAt = Date.now(); };

  function join(){
    client = connect(bi, room, (t, d) => {
      if (!d || d.room !== room) return;
      st = d;
      if (st.step !== lastStep){ lastStep = st.step; pending = null; draft = {}; render(true); } else render(false);
    }, () => { connected = true; client.subscribe(`${NS}/${room}/s`, {qos:1}); if (me.name) send({type:"join", name: me.name}); });
  }
  setInterval(() => {
    if (!connected || !me.name) return;
    const inList = st && st.players.some(p => p[0] === me.pid);
    if (st && !inList) send({type:"join", name: me.name});
    else if (pending && st && st.step === pending.step && !(st.done||[]).includes(me.pid) && Date.now() - sentAt > 2500) send(pending);
  }, 1500);

  const mine = () => st && st.players.find(p => p[0] === me.pid);
  const answered = () => st && (st.done||[]).includes(me.pid);

  function shell(body){
    const p = mine();
    return `<div class="pl"><div class="ptop"><span>${esc(me.name || "Dumbest Question")}</span><span class="sc">${p ? fmt(p[2]) + " pts" : ""}</span></div><div class="pbody">${body}</div></div>`;
  }
  const waitBox = (big, small) => `<div class="wait"><div class="big">${esc(big)}</div><p>${esc(small||"")}</p></div>`;

  function answer(v){
    pending = { type: "ans", step: st.step, v };
    send(pending); render(true);
  }

  function render(full){
    if (!me.name){
      if (document.activeElement && document.activeElement.id === "nm") return;
      const taken = st ? st.players.filter(p => p[0] !== me.pid).map(p => p[1]) : [];
      const ppl = (G.people||[]);
      lastHtml = ""; $app.innerHTML = shell(`<span class="tag">${esc(G.team)}</span><h2>Dumbest Question of 2026</h2>
        ${ppl.length ? `<p class="q">Tap yourself to join</p><div class="who">${ppl.map(n => `<button data-n="${esc(n)}" class="${taken.includes(n) ? "taken" : ""}">${photo(n) ? `<img src="${esc(photo(n))}" alt="">` : av(n,n)}${esc(n)}</button>`).join("")}</div><p>Not in the list? Type your name.</p>` : `<p>Type the name your team knows you by.</p>`}
        <form id="jf" style="display:grid;gap:12px"><input id="nm" maxlength="24" autocomplete="nickname" placeholder="Your name" required><button class="pri" type="submit">Join the game</button></form>`);
      const doJoin = n => { n = String(n||"").trim(); if (!n) return; me.name = n; save(); send({type:"join", name:n}); render(true); };
      document.getElementById("jf").onsubmit = e => { e.preventDefault(); doJoin(document.getElementById("nm").value); };
      document.querySelectorAll("[data-n]").forEach(b => b.onclick = () => doJoin(b.dataset.n));
      if (!ppl.length) document.getElementById("nm").focus();
      return;
    }
    if (!st){ lastHtml = ""; $app.innerHTML = shell(waitBox("Connecting…", "Hang tight. If this takes long, check you scanned the latest code.")); return; }
    if (!mine()){ lastHtml = ""; $app.innerHTML = shell(waitBox("Joining…", "Saying hi to the host.")); return; }
    // keep focused inputs intact on non-step updates
    if (!full){
      const a = document.activeElement;
      if (a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA")) { const sc = document.querySelector(".sc"); const p = mine(); if (sc && p) sc.textContent = fmt(p[2]) + " pts"; return; }
    }
    const t = st.t, R = st.round, I = st.item;
    let b = "";
    const locked = answered() || (pending && pending.step === st.step);
    const lockMsg = answered() ? "Locked in." : "Sending…";
    if (t === "lobby") b = waitBox("You're in!", "Look at the shared screen. The game starts soon.");
    else if (t === "intro" && R.type === "finale"){
      const F = st.finalists || [], names = F.map(id => (st.players.find(p => p[0] === id)||[])[1]).filter(Boolean);
      b = F.includes(me.pid) ? waitBox("You made the top 3!", "Plot twist: only the top 3 write the Dumbest Question of 2026. Get ready to write yours.") : waitBox("Plot twist!", `Only the top 3 write the Dumbest Question of 2026: ${names.join(", ")}. You'll vote for the best one.`);
    }
    else if (t === "intro") b = `<span class="tag">Round ${R.n} of ${R.of}</span><h2>${esc(R.title)}</h2><p class="q" style="font-weight:600">${esc(R.blurb)}</p>`;
    else if (t === "ask" || t === "submit" || t === "vote" || t === "wager"){
      const head = `<span class="tag">${esc(R.title)}${I.of > 1 ? ` · ${I.n}/${I.of}` : ""}</span>`;
      if (t === "submit" && R.type === "finale" && !(st.finalists||[]).includes(me.pid)) b = head + waitBox("The finalists are writing…", "Get ready to vote.");
      else if (locked) b = head + (t === "wager" ? `<div class="q">Bet locked. The question appears when everyone has bet.</div>` : `<div class="q">${esc(I.q)}</div>`) + waitBox(lockMsg, "Waiting for everyone else.");
      else if (t === "wager"){
        const max = (st.max||{})[me.pid] || 300, v = draft.w ?? Math.round(max/2);
        b = head + `<div class="q">How much do you bet?</div><div class="sval" id="sv">${fmt(v)}</div><input type="range" id="rg" min="0" max="${max}" step="10" value="${v}"><div class="scale"><span>0</span><span>${fmt(max)} (all in)</span></div><button class="pri" id="go">Lock my bet</button>`;
      } else if (t === "submit"){
        b = head + `<div class="q">${R.type === "finale" ? "You're a finalist! " : ""}${esc(I.q)}</div><textarea id="tx" maxlength="160" placeholder="Make it dumb…">${esc(draft.tx||"")}</textarea><button class="pri" id="go">Submit</button>`;
      } else if (t === "vote"){
        const E = st.entries || [];
        b = head + `<div class="q">Vote for the best one</div><div class="pbtns">${E.map((e, i) => e === me.last && R.type !== "finale" ? "" : `<button data-v="${i}">${esc(e)}</button>`).join("")}</div>`;
      } else if (R.type === "price"){
        b = head + `<div class="q">${esc(I.q)}</div><input id="pr" type="number" inputmode="decimal" step="0.01" min="0" placeholder="${I.cur === "CAD" ? "CA$" : "US$"} your guess" value="${esc(draft.pr||"")}"><button class="pri" id="go">Lock my guess</button>`;
      } else if (R.type === "slider"){
        const v = draft.sl ?? 50;
        b = head + `<div class="q">${esc(I.q)}</div><div class="sval" id="sv">${v}</div><input type="range" id="rg" min="0" max="100" value="${v}"><div class="scale"><span>Hard disagree</span><span>Fully agree</span></div><button class="pri" id="go">Lock it in</button>`;
      } else {
        b = head + `<div class="q">${esc(I.q)}</div><div class="pbtns">${(I.options||[]).map((o, i) => `<button data-v="${i}">${photo(o) ? `<img src="${esc(photo(o))}" alt="" style="width:40px;height:40px;border-radius:50%;object-fit:cover;vertical-align:middle;margin-right:10px">` : ""}${esc(o)}</button>`).join("")}</div>`;
      }
    } else if (t === "reveal" && R.type === "finale"){
      const w = ((st.res||{}).items||[]).filter(x => x.win);
      b = `<span class="tag">${esc(R.title)}</span>` + (w.length ? w.map(x => `<div class="card"><div class="q">“${esc(x.text)}”</div><p style="margin:6px 0 0;font-weight:800">${esc(x.name||"?")} · ${x.votes} vote${x.votes===1?"":"s"}</p></div>`).join("") : waitBox("No votes", "")) + `<p style="text-align:center;font-weight:800">Look at the shared screen.</p>`;
    } else if (t === "reveal"){
      const d = (st.d||{})[me.pid] || 0;
      b = `<span class="tag">${esc(R.title)}</span><div class="q">${esc(I.q)}</div><div class="delta ${d<0?"neg":""}">${d>0?"+":""}${fmt(d)}</div><p style="text-align:center;font-weight:800">${d>0 ? "Nice." : d<0 ? "Ouch." : "No points this time."} Look at the shared screen.</p>`;
    } else if (t === "board" || t === "podium"){
      const ps = st.players.slice().sort((a,b) => b[2]-a[2]), rank = ps.findIndex(p => p[0] === me.pid) + 1;
      if (t === "podium") b = `<span class="tag">Dumbest Question of 2026</span>` + (st.champ||[]).map(c => `<div class="card" style="background:var(--y)"><div class="q">“${esc(c.text)}”</div><p style="margin:6px 0 0;font-weight:800">Winner: ${esc(c.name||"?")} · ${c.votes} vote${c.votes===1?"":"s"}</p></div>`).join(""); else b = "";
      b += waitBox(`#${rank} of ${ps.length}`, t === "podium" ? "Final standings. Thanks for playing the dumbest game of the year." : `You have ${fmt(mine()[2])} points.`);
    }
    if (t === "podium") setTimeout(() => celebrate("p" + st.step), 50);
    const html = shell(b);
    if (html === lastHtml) return;
    lastHtml = html;
    $app.innerHTML = html;
    document.querySelectorAll("[data-v]").forEach(x => x.onclick = () => answer(+x.dataset.v));
    const rg = document.getElementById("rg"), sv = document.getElementById("sv");
    if (rg) rg.oninput = () => { sv.textContent = t === "wager" ? fmt(rg.value) : rg.value; if (t === "wager") draft.w = +rg.value; else draft.sl = +rg.value; };
    const tx = document.getElementById("tx"); if (tx) tx.oninput = () => draft.tx = tx.value;
    const pr = document.getElementById("pr"); if (pr) pr.oninput = () => draft.pr = pr.value;
    const go = document.getElementById("go");
    if (go) go.onclick = () => {
      if (t === "submit"){ const v = tx.value.trim(); if (!v) return; me.last = v; save(); answer(v); }
      else if (t === "wager") answer(+rg.value);
      else if (R.type === "price"){ const v = parseFloat(String(pr.value).replace(/[$,]/g, "")); if (!isFinite(v)) return; answer(v); }
      else answer(+rg.value);
    };
  }
  join(); render(true);
  window.__player = { me, get st(){ return st; } };
}

const room = (qs.get("r")||"").toUpperCase().replace(/[^A-Z0-9]/g, "");
if (typeof mqtt === "undefined") $app.innerHTML = `<div class="boot"><h1>Couldn't load the game</h1><p>Refresh the page.</p></div>`;
else if (room) player(room); else host();
}
