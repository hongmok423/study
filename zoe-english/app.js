/* 조에의 영어 여행 — app.js */
(() => {
"use strict";

/* ---------- 데이터 준비 ---------- */
const WEEKS = UNITS.map((u, i) => {
  const n = i + 1;
  const season = SEASONS.find(s => n >= s.from && n <= s.to);
  return Object.assign({ n, season }, u);
});
const seasonWords = sid => WEEKS.filter(w => w.season.id === sid && !w.fest).flatMap(w => w.w.map(x => wordObj(x, w.n)));
function wordObj(x, n) { return { en: x[0], ko: x[1], em: x[2], wk: n }; }
const ALL_WORDS = WEEKS.filter(w => !w.fest).flatMap(w => w.w.map(x => wordObj(x, w.n)));
const ALL_PHONICS = WEEKS.filter(w => !w.fest).flatMap(w => w.ph[2].map(p => ({ p, wk: w.n })));

const ACTS = [
  { id: "cards", em: "🃏", name: "단어 카드", day: "월", desc: "그림 보고 듣고, 퀴즈로 확인해요" },
  { id: "phonics", em: "🔤", name: "소리 놀이", day: "화", desc: "파닉스 소리 찾기 + 철자 블록" },
  { id: "talk", em: "🗣️", name: "말하기", day: "수", desc: "대화 듣기 · 역할 놀이 · 따라 말하기" },
  { id: "read", em: "📖", name: "이야기 읽기", day: "목", desc: "이야기 듣고 읽고, 문제 풀기" },
  { id: "challenge", em: "🏆", name: "주간 챌린지", day: "금", desc: "받아쓰기까지! 스티커를 받아요" }
];
const FEST_ACTS = [
  { id: "fquiz", em: "🎯", name: "시즌 퀴즈", desc: "이번 시즌 단어 총복습" },
  { id: "fmemory", em: "🧠", name: "기억력 게임", desc: "그림과 단어 짝 맞추기" },
  { id: "fletter", em: "💌", name: "모모의 편지", desc: "모모가 조에에게 쓴 편지" }
];
const LEVELS = [
  [0, "🌱", "Seed", "씨앗"], [20, "🌿", "Sprout", "새싹"], [50, "🍀", "Clover", "네잎클로버"], [100, "🌷", "Bud", "꽃봉오리"],
  [160, "🌸", "Flower", "꽃"], [240, "🦋", "Butterfly", "나비"], [340, "🐦", "Bluebird", "파랑새"], [460, "🌳", "Tree", "나무"],
  [600, "🌈", "Rainbow", "무지개"], [760, "🌙", "Moon", "달"], [940, "⭐", "Star", "별"], [1150, "👑", "English Princess", "영어 공주"]
];
const STREAK_BADGES = [3, 7, 14, 30, 50, 100];

const PRAISE_OK = ["Great job! 잘했어!", "Awesome! 멋져!", "You got it! 맞았어!", "Super! 최고야!", "Well done! 훌륭해!", "Fantastic! 환상적이야!",
  "Brilliant! 똑똑해!", "Way to go! 바로 그거야!", "Perfect! 완벽해!", "You're a star! 너는 별이야! ⭐", "Nice work! 잘했어!", "Excellent! 아주 훌륭해!",
  "Wow! 대단해!", "Keep it up! 계속 그렇게!", "Amazing! 놀라워!", "Good thinking! 생각 잘했어!", "That's right! 정답!", "Bravo! 브라보!",
  "Cool! 멋지다!", "Yes! 바로 그거야!", "Sweet! 좋았어!", "You nailed it! 딱 맞혔어!", "Super smart! 정말 똑똑해!", "High five! 하이파이브! 🙌"];
const PRAISE_NO = ["Almost! 거의 다 왔어!", "Good try! 좋은 시도야!", "Let's try again! 다시 해 보자!", "It's okay! 괜찮아, 배우는 중이야!",
  "Mistakes help us learn! 실수는 배움의 친구야!", "Nice try! 잘 도전했어!", "You can do it! 할 수 있어!", "So close! 아깝다!"];
const EFFORT = ["매일 조금씩 하는 조에가 정말 멋져!", "조에가 영어를 가르쳐 주니까 나도 똑똑해지고 있어!", "어제보다 오늘 더 자랐어. I'm proud of you!",
  "천천히 해도 괜찮아. 꾸준한 게 최고야!", "조에의 발음이 점점 예뻐지고 있어!", "포기하지 않는 조에, 정말 대단해!",
  "오늘도 영어 여행 출발해 볼까?", "Little by little, a little becomes a lot! 조금씩이 모여 많아져!", "조에는 최고의 영어 선생님이야!"];

/* ---------- 저장 ---------- */
const KEY = "zoe-english-v1";
const DEFAULT = {
  name: "조에", unlocked: 1, done: {}, stars: 0, stickers: {}, streak: { last: "", count: 0, best: 0 }, days: [],
  box: {}, wrong: {}, log: [], playStars: {}, couponsUsed: 0, seen: {},
  settings: { rate: 0.85, sound: true, coupon: "아빠·엄마와 보드게임 30분", unlockAll: false }
};
let S = load();
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) return deepMerge(JSON.parse(JSON.stringify(DEFAULT)), s); } catch (e) {}
  return JSON.parse(JSON.stringify(DEFAULT));
}
function deepMerge(a, b) { for (const k in b) { if (b[k] && typeof b[k] === "object" && !Array.isArray(b[k]) && a[k] && typeof a[k] === "object") deepMerge(a[k], b[k]); else a[k] = b[k]; } return a; }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

/* ---------- 유틸 ---------- */
const $ = s => document.querySelector(s);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const dayDiff = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const en = s => s.split("|")[0];
const kr = s => s.split("|")[1] || "";
const norm = s => s.toLowerCase().replace(/[^a-z0-9' ]/g, " ").replace(/\s+/g, " ").trim();
const letters = s => s.toLowerCase().replace(/[^a-z]/g, "");
const starStr = n => "⭐".repeat(n) + "☆".repeat(3 - n);
const levelOf = st => { let L = LEVELS[0], i = 0; LEVELS.forEach((l, k) => { if (st >= l[0]) { L = l; i = k; } }); return { L, i, next: LEVELS[i + 1] }; };
const NUM = { "0": "zero", "1": "one", "2": "two", "3": "three", "4": "four", "5": "five", "6": "six", "7": "seven", "8": "eight", "9": "nine", "10": "ten", "11": "eleven", "12": "twelve", "20": "twenty", "30": "thirty" };

/* ---------- 소리 ---------- */
let voices = [];
function loadVoices() { voices = (window.speechSynthesis && speechSynthesis.getVoices()) || []; }
if (window.speechSynthesis) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
function voiceFor(lang, who) {
  const vs = voices.filter(v => v.lang && v.lang.replace("_", "-").startsWith(lang));
  if (!vs.length) return null;
  const pref = lang === "en" ? ["Samantha", "Google US English", "Karen", "Moira", "Ava", "Allison", "Susan", "Microsoft Aria", "Microsoft Jenny"] : ["Yuna", "Google 한국의", "Microsoft SunHi"];
  let list = vs.filter(v => v.lang.includes("US") || lang !== "en");
  if (!list.length) list = vs;
  if (who && who !== "Zoe" && who !== "Momo" && list.length > 1) {
    const other = list.find(v => /Daniel|Alex|Fred|Aaron|Male|Guy|Tom/i.test(v.name));
    if (other) return other;
  }
  for (const p of pref) { const v = list.find(x => x.name.includes(p)); if (v) return v; }
  return list[0];
}
function speak(text, opt = {}) {
  return new Promise(res => {
    if (!window.speechSynthesis) return res();
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/_+/g, "blank"));
    const lang = opt.lang || "en";
    u.lang = lang === "en" ? "en-US" : "ko-KR";
    const v = voiceFor(lang, opt.who); if (v) u.voice = v;
    u.rate = (opt.rate || S.settings.rate) * (lang === "ko" ? 1.1 : 1);
    u.pitch = opt.who === "Momo" ? 1.25 : opt.who === "Zoe" ? 1.15 : 1;
    let done = false; const fin = () => { if (!done) { done = true; res(); } };
    u.onend = fin; u.onerror = fin;
    setTimeout(fin, 1500 + text.length * 160);
    speechSynthesis.speak(u);
  });
}
let actx;
function tone(seq) {
  if (!S.settings.sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    let t = actx.currentTime;
    seq.forEach(([f, d, type]) => {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = type || "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + d + 0.05); t += d * 0.8;
    });
  } catch (e) {}
}
const sfx = {
  ok: () => tone([[784, .12], [988, .12], [1319, .22]]),
  no: () => tone([[330, .18, "triangle"], [262, .25, "triangle"]]),
  tap: () => tone([[660, .06]]),
  win: () => tone([[523, .12], [659, .12], [784, .12], [1047, .3], [784, .1], [1047, .4]]),
  flip: () => tone([[520, .05], [700, .07]])
};

/* ---------- 음성 인식 ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
function listen() {
  return new Promise(res => {
    if (!SR) return res(null);
    let r; try { r = new SR(); } catch (e) { return res(null); }
    r.lang = "en-US"; r.interimResults = false; r.maxAlternatives = 4; r.continuous = false;
    let got = "", done = false;
    const fin = v => { if (!done) { done = true; try { r.stop(); } catch (e) {} res(v); } };
    r.onresult = e => { const alts = []; for (const rs of e.results) for (const a of rs) alts.push(a.transcript); got = alts.join(" "); fin(got); };
    r.onerror = () => fin(got || "");
    r.onend = () => fin(got || "");
    setTimeout(() => fin(got || ""), 8000);
    try { r.start(); } catch (e) { fin(null); }
  });
}
function compareSpeech(target, heard) {
  const fix = w => NUM[w] || w;
  const t = norm(target).split(" ").filter(Boolean).map(fix);
  const h = new Set(norm(heard || "").split(" ").map(fix));
  const marks = t.map(w => h.has(w) || h.has(w.replace(/'s$/, "")) || (w.includes("'") && h.has(w.replace("'", ""))));
  const score = marks.filter(Boolean).length / Math.max(1, t.length);
  return { score, marks, words: t };
}

/* ---------- UI 공용 ---------- */
function toast(msg, ms = 1400) {
  const d = document.createElement("div"); d.className = "toast"; d.textContent = msg; document.body.appendChild(d);
  setTimeout(() => d.remove(), ms);
}
function confetti(n = 40) {
  const em = ["🌸", "⭐", "💖", "🎉", "✨", "🍀", "🎈", "🌟"];
  for (let i = 0; i < n; i++) {
    const c = document.createElement("div"); c.className = "confetti"; c.textContent = pick(em);
    c.style.left = Math.random() * 100 + "vw"; c.style.animationDuration = 2 + Math.random() * 2 + "s"; c.style.animationDelay = Math.random() * .6 + "s";
    document.body.appendChild(c); setTimeout(() => c.remove(), 5000);
  }
}
function modal(html, buttons = [["좋아요!", null]]) {
  return new Promise(res => {
    const o = document.createElement("div"); o.className = "overlay";
    o.innerHTML = `<div class="modal">${html}<div class="row mt" id="mb"></div></div>`;
    const mb = o.querySelector("#mb");
    buttons.forEach(([label, val, cls]) => {
      const b = document.createElement("button"); b.className = "btn " + (cls || ""); b.textContent = label;
      b.onclick = () => { o.remove(); res(val); }; mb.appendChild(b);
    });
    document.body.appendChild(o);
  });
}
const app = () => $("#app");
function topbar(title, back = "home") {
  return `<div class="top"><button class="back" data-go="${back}" aria-label="뒤로">←</button><h2>${title}</h2>
  <div class="chips"><span class="chip">⭐ ${S.stars}</span></div></div>`;
}
function navbar(on) {
  const items = [["home", "🏠", "홈"], ["map", "🗺️", "지도"], ["play", "🎮", "놀이터"], ["stickers", "📒", "스티커북"], ["parent", "👪", "부모님"]];
  return `<nav class="nav">${items.map(([v, e, l]) => `<button class="${on === v ? "on" : ""}" data-go="${v}"><span class="em">${e}</span>${l}</button>`).join("")}</nav>`;
}
document.addEventListener("click", e => {
  const g = e.target.closest("[data-go]"); if (g) { sfx.tap(); go(g.dataset.go, g.dataset.arg); return; }
  const s = e.target.closest("[data-say]"); if (s) { speak(s.dataset.say, { who: s.dataset.who }); }
});

/* ---------- 진도 계산 ---------- */
const actsOf = w => w.fest ? FEST_ACTS : ACTS;
const doneOf = n => S.done[n] || {};
const weekComplete = n => actsOf(WEEKS[n - 1]).every(a => doneOf(n)[a.id] > 0);
const isUnlocked = n => S.settings.unlockAll || n <= S.unlocked;
function currentWeek() {
  for (let n = 1; n <= 52; n++) if (!weekComplete(n) && isUnlocked(n)) return n;
  return Math.min(52, S.unlocked);
}
function nextMission() {
  const n = currentWeek(), w = WEEKS[n - 1];
  const a = actsOf(w).find(a => !(doneOf(n)[a.id] > 0)) || actsOf(w)[0];
  return { n, w, a };
}

/* ---------- 라우터 ---------- */
let view = "home";
function go(v, arg) {
  if (window.speechSynthesis) speechSynthesis.cancel();
  view = v; window.scrollTo(0, 0);
  ({ home, map, week: () => weekView(+arg), act: () => startAct(arg), play, stickers, parent, game: () => startGame(arg) }[v] || home)();
}

/* ---------- 홈 ---------- */
function greet() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}
function home() {
  const { n, w, a } = nextMission();
  const lv = levelOf(S.stars);
  const todayDone = S.log.filter(l => l.d === today()).length;
  const msg = todayDone ? `오늘 벌써 <b>${todayDone}개</b>나 했어! ${pick(["정말 대단해!", "You're amazing!", "최고야!"])} 더 하고 싶으면 계속 가자!`
    : S.streak.count > 1 && dayDiff(S.streak.last, today()) === 1 ? `<b>${S.streak.count}일</b> 연속 공부 중! 오늘도 이어 가 볼까? 🔥` : pick(EFFORT);
  const prog = actsOf(w).map(x => `<span class="dot ${doneOf(n)[x.id] > 0 ? "on" : ""}"></span>`).join("");
  const ss = w.season;
  document.documentElement.style.setProperty("--accent", ss.color);
  document.documentElement.style.setProperty("--soft", ss.soft);
  const nextLv = lv.next ? `다음 단계 ${lv.next[1]} 까지 ⭐${lv.next[0] - S.stars}` : "최고 단계 달성!";
  app().innerHTML = `
  <div class="top"><h2 class="jua">${ss.emoji} ${esc(S.name)}의 영어 여행</h2>
   <div class="chips"><span class="chip">🔥 ${S.streak.count}</span><span class="chip">⭐ ${S.stars}</span></div></div>
  <div class="hero"><div class="momo">🐻</div><div class="bubble"><span class="en">${greet()}, Zoe!</span><br>${msg}</div></div>
  <div class="card mission">
    <div class="muted">${w.fest ? "🎉 축제 주간" : `${n}주차 · ${ss.name}`} · 오늘의 미션</div>
    <div class="em">${a.em}</div>
    <h3>${a.name}</h3>
    <div class="en" style="font-size:1.2rem">${w.fest ? `${ss.en} Festival` : esc(w.t)}</div>
    <div class="muted" style="margin-bottom:12px">${w.fest ? "시즌을 마무리하는 축제! 황금 스티커를 받아요" : esc(w.k) + " · " + a.desc}</div>
    <button class="btn" data-go="act" data-arg="${n}:${a.id}">시작하기 ▶</button>
    <div class="dots">${prog}</div>
  </div>
  <div class="card" style="display:flex;align-items:center;gap:14px">
    <div style="font-size:48px">${lv.L[1]}</div>
    <div style="flex:1"><div class="jua" style="font-size:1.2rem">${lv.L[3]} 단계 · <span class="en">${lv.L[2]}</span></div>
    <div class="progress" style="margin:6px 0 2px"><i style="width:${lv.next ? Math.round((S.stars - lv.L[0]) / (lv.next[0] - lv.L[0]) * 100) : 100}%"></i></div>
    <small class="muted">${nextLv}</small></div>
  </div>
  <div class="grid">
    <button class="tile" data-go="week" data-arg="${n}"><span class="em">📚</span>이번 주 공부<small>${n}주차 전체 보기</small></button>
    <button class="tile" data-go="game" data-arg="review"><span class="em">📦</span>복습 상자<small>${dueWords().length}개 단어가 기다려요</small></button>
    <button class="tile" data-go="map"><span class="em">🗺️</span>여행 지도<small>52주 전체</small></button>
    <button class="tile" data-go="stickers"><span class="em">📒</span>스티커북<small>${Object.keys(S.stickers).length}개 모았어요</small></button>
  </div>
  ${navbar("home")}`;
}

/* ---------- 지도 ---------- */
function map() {
  const cur = currentWeek();
  app().innerHTML = topbar("🗺️ 1년 영어 여행 지도") + SEASONS.map(s => `
   <div class="season" style="background:${s.soft}">
     <h3 style="color:${s.color}">${s.emoji} 시즌 ${s.id} · ${s.name} <span class="en" style="font-size:1rem">${s.en}</span></h3>
     <div class="sub">${s.level} · ${s.from}~${s.to}주</div>
     <div class="weeks">${WEEKS.filter(w => w.season.id === s.id).map(w => {
       const cls = !isUnlocked(w.n) ? "lock" : weekComplete(w.n) ? "done" : w.n === cur ? "now" : "";
       return `<button class="wk ${cls}" ${isUnlocked(w.n) ? `data-go="week" data-arg="${w.n}"` : ""} title="${esc(w.fest ? "축제" : w.t)}">
         <span class="em">${!isUnlocked(w.n) ? "🔒" : w.fest ? "🎉" : w.sk}</span>${w.n}주</button>`;
     }).join("")}</div>
   </div>`).join("") + navbar("map");
}

/* ---------- 주간 화면 ---------- */
function weekView(n) {
  const w = WEEKS[n - 1];
  document.documentElement.style.setProperty("--accent", w.season.color);
  document.documentElement.style.setProperty("--soft", w.season.soft);
  const head = w.fest
    ? `<div class="card center"><div style="font-size:64px">🎉</div><h2>${w.season.name} 축제 주간</h2><p class="muted">${w.season.from}~${w.season.to - 1}주에 배운 단어로 신나게 놀아요. 세 가지를 모두 하면 <b>황금 스티커</b>!</p></div>`
    : `<div class="card"><div class="muted">${n}주차 · ${w.season.emoji} ${w.season.name} · ${esc(w.k)}</div>
       <h2 class="en" style="font-size:1.8rem">${esc(w.t)}</h2>
       <div style="margin-top:6px">핵심 문장: <button class="en" data-say="${esc(w.p[0].split("/")[0])}" style="font-size:1.1rem;color:var(--accent)">🔊 ${esc(w.p[0])}</button><br><small class="muted">${esc(w.p[1])}</small></div>
       <div style="font-size:30px;margin-top:8px;letter-spacing:4px">${w.w.map(x => x[2]).join("")}</div></div>`;
  app().innerHTML = topbar(w.fest ? "축제 주간" : `${n}주차`, "map") + head +
    actsOf(w).map(a => `<button class="act" data-go="act" data-arg="${n}:${a.id}"><span class="em">${a.em}</span>
      <span class="t"><b>${a.day ? a.day + " · " : ""}${a.name}</b><small>${a.desc}</small></span>
      <span class="stars">${starStr(doneOf(n)[a.id] || 0)}</span></button>`).join("") +
    (S.stickers[n] ? `<div class="card center">이번 주 스티커 획득! <span style="font-size:40px">${S.stickers[n]}</span></div>` : "") + navbar("map");
}

/* ---------- 활동 엔진 ---------- */
let A = null;
function startAct(arg) {
  const [ns, id] = String(arg).split(":"); const n = +ns; const w = WEEKS[n - 1];
  if (!isUnlocked(n)) return home();
  A = { n, w, id, correct: 0, total: 0, wrongs: [] };
  const builders = { cards: actCards, phonics: actPhonics, talk: actTalk, read: actRead, challenge: actChallenge, fquiz: actFestQuiz, fmemory: actFestMemory, fletter: actFestLetter };
  const meta = actsOf(w).find(a => a.id === id);
  A.meta = meta;
  A.steps = builders[id](w);
  A.si = 0;
  runStep();
}
function shell(inner, prog) {
  const pct = prog == null ? (A.si / A.steps.length) * 100 : prog;
  app().innerHTML = topbar(`${A.meta.em} ${A.meta.name}`, "week:" + A.n).replace(`data-go="week:${A.n}"`, `data-go="week" data-arg="${A.n}"`) +
    `<div class="progress"><i style="width:${pct}%"></i></div><div id="stage">${inner}</div>`;
}
function runStep() { if (A.si >= A.steps.length) return finish(); A.steps[A.si](); }
function nextStep() { A.si++; runStep(); }
function mark(ok, word) {
  A.total++; if (ok) A.correct++;
  if (word) noteWord(word, ok);
}
function noteWord(word, ok) {
  const k = word.en;
  if (!ok) { S.wrong[k] = (S.wrong[k] || 0) + 1; S.box[k] = { b: 1, t: today() }; }
  else if (!S.box[k]) S.box[k] = { b: 2, t: today() };
}
function finish(extra) {
  const ratio = A.total ? A.correct / A.total : 1;
  const st = ratio >= 0.9 ? 3 : ratio >= 0.6 ? 2 : 1;
  const prev = doneOf(A.n)[A.id] || 0;
  S.done[A.n] = Object.assign({}, doneOf(A.n), { [A.id]: Math.max(prev, st) });
  const gained = Math.max(0, st - prev) + (prev === 0 ? 0 : 0);
  const before = S.stars; S.stars += gained;
  touchDay();
  S.log.push({ d: today(), w: A.n, a: A.id, c: A.correct, t: A.total, s: st });
  if (S.log.length > 2000) S.log = S.log.slice(-2000);
  let weekDone = false;
  if (weekComplete(A.n) && !S.stickers[A.n]) {
    S.stickers[A.n] = A.w.fest ? "🏅" : A.w.sk; weekDone = true;
    S.unlocked = Math.max(S.unlocked, A.n + 1);
  }
  save();
  const title = st === 3 ? "Perfect! 완벽해!" : st === 2 ? "Great job! 잘했어!" : "You did it! 해냈어!";
  const sub = st === 3 ? `${esc(S.name)}, 오늘 정말 최고였어!` : st === 2 ? "조금만 더 하면 별 세 개! 다시 도전해도 좋아." : "끝까지 해낸 게 제일 중요해. You kept trying! 💪";
  sfx.win(); confetti(st * 15);
  (async () => {
    await modal(`<div class="big">${["", "🌱", "🌷", "🌟"][st]}</div><h2>${title}</h2><div style="font-size:2rem">${starStr(st)}</div>
      <p>${sub}<br><small class="muted">${A.total ? `${A.total}개 중 ${A.correct}개 정답` : ""}${gained ? ` · 별 +${gained}` : ""}</small></p>${extra || ""}`, [["계속하기", 1]]);
    await afterRewards(before, weekDone);
    if (weekDone) home(); else weekView(A.n);
  })();
}
function touchDay() {
  const t = today();
  if (!S.days.includes(t)) S.days.push(t);
  if (S.streak.last !== t) {
    S.streak.count = S.streak.last && dayDiff(S.streak.last, t) === 1 ? S.streak.count + 1 : 1;
    S.streak.last = t; S.streak.best = Math.max(S.streak.best, S.streak.count);
    if (STREAK_BADGES.includes(S.streak.count)) S.seen["streak" + S.streak.count] = 0;
  }
}
async function afterRewards(before, weekDone) {
  if (weekDone) {
    confetti(60); sfx.win();
    const w = A.w;
    await modal(`<div class="big">${S.stickers[A.n]}</div><h2>${w.fest ? "황금 스티커!" : "주간 스티커 획득!"}</h2>
      <p>${w.fest ? `${w.season.name}를 모두 여행했어! 정말 자랑스러워, ${esc(S.name)}!` : `${A.n}주차를 모두 끝냈어!<br>스티커북에 붙여 둘게. 🐻 모모가 박수 쳐요 👏👏`}</p>`, [["스티커북에 붙이기 📒", 1]]);
  }
  const b = levelOf(before).i, a = levelOf(S.stars);
  if (a.i > b) { confetti(50); await modal(`<div class="big">${a.L[1]}</div><h2>레벨 업!</h2><p><b>${a.L[3]}</b> 단계가 되었어!<br><span class="en">You are a ${a.L[2]} now!</span></p>`); }
  const cb = Math.floor(before / 100), ca = Math.floor(S.stars / 100);
  if (ca > cb) await modal(`<div class="big">🎟️</div><h2>칭찬 쿠폰 도착!</h2><p>별 ${ca * 100}개를 모았어!<br>부모님께 보여 드리고 받아요:<br><b>${esc(S.settings.coupon)}</b></p>`, [["부모님께 보여 드릴게요!", 1]]);
  for (const d of STREAK_BADGES) if (S.seen["streak" + d] === 0) {
    S.seen["streak" + d] = 1; save();
    await modal(`<div class="big">🔥</div><h2>${d}일 연속!</h2><p>${d}일 동안 하루도 빠짐없이 공부했어!<br><span class="en">Wow, you never give up!</span></p>`);
  }
}

/* ---------- 공용 퀴즈 ---------- */
function optionQuiz({ prompt, audio, who, options, correct, emo, word, onDone, prog }) {
  const opts = shuffle(options);
  shell(`<div class="q">${audio ? `<button class="speak" id="aud">🔊</button>` : ""}<div class="prompt mt">${prompt}</div></div>
    <div class="opts ${options.length < 3 ? "one" : ""}">${opts.map((o, i) => `<button class="opt ${emo ? "emo" : ""} ${emo ? "" : "en"}" data-i="${i}">${esc(o)}</button>`).join("")}</div>`, prog);
  const play = () => audio && speak(audio, { who });
  if (audio) { $("#aud").onclick = play; setTimeout(play, 250); }
  let first = true;
  document.querySelectorAll(".opt").forEach(b => b.onclick = () => {
    const ok = opts[+b.dataset.i] === correct;
    if (ok) {
      b.classList.add("ok"); sfx.ok(); toast(first ? pick(PRAISE_OK) : "맞았어! 👍");
      if (first !== null) mark(first, word); first = null;
      document.querySelectorAll(".opt").forEach(x => x.onclick = null);
      setTimeout(onDone, 900);
    } else {
      b.classList.add("no"); sfx.no(); if (first) toast(pick(PRAISE_NO)); first = false; b.onclick = null;
    }
  });
}
function distract(pool, correct, n = 3, key = x => x) {
  return shuffle(pool.filter(x => key(x) !== key(correct))).filter((x, i, a) => a.findIndex(y => key(y) === key(x)) === i).slice(0, n);
}
function orderSentence(sentence, korean, onDone) {
  const words = sentence.replace(/[.!?,]/g, m => m).split(" ");
  const chips = shuffle(words.map((w, i) => ({ w, i })));
  let pos = 0, miss = 0;
  shell(`<div class="q"><div class="prompt">문장을 순서대로 만들어요 🧩</div><div class="muted">${esc(korean || "")}</div>
     <button class="btn ghost sm mt" id="aud">🔊 듣기</button></div>
     <div class="slots" id="ans"></div><div class="letters" id="ch">${chips.map((c, k) => `<button class="letter en" style="width:auto;padding:0 14px;font-size:1.3rem" data-k="${k}">${esc(c.w)}</button>`).join("")}</div>`);
  $("#aud").onclick = () => speak(sentence);
  document.querySelectorAll("#ch .letter").forEach(b => b.onclick = () => {
    const c = chips[+b.dataset.k];
    if (norm(c.w) === norm(words[pos]) || c.w === words[pos]) {
      sfx.tap(); b.classList.add("used");
      $("#ans").insertAdjacentHTML("beforeend", `<span class="slot fill en" style="padding:0 10px;font-size:1.3rem">${esc(words[pos])}</span>`);
      pos++;
      if (pos === words.length) { mark(miss === 0); sfx.ok(); toast(miss === 0 ? pick(PRAISE_OK) : "완성! Good job!"); speak(sentence); setTimeout(onDone, 1500); }
    } else { miss++; sfx.no(); b.style.animation = "shake .35s"; setTimeout(() => b.style.animation = "", 400); }
  });
}
function spellBlocks(word, onDone) {
  const target = word.en.toLowerCase();
  const chars = target.split("");
  const pool = shuffle(chars.map((c, i) => ({ c, i })).filter(x => /[a-z]/.test(x.c)));
  let pos = 0, miss = 0;
  const skip = () => { while (pos < chars.length && !/[a-z]/.test(chars[pos])) pos++; };
  shell(`<div class="q"><div style="font-size:72px">${word.em}</div><div class="prompt">${esc(word.ko)}</div>
     <button class="btn ghost sm" id="aud">🔊 듣기</button></div>
     <div class="slots en">${chars.map(c => /[a-z]/.test(c) ? `<span class="slot"></span>` : `<span class="slot sp">${c === " " ? "" : esc(c)}</span>`).join("")}</div>
     <div class="letters en">${pool.map((p, k) => `<button class="letter" data-k="${k}">${p.c}</button>`).join("")}</div>`);
  $("#aud").onclick = () => speak(word.en); setTimeout(() => speak(word.en), 250);
  skip();
  const slots = document.querySelectorAll(".slots .slot");
  document.querySelectorAll(".letters .letter").forEach(b => b.onclick = () => {
    const p = pool[+b.dataset.k];
    if (p.c === chars[pos]) {
      sfx.tap(); b.classList.add("used"); slots[pos].textContent = p.c; slots[pos].classList.add("fill"); pos++; skip();
      if (pos >= chars.length) { mark(miss === 0, word); sfx.ok(); toast(miss === 0 ? pick(PRAISE_OK) : "완성! 잘했어!"); speak(word.en); setTimeout(onDone, 1300); }
    } else { miss++; sfx.no(); b.style.animation = "shake .35s"; setTimeout(() => b.style.animation = "", 400); }
  });
}
function dictation(word, onDone, prog) {
  let tries = 0;
  shell(`<div class="q"><div class="prompt">잘 듣고 영어로 써 봐요 ✍️</div><button class="speak mt" id="aud">🔊</button>
    <div class="muted mt" id="hint">힌트가 필요하면 💡를 눌러요</div></div>
    <input class="type" id="inp" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="여기에 쓰기">
    <div class="row mt"><button class="btn ghost sm" id="hb">💡 힌트</button><button class="btn" id="ck">확인</button></div>`, prog);
  const play = () => speak(word.en);
  $("#aud").onclick = play; setTimeout(play, 300);
  let hinted = 0;
  $("#hb").onclick = () => { hinted++; $("#hint").innerHTML = hinted === 1 ? `<span style="font-size:40px">${word.em}</span> ${esc(word.ko)}` : `<span class="en" style="font-size:1.4rem">${esc(word.en[0])}${"_ ".repeat(Math.max(0, word.en.length - 1))}</span> (${word.en.replace(/[^a-zA-Z]/g, "").length}글자)`; };
  const check = () => {
    const v = $("#inp").value; if (!v.trim()) return;
    if (letters(v) === letters(word.en)) {
      mark(tries === 0 && hinted < 2, word); sfx.ok(); toast(tries === 0 ? pick(PRAISE_OK) : "맞았어! 👍"); $("#inp").style.borderColor = "var(--ok)"; setTimeout(onDone, 1000);
    } else {
      tries++; sfx.no();
      if (tries >= 2) { mark(false, word); $("#hint").innerHTML = `정답은 <b class="en" style="font-size:1.5rem">${esc(word.en)}</b> ${word.em} — 다음엔 꼭 맞힐 거야!`; speak(word.en); $("#ck").textContent = "다음 ▶"; $("#ck").onclick = onDone; }
      else { toast(pick(PRAISE_NO)); $("#inp").select(); }
    }
  };
  $("#ck").onclick = check; $("#inp").onkeydown = e => { if (e.key === "Enter") check(); };
  setTimeout(() => $("#inp") && $("#inp").focus(), 400);
}
function sayIt({ text, korean, who, prompt, onDone, prog }) {
  let tries = 0;
  shell(`<div class="q"><div class="prompt">${prompt || "따라 말해 봐요 🎤"}</div></div>
    <div class="card center"><div class="en" style="font-size:1.6rem">${esc(text)}</div><div class="muted">${esc(korean || "")}</div>
    <div class="result" id="res"></div></div>
    <div class="row"><button class="speak" id="aud">🔊</button><button class="say" id="mic">🎤</button></div>
    <div class="center muted mt" id="tip">${SR ? "🔊로 듣고, 🎤를 누르고 말해요" : "🔊로 듣고 소리 내어 말한 뒤 아래 버튼을 눌러요"}</div>
    <div class="row mt" id="after"></div>`, prog);
  $("#aud").onclick = () => speak(text, { who });
  setTimeout(() => speak(text, { who }), 300);
  const done = ok => { mark(ok); setTimeout(onDone, ok ? 1200 : 300); };
  if (!SR) {
    $("#mic").onclick = () => { sfx.ok(); toast(pick(PRAISE_OK)); done(true); };
    $("#after").innerHTML = `<button class="btn green" id="self">말했어요! 👍</button>`;
    $("#self").onclick = () => { sfx.ok(); toast(pick(PRAISE_OK)); done(true); };
    return;
  }
  $("#mic").onclick = async () => {
    if (window.speechSynthesis) speechSynthesis.cancel();
    $("#mic").classList.add("listen"); $("#tip").textContent = "듣고 있어요... 말해 보세요!";
    const heard = await listen();
    $("#mic").classList.remove("listen");
    if (heard === null) { $("#tip").textContent = "마이크를 쓸 수 없어요. 소리 내어 말한 뒤 '말했어요'를 눌러요."; $("#after").innerHTML = `<button class="btn green" id="self">말했어요! 👍</button>`; $("#self").onclick = () => done(true); return; }
    const r = compareSpeech(text, heard);
    $("#res").innerHTML = r.words.map((w, i) => `<span class="en ${r.marks[i] ? "w-ok" : "w-no"}">${esc(w)}</span>`).join(" ");
    tries++;
    if (r.score >= 0.6) { sfx.ok(); toast(r.score >= 0.9 ? "Perfect pronunciation! 발음 최고!" : pick(PRAISE_OK)); $("#tip").textContent = "잘했어! 🎉"; done(true); }
    else {
      sfx.no(); $("#tip").textContent = tries >= 2 ? "괜찮아! 연습할수록 좋아져요." : "빨간 단어를 조금 더 또박또박! 다시 해 볼까?";
      if (tries >= 2) $("#after").innerHTML = `<button class="btn ghost" id="nx">다음으로 ▶</button>`, $("#nx").onclick = () => done(false);
    }
  };
}

/* ---------- 1. 단어 카드 ---------- */
function actCards(w) {
  const words = w.w.map(x => wordObj(x, w.n));
  const steps = [];
  let idx = 0;
  steps.push(function learn() {
    const x = words[idx];
    shell(`<div class="center muted">${idx + 1} / ${words.length} · 카드를 누르면 뜻이 보여요</div>
      <div class="flash" id="fc"><div class="in"><div class="face"><div class="big">${x.em}</div><div class="word en">${esc(x.en)}</div><div class="hint">👆 눌러서 뒤집기</div></div>
      <div class="face back"><div class="big">${x.em}</div><div class="ko">${esc(x.ko)}</div><div class="word en" style="font-size:1.6rem">${esc(x.en)}</div></div></div></div>
      <div class="row"><button class="btn ghost" id="pv" ${idx === 0 ? "disabled" : ""}>◀</button><button class="speak" id="aud">🔊</button>
      <button class="btn" id="nx">${idx === words.length - 1 ? "퀴즈 시작! 🎯" : "다음 ▶"}</button></div>`, (idx / words.length) * 50);
    $("#fc").onclick = () => { sfx.flip(); $("#fc").classList.toggle("flip"); };
    $("#aud").onclick = () => speak(x.en);
    setTimeout(() => speak(x.en), 250);
    $("#pv").onclick = () => { idx--; learn(); };
    $("#nx").onclick = () => { if (idx < words.length - 1) { idx++; learn(); } else nextStep(); };
  });
  shuffle(words).forEach((x, i) => steps.push(() => optionQuiz({
    prompt: "들리는 단어의 그림을 골라요", audio: x.en, options: [x.em, ...distract(words, x, 3, y => y.em).map(y => y.em)],
    correct: x.em, emo: true, word: x, onDone: nextStep, prog: 50 + (i / words.length) * 50
  })));
  return steps;
}

/* ---------- 2. 소리 놀이 ---------- */
function actPhonics(w) {
  const [snd, desc, ex] = w.ph;
  const steps = [() => {
    shell(`<div class="card center"><div class="muted">오늘의 소리</div><div class="en" style="font-size:3rem;color:var(--accent)">${esc(snd)}</div>
      <div>${esc(desc)}</div></div>
      <div class="grid">${ex.map(e => `<button class="tile en" data-say="${e}" style="font-size:1.6rem">🔊 ${e}</button>`).join("")}</div>
      <div class="center muted mt">단어를 눌러 소리를 들어 봐요. 같은 소리가 들리나요?</div>
      <div class="row mt"><button class="btn" id="nx">소리 찾기 게임 ▶</button></div>`);
    $("#nx").onclick = nextStep;
  }];
  const others = ALL_PHONICS.filter(p => p.wk !== w.n && !ex.includes(p.p) && !w.ph[0].split(" ").some(s => p.p.includes(s.replace(/[_-]/g, ""))));
  shuffle(ex).slice(0, 4).forEach((e, i) => steps.push(() => optionQuiz({
    prompt: `<span class="en">${esc(snd)}</span> 소리! 들리는 단어를 골라요`, audio: e,
    options: [e, ...shuffle(others).slice(0, 3).map(o => o.p)], correct: e, onDone: nextStep
  })));
  const sp = shuffle(w.w.map(x => wordObj(x, w.n)).filter(x => letters(x.en).length <= 9)).slice(0, 4);
  sp.forEach(x => steps.push(() => spellBlocks(x, nextStep)));
  return steps;
}

/* ---------- 3. 말하기 ---------- */
function chatHtml(d, hide) {
  return `<div class="chat ${hide ? "hidekr" : ""}">${d.map((l, i) => `<button class="line ${l[0] === "Zoe" ? "me" : ""}" data-l="${i}">
    <span class="who">${l[0] === "Zoe" ? "👧" : l[0] === "Momo" ? "🐻" : l[0] === "Mom" ? "👩" : l[0] === "Dad" ? "👨" : l[0] === "Teacher" ? "👩‍🏫" : l[0] === "Roe" ? "👦" : "🧑"}</span>
    <span class="msg"><span class="muted" style="font-size:.8rem">${esc(l[0])}</span><span class="en">${esc(en(l[1]))}</span><span class="kr">${esc(kr(l[1]))}</span></span></button>`).join("")}</div>`;
}
function actTalk(w) {
  const steps = [];
  let hide = false;
  steps.push(function intro() {
    shell(`<div class="center muted">대화를 듣고 읽어 봐요 · 말풍선을 누르면 다시 들려요</div>${chatHtml(w.d, hide)}
      <div class="row"><button class="btn gold" id="all">▶ 전체 듣기</button><button class="btn ghost sm" id="tg">${hide ? "한국어 보기" : "한국어 숨기기"}</button><button class="btn" id="nx">역할 놀이 ▶</button></div>`);
    const lines = document.querySelectorAll(".line");
    lines.forEach(b => b.onclick = () => { const l = w.d[+b.dataset.l]; speak(en(l[1]), { who: l[0] }); });
    $("#all").onclick = async () => {
      for (let i = 0; i < w.d.length; i++) {
        if (!document.body.contains(lines[i])) return;
        lines.forEach(x => x.classList.remove("play")); lines[i].classList.add("play");
        await speak(en(w.d[i][1]), { who: w.d[i][0] }); await new Promise(r => setTimeout(r, 250));
      }
      lines.forEach(x => x.classList.remove("play"));
    };
    $("#tg").onclick = () => { hide = !hide; intro(); };
    $("#nx").onclick = nextStep;
  });
  w.d.forEach((l, i) => {
    if (l[0] !== "Zoe") return;
    steps.push(() => sayIt({ text: en(l[1]), korean: kr(l[1]), who: "Zoe",
      prompt: `역할 놀이 🎭 ${i > 0 ? `<div class="muted" style="font-size:1rem">${esc(w.d[i - 1][0])}: <span class="en">${esc(en(w.d[i - 1][1]))}</span></div>` : ""}${esc(S.name)}의 차례! 따라 말해요`, onDone: nextStep }));
  });
  const pat = w.p[0].split("/")[0].trim();
  steps.push(() => sayIt({ text: pat, korean: w.p[1].split("/")[0], prompt: "⭐ 이번 주 핵심 문장을 말해 봐요", onDone: nextStep }));
  shuffle(w.d.filter(l => { const c = en(l[1]).split(" ").length; return c >= 3 && c <= 9; })).slice(0, 2)
    .forEach(l => steps.push(() => orderSentence(en(l[1]), kr(l[1]), nextStep)));
  return steps;
}

/* ---------- 4. 이야기 읽기 ---------- */
function actRead(w) {
  const steps = [];
  let hide = false;
  steps.push(function page() {
    shell(`<div class="card story ${hide ? "hidekr" : ""}"><h3 class="en">${esc(w.st.t)}</h3>
      ${w.st.l.map((s, i) => `<button class="sent" data-s="${i}"><span class="en">${esc(en(s))}</span><span class="kr">${esc(kr(s))}</span></button>`).join("")}</div>
      <div class="row"><button class="btn gold" id="all">▶ 읽어 주기</button><button class="btn ghost sm" id="tg">${hide ? "한국어 보기" : "한국어 숨기기"}</button><button class="btn" id="nx">따라 읽기 ▶</button></div>
      <div class="center muted mt">문장을 누르면 그 문장만 들려요</div>`);
    const ss = document.querySelectorAll(".sent");
    ss.forEach(b => b.onclick = () => speak(en(w.st.l[+b.dataset.s])));
    $("#all").onclick = async () => {
      for (let i = 0; i < ss.length; i++) {
        if (!document.body.contains(ss[i])) return;
        ss.forEach(x => x.classList.remove("play")); ss[i].classList.add("play");
        await speak(en(w.st.l[i])); await new Promise(r => setTimeout(r, 200));
      }
      ss.forEach(x => x.classList.remove("play"));
    };
    $("#tg").onclick = () => { hide = !hide; page(); };
    $("#nx").onclick = nextStep;
  });
  const pickN = w.season.id === 1 ? 2 : 3;
  shuffle(w.st.l.map((s, i) => i)).slice(0, pickN).sort((a, b) => a - b).forEach(i =>
    steps.push(() => sayIt({ text: en(w.st.l[i]), korean: kr(w.st.l[i]), prompt: "📖 소리 내어 따라 읽어요", onDone: nextStep })));
  w.st.q.forEach(q => steps.push(() => optionQuiz({ prompt: `🤔 ${esc(q[0])}`, options: q.slice(1), correct: q[1], onDone: nextStep })));
  return steps;
}

/* ---------- 5. 주간 챌린지 ---------- */
function actChallenge(w) {
  const words = shuffle(w.w.map(x => wordObj(x, w.n)));
  const prevPool = ALL_WORDS.filter(x => x.wk < w.n);
  const steps = [];
  words.slice(0, 3).forEach(x => steps.push(() => optionQuiz({
    prompt: "🎧 듣고 알맞은 뜻을 골라요", audio: x.en, options: [x.ko, ...distract(w.w.map(y => wordObj(y, w.n)), x, 3, y => y.ko).map(y => y.ko)], correct: x.ko, word: x, onDone: nextStep
  })));
  words.slice(3, 5).forEach(x => steps.push(() => optionQuiz({
    prompt: `<span style="font-size:48px">${x.em}</span><br>‘${esc(x.ko)}’는 영어로?`, options: [x.en, ...distract(w.w.map(y => wordObj(y, w.n)), x, 3, y => y.en).map(y => y.en)], correct: x.en, word: x, onDone: nextStep
  })));
  const dict = words.slice(5, 7);
  if (prevPool.length) dict.push(pick(prevPool)); else dict.push(words[7]);
  dict.forEach(x => steps.push(() => dictation(x, nextStep)));
  const pat = w.p[0].split("/")[0].trim().split("?")[0] + (w.p[0].includes("?") ? "?" : "");
  steps.push(() => orderSentence(pat, w.p[1].split("/")[0].split("?")[0], nextStep));
  const sl = w.st.l.filter(s => { const c = en(s).split(" ").length; return c >= 3 && c <= 8; });
  if (sl.length) { const s = pick(sl); steps.push(() => orderSentence(en(s), kr(s), nextStep)); }
  return steps;
}

/* ---------- 축제 주간 ---------- */
function actFestQuiz(w) {
  const pool = seasonWords(w.season.id);
  const qs = shuffle(pool).slice(0, 12);
  return qs.map((x, i) => () => {
    if (i % 3 === 0) optionQuiz({ prompt: "들리는 단어의 그림은?", audio: x.en, options: [x.em, ...distract(pool, x, 3, y => y.em).map(y => y.em)], correct: x.em, emo: true, word: x, onDone: nextStep });
    else if (i % 3 === 1) optionQuiz({ prompt: "🎧 알맞은 뜻은?", audio: x.en, options: [x.ko, ...distract(pool, x, 3, y => y.ko).map(y => y.ko)], correct: x.ko, word: x, onDone: nextStep });
    else optionQuiz({ prompt: `<span style="font-size:48px">${x.em}</span><br>‘${esc(x.ko)}’는 영어로?`, options: [x.en, ...distract(pool, x, 3, y => y.en).map(y => y.en)], correct: x.en, word: x, onDone: nextStep });
  });
}
function actFestMemory(w) { return [() => memoryGame(shuffle(seasonWords(w.season.id)).slice(0, 8), (ok, tot) => { A.correct = ok; A.total = tot; nextStep(); })]; }
function actFestLetter(w) {
  return [() => {
    const s = w.season;
    const wk = WEEKS.filter(x => x.season.id === s.id && !x.fest);
    const done = wk.filter(x => weekComplete(x.n)).length;
    const st = wk.reduce((a, x) => a + Object.values(doneOf(x.n)).reduce((p, q) => p + q, 0), 0);
    const fav = shuffle(wk.flatMap(x => x.w)).slice(0, 3);
    const next = SEASONS[s.id] ;
    const body = `사랑하는 ${S.name}에게,\n\n${s.name}에서 함께한 시간 정말 즐거웠어! 너는 ${done}개 단원을 끝냈고, 별을 ${st}개나 모았어.\n${fav.map(f => f[0]).join(", ")} 같은 단어를 배울 때 너의 목소리가 정말 반짝였어.\n어려운 날도 있었지만 포기하지 않은 ${S.name}가 정말 자랑스러워.\n${next ? `이제 ${next.emoji} ${next.name}로 떠나 볼까? 나는 언제나 네 옆에 있을게!` : "1년 동안 정말 수고 많았어. 너는 최고의 영어 선생님이자 내 최고의 친구야!"}\n\nYou are amazing!\n너의 친구, 모모 🐻`;
    shell(`<div class="card" style="background:#FFFDF5;border:3px dashed var(--accent)"><div class="center" style="font-size:56px">💌</div>
      <div style="white-space:pre-line;font-size:1.1rem;line-height:1.9">${esc(body)}</div></div>
      <div class="row"><button class="btn gold" id="rd">🔊 모모 목소리로 듣기</button><button class="btn" id="ok">고마워, 모모! 💖</button></div>`);
    $("#rd").onclick = () => speak(body.replace(/You are amazing!/, "").replace(/🐻/g, ""), { lang: "ko", who: "Momo" });
    $("#ok").onclick = () => { A.correct = 1; A.total = 1; nextStep(); };
  }];
}

/* ---------- 기억력 게임 ---------- */
function memoryGame(words, cb) {
  const cards = shuffle(words.flatMap((x, i) => [{ i, face: x.em, emo: true }, { i, face: x.en }]));
  let open = [], matched = 0, flips = 0, lock = false;
  shell(`<div class="center muted">그림과 단어 짝을 찾아요 🧠</div>
    <div class="grid" style="grid-template-columns:repeat(4,1fr);gap:8px" id="mg">${cards.map((c, k) => `<button class="tile" data-k="${k}" style="min-height:84px;padding:6px;display:flex;align-items:center;justify-content:center;font-size:1.6rem">❓</button>`).join("")}</div>`, 0);
  const btns = document.querySelectorAll("#mg .tile");
  btns.forEach(b => b.onclick = () => {
    const k = +b.dataset.k, c = cards[k];
    if (lock || c.done || open.includes(k)) return;
    sfx.flip(); b.innerHTML = c.emo ? `<span style="font-size:40px">${c.face}</span>` : `<span class="en" style="font-size:${c.face.length > 9 ? "0.95rem" : "1.2rem"}">${esc(c.face)}</span>`;
    b.style.background = "var(--soft)";
    if (!c.emo) speak(c.face);
    open.push(k);
    if (open.length === 2) {
      flips++; lock = true;
      const [a, d] = open.map(x => cards[x]);
      if (a.i === d.i) {
        setTimeout(() => {
          open.forEach(x => { cards[x].done = true; btns[x].style.background = "#E6F7EE"; });
          sfx.ok(); matched++; toast(pick(PRAISE_OK)); open = []; lock = false;
          const p = document.querySelector(".progress i"); if (p) p.style.width = (matched / words.length * 100) + "%";
          if (matched === words.length) setTimeout(() => cb(words.length, Math.max(words.length, flips)), 700);
        }, 400);
      } else setTimeout(() => { open.forEach(x => { btns[x].innerHTML = "❓"; btns[x].style.background = ""; }); open = []; lock = false; }, 900);
    }
  });
}

/* ---------- 놀이터 ---------- */
const learnedWords = () => ALL_WORDS.filter(x => (doneOf(x.wk).cards || 0) > 0);
function dueWords() {
  const iv = [0, 0, 1, 3, 7, 14];
  return Object.entries(S.box).filter(([k, v]) => v.b < 6 && dayDiff(v.t, today()) >= iv[v.b]).map(([k]) => ALL_WORDS.find(x => x.en === k)).filter(Boolean);
}
function play() {
  const lw = learnedWords().length;
  const ps = S.playStars[today()] || 0;
  app().innerHTML = topbar("🎮 놀이터") + `
   <div class="hero"><div class="momo sm">🐻</div><div class="bubble">배운 단어로 신나게 놀자! 게임을 끝내면 별을 받아요 (하루 3개까지, 오늘 ${ps}/3)</div></div>
   ${lw < 4 ? `<div class="card center">단어 카드를 먼저 공부하면 놀이터가 열려요! 🔒<br><small class="muted">지금까지 배운 단어 ${lw}개</small></div>` : ""}
   <div class="grid">
     <button class="tile" ${lw >= 6 ? `data-go="game" data-arg="memory"` : "disabled style='opacity:.5'"}><span class="em">🧠</span>기억력 게임<small>그림-단어 짝 맞추기</small></button>
     <button class="tile" ${lw >= 4 ? `data-go="game" data-arg="bee"` : "disabled style='opacity:.5'"}><span class="em">🐝</span>스펠링 비<small>듣고 받아쓰기 8문제</small></button>
     <button class="tile" data-go="game" data-arg="review"><span class="em">📦</span>복습 상자<small>오늘 ${dueWords().length}개</small></button>
     <button class="tile" ${lw >= 4 ? `data-go="game" data-arg="speed"` : "disabled style='opacity:.5'"}><span class="em">⚡</span>스피드 퀴즈<small>60초 동안 몇 개?</small></button>
   </div>
   <div class="card mt"><b class="jua">배운 단어 ${lw}개</b> <span class="muted">/ 전체 ${ALL_WORDS.length}개</span>
   <div class="progress"><i style="width:${lw / ALL_WORDS.length * 100}%"></i></div></div>` + navbar("play");
}
function startGame(kind) {
  const lw = learnedWords();
  A = { n: 0, w: null, id: kind, correct: 0, total: 0, meta: { em: { memory: "🧠", bee: "🐝", review: "📦", speed: "⚡" }[kind], name: { memory: "기억력 게임", bee: "스펠링 비", review: "복습 상자", speed: "스피드 퀴즈" }[kind] }, si: 0 };
  const end = () => gameEnd();
  if (kind === "memory") { A.steps = [() => memoryGame(shuffle(lw).slice(0, 6), (ok, t) => { A.correct = ok; A.total = t; end(); })]; }
  else if (kind === "bee") { A.steps = shuffle(lw).slice(0, 8).map(x => () => dictation(x, nextStep)); A.steps.push(end); }
  else if (kind === "review") {
    const due = shuffle(dueWords()).slice(0, 10);
    if (!due.length) { modal(`<div class="big">📦</div><h2>복습 상자가 비었어요!</h2><p>틀린 단어가 생기면 여기에 모여요.<br>지금은 모두 기억하고 있어! 대단해!</p>`).then(play); return; }
    A.reviewWords = due;
    A.steps = due.map(x => () => optionQuiz({ prompt: "📦 복습! 알맞은 뜻은?", audio: x.en, options: [x.ko, ...distract(ALL_WORDS, x, 3, y => y.ko).map(y => y.ko)], correct: x.ko, word: x, onDone: nextStep }));
    A.steps.push(end);
  }
  else if (kind === "speed") { speedQuiz(lw); return; }
  view = "game"; runStep();
}
function gameEnd() {
  const ps = S.playStars[today()] || 0;
  let gained = 0;
  if (ps < 3) { gained = 1; S.playStars = { [today()]: ps + 1 }; S.stars += 1; }
  const before = S.stars - gained;
  touchDay(); save();
  sfx.win(); confetti(25);
  modal(`<div class="big">🎉</div><h2>${pick(["Great game!", "Awesome!", "You did it!"])}</h2>
    <p>${A.total ? `${A.total}개 중 ${A.correct}개 성공!` : ""}${gained ? "<br>별 +1 ⭐" : "<br><small class='muted'>오늘 놀이터 별은 다 받았어요. 그래도 연습은 최고!</small>"}</p>`).then(async () => { A.w = null; await afterRewards(before, false); play(); });
}
/* 복습 상자 정답 반영: mark를 감싸서 처리 */
function reviewNote(word, ok) {
  const k = word.en; const cur = S.box[k] || { b: 1 };
  S.box[k] = { b: ok ? Math.min(6, cur.b + 1) : 1, t: today() };
  if (!ok) S.wrong[k] = (S.wrong[k] || 0) + 1;
}
function speedQuiz(lw) {
  let left = 60, score = 0, tot = 0, timer;
  const q = () => {
    const x = pick(lw), pool = lw.length >= 4 ? lw : ALL_WORDS;
    const opts = shuffle([x.ko, ...distract(pool, x, 3, y => y.ko).map(y => y.ko)]);
    app().innerHTML = topbar("⚡ 스피드 퀴즈", "play").replace('data-go="play"', 'data-go="play" id="bk"') +
      `<div class="row" style="justify-content:space-between"><span class="chip">⏱️ <b id="tm">${left}</b>초</span><span class="chip">✅ ${score}</span></div>
      <div class="q mt"><div style="font-size:56px">${x.em}</div><div class="word en">${esc(x.en)}</div></div>
      <div class="opts">${opts.map((o, i) => `<button class="opt" data-i="${i}">${esc(o)}</button>`).join("")}</div>`;
    document.querySelectorAll(".opt").forEach(b => b.onclick = () => {
      tot++;
      if (opts[+b.dataset.i] === x.ko) { score++; sfx.ok(); b.classList.add("ok"); } else { sfx.no(); b.classList.add("no"); }
      setTimeout(() => left > 0 && q(), 350);
    });
  };
  A = { id: "speed", correct: 0, total: 0, meta: { em: "⚡", name: "스피드 퀴즈" } };
  q();
  timer = setInterval(() => {
    left--; const t = $("#tm"); if (t) t.textContent = left;
    if (view !== "game") return clearInterval(timer);
    if (left <= 0) { clearInterval(timer); A.correct = score; A.total = tot; gameEnd(); }
  }, 1000);
  view = "game";
}

/* ---------- 스티커북 ---------- */
function stickers() {
  const lv = levelOf(S.stars);
  const coupons = Math.floor(S.stars / 100);
  app().innerHTML = topbar("📒 스티커북") + `
   <div class="card center"><div style="font-size:56px">${lv.L[1]}</div><h3>${lv.L[3]} 단계 <span class="en">${lv.L[2]}</span></h3>
     <div class="muted">별 ${S.stars}개 · 공부한 날 ${S.days.length}일 · 최고 연속 ${S.streak.best}일</div></div>
   ${SEASONS.map(s => `<div class="season" style="background:${s.soft}"><h3 style="color:${s.color}">${s.emoji} ${s.name}</h3><div class="sbook mt">
     ${WEEKS.filter(w => w.season.id === s.id).map(w => S.stickers[w.n] ? `<div class="st ${w.fest ? "gold" : ""}">${S.stickers[w.n]}<span>${w.n}</span></div>` : `<div class="st empty">${w.n}주</div>`).join("")}
   </div></div>`).join("")}
   <div class="card"><h3>🔥 연속 학습 배지</h3><div class="badges mt">${STREAK_BADGES.map(d => `<span class="badge ${S.streak.best >= d ? "on" : ""}">🔥 ${d}일</span>`).join("")}</div></div>
   <div class="card"><h3>🎟️ 칭찬 쿠폰</h3><p class="muted">별 100개마다 1장! 내용: ${esc(S.settings.coupon)}</p>
     <div class="badges">${coupons ? Array.from({ length: coupons }, (_, i) => `<span class="badge on">${i < S.couponsUsed ? "✅ 사용함" : "🎟️ 사용 가능"}</span>`).join("") : "<span class='muted'>첫 쿠폰까지 별 " + (100 - S.stars) + "개!</span>"}</div>
     ${coupons > S.couponsUsed ? `<div class="row mt"><button class="btn gold sm" id="use">쿠폰 사용하기 (부모님 확인)</button></div>` : ""}</div>
   <div class="card"><h3>🏅 레벨 여행</h3><div class="badges mt">${LEVELS.map(l => `<span class="badge ${S.stars >= l[0] ? "on" : ""}">${l[1]} ${l[3]}</span>`).join("")}</div></div>` + navbar("stickers");
  const u = $("#use"); if (u) u.onclick = async () => { if (await parentLock()) { S.couponsUsed++; save(); toast("쿠폰 사용 완료! 즐거운 시간 보내요 💖"); stickers(); } };
}

/* ---------- 부모님 ---------- */
async function parentLock() {
  const a = 11 + Math.floor(Math.random() * 30), b = 12 + Math.floor(Math.random() * 40);
  const ans = window.prompt(`부모님 확인: ${a} + ${b} = ?`);
  if (ans === null) return false;
  if (+ans === a + b) return true;
  toast("앗, 부모님만 들어갈 수 있어요!"); return false;
}
let parentOK = false;
async function parent() {
  if (!parentOK) { if (!(await parentLock())) return home(); parentOK = true; }
  const recent = S.log.slice(-200);
  const byAct = {}; recent.forEach(l => { byAct[l.a] = byAct[l.a] || { c: 0, t: 0 }; byAct[l.a].c += l.c; byAct[l.a].t += l.t; });
  const name = id => (ACTS.concat(FEST_ACTS).find(a => a.id === id) || { name: { memory: "기억력 게임", bee: "스펠링 비", review: "복습 상자", speed: "스피드 퀴즈" }[id] || id }).name;
  const last7 = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); const k = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); return [k, S.log.filter(l => l.d === k).length]; });
  const wrong = Object.entries(S.wrong).sort((a, b) => b[1] - a[1]).slice(0, 10);
  const cur = currentWeek();
  app().innerHTML = topbar("👪 부모님 페이지") + `
   <div class="card"><h3>📊 학습 리포트</h3>
     <p>현재 <b>${cur}주차</b> (${WEEKS[cur - 1].season.name}) · 완료한 주 <b>${Object.keys(S.stickers).length}</b>/52 · 별 <b>${S.stars}</b> · 학습일 <b>${S.days.length}</b>일 · 연속 <b>${S.streak.count}</b>일 (최고 ${S.streak.best}일)</p>
     <div class="muted">최근 7일 활동 수</div>
     <div style="display:flex;gap:6px;align-items:flex-end;height:90px;margin:6px 0 14px">${last7.map(([d, c]) => `<div style="flex:1;text-align:center"><div style="height:${Math.min(70, c * 14) + 4}px;background:var(--accent);border-radius:6px 6px 0 0;opacity:${c ? 1 : .25}"></div><small>${d.slice(5)}</small><br><small>${c}</small></div>`).join("")}</div>
     <table class="rep"><tr><th>활동</th><th>정확도(최근)</th></tr>${Object.entries(byAct).map(([k, v]) => `<tr><td>${name(k)}</td><td>${v.t ? Math.round(v.c / v.t * 100) + "%" : "-"} <small class="muted">(${v.c}/${v.t})</small></td></tr>`).join("") || "<tr><td colspan=2 class='muted'>아직 기록이 없어요</td></tr>"}</table>
     <h3 class="mt">자주 틀린 단어 TOP 10</h3><p>${wrong.length ? wrong.map(([k, v]) => `<span class="badge on en" style="display:inline-block;margin:3px">${esc(k)} ×${v}</span>`).join("") : "<span class='muted'>아직 없어요 👍</span>"}</p>
   </div>
   <div class="card"><h3>⚙️ 설정</h3>
     <label class="set">아이 이름<input type="text" id="nm" value="${esc(S.name)}"></label>
     <label class="set">발음 속도<select id="rt">${[[0.7, "아주 천천히"], [0.8, "천천히"], [0.85, "보통(추천)"], [0.95, "조금 빠르게"], [1.05, "원어민 속도"]].map(([v, l]) => `<option value="${v}" ${S.settings.rate == v ? "selected" : ""}>${l}</option>`).join("")}</select></label>
     <label class="set">효과음<select id="snd"><option value="1" ${S.settings.sound ? "selected" : ""}>켜기</option><option value="0" ${!S.settings.sound ? "selected" : ""}>끄기</option></select></label>
     <label class="set">칭찬 쿠폰 내용 (별 100개마다)<input type="text" id="cp" value="${esc(S.settings.coupon)}"></label>
     <label class="set">진도 조정 — 여기까지 열기<select id="ul">${WEEKS.map(w => `<option value="${w.n}" ${S.unlocked === w.n ? "selected" : ""}>${w.n}주 · ${w.fest ? "축제" : esc(w.t)}</option>`).join("")}</select></label>
     <label class="set">모든 주 열기 (자유 학습)<select id="ua"><option value="0" ${!S.settings.unlockAll ? "selected" : ""}>아니요 (순서대로)</option><option value="1" ${S.settings.unlockAll ? "selected" : ""}>예</option></select></label>
     <div class="row mt"><button class="btn sm" id="sv">저장</button><button class="btn ghost sm" id="tv">🔊 발음 테스트</button></div>
     <p class="muted mt" style="font-size:.9rem">말하기 평가: ${SR ? "이 기기는 음성 인식을 지원해요 ✅ (처음 한 번 마이크 권한을 허용해 주세요)" : "이 기기/브라우저는 음성 인식을 지원하지 않아 '말했어요' 버튼으로 진행돼요."}</p>
   </div>
   <div class="card"><h3>💾 백업</h3><p class="muted">진도는 이 기기의 브라우저에 저장돼요. 기기를 바꿀 때 백업 파일을 사용하세요.</p>
     <div class="row"><button class="btn ghost sm" id="ex">백업 파일 저장</button><label class="btn ghost sm">백업 불러오기<input type="file" id="im" accept="application/json" style="display:none"></label><button class="btn ghost sm" id="rs" style="color:var(--no)">처음부터 다시</button></div></div>
   <div class="card"><h3>📘 프로그램 안내</h3><p>하루 15분, 월~금 다섯 활동(단어 카드 → 소리 놀이 → 말하기 → 이야기 → 챌린지)을 순서대로 해요. 요일을 놓쳐도 다음 활동부터 이어서 하면 돼요. 4계절 × 12단원 + 축제 주간 4번 = 52주, 2022 개정 교육과정 3·4학년 의사소통 기능과 파닉스 순서를 따라요.</p>
   <p><a href="PROMPT.md" target="_blank">설계 프롬프트 보기</a></p></div>` + navbar("parent");
  $("#sv").onclick = () => {
    S.name = $("#nm").value.trim() || "조에"; S.settings.rate = +$("#rt").value; S.settings.sound = $("#snd").value === "1";
    S.settings.coupon = $("#cp").value.trim() || DEFAULT.settings.coupon; S.unlocked = +$("#ul").value; S.settings.unlockAll = $("#ua").value === "1";
    save(); toast("저장했어요 ✅");
  };
  $("#tv").onclick = () => { S.settings.rate = +$("#rt").value; speak("Hello, Zoe! I'm Momo. Let's learn English together!", { who: "Momo" }); };
  $("#ex").onclick = () => {
    const blob = new Blob([JSON.stringify(S, null, 1)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `zoe-english-backup-${today()}.json`; a.click();
  };
  $("#im").onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader(); r.onload = () => { try { S = deepMerge(JSON.parse(JSON.stringify(DEFAULT)), JSON.parse(r.result)); save(); toast("불러왔어요 ✅"); parent(); } catch (x) { toast("파일을 읽을 수 없어요"); } }; r.readAsText(f);
  };
  $("#rs").onclick = () => { if (confirm("모든 진도와 별, 스티커가 지워집니다. 정말 처음부터 시작할까요?")) { S = JSON.parse(JSON.stringify(DEFAULT)); save(); toast("초기화했어요"); home(); } };
}

/* 복습 상자 결과 반영을 위해 mark 동작 보정 */
mark = function (ok, word) {
  A.total++; if (ok) A.correct++;
  if (A && A.id === "review") { if (word) reviewNote(word, ok); }
  else if (word) noteWord(word, ok);
};

/* ---------- 시작 ---------- */
if (!S.seen.welcome) {
  S.seen.welcome = 1; save();
  home();
  modal(`<div class="big">🐻</div><h2>안녕, ${esc(S.name)}!</h2><p>나는 곰돌이 <b>모모</b>야.<br>나는 영어를 잘 몰라서… 조에가 나에게 영어를 가르쳐 줄래?<br>매일 15분씩 1년 동안 함께 여행하자! 🌸🌊🍁❄️</p>`, [["좋아, 같이 하자!", 1]])
    .then(() => speak("Hi Zoe! I'm Momo. Let's go on an English adventure!", { who: "Momo" }));
} else home();
})();
