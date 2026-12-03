/* ZhùLǐ 助理 — học nghe – nói tiếng Trung (pinyin trước, chữ Hán sau) để ứng tuyển Trưởng nhóm → Trợ lý Giám đốc.
   Giao diện kiểu Lumi English, đăng nhập & lưu trữ Firebase kiểu Sport Share. */
'use strict';

/* ================= tiện ích ================= */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad2 = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const today = () => iso(new Date());
const addDays = (s, n) => { const d = new Date(s + 'T00:00:00'); d.setDate(d.getDate() + n); return iso(d); };
const dayDiff = (a, b) => Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 864e5);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const fmtN = n => Number(n).toLocaleString('vi-VN');
const L = id => LESSONS.find(l => l.id === +id);
const PH = id => PHASES.find(p => p.id === +id);
const lessonCards = l => l.w.concat(l.p || []); // từ vựng + cụm từ
const WORDS = {}; LESSONS.forEach(l => lessonCards(l).forEach(([hz, py, vi]) => { if (!WORDS[hz]) WORDS[hz] = { hz, py, vi, lid: l.id }; }));
const stripEnd = s => s.replace(/[。？！.?!]+$/, '');
const plain = s => s.replace(/ /g, '');
const SR_INT = [1, 2, 4, 7, 15, 30, 60];
const WD = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

/* ================= trạng thái ================= */
const DEF = () => ({
  v: 1, updatedAt: 0, xp: 0, last: 0, best: 0,
  profile: { name: '', start: today(), morning: '08:30', evening: '20:30', goal: 50, onboarded: false },
  lessons: {}, srs: {}, days: {}, talks: {}, notes: [],
  set: { rate: 0.85, voice: '', theme: 'auto', unlockAll: false, showPy: true, hanzi: false },
});
let S = DEF();
let ME = null, CLOUD = null, unwatch = null, remoteWaiting = null;
const UI = { view: 'loading', tab: 'home', authMode: 'login', err: '', busy: false, sheet: null, play: null, toast: null, phase: 0, tipOpen: false, gq: '', gph: 0 };
const KEY = () => 'zhuli:data:' + (ME ? ME.uid : 'guest');
const MODE_KEY = 'zhuli:mode';

function merge(base, d) { // điền trường thiếu khi tải dữ liệu cũ
  const out = Object.assign(DEF(), d || {});
  out.profile = Object.assign(DEF().profile, (d || {}).profile || {});
  out.set = Object.assign(DEF().set, (d || {}).set || {});
  ['lessons', 'srs', 'days', 'talks'].forEach(k => { if (!out[k] || typeof out[k] !== 'object') out[k] = {}; });
  if (!Array.isArray(out.notes)) out.notes = [];
  return out;
}
function readLocal(key) { try { const s = localStorage.getItem(key); return s ? merge(DEF(), JSON.parse(s)) : null; } catch (e) { return null; } }
function writeLocal() { try { localStorage.setItem(KEY(), JSON.stringify(S)); } catch (e) {} }
let pushT = null, dirty = false, lastPush = 0;
function save(light) {
  S.updatedAt = Date.now();
  writeLocal();
  if (!(ME && CLOUD)) return;
  dirty = true;
  if (light && Date.now() - lastPush < 60000) return; // nhịp đếm giờ: tối đa 1 lần/phút
  clearTimeout(pushT); pushT = setTimeout(push, 1500);
}
async function push() {
  if (!(ME && CLOUD && dirty)) return;
  dirty = false; lastPush = Date.now();
  try { await CLOUD.save(ME.uid, { data: JSON.parse(JSON.stringify(S)), updatedAt: S.updatedAt, name: S.profile.name || ME.name || '', email: ME.email || '' }); UI.syncErr = ''; }
  catch (e) { console.warn('Lưu đám mây lỗi', e); dirty = true; UI.syncErr = 'Chưa đồng bộ được, sẽ thử lại.'; }
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { clearTimeout(pushT); push(); } });
setInterval(() => { if (dirty) push(); }, 60000);

const dayRec = (d = today()) => (S.days[d] = S.days[d] || { s: 0, k: {} });
function markDay(kind) { const r = dayRec(); r.k = r.k || {}; r.k[kind] = 1; }
const curWeek = () => Math.max(1, Math.min(24, Math.floor(dayDiff(S.profile.start, today()) / 7) + 1));
const lp = id => (S.lessons[id] = S.lessons[id] || {});
const lessonDone = id => !!(S.lessons[id] && S.lessons[id].quiz);
const unlocked = id => S.set.unlockAll || id <= curWeek() || id === 1 || lessonDone(id - 1);
function curLesson() { const w = curWeek(); for (let i = 1; i <= 24; i++) if (!lessonDone(i) && (i <= w || unlocked(i))) return i; return Math.min(24, w); }
const prevLesson = () => S.last || curLesson();
const dueKeys = () => { const t = today(); return Object.keys(S.srs).filter(k => S.srs[k].d <= t && WORDS[k]); };
const daySec = d => (S.days[d] && S.days[d].s) || 0;
const activeDay = d => { const r = S.days[d]; return !!r && (r.s >= 300 || Object.keys(r.k || {}).length > 0); };
function streak() {
  let d = today(), n = 0;
  if (!activeDay(d)) d = addDays(d, -1);
  while (activeDay(d)) { n++; d = addDays(d, -1); }
  if (n > (S.best || 0)) S.best = n;
  return n;
}
const totalMin = () => Math.round(Object.values(S.days).reduce((a, r) => a + (r.s || 0), 0) / 60);

/* ================= hiển thị chung ================= */
function applyTheme() { const t = S.set.theme; if (t === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', t); }
function toast(msg) { UI.toast = msg; render(); clearTimeout(toast.t); toast.t = setTimeout(() => { UI.toast = null; render(); }, 2600); }
const say = (txt, rate) => ZH.speak(txt, { rate: rate || S.set.rate, voice: S.set.voice });
const spk = (txt, cls = 'mini', label = '🔊') => `<button class="speak ${cls}" data-act="say" data-t="${esc(txt)}" aria-label="Nghe">${label}</button>`;
const stars = n => '★★★'.slice(0, n) + '☆☆☆'.slice(0, 3 - n);
const initials = n => esc((n || '?').trim().split(/\s+/).pop().charAt(0).toUpperCase());
const avatar = () => ME && ME.photo ? `<span class="ava"><img src="${esc(ME.photo)}" alt="" referrerpolicy="no-referrer"></span>` : `<span class="ava">${initials(S.profile.name || (ME && ME.name) || 'Bạn')}</span>`;
const err = () => UI.err ? `<p class="err">${esc(UI.err)}</p>` : '';
/* Giai đoạn đầu chỉ học nghe – nói bằng pinyin: chữ Hán ẩn đi, bật lại trong Tôi → "Hiện chữ Hán". */
const hzOn = () => !!S.set.hanzi;
// hiển thị một từ / câu: chế độ pinyin chỉ hiện pinyin; chế độ chữ Hán hiện chữ (+ pinyin nếu muốn)
const wordHtml = (hz, py, big) => hzOn() ? `<span class="zh"${big ? ` style="font-size:${big}px"` : ''}>${esc(hz)}</span> <span class="py">${esc(py)}</span>` : `<span class="py"${big ? ` style="font-size:${big}px;font-weight:800"` : ''}>${esc(py)}</span>`;
const heardHtml = t => hzOn() ? `<span class="zh">${esc(t)}</span>` : `<span class="py">${esc(ZH.toPy(t))}</span>`;
const inApp = () => /FBAN|FBAV|Zalo|Instagram|Line\/|MicroMessenger/i.test(navigator.userAgent);

function render() {
  const app = $('#app');
  let h = '';
  const v = UI.view;
  if (v === 'loading') h = `<div style="min-height:70vh;display:grid;place-items:center"><div class="logo lg bob">助</div></div>`;
  else if (v === 'welcome') h = vWelcome();
  else if (v === 'auth') h = vAuth();
  else if (v === 'onboard') h = vOnboard();
  else if (v === 'play') h = vPlay();
  else h = vMain();
  app.className = ['main'].includes(v) ? '' : 'bare';
  if (v === 'play') app.className = '';
  // giữ ô nhập đang gõ (bộ gõ tiếng Trung) không bị mất khi vẽ lại
  const fa = document.activeElement, fid = fa && fa.id, sel = fid && fa.selectionStart;
  app.innerHTML = h + (UI.sheet ? vSheet() : '') + (UI.toast ? `<div class="toast ${UI.view === 'play' ? 'top' : ''}" role="status">${esc(UI.toast)}</div>` : '');
  if (fid) { const el = document.getElementById(fid); if (el && el.focus && el !== document.body) { el.focus(); try { if (sel != null) el.setSelectionRange(sel, sel); } catch (e) {} } }
}

/* ================= chào mừng / đăng nhập ================= */
const googleBtn = (t = 'Tiếp tục với Google') => `<button class="btn block google" data-act="google" ${UI.busy ? 'disabled' : ''}><svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>${t}</button>`;
const inAppNote = () => inApp() ? `<div class="note warn">Bạn đang mở trong ứng dụng Zalo/Facebook. Đăng nhập Google có thể bị chặn — hãy bấm ⋯ và chọn <b>Mở bằng trình duyệt</b> (Chrome/Safari).</div>` : '';

function vWelcome() {
  return `<section class="hero">
    <div class="logo lg bob">助</div>
    <div class="brand">Zhù<b>Lǐ</b> <span class="zh">助理</span></div>
    <p class="tag">Nghe – nói tiếng Trung để ứng tuyển <b>Trưởng nhóm → Trợ lý Giám đốc</b> ở công ty, nhà máy. Bắt đầu bằng pinyin, chưa cần đọc viết chữ Hán. Lộ trình 24 tuần, 50 phút mỗi ngày.</p>
  </section>
  ${inAppNote()}
  ${CLOUD ? `<section class="card stack">
    <div class="stack" style="gap:2px"><h1 class="h2">Đăng nhập để học</h1><p class="tiny muted b">Tiến độ, thẻ ôn tập và sổ câu được lưu trên đám mây (Firebase). Học trên điện thoại buổi sáng, máy tính buổi tối — không mất dữ liệu.</p></div>
    ${googleBtn()}
    <button class="btn block ghost" data-act="authMode" data-m="login">✉️ Đăng nhập bằng email</button>
    <p class="tiny center b">Chưa có tài khoản? <button class="link" data-act="authMode" data-m="register">Đăng ký bằng email</button></p>
    ${err()}
  </section>` : `<div class="note">☁️ Đăng nhập & đồng bộ đám mây chưa được bật trên trang này. Bạn vẫn học đầy đủ, dữ liệu lưu trong trình duyệt của máy này.</div>`}
  <button class="choice" data-act="guest"><span class="ic">📱</span><span><b>Học ngay trên máy này</b><span class="tiny muted b">Không cần tài khoản. Dữ liệu lưu trong trình duyệt; đăng nhập sau sẽ được đưa lên đám mây.</span></span></button>
  <p class="foot"><a class="link" href="../">Giới thiệu ZhùLǐ</a> · Miễn phí · Không quảng cáo</p>`;
}

function vAuth() {
  const m = UI.authMode;
  const title = { login: 'Đăng nhập', register: 'Tạo tài khoản', reset: 'Quên mật khẩu' }[m];
  return `<button class="back" data-act="goWelcome">← Quay lại</button>
  <div class="stack" style="gap:4px"><div class="eyebrow">Tài khoản ZhùLǐ</div><h1 class="h1">${title}</h1></div>
  ${inAppNote()}
  ${m !== 'reset' ? `<section class="card stack">${googleBtn(m === 'register' ? 'Đăng ký nhanh với Google' : 'Tiếp tục với Google')}</section><div class="eyebrow center">hoặc dùng email</div>` : ''}
  <form class="card stack" data-form="auth" data-m="${m}" autocomplete="on">
    ${m === 'register' ? `<div class="field"><label for="a-name">Tên hiển thị</label><input class="input" id="a-name" name="name" autocomplete="name" placeholder="VD: Minh" required></div>` : ''}
    <div class="field"><label for="a-email">Email</label><input class="input" id="a-email" name="email" type="email" autocomplete="email" inputmode="email" required></div>
    ${m !== 'reset' ? `<div class="field"><label for="a-pass">Mật khẩu${m === 'register' ? ' (ít nhất 6 ký tự)' : ''}</label><input class="input" id="a-pass" name="pass" type="password" autocomplete="${m === 'register' ? 'new-password' : 'current-password'}" required minlength="6"></div>` : '<p class="tiny muted b">Nhập email đã đăng ký, ZhùLǐ gửi link đặt lại mật khẩu vào hộp thư.</p>'}
    ${err()}
    <button class="btn block" type="submit" ${UI.busy ? 'disabled' : ''}>${UI.busy ? 'Đang xử lý…' : { login: 'Đăng nhập', register: 'Tạo tài khoản', reset: 'Gửi link đặt lại' }[m]}</button>
    <div class="row between wrap tiny b">
      ${m === 'login' ? `<button type="button" class="link" data-act="authMode" data-m="reset">Quên mật khẩu?</button><button type="button" class="link" data-act="authMode" data-m="register">Tạo tài khoản mới</button>` : `<button type="button" class="link" data-act="authMode" data-m="login">← Đã có tài khoản? Đăng nhập</button>`}
    </div>
  </form>`;
}

function vOnboard() {
  const p = S.profile;
  return `<section class="hero"><div class="logo lg">助</div><h1 class="h1">Thiết lập lộ trình</h1><p class="tag">Ba thông tin để ZhùLǐ xếp bài đúng tuần và nhắc đúng giờ của bạn.</p></section>
  <form class="card stack" data-form="onboard">
    <div class="field"><label for="o-name">Tên của bạn</label><input class="input" id="o-name" name="name" value="${esc(p.name || (ME && ME.name) || '')}" placeholder="VD: Minh" required></div>
    <div class="field"><label for="o-start">Ngày bắt đầu lộ trình 24 tuần</label><input class="input" id="o-start" name="start" type="date" value="${esc(p.start)}" required><span class="tiny muted b">Đã học trước? Chọn lùi ngày để vào đúng tuần hiện tại.</span></div>
    <div class="row"><div class="field grow"><label for="o-m">☀️ Buổi sáng (20 phút)</label><input class="input" id="o-m" name="morning" type="time" value="${esc(p.morning)}"></div>
    <div class="field grow"><label for="o-e">🌙 Buổi tối (30 phút)</label><input class="input" id="o-e" name="evening" type="time" value="${esc(p.evening)}"></div></div>
    <div class="tipbox">Gợi ý: <b>8h30–8h50</b> nghe lại & nói theo trước giờ làm; <b>20h30–21h00</b> học từ mới, cụm từ, nói câu ngắn và tập hội thoại đơn giản. Giai đoạn đầu chỉ học bằng pinyin — chưa cần đọc viết chữ Hán.</div>
    <button class="btn block" type="submit">Bắt đầu lộ trình →</button>
  </form>`;
}

/* ================= khung chính + tab ================= */
function vMain() {
  const due = dueKeys().length;
  const tabs = [['home', '🏠', 'Hôm nay'], ['path', '🗺️', 'Lộ trình'], ['review', '🔁', 'Ôn tập'], ['talk', '💬', 'Tập nói'], ['me', '👤', 'Tôi']];
  const body = { home: vHome, path: vPath, review: vReview, talk: vTalk, me: vMe }[UI.tab]();
  return body + `<nav class="tabbar" aria-label="Điều hướng"><div class="in">${tabs.map(([k, i, t]) => `<button class="tab ${UI.tab === k ? 'on' : ''}" data-act="tab" data-t="${k}" aria-current="${UI.tab === k}"><span class="i">${i}</span>${t}${k === 'review' && due ? `<span class="badge-n">${due > 99 ? '99+' : due}</span>` : ''}</button>`).join('')}</div></nav>`;
}
function topbar(sub) {
  return `<header class="topbar">${avatar()}<div class="who"><span class="tiny muted b">${esc(sub)}</span><b>${esc(S.profile.name || 'Bạn')}</b></div>
    <span class="statpill" title="Chuỗi ngày học">🔥 ${streak()}</span><span class="statpill" title="Điểm kinh nghiệm">⭐ ${fmtN(S.xp)}</span></header>`;
}

/* ---------- HÔM NAY ---------- */
function vHome() {
  const w = curWeek(), cl = L(curLesson()), ph = PH(cl.ph), pv = L(prevLesson());
  const r = S.days[today()] || { s: 0, k: {} }, k = r.k || {};
  const min = Math.floor((r.s || 0) / 60), goal = S.profile.goal || 50;
  const due = dueKeys().length;
  const hour = new Date().getHours();
  const greet = hour < 11 ? 'Chào buổi sáng' : hour < 18 ? 'Chào buổi chiều' : 'Chào buổi tối';
  const ck = (on, lbl) => `<div class="check ${on ? 'on' : ''}"><span class="bx">${on ? '✓' : ''}</span><span class="lbl">${lbl}</span></div>`;
  const days7 = Array.from({ length: 7 }, (_, i) => addDays(today(), i - 6));
  const maxS = Math.max(goal * 60, ...days7.map(daySec));
  return `${topbar(greet)}
  <button class="world" style="--c:${ph.c}" data-act="tab" data-t="path">
    <span class="big-ic">${ph.ic}</span>
    <span class="grow"><span class="s">TUẦN ${w}/24 · ${esc(ph.weeks)}</span><span class="t" style="display:block">${esc(ph.name)}</span>
    <span class="s" style="display:block">Bài tuần này: ${esc(cl.t)}</span>
    <span class="bar"><i style="width:${Math.round(Object.keys(S.lessons).filter(lessonDone).length / 24 * 100)}%"></i></span></span>
  </button>
  <section class="card row" style="gap:16px">
    <div class="ring" style="--p:${Math.min(100, Math.round(min / goal * 100))}"><div><span><b>${min}</b><br><small>/ ${goal} phút</small></span></div></div>
    <div class="grow stack" style="gap:4px"><b class="h3">Mục tiêu hôm nay</b><span class="tiny muted b">Thời gian được tính tự động khi bạn học trong app. ${min >= goal ? '🎉 Đã đạt mục tiêu!' : `Còn ${goal - min} phút.`}</span></div>
  </section>
  <section class="plan">
    <div class="hd"><span class="ic">☀️</span><div class="tx"><b>Buổi sáng · 20 phút</b><span class="tiny muted b">${esc(S.profile.morning)} – trước giờ làm việc</span></div>${k.review && k.shadow ? '<span class="pill jade">Xong</span>' : ''}</div>
    ${ck(k.review || !due && k.shadow, `Ôn thẻ từ đến hạn ${due ? `<span class="pill red">${due}</span>` : '<span class="pill">0</span>'}`)}
    ${ck(k.shadow, `Nghe & nói theo: <b>Tuần ${pv.id}</b> · ${esc(pv.t)}`)}
    <button class="btn block gold" data-act="morning">▶ Bắt đầu buổi sáng</button>
  </section>
  <section class="plan">
    <div class="hd"><span class="ic">🌙</span><div class="tx"><b>Buổi tối · 30 phút</b><span class="tiny muted b">${esc(S.profile.evening)} – sau khi xong việc gia đình</span></div>${k.quiz && k.type && k.talk ? '<span class="pill jade">Xong</span>' : ''}</div>
    ${ck(k.learn || k.quiz, `Học bài mới: <b>Tuần ${cl.id}</b> · ${esc(cl.t)}`)}
    ${ck(k.type, hzOn() ? 'Gõ 5–10 câu bằng bộ gõ Pinyin' : 'Nhìn nghĩa tiếng Việt → nói 5–10 câu tiếng Trung')}
    ${ck(k.talk, 'Tập nói một tình huống đơn giản (Tập nói / AI)')}
    <button class="btn block" data-act="evening">▶ Bắt đầu buổi tối</button>
  </section>
  <div class="tools">
    <button class="tool" data-act="open" data-k="pinyin"><span class="i">🎵</span>Bảng Pinyin</button>
    <button class="tool" data-act="open" data-k="numbers"><span class="i">🔢</span>Luyện số</button>
    <button class="tool" data-act="open" data-k="glossary"><span class="i">📚</span>Từ vựng</button>
    <button class="tool" data-act="open" data-k="journal"><span class="i">✍️</span>Sổ câu</button>
  </div>
  <section class="card stack">
    <div class="row between"><b class="h3">7 ngày qua</b><span class="tiny muted b">🔥 Kỷ lục ${S.best || 0} ngày</span></div>
    <div class="week7">${days7.map(d => { const s = daySec(d); return `<div class="c ${d === today() ? 'today' : ''}"><i class="${s >= goal * 60 ? 'ok' : s > 0 ? 'part' : ''}" style="height:${Math.max(4, Math.round(s / maxS * 70))}px" title="${Math.round(s / 60)} phút"></i><span>${WD[new Date(d + 'T00:00:00').getDay()]}</span></div>`; }).join('')}</div>
  </section>
  <div class="say"><span class="boss">💡</span><div class="bubble tiny">${esc(DAILY_TIPS[Math.abs(dayDiff('2026-01-01', today())) % DAILY_TIPS.length])}</div></div>`;
}

/* ---------- LỘ TRÌNH ---------- */
function vPath() {
  const cur = curLesson(), w = curWeek();
  const xs = [0, 50, 70, 30, -30, -70, -50, 0];
  let n = 0;
  return `${topbar(`Tuần ${w}/24`)}
  <div class="phasebar">${[{ id: 0, name: 'Tất cả', c: 'var(--ink-2)' }, ...PHASES].map(p => `<button class="chip ${UI.phase === p.id ? 'on' : ''}" style="--c:${p.c}" data-act="phase" data-p="${p.id}">${p.ic ? p.ic + ' ' : ''}${p.id ? 'GĐ ' + p.id : 'Tất cả'}</button>`).join('')}</div>
  <section class="path">${PHASES.filter(p => !UI.phase || p.id === UI.phase).map(p => `
    <div class="book"><span>${p.ic} Giai đoạn ${p.id} · ${esc(p.weeks)}<br>${esc(p.name)}</span></div>
    <p class="note phasegoal">${esc(p.goal)}</p>
    ${LESSONS.filter(l => l.ph === p.id).map(l => { const st = (S.lessons[l.id] || {}).st || 0, lock = !unlocked(l.id); const x = xs[(n++) % xs.length];
      return `<button class="node ${lock ? 'locked' : ''} ${l.id === cur ? 'current' : ''}" style="--x:${x};--c:${p.c}" data-act="lesson" data-id="${l.id}" aria-label="Tuần ${l.id}: ${esc(l.t)}">
        <span class="disc">${l.id === cur ? '<span class="here">Bạn ở đây</span>' : ''}${lock ? '🔒' : l.ic}<span class="no">T${l.id}</span></span>
        <span class="lbl">${esc(l.t)}</span><span class="st">${st ? stars(st) : lessonDone(l.id) ? '' : ''}</span></button>`; }).join('')}`).join('')}
  </section>
  ${!S.set.unlockAll ? `<p class="foot">Bài mở theo tuần lộ trình hoặc khi bạn xong bài trước. Muốn học vượt: <button class="link" data-act="tab" data-t="me">Tôi → Mở khóa toàn bộ</button></p>` : ''}`;
}

/* ---------- bảng bài học (sheet) ---------- */
function vSheet() {
  const l = L(UI.sheet), p = PH(l.ph), s = S.lessons[l.id] || {};
  const typeN = l.s.length + l.d.filter(x => x[0] === ME_ROLE).length;
  const row = (act, ic, title, sub, done, extra = '') => `<button class="lessonrow ${done ? 'done' : ''}" data-act="${act}" data-id="${l.id}" ${extra}><span class="ic">${done ? '✅' : ic}</span><span class="tx"><b>${title}</b><span class="tiny muted b">${sub}</span></span><span class="faint b">›</span></button>`;
  const tools = { tones: ['pinyin', '🎵 Bảng thanh điệu, thanh mẫu, vận mẫu', 'Nghe từng âm + luyện cặp âm dễ nhầm'], sandhi: ['pinyin', '🔀 Biến điệu bù / yī', 'Quiz biến điệu'], numbers: ['numbers', '🔢 Luyện số đếm, tiền, đơn vị', 'Nghe – chọn, nhìn – nói'], time: ['numbers', '🕗 Luyện ngày tháng & giờ giấc', 'Nghe – chọn, nhìn – nói'] }[l.tool];
  return `<div class="scrim" data-act="closeSheet"><div class="sheet" data-stop role="dialog" aria-label="${esc(l.t)}">
    <div class="grip"></div>
    <div class="row"><span class="logo" style="background:${p.c};box-shadow:0 4px 0 color-mix(in srgb,${p.c} 65%,#000);font-size:26px">${l.ic}</span><div class="grow"><div class="eyebrow">Tuần ${l.id} · Giai đoạn ${p.id}</div><h2 class="h2">${esc(l.t)}</h2></div><button class="x" data-act="closeSheet" aria-label="Đóng">✕</button></div>
    <div class="tipbox">💡 ${esc(l.tip)}</div>
    <div class="vocab">${l.w.map(w => hzOn() ? `<span class="zh" title="${esc(w[1] + ' – ' + w[2])}">${esc(w[0])}</span>` : `<span class="py" title="${esc(w[2])}">${esc(w[1])}</span>`).join('')}</div>
    ${row('learn', '📖', `① Từ vựng & cụm từ (${l.w.length} từ${l.p ? ' · ' + l.p.length + ' cụm' : ''})`, 'Nghe, nhìn pinyin, nhắc lại to', s.learn)}
    ${row('quiz', '🎯', '② Luyện tai 10 câu', s.st ? `Kết quả tốt nhất: ${stars(s.st)}` : hzOn() ? 'Nghe – chọn, dịch, gõ pinyin, sắp xếp câu' : 'Nghe – chọn nghĩa, chọn cách nói, sắp xếp câu', s.quiz)}
    ${row('shadow', '🔊', '③ Nói theo câu ngắn', `${l.s.length + l.d.length} câu · nghe, nói theo, máy chấm phát âm`, s.shadow)}
    ${row('type', hzOn() ? '⌨️' : '🗣️', hzOn() ? `④ Gõ câu bằng bộ gõ Pinyin (${typeN} câu)` : `④ Tự nói câu (${typeN} câu)`, hzOn() ? 'Nhìn nghĩa tiếng Việt → gõ chữ Hán' : 'Nhìn nghĩa tiếng Việt → nói tiếng Trung', s.type)}
    ${row('dialog', '💬', '⑤ Hội thoại đơn giản', 'Nghe cả bài, rồi tự đóng vai', s.dialog)}
    ${l.sum ? row('sum', '📝', 'Tóm tắt 3 ý', 'Vấn đề – Nguyên nhân – Hướng xử lý', s.sum) : ''}
    ${tools ? `<button class="lessonrow" data-act="open" data-k="${tools[0]}" data-sub="${l.tool}"><span class="ic">🧰</span><span class="tx"><b>${tools[1]}</b><span class="tiny muted b">${tools[2]}</span></span><span class="faint b">›</span></button>` : ''}
    <button class="lessonrow" data-act="aiLesson" data-id="${l.id}"><span class="ic">🤖</span><span class="tx"><b>Tập nói với AI</b><span class="tiny muted b">Chép sẵn lời nhắc cho ChatGPT / Claude / Gemini</span></span><span class="faint b">›</span></button>
  </div></div>`;
}

/* ---------- ÔN TẬP ---------- */
function vReview() {
  const due = dueKeys(), all = Object.keys(S.srs).filter(k => WORDS[k]);
  const box = [0, 0, 0, 0, 0, 0, 0]; all.forEach(k => box[Math.min(6, S.srs[k].b || 0)]++);
  const done = LESSONS.filter(l => lessonDone(l.id) || (S.lessons[l.id] || {}).learn);
  return `${topbar('Ôn tập ngắt quãng')}
  <section class="card stack center">
    <div class="eyebrow">Thẻ đến hạn hôm nay</div>
    <div class="hz md num">${due.length}</div>
    <p class="tiny muted b">Tổng ${all.length} từ trong bộ thẻ. Thẻ nhớ tốt sẽ giãn dần: 1 → 2 → 4 → 7 → 15 → 30 → 60 ngày.</p>
    ${due.length ? `<button class="btn block" data-act="review">▶ Ôn ${Math.min(30, due.length)} thẻ</button>` : all.length ? `<div class="note">🎉 Hết thẻ đến hạn. Quay lại vào ngày mai nhé!</div><button class="btn block ghost" data-act="reviewAll">Ôn thêm 15 thẻ ngẫu nhiên</button>` : `<div class="note">Học xong phần "Học từ mới" của một bài, từ sẽ vào bộ thẻ ôn tập.</div>`}
  </section>
  ${all.length ? `<section class="card stack"><b class="h3">Mức độ ghi nhớ</b>
    <div class="week7" style="height:80px">${box.map((n, i) => `<div class="c"><i class="${i >= 4 ? 'ok' : i >= 2 ? 'part' : ''}" style="height:${Math.max(4, Math.round(n / Math.max(1, ...box) * 56))}px"></i><span>${n}</span></div>`).join('')}</div>
    <p class="tiny muted b center">Hộp 1 → 7 (trái: mới học, phải: nhớ lâu)</p></section>` : ''}
  <section class="stack"><b class="h3">Luyện tai & phản xạ</b>
    <button class="choice" data-act="open" data-k="pinyin" data-sub="pairs"><span class="ic">👂</span><span><b>Cặp âm dễ nhầm</b><span class="tiny muted b">mǎi / mài, tíng / tīng, shí / sì…</span></span></button>
    <button class="choice" data-act="open" data-k="numbers"><span class="ic">🔢</span><span><b>Nghe số, tiền, ngày giờ</b><span class="tiny muted b">Phản xạ con số khi nghe và nói</span></span></button>
    <button class="choice" data-act="open" data-k="glossary"><span class="ic">📚</span><span><b>Từ vựng (${Object.keys(WORDS).length} từ & cụm từ)</b><span class="tiny muted b">Tra nhanh, nghe phát âm, lọc theo giai đoạn</span></span></button>
  </section>
  ${done.length ? `<section class="stack"><b class="h3">Làm lại bài luyện tập</b>${done.map(l => `<button class="lessonrow" data-act="quiz" data-id="${l.id}"><span class="ic">${l.ic}</span><span class="tx"><b>Tuần ${l.id} · ${esc(l.t)}</b><span class="tiny muted b">${(S.lessons[l.id] || {}).st ? stars(S.lessons[l.id].st) : 'Chưa làm'}</span></span><span class="faint b">›</span></button>`).join('')}</section>` : ''}`;
}

/* ---------- PHÒNG HỌP ---------- */
function aiPrompt(l) {
  l = l || L(curLesson());
  const ph = PH(l.ph), all = lessonCards(l);
  const level = {
    1: 'Tôi mới bắt đầu. Chỉ dùng từ đơn và câu 3–6 chữ, nói chậm. Mỗi lượt chỉ 1 câu.',
    2: 'Tôi đã biết từ vựng cơ bản và cụm từ thông dụng. Dùng câu ngắn 4–8 chữ. Mỗi lượt 1 câu.',
    3: 'Tôi nói được câu ngắn. Hội thoại đơn giản, câu dưới 12 chữ, mỗi lượt 1–2 câu.',
    4: 'Tôi giao tiếp được hội thoại đơn giản. Câu tự nhiên nhưng vẫn ngắn, mỗi lượt 1–2 câu.',
  }[l.ph] || '';
  return `Bạn là gia sư tiếng Trung, giúp tôi luyện NGHE – NÓI để ứng tuyển vị trí từ Trưởng nhóm đến Trợ lý Giám đốc ở một công ty / nhà máy có sếp người Trung Quốc tại Việt Nam. Tôi đang học tuần ${l.id}/24 (giai đoạn: ${ph.name}).

Chủ đề hôm nay: ${l.t}.
Từ và cụm từ đã học: ${all.map(w => `${w[1]} (${w[2]})`).join(', ')}.

Quy tắc:
1. ${level}
2. Tôi chưa đọc chữ Hán: chỉ viết PINYIN có dấu thanh + nghĩa tiếng Việt trong ngoặc. Không viết chữ Hán.
3. Đóng vai người trong tình huống thường ngày ở công ty (đồng nghiệp, tổ trưởng, quản lý, sếp, khách), không phải cuộc họp. Hỏi những câu đơn giản để tôi trả lời.
4. Sau mỗi câu trả lời của tôi: khen điểm đúng, sửa lỗi (nhất là thanh điệu và trật tự từ), đưa câu đúng bằng pinyin, rồi hỏi tiếp.
5. Nếu tôi trả lời bằng tiếng Việt, chỉ tôi cách nói câu đó bằng pinyin và yêu cầu tôi nói lại.
6. Sau 8 lượt, tổng kết: điểm tốt, 3 lỗi hay gặp, 5 câu ngắn tôi nên nói thuộc lòng.

Bắt đầu bằng một câu chào và một câu hỏi thật đơn giản.`;
}
function vTalk() {
  const l = L(curLesson());
  return `${topbar('Tập nói')}
  <div class="say"><span class="boss">🙂</span><div class="bubble">${wordHtml('你好！今天怎么样？', 'Nǐ hǎo! Jīntiān zěnmeyàng?')}<br><span class="tiny vi">Chào bạn! Hôm nay thế nào?</span></div></div>
  <p class="tiny muted b">Tình huống thường ngày ở công ty, từ dễ đến khó: nghe câu hỏi, trả lời bằng giọng nói, rồi so với câu mẫu. Mỗi tình huống chỉ 3 lượt ngắn.</p>
  <section class="stack">${SCENES.map(sc => { const n = S.talks[sc.id] || 0, lock = !unlocked(sc.wk); return `<button class="scene ${lock ? 'locked' : ''}" data-act="scene" data-id="${sc.id}">
    <span class="hd"><span class="ic">${lock ? '🔒' : sc.ic}</span><span class="grow"><b>${esc(sc.t)}</b><span class="tiny muted b">Từ tuần ${sc.wk} · ${sc.turns.length} lượt nói</span></span>${n ? `<span class="pill jade">✓ ${n}</span>` : ''}</span>
    <span class="tiny muted b">${esc(sc.ctx)}</span></button>`; }).join('')}</section>
  <section class="card stack aibox">
    <div class="row"><span class="boss">🤖</span><div class="grow"><b class="h3">Tập nói với AI</b><p class="tiny muted b">Lời nhắc theo bài tuần ${l.id}: ${esc(l.t)}. AI chỉ dùng pinyin, câu ngắn đúng trình độ. Chép rồi dán vào ChatGPT, Claude hoặc Gemini.</p></div></div>
    <div class="aiprompt">${esc(aiPrompt(l))}</div>
    <button class="btn block" data-act="copyAi" data-id="${l.id}">📋 Chép lời nhắc</button>
    <div class="row wrap" style="justify-content:center">
      <a class="btn sm ghost" href="https://chatgpt.com/" target="_blank" rel="noopener" data-act="aiOpen">ChatGPT ↗</a>
      <a class="btn sm ghost" href="https://claude.ai/new" target="_blank" rel="noopener" data-act="aiOpen">Claude ↗</a>
      <a class="btn sm ghost" href="https://gemini.google.com/app" target="_blank" rel="noopener" data-act="aiOpen">Gemini ↗</a>
    </div>
    <p class="tiny muted b center">Bật chế độ trò chuyện bằng giọng nói của các app AI để luyện nghe – nói.</p>
  </section>`;
}

/* ---------- TÔI ---------- */
function badges() {
  const phaseDone = p => LESSONS.filter(l => l.ph === p).every(l => lessonDone(l.id));
  const talks = Object.values(S.talks).reduce((a, b) => a + b, 0);
  return [
    ['🎧', 'Tai thính', phaseDone(1)], ['🧩', 'Nói được câu ngắn', phaseDone(2)], ['💬', 'Hội thoại tự tin', phaseDone(3)],
    ['🎯', 'Sẵn sàng ứng tuyển', phaseDone(4)], ['🔥', '7 ngày liên tục', (S.best || 0) >= 7], ['🏆', '30 ngày liên tục', (S.best || 0) >= 30],
    ['📚', '100 từ', Object.keys(S.srs).length >= 100], ['🗣️', '5 lần tập nói', talks >= 5], ['✍️', '50 câu tự đặt', S.notes.length >= 50],
  ];
}
function vMe() {
  const st = S.set, p = S.profile, voices = ZH.voiceList();
  const learned = Object.keys(S.srs).length, done = LESSONS.filter(l => lessonDone(l.id)).length;
  const sw = (k, on, t, sub) => `<label class="setrow"><span class="tx">${t}${sub ? `<small>${sub}</small>` : ''}</span><span class="switch"><input type="checkbox" data-set="${k}" ${on ? 'checked' : ''}><span></span></span></label>`;
  return `${topbar('Hồ sơ của tôi')}
  <section class="card row">${avatar()}<div class="grow"><b class="h3">${esc(p.name || 'Bạn')}</b><div class="tiny muted b">${ME ? `☁️ ${esc(ME.email || 'Tài khoản Google')} · ${UI.syncErr ? esc(UI.syncErr) : 'Đã đồng bộ đám mây'}` : '📱 Đang lưu trên máy này'}</div></div></section>
  ${!ME && CLOUD ? `<section class="card stack"><b class="h3">Đồng bộ đám mây</b><p class="tiny muted b">Đăng nhập để lưu tiến độ lên Firebase, học trên nhiều thiết bị. Dữ liệu trên máy này sẽ được đưa lên tài khoản.</p>${googleBtn()}<button class="btn block ghost" data-act="authMode" data-m="login">✉️ Đăng nhập bằng email</button></section>` : ''}
  <div class="statgrid four">
    <div class="stat"><b>${done}/24</b><span>Bài hoàn thành</span></div><div class="stat"><b>${learned}</b><span>Từ đã học</span></div>
    <div class="stat"><b>${fmtN(totalMin())}</b><span>Phút đã học</span></div><div class="stat"><b>${S.best || 0}</b><span>Chuỗi ngày dài nhất</span></div>
  </div>
  <section class="stack"><b class="h3">Huy hiệu</b><div class="badges">${badges().map(([i, t, on]) => `<div class="badge ${on ? '' : 'off'}"><span class="bi">${i}</span>${t}</div>`).join('')}</div></section>
  <section class="card"><b class="h3">Lộ trình & lịch học</b>
    <div class="setrow"><span class="tx">Tên hiển thị</span><input class="input" id="s-name" data-prof="name" value="${esc(p.name)}" style="max-width:180px"></div>
    <div class="setrow"><span class="tx">Ngày bắt đầu<small>Đang ở tuần ${curWeek()}/24</small></span><input class="input" type="date" data-prof="start" value="${esc(p.start)}"></div>
    <div class="setrow"><span class="tx">☀️ Giờ học sáng</span><input class="input" type="time" data-prof="morning" value="${esc(p.morning)}"></div>
    <div class="setrow"><span class="tx">🌙 Giờ học tối</span><input class="input" type="time" data-prof="evening" value="${esc(p.evening)}"></div>
    <div class="setrow"><span class="tx">Mục tiêu mỗi ngày</span><select class="input" data-prof="goal">${[30, 40, 50, 60, 90].map(n => `<option value="${n}" ${+p.goal === n ? 'selected' : ''}>${n} phút</option>`).join('')}</select></div>
    <button class="btn block ghost sm" data-act="ics" style="margin-top:12px">📅 Thêm lịch nhắc học vào điện thoại</button>
  </section>
  <section class="card"><b class="h3">Phát âm & hiển thị</b>
    <div class="setrow"><span class="tx">Tốc độ đọc<small>${Math.round(st.rate * 100)}%</small></span><input type="range" min="0.5" max="1.1" step="0.05" value="${st.rate}" data-setv="rate" style="width:140px"> ${spk('你好，我是助理。', 'sm', '▶ Thử')}</div>
    ${voices.length > 1 ? `<div class="setrow"><span class="tx">Giọng đọc</span><select class="input" data-setv="voice" style="max-width:200px"><option value="">Tự chọn</option>${voices.map(v => `<option value="${esc(v.id)}" ${st.voice === v.id ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select></div>` : ''}
    ${!ZH.ttsOk() || !voices.length ? `<p class="note warn" style="margin-top:8px">Thiết bị chưa có giọng đọc tiếng Trung. Android: Cài đặt → Ngôn ngữ → Chuyển văn bản thành giọng nói → Google → cài "Tiếng Trung (Giản thể)". iPhone: Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói → Tiếng Trung.</p>` : ''}
    ${sw('hanzi', st.hanzi, 'Hiện chữ Hán', 'Giai đoạn đầu nên tắt: chỉ học nghe – nói bằng pinyin. Bật khi đã có phản xạ nghe nói.')}
    ${st.hanzi ? sw('showPy', st.showPy, 'Hiện pinyin dưới chữ Hán', 'Tắt để luyện đọc chữ Hán') : ''}
    ${sw('unlockAll', st.unlockAll, 'Mở khóa toàn bộ bài', 'Học vượt tuần lộ trình')}
    <div class="setrow"><span class="tx">Giao diện</span><select class="input" data-setv="theme">${[['auto', 'Tự động'], ['light', 'Sáng'], ['dark', 'Tối']].map(([k, t]) => `<option value="${k}" ${st.theme === k ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
  </section>
  <section class="card stack"><b class="h3">Sao lưu dữ liệu</b>
    <p class="tiny muted b">${ME ? 'Dữ liệu đã tự lưu trên đám mây. Bạn vẫn có thể tải bản sao lưu để giữ riêng.' : 'Dữ liệu chỉ nằm trong trình duyệt máy này. Nên tải file sao lưu định kỳ.'}</p>
    <div class="row"><button class="btn sm ghost grow" data-act="backup">⬇️ Tải file sao lưu</button><label class="btn sm ghost grow" style="cursor:pointer">⬆️ Khôi phục<input type="file" accept="application/json,.json" data-act="restore" hidden></label></div>
  </section>
  ${ME ? `<button class="btn block ghost" data-act="signOut">Đăng xuất</button>` : `<button class="btn block ghost" data-act="leaveGuest">Thoát chế độ khách</button>`}
  <p class="foot"><a class="link" href="../">Giới thiệu ZhùLǐ</a> · <button class="link" data-act="reset">Xóa dữ liệu học</button></p>`;
}

/* ================= các hoạt động học (play) ================= */
function startPlay(p) { UI.sheet = null; UI.play = p; UI.view = 'play'; ZH.stop(); render(); window.scrollTo(0, 0); autoSpeak(); }
function endPlay() { ZH.stop(); UI.play = null; UI.view = 'main'; if (remoteWaiting) { applyRemote(remoteWaiting); remoteWaiting = null; } render(); window.scrollTo(0, 0); }
function autoSpeak() {
  const p = UI.play; if (!p) return;
  setTimeout(() => {
    if (UI.play !== p) return;
    if (p.kind === 'learn') say(p.cards[p.i][0]);
    else if (p.kind === 'review' && !p.flip) say(p.cards[p.i]);
    else if (p.kind === 'quiz') { const q = p.qs[p.i]; if (q && q.say && !p.ans) say(q.say); }
    else if (p.kind === 'shadow') say(plain(p.items[p.i][0]));
    else if (p.kind === 'scene' && p.stage === 'ask') say(SC(p.sid).turns[p.i].q[0]);
    else if (p.kind === 'num' && p.mode === 'listen' && !p.ans) say(p.item.zh);
    else if (p.kind === 'pairq' && !p.ans) say(p.q.hz);
  }, 250);
}
const SC = id => SCENES.find(s => s.id === id);
const ptop = (pct, title) => `<div class="ptop"><button class="x" data-act="quit" aria-label="Thoát">✕</button>${pct != null ? `<div class="prog"><i style="width:${Math.round(pct * 100)}%"></i></div>` : `<div class="ptitle">${esc(title || '')}</div>`}</div>`;
const pyShow = () => UI.play.py ?? S.set.showPy;

function vPlay() {
  const p = UI.play;
  return `<div class="player">${({ learn: pLearn, quiz: pQuiz, result: pResult, shadow: pShadow, type: pType, dialog: pDialog, sum: pSum, review: pReview, scene: pScene, pinyin: pPinyin, pairq: pPinyin, sandhiq: pPinyin, num: pNum, glossary: pGlossary, journal: pJournal }[p.kind] || (() => ''))()}</div>`;
}

/* ---------- học từ (thẻ) ---------- */
function pLearn() {
  const p = UI.play, [hz, py, vi] = p.cards[p.i], l = L(p.lid), isPhrase = p.i >= l.w.length;
  const ex = l.s.concat(l.d.map(d => d.slice(1))).find(s => plain(s[0]).includes(hz));
  return `${ptop((p.i + 1) / p.cards.length)}
  <div class="eyebrow center">${isPhrase ? `Cụm từ ${p.i - l.w.length + 1}/${p.cards.length - l.w.length}` : `Từ ${p.i + 1}/${l.w.length}`} · Tuần ${l.id}</div>
  <section class="card flash">
    ${hzOn() ? `<div class="hz zh">${esc(hz)}</div><div class="word-py">${esc(py)}</div>` : `<div class="hz py-big">${esc(py)}</div>`}
    <div class="mean">${esc(vi)}</div>
    <div class="ctrls">${spk(hz, '', '🔊 Nghe')} ${spk(hz, 'slow', '🐢 Chậm').replace('data-act="say"', 'data-act="saySlow"')}</div>
  </section>
  ${ex ? `<section class="card stack" style="gap:4px"><span class="eyebrow">Câu ví dụ</span><div class="row">${hzOn() ? `<span class="zh grow" style="font-size:20px">${esc(plain(ex[0]))}</span>` : `<span class="py grow" style="font-size:18px;font-weight:700">${esc(ex[1])}</span>`}${spk(plain(ex[0]))}</div>${hzOn() ? `<span class="py tiny">${esc(ex[1])}</span>` : ''}<span class="vi tiny">${esc(ex[2])}</span></section>` : ''}
  <p class="tiny muted b center">Nghe → nhắc lại to 2–3 lần → chú ý thanh điệu trên pinyin.</p>
  <div class="feedback"><div class="in"><div class="row">
    <button class="btn ghost" data-act="lprev" ${p.i ? '' : 'disabled'}>←</button>
    <button class="btn block" data-act="lnext">${p.i + 1 < p.cards.length ? (p.i + 1 >= l.w.length ? 'Cụm từ tiếp →' : 'Từ tiếp theo →') : 'Hoàn thành ✓'}</button></div></div></div>`;
}

/* ---------- luyện tập (quiz) ---------- */
function makeQuiz(l) {
  const ws = shuffle(l.w), qs = [], H = hzOn();
  const opts = (w, key) => shuffle([w, ...shuffle(l.w.filter(x => x[0] !== w[0] && x[key] !== w[key])).slice(0, 3)]);
  let i = 0; const nx = () => ws[(i++) % ws.length];
  for (let k = 0; k < 3; k++) { const w = nx(); qs.push({ t: 'zh2vi', w, o: opts(w, 2), say: w[0] }); }
  for (let k = 0; k < 2; k++) { const w = nx(); qs.push({ t: 'vi2zh', w, o: opts(w, H ? 1 : 0) }); }
  const listenN = l.tool === 'tones' || l.tool === 'sandhi' ? 1 : 2;
  for (let k = 0; k < listenN; k++) { const w = nx(); qs.push({ t: 'listen', w, o: opts(w, H ? 1 : 0), say: w[0] }); }
  if (listenN === 1) { const pr = pick(PAIRS), a = Math.random() < .5; qs.push({ t: 'pair', pr, a, say: a ? pr[0] : pr[3] }); }
  { const w = nx(); qs.push(H ? { t: 'py', w } : { t: 'listen', w, o: opts(w, 1), say: w[0] }); }
  shuffle(l.s).slice(0, 2).forEach(s => { const tk = H ? stripEnd(s[0]).split(' ') : stripEnd(s[1]).replace(/[,，]/g, '').split(/\s+/); let sh = shuffle(tk), g = 0; if (tk.length > 1) while (sh.join('') === tk.join('') && g++ < 20) sh = shuffle(tk); qs.push({ t: 'order', s, tk, sh, pick: [] }); });
  return shuffle(qs.slice(0, -2)).concat(qs.slice(-2)); // câu sắp xếp để cuối
}
function pQuiz() {
  const p = UI.play, q = p.qs[p.i], a = p.ans;
  let body = '';
  const optBtn = (o, i, lbl) => { const cls = a ? (o === q.w ? 'ok' : (p.picked === i ? 'no' : '')) : ''; return `<button class="opt ${cls}" data-act="qpick" data-i="${i}" ${a ? 'disabled' : ''}>${lbl}</button>`; };
  const H = hzOn();
  // một lựa chọn: chế độ chữ Hán → chữ (+pinyin khi đã trả lời); chế độ pinyin → pinyin (+nghĩa khi đã trả lời)
  const optLbl = o => H ? `<span class="zh">${esc(o[0])}</span>${a ? `<span class="tiny muted">${esc(o[1])}</span>` : ''}` : `<span class="py" style="font-size:20px">${esc(o[1])}</span>${a ? `<span class="tiny muted">${esc(o[2])}</span>` : ''}`;
  if (q.t === 'zh2vi') body = `<p class="qtitle">${H ? 'Từ này nghĩa là gì?' : 'Nghe – từ này nghĩa là gì?'}</p><section class="card flash" style="padding:18px">${H ? `<div class="hz md zh">${esc(q.w[0])}</div>${pyShow() || a ? `<div class="py">${esc(q.w[1])}</div>` : ''}` : `<div class="hz md py-big">${esc(q.w[1])}</div>`}${spk(q.w[0], 'sm', '🔊 Nghe')}</section><div class="opts one">${q.o.map((o, i) => optBtn(o, i, esc(o[2]))).join('')}</div>`;
  else if (q.t === 'vi2zh') body = `<p class="qtitle">${H ? 'Chọn chữ Hán cho' : 'Nói thế nào cho'}: <span class="py">“${esc(q.w[2])}”</span></p><div class="opts">${q.o.map((o, i) => optBtn(o, i, optLbl(o))).join('')}</div>`;
  else if (q.t === 'listen') body = `<p class="qtitle">Nghe và chọn từ đúng</p><div class="center">${spk(q.w[0], 'round', '🔊')}</div><div class="opts">${q.o.map((o, i) => optBtn(o, i, optLbl(o))).join('')}</div>`;
  else if (q.t === 'pair') { const pr = q.pr, right = q.a ? 0 : 1; body = `<p class="qtitle">Nghe kỹ thanh điệu: từ nào được đọc?</p><div class="center">${spk(q.say, 'round', '🔊')}</div><div class="opts">${[0, 1].map(k => `<button class="opt ${a ? (k === right ? 'ok' : p.picked === k ? 'no' : '') : ''}" data-act="qpick" data-i="${k}" ${a ? 'disabled' : ''}>${H ? `<span class="zh">${esc(pr[k * 3])}</span>` : ''}<span class="py" ${H ? '' : 'style="font-size:24px"'}>${esc(pr[k * 3 + 1])}</span><span class="tiny muted">${esc(pr[k * 3 + 2])}</span></button>`).join('')}</div>`; }
  else if (q.t === 'py') body = `<p class="qtitle">Gõ pinyin của từ này</p><section class="card flash" style="padding:18px"><div class="hz md zh">${esc(q.w[0])}</div><div class="mean">${esc(q.w[2])}</div>${spk(q.w[0], 'sm', '🔊 Nghe')}</section>
    <form data-form="qpy" class="stack"><input class="input" id="q-py" name="py" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="VD: an1 pai2  hoặc  ānpái" ${a ? 'disabled' : ''} value="${esc(p.typed || '')}">
    <p class="tiny muted b">Gõ số thanh sau mỗi âm tiết (1–4), ü gõ là v. Không gõ thanh vẫn được tính đúng âm.</p>${a ? '' : '<button class="btn block" type="submit">Kiểm tra</button>'}</form>`;
  else if (q.t === 'order') body = `<p class="qtitle">Sắp xếp thành câu đúng</p><p class="vi">“${esc(q.s[2])}”</p>
    <div class="tray ${a ? (a === 'ok' ? 'ok' : 'no') : ''}">${q.pick.map((ti, k) => `<button class="tile" data-act="qunpick" data-k="${k}" ${a ? 'disabled' : ''}>${esc(q.sh[ti])}</button>`).join('') || '<span class="tiny faint b" style="padding:0 6px">Chạm vào các ô bên dưới theo đúng thứ tự</span>'}</div>
    <div class="tiles">${q.sh.map((t, ti) => `<button class="tile ${q.pick.includes(ti) ? 'used' : ''}" data-act="qtile" data-i="${ti}" ${a ? 'disabled' : ''}>${esc(t)}</button>`).join('')}</div>
    ${!a && q.pick.length === q.sh.length ? '<button class="btn block" data-act="qorder">Kiểm tra</button>' : ''}`;
  let fb = '';
  if (a) {
    const cls = a === 'ok' ? 'ok' : a === 'warn' ? 'warn' : 'no';
    const head = { ok: '✅ Chính xác!', warn: '⚠️ Đúng âm — nhớ thanh điệu!', no: '❌ Chưa đúng' }[a];
    let ans = '';
    if (q.w) ans = `${wordHtml(q.w[0], q.w[1], 20)} · <span class="vi">${esc(q.w[2])}</span>`;
    if (q.t === 'pair') { const k = q.a ? 0 : 1; ans = `${wordHtml(q.pr[k * 3], q.pr[k * 3 + 1], 20)} · <span class="vi">${esc(q.pr[k * 3 + 2])}</span>`; }
    if (q.t === 'order') ans = H ? `<span class="zh" style="font-size:19px">${esc(plain(q.s[0]))}</span><br><span class="py tiny">${esc(q.s[1])}</span>` : `<span class="py" style="font-size:18px">${esc(q.s[1])}</span>`;
    fb = `<div class="feedback ${cls}"><div class="in"><div class="msg"><div class="grow"><b>${head}</b><div class="tiny">${ans}</div></div>${spk(q.t === 'order' ? plain(q.s[0]) : q.t === 'pair' ? q.say : q.w[0])}</div><button class="btn block ${cls === 'no' ? '' : 'jade'}" data-act="qnext">Tiếp tục</button></div></div>`;
  }
  return `${ptop(p.i / p.qs.length)}${body}${fb}`;
}
function quizAnswer(ok, warn) {
  const p = UI.play; p.ans = ok ? (warn ? 'warn' : 'ok') : 'no';
  if (ok) p.ok++; else p.wrong.push(p.qs[p.i]);
  render();
  if (ok) { const q = p.qs[p.i]; if (q.t === 'order') say(plain(q.s[0])); }
}
function pResult() {
  const p = UI.play, l = L(p.lid);
  return `<section class="result">
    <div class="stars3">${[1, 2, 3].map(n => `<span class="${n <= p.stars ? '' : 'off'}">⭐</span>`).join('')}</div>
    <h1 class="h1">${p.stars === 3 ? 'Xuất sắc!' : p.stars === 2 ? 'Làm tốt lắm!' : 'Cố lên chút nữa!'}</h1>
    <p class="muted b">Tuần ${l.id} · ${esc(l.t)}</p>
    <div class="statgrid"><div class="stat"><b>${p.ok}/${p.n}</b><span>Câu đúng</span></div><div class="stat"><b>+${p.xp}</b><span>Điểm ⭐</span></div><div class="stat"><b>${Math.round(p.ok / p.n * 100)}%</b><span>Chính xác</span></div></div>
    ${p.wrong.length ? `<section class="card stack" style="width:100%;text-align:left"><b class="h3">Cần xem lại</b><div class="list">${p.wrong.filter(q => q.w).map(q => `<div class="li">${hzOn() ? `<span class="zh">${esc(q.w[0])}</span>` : ''}<div class="tx"><span class="py ${hzOn() ? 'tiny' : ''}">${esc(q.w[1])}</span> · <span class="vi tiny">${esc(q.w[2])}</span></div>${spk(q.w[0])}</div>`).join('') || '<p class="tiny muted b">Các câu sắp xếp / nghe thanh điệu — làm lại để nhớ.</p>'}</div></section>` : ''}
    <button class="btn block" data-act="afterQuiz">Tiếp tục: Nói theo câu ngắn →</button>
    <button class="btn block ghost" data-act="quiz" data-id="${l.id}">Làm lại</button>
    <button class="btn block ghost" data-act="quit">Về trang chính</button>
  </section>`;
}

/* ---------- shadowing ---------- */
function pShadow() {
  const p = UI.play, it = p.items[p.i], text = plain(it[0]), H = hzOn();
  const sr = p.sr, showTxt = !p.hide || p.reveal;
  const main = H ? `<div class="sentence ${p.hide && !p.reveal && !sr ? 'blur' : ''}" data-act="shReveal">${srHz(text, p)}</div>
    ${showTxt || sr ? `<div class="py">${srPy(it[1], text, p)}</div><div class="vi">${esc(it[2])}</div>` : '<p class="tiny muted b">Chỉ nghe — chạm vào để hiện chữ</p>'}`
    : `<div class="sentence py-sent ${p.hide && !p.reveal && !sr ? 'blur' : ''}" data-act="shReveal">${srPy(it[1], text, p)}</div>
    ${showTxt || sr ? `<div class="vi">${esc(it[2])}</div>` : '<p class="tiny muted b">Chỉ nghe — chạm vào để hiện pinyin</p>'}`;
  return `${ptop((p.i + 1) / p.items.length)}
  <div class="row between"><span class="eyebrow">Nói theo ${p.i + 1}/${p.items.length}${it[3] ? ' · ' + esc(it[3]) : ''}</span>
    <span class="row" style="gap:6px"><button class="chip ${p.hide ? 'on' : ''}" data-act="shHide" style="min-height:34px">${p.hide ? '🙈 Đang ẩn chữ' : '👁️ Ẩn chữ'}</button></span></div>
  <section class="card flash" style="gap:10px">${main}</section>
  <div class="ctrls">${spk(text, '', '▶ Nghe')}${spk(text, 'slow', '🐢 Chậm').replace('data-act="say"', 'data-act="saySlow"')}<button class="speak" data-act="rep3" data-t="${esc(text)}" style="background:var(--jade);box-shadow:0 4px 0 color-mix(in srgb,var(--jade) 60%,#000)">🔁 ×3</button>
  ${micBtn(p, 'mic', 'Đọc & chấm', text)}</div>
  ${micPanel(p)}
  ${sr ? scoreCard(sr) : ''}
  <p class="tiny muted b center">Nghe mẫu → chạm 🎤 rồi nói to → <b>chạm lại nút khi nói xong</b> để chấm điểm. Âm đúng chuyển xanh, đúng âm nhưng lệch thanh điệu tô vàng.</p>
  <div class="feedback"><div class="in"><div class="row"><button class="btn ghost" data-act="shPrev" ${p.i ? '' : 'disabled'}>←</button><button class="btn block" data-act="shNext">${p.i + 1 < p.items.length ? 'Câu tiếp →' : 'Hoàn thành ✓'}</button></div></div></div>`;
}
// thẻ kết quả chấm phát âm (dùng chung cho Nói theo / Tự nói câu)
function scoreCard(sr) {
  const m = sr.m, ok = m.hit.filter(Boolean).length, tn = m.tone.filter(Boolean).length;
  return `<div class="card center stack" style="gap:4px"><span class="score" style="font-size:30px;color:${m.score >= .8 ? 'var(--jade)' : m.score >= .5 ? 'var(--gold)' : 'var(--wrong)'}">${Math.round(m.score * 100)}% chính xác</span>
    <span class="tiny muted b">Đúng ${ok}/${m.chars.length} âm${tn ? ` (${tn} âm lệch thanh điệu)` : ''} · máy nghe được: ${heardHtml(sr.heard)}</span>
    <span class="tiny muted b">${m.score >= .8 ? (tn ? 'Tốt lắm! Chú ý thêm thanh điệu ở chỗ tô vàng.' : 'Tốt lắm! Sang câu tiếp hoặc nói lại cho trôi chảy hơn.') : 'Chỗ màu đỏ là âm máy chưa nghe ra — nghe mẫu rồi nói lại chậm, rõ.'}</span></div>`;
}
const diffHtml = m => hzOn() || !m.syl ? `<span class="diff">${m.chars.map((c, i) => `<span class="${m.hit[i] ? 'hit' : 'miss'}">${esc(c)}</span>`).join('')}</span>`
  : `<span class="diff py">${m.chars.map((c, i) => `<span class="${m.hit[i] ? (m.tone[i] ? 'hit tone' : 'hit') : 'miss'}">${esc(ZH.toPy(c))}</span>`).join(' ')}</span>`;

/* ---------- micro: nghe liên tục, chạm lại khi đọc xong ---------- */
// trạng thái chữ i: kết quả cuối (hit/miss) hoặc đang nghe (chỉ tô xanh chữ đã đúng)
function srMarks(text, p) {
  if (p.sr && p.sr.m) return { m: p.sr.m, fin: true };
  if (p.listening && p.live) return { m: ZH.match(p.live, text, p.curPy), fin: false };
  return null;
}
const markCls = (st, i) => !st ? '' : st.m.hit[i] ? (st.m.tone && st.m.tone[i] ? 'hit tone' : 'hit') : st.fin ? 'miss' : '';
// chữ Hán: mỗi chữ (trừ dấu câu) một span đánh số theo ZH.clean
function srHz(text, p) {
  const st = srMarks(text, p); let ci = 0;
  return `<span class="diff" id="sr-hz">${[...text].map(ch => ZH.clean(ch) ? `<span data-ci="${ci}" class="${markCls(st, ci++)}">${esc(ch)}</span>` : esc(ch)).join('')}</span>`;
}
// pinyin: mỗi âm tiết ứng với một chữ Hán
function pyMap(py, text) {
  const parts = ZH.pySyllables(py), n = [...ZH.clean(text)].length, k = parts.filter(x => x.syl).length;
  let j = 0;
  return parts.map(x => x.syl ? { t: x.t, ci: k === n ? j++ : Math.min(n - 1, Math.floor(j++ * n / k)) } : { t: x.t });
}
function srPy(py, text, p) {
  const st = srMarks(text, p);
  return `<span class="diff" id="sr-py">${pyMap(py, text).map(x => x.ci == null ? esc(x.t) : `<span data-ci="${x.ci}" class="${markCls(st, x.ci)}">${esc(x.t)}</span>`).join('')}</span>`;
}
const MICLBL = { starting: '⏳ Đang mở micro…', listening: '🎤 Đang nghe… chạm khi đọc xong', speech: '🎙️ Đang nghe… chạm khi đọc xong', stopping: '⏳ Đang chấm điểm…' };
const micBtn = (p, act, label, t) => `<button type="button" class="speak mic ${p.listening ? 'on' : ''}" id="mic-btn" data-act="${act}"${t ? ` data-t="${esc(t)}"` : ''}>${p.listening ? MICLBL[p.listening] || MICLBL.listening : '🎤 ' + label}</button>`;
function micPanel(p) {
  if (p.listening) return `<p class="center tiny muted b" id="mic-live">${p.live ? `Máy đang nghe: <span class="zh">${esc(p.live)}</span>` : p.listening === 'starting' ? 'Đang mở micro…' : 'Hãy đọc to câu trên. Đọc xong thì chạm nút 🎤 một lần nữa.'}</p>`;
  if (p.micErr) {
    const t = UI.micTest;
    return `<div class="note warn stack" style="gap:6px"><b>⚠️ ${esc(ZH.srErrText(p.micErr))}</b>
      ${['no-speech', 'empty', 'audio-capture', 'network', 'err'].includes(p.micErr) ? `<button class="btn sm ghost" data-act="micTest" ${t && t.run ? 'disabled' : ''}>🔧 Kiểm tra micro (3 giây)</button>` : ''}
      ${t ? `<div class="micmeter"><i id="mic-lvl" style="width:${Math.round((t.lvl || 0) * 100)}%"></i></div><span class="tiny b">${esc(t.msg || 'Hãy nói to vài tiếng…')}</span>` : ''}</div>`;
  }
  return '';
}
// cập nhật tại chỗ khi đang nghe (không vẽ lại cả trang để nút không bị thay giữa lúc chạm)
function micLive(p, text) {
  const btn = document.getElementById('mic-btn'); if (btn) { btn.textContent = MICLBL[p.listening] || MICLBL.listening; btn.classList.add('on'); }
  const live = document.getElementById('mic-live'); if (live) live.innerHTML = p.live ? `Máy đang nghe: <span class="zh">${esc(p.live)}</span>` : p.listening === 'starting' ? 'Đang mở micro…' : 'Hãy đọc to câu trên. Đọc xong thì chạm nút 🎤 một lần nữa.';
  if (!text) return;
  const st = srMarks(text, p);
  document.querySelectorAll('#sr-hz [data-ci], #sr-py [data-ci]').forEach(el => { el.className = markCls(st, +el.dataset.ci); });
}
/* bắt đầu nghe; chạm lần nữa = đã đọc xong → dừng và chấm. onDone(alts) nhận các phương án văn bản. */
function micToggle(text, onDone) {
  const p = UI.play; if (!p) return;
  if (p.mic) { p.mic.stop(); return; }
  if (p.listening) return;
  UI.micTest = null;
  p.sr = null; p.micErr = null; p.live = ''; p.listening = 'starting';
  if (!ZH.srOk()) { p.listening = false; p.micErr = 'nosr'; render(); return; }
  render();
  const s = ZH.listenSession({ onUpdate(t, state) { if (UI.play !== p || !p.mic) return; p.live = t; p.listening = state; micLive(p, text); } });
  p.mic = s;
  s.done.then(r => { if (UI.play === p) onDone(r.alts); })
    .catch(e => { if (UI.play === p && e.message !== 'aborted') p.micErr = e.message || 'err'; })
    .finally(() => { if (p.mic === s) p.mic = null; if (UI.play === p) { p.listening = false; p.live = ''; render(); } });
}
// chọn phương án máy nghe khớp nhất; so theo âm (pinyin), bỏ dấu câu, không trừ điểm khi máy lặp chữ
const bestMatch = (alts, text, py) => alts.map(h => ({ heard: h, m: ZH.match(h, text, py) })).sort((a, b) => b.m.score - a.m.score)[0];
function doMic(text) {
  const p = UI.play, it = p.items && p.items[p.i], py = it ? it[1] : '';
  p.curPy = py;
  micToggle(text, alts => { UI.play.sr = bestMatch(alts, text, py); });
}

/* ---------- gõ câu ---------- */
// chế độ pinyin: nhìn nghĩa tiếng Việt → tự nói câu tiếng Trung, máy chấm theo âm
function pSayIt() {
  const p = UI.play, it = p.items[p.i], text = plain(it[0]), sr = p.sr;
  return `${ptop((p.i + (sr ? 1 : 0)) / p.items.length)}
  <div class="eyebrow">Tự nói câu ${p.i + 1}/${p.items.length}</div>
  <section class="card stack"><span class="tiny muted b">Nói câu này bằng tiếng Trung:</span><p class="qtitle">“${esc(it[2])}”</p>
    ${p.hint || sr ? `<div class="sentence py-sent" style="text-align:left;font-size:20px">${srPy(it[1], text, p)}</div>` : `<button class="link tiny" data-act="tyHint" style="align-self:flex-start">💡 Quên? Xem gợi ý pinyin</button>`}
  </section>
  <div class="ctrls">${micBtn(p, 'sayMic', 'Nói & chấm', text)}${sr || p.hint ? spk(text, '', '▶ Nghe mẫu') : ''}</div>
  ${micPanel(p)}
  ${sr ? scoreCard(sr) : '<p class="tiny muted b center">Tự nghĩ câu trong đầu → chạm 🎤 → nói to → chạm lại khi nói xong.</p>'}
  ${sr ? `<div class="feedback ${sr.m.score >= .8 ? 'ok' : 'warn'}"><div class="in"><button class="btn block ${sr.m.score >= .8 ? 'jade' : ''}" data-act="tyNext">${p.i + 1 < p.items.length ? 'Câu tiếp →' : 'Hoàn thành ✓'}</button>${sr.m.score < .8 ? '<button class="btn block ghost sm" data-act="tyRetry">Nói lại câu này</button>' : ''}</div></div>` : ''}`;
}
function pType() {
  if (!hzOn()) return pSayIt();
  const p = UI.play, it = p.items[p.i], r = p.res;
  return `${ptop((p.i + (r ? 1 : 0)) / p.items.length)}
  <div class="eyebrow">Gõ câu ${p.i + 1}/${p.items.length} · dùng bộ gõ Pinyin</div>
  <section class="card stack"><p class="qtitle">“${esc(it[2])}”</p>
    ${p.hint || r ? `<p class="py">${esc(it[1])}</p>` : `<button class="link tiny" data-act="tyHint" style="align-self:flex-start">💡 Xem gợi ý pinyin</button>`}
  </section>
  <form data-form="type" class="stack"><textarea class="input zh" id="ty-in" name="t" lang="zh-CN" rows="2" placeholder="Gõ chữ Hán ở đây…" ${r ? 'disabled' : ''}>${esc(p.input || '')}</textarea>
  ${r ? '' : '<button class="btn block" type="submit">Kiểm tra</button>'}</form>
  ${r ? `<section class="card stack center"><span class="score" style="color:${r.score >= .85 ? 'var(--jade)' : r.score >= .5 ? 'var(--gold)' : 'var(--wrong)'}">${Math.round(r.score * 100)}% chính xác</span><div class="sentence" style="font-size:24px">${diffHtml(r)}</div><div class="row" style="justify-content:center">${spk(plain(it[0]), 'sm', '🔊 Nghe câu đúng')}</div><p class="tiny muted b">Chữ đỏ là chữ thiếu hoặc sai. Bộ gõ hay chọn nhầm chữ cùng âm — nhìn kỹ trước khi chọn.</p></section>` : ''}
  ${p.i === 0 && !r ? `<details class="note"><summary class="b">⌨️ Chưa có bàn phím tiếng Trung?</summary><p style="margin-top:8px">• <b>Android (Gboard)</b>: Cài đặt Gboard → Ngôn ngữ → Thêm bàn phím → Tiếng Trung (Giản thể) → Pinyin.<br>• <b>iPhone</b>: Cài đặt → Cài đặt chung → Bàn phím → Thêm bàn phím mới → Tiếng Trung giản thể → Bính âm – QWERTY.<br>• <b>Windows</b>: Settings → Time & Language → Language → Add a language → 中文(简体) → Microsoft Pinyin. Chuyển bàn phím bằng Win + Space.<br>• <b>macOS</b>: System Settings → Keyboard → Input Sources → + → Chinese, Simplified → Pinyin – Simplified.<br>Gõ pinyin không dấu (vd: <b>anpai</b>) rồi chọn chữ 安排.</p></details>` : ''}
  ${r ? `<div class="feedback ${r.score >= .85 ? 'ok' : 'warn'}"><div class="in"><button class="btn block ${r.score >= .85 ? 'jade' : ''}" data-act="tyNext">${p.i + 1 < p.items.length ? 'Câu tiếp →' : 'Hoàn thành ✓'}</button>${r.score < .85 ? '<button class="btn block ghost sm" data-act="tyRetry">Gõ lại câu này</button>' : ''}</div></div>` : ''}`;
}

/* ---------- hội thoại ---------- */
const ME_ROLE = 'Bạn'; // vai của người học trong hội thoại
const ICON = { 'Bạn': '🙋', 'Sếp': '👨‍💼', 'Giám đốc': '👨‍💼', 'Quản lý': '🧑‍💼', 'Tổ trưởng': '👷', 'Đồng nghiệp': '🧑', 'Công nhân': '👷', 'Khách': '🧳', 'Lễ tân': '💁', 'Nhân sự': '🧑‍💼', 'Người phỏng vấn': '🧑‍💼', 'Bảo vệ': '💂', 'Thư ký': '👩‍💼' };
function pDialog() {
  const p = UI.play, l = L(p.lid);
  return `${ptop(null, `Hội thoại · Tuần ${l.id}`)}
  <h1 class="h2">${esc(l.t)}</h1>
  <div class="row wrap"><button class="btn sm sky" data-act="dlgPlay">${p.playing ? '⏹ Dừng' : '▶ Phát cả bài'}</button>
    <button class="chip ${p.role ? 'on' : ''}" data-act="dlgRole">🎭 Tôi tự nói vai "Bạn"</button>
    ${hzOn() ? `<button class="chip ${pyShow() ? 'on' : ''}" data-act="togglePy" style="--c:var(--sky)">Pinyin</button>` : ''}</div>
  ${p.role ? '<p class="note">Câu của bạn bị ẩn: đọc nghĩa tiếng Việt, tự nói bằng tiếng Trung, rồi chạm để xem đáp án.</p>' : ''}
  <div class="chat">${l.d.map(([who, zh, py, vi], i) => { const me = who === ME_ROLE, hid = p.role && me && !p.shown[i];
    return `<div class="msgrow ${me ? 'me' : ''}"><span class="who">${ICON[who] || '🙂'}</span><button class="msgb ${p.cur === i ? 'playing' : ''}" data-act="dlgLine" data-i="${i}">
      <span class="nm">${esc(who)}</span>
      ${hid ? `<span class="vi">${esc(vi)}</span><span class="tiny faint b">Chạm để xem câu tiếng Trung</span>` : hzOn() ? `<span class="zh">${esc(zh)}</span>${pyShow() ? `<span class="py">${esc(py)}</span>` : ''}<span class="vi">${esc(vi)}</span>` : `<span class="py" style="font-size:17px">${esc(py)}</span><span class="vi">${esc(vi)}</span>`}
    </button></div>`; }).join('')}</div>
  <div class="feedback"><div class="in"><button class="btn block jade" data-act="dlgDone">Hoàn thành ✓</button></div></div>`;
}
async function playDialog() {
  const p = UI.play, l = L(p.lid);
  if (p.playing) { p.playing = false; p.cur = null; ZH.stop(); render(); return; }
  p.playing = true;
  for (let i = 0; i < l.d.length; i++) {
    if (!p.playing || UI.play !== p) return;
    p.cur = i; render();
    await say(l.d[i][1]);
    await new Promise(r => setTimeout(r, 450));
  }
  if (UI.play === p) { p.playing = false; p.cur = null; render(); }
}

/* ---------- tóm tắt 3 ý ---------- */
function pSum() {
  const p = UI.play, l = L(p.lid), rep = l.d.filter(d => d[0] !== ME_ROLE);
  return `${ptop(null, `Tóm tắt 3 ý · Tuần ${l.id}`)}
  <p class="qtitle">Nghe báo cáo, ghi lại 3 gạch đầu dòng</p>
  <div class="row wrap"><button class="btn sm sky" data-act="sumPlay">▶ Nghe báo cáo</button><button class="chip ${p.text ? 'on' : ''}" data-act="sumText">${p.text ? '👁️ Đang hiện chữ' : '🙈 Hiện chữ'}</button></div>
  ${p.text ? `<div class="chat">${rep.map(([who, zh, py]) => `<div class="msgrow"><span class="who">${ICON[who] || '🙂'}</span><div class="msgb"><span class="zh">${esc(zh)}</span>${pyShow() ? `<span class="py">${esc(py)}</span>` : ''}</div></div>`).join('')}</div>` : '<p class="note">Thử nghe 2–3 lần trước khi bật chữ. Bắt tín hiệu: 问题 / 由于 / 原因 / 下一步 / 措施.</p>'}
  <form class="card sumgrid" data-form="sum">
    ${['Vấn đề là gì?', 'Nguyên nhân?', 'Hướng xử lý?'].map((t, i) => `<div class="field"><label for="sum${i}">${i + 1}. ${t}</label><input class="input" id="sum${i}" name="s${i}" value="${esc(p.v[i] || '')}" placeholder="Ghi bằng tiếng Việt hoặc tiếng Trung"></div>`).join('')}
    ${p.show ? '' : '<button class="btn block" type="submit">Xem đáp án mẫu</button>'}
  </form>
  ${p.show ? `<section class="card stack"><b class="h3">Đáp án mẫu</b>${l.sum.map(s => `<p class="b">• ${esc(s)}</p>`).join('')}
    <p class="tiny muted b">Nói lại bằng tiếng Trung theo mẫu: 我概括一下：问题是…，原因是…，措施是…</p></section>
    <div class="feedback"><div class="in"><button class="btn block jade" data-act="sumDone">Hoàn thành ✓</button></div></div>` : ''}`;
}

/* ---------- ôn thẻ (SRS) ---------- */
function pReview() {
  const p = UI.play, hz = p.cards[p.i], w = WORDS[hz];
  return `${ptop(p.i / p.cards.length)}
  <div class="eyebrow center">Thẻ ${p.i + 1}/${p.cards.length} · Tuần ${w.lid}</div>
  <button class="card flash" data-act="flip" style="width:100%;min-height:260px;justify-content:center">
    ${hzOn() ? `<div class="hz zh">${esc(hz)}</div>
    ${p.flip ? `<div class="word-py">${esc(w.py)}</div><div class="mean">${esc(w.vi)}</div>` : '<p class="tiny muted b">Nhớ nghĩa và cách đọc, rồi chạm để lật thẻ</p>'}`
    : `<div class="hz py-big">${esc(w.py)}</div>
    ${p.flip ? `<div class="mean">${esc(w.vi)}</div>` : '<p class="tiny muted b">Nghe, nhớ nghĩa, nói to lại, rồi chạm để lật thẻ</p>'}`}
  </button>
  <div class="center">${spk(hz, 'sm', '🔊 Nghe')}</div>
  <div class="feedback"><div class="in">${p.flip ? `<div class="row">
    <button class="btn grow" data-act="grade" data-g="0" style="background:var(--wrong)">Quên</button>
    <button class="btn grow gold" data-act="grade" data-g="1">Nhớ</button>
    <button class="btn grow jade" data-act="grade" data-g="2">Dễ</button></div>` : '<button class="btn block" data-act="flip">Lật thẻ</button>'}</div></div>`;
}

/* ---------- tập nói: tình huống ---------- */
function pScene() {
  const p = UI.play, sc = SC(p.sid), t = sc.turns[p.i];
  const m = p.answer ? ZH.match(p.answer, t.a[0], t.a[1]) : null, H = hzOn();
  return `${ptop((p.i + (p.stage === 'model' ? 1 : 0)) / sc.turns.length)}
  <div class="eyebrow">${sc.ic} ${esc(sc.t)} · lượt ${p.i + 1}/${sc.turns.length}</div>
  ${p.i === 0 && p.stage === 'ask' ? `<p class="note">${esc(sc.ctx)}</p>` : ''}
  <div class="msgrow"><span class="who">${ICON[sc.boss] || '🙂'}</span><div class="msgb"><span class="nm">${esc(sc.boss)}</span>${H ? `<span class="zh">${esc(t.q[0])}</span>
    ${pyShow() || p.showQ ? `<span class="py">${esc(t.q[1])}</span>` : ''}` : `<span class="py" style="font-size:18px">${esc(t.q[1])}</span>`}${p.showQ ? `<span class="vi">${esc(t.q[2])}</span>` : ''}</div></div>
  <div class="row wrap">${spk(t.q[0], 'sm', '🔊 Nghe lại')}${spk(t.q[0], 'sm slow', '🐢 Chậm').replace('data-act="say"', 'data-act="saySlow"')}<button class="chip" data-act="scShowQ" style="min-height:38px">${p.showQ ? 'Ẩn nghĩa' : '❓ Không hiểu? Xem nghĩa'}</button></div>
  <div class="tipbox">🎯 Ý cần trả lời: ${esc(t.hint)}</div>
  ${p.stage === 'ask' ? `<form data-form="scene" class="stack">
    <textarea class="input ${H ? 'zh' : ''}" id="sc-in" name="a" lang="zh-CN" rows="2" placeholder="${H ? 'Nói hoặc gõ câu trả lời bằng tiếng Trung…' : 'Chạm 🎤 để nói (hoặc gõ pinyin, vd: wo zhidao le)…'}">${esc(p.answer || '')}</textarea>
    <div class="row">${micBtn(p, 'scMic', 'Trả lời bằng giọng')}<button class="btn grow" type="submit">Xem câu mẫu</button></div>${micPanel(p)}
  </form>` : `<section class="card stack">
    ${m ? `<div class="row between"><span class="tiny muted b">Câu của bạn: ${/[\u3400-\u9fff]/.test(p.answer) ? heardHtml(p.answer) : `<span class="py">${esc(p.answer)}</span>`}</span><span class="pill ${m.score >= .6 ? 'jade' : 'gold'}">${Math.round(m.score * 100)}% giống mẫu</span></div>` : ''}
    <span class="eyebrow">Câu mẫu</span><div class="row">${H ? `<span class="zh grow" style="font-size:22px">${esc(t.a[0])}</span>` : `<span class="py grow" style="font-size:20px">${esc(t.a[1])}</span>`}${spk(t.a[0])}</div>
    ${H ? `<span class="py">${esc(t.a[1])}</span>` : ''}<span class="vi">${esc(t.a[2])}</span>
    <p class="tiny muted b">Câu trả lời khác mẫu vẫn có thể đúng — quan trọng là đủ ý. Nói to câu mẫu 2 lần trước khi sang lượt sau.</p></section>
    <div class="feedback"><div class="in"><button class="btn block jade" data-act="scNext">${p.i + 1 < sc.turns.length ? 'Lượt tiếp theo →' : 'Kết thúc ✓'}</button></div></div>`}`;
}

/* ---------- công cụ Pinyin ---------- */
function pPinyin() {
  const p = UI.play, H = hzOn(), zh = t => H ? `<span class="zh">${t}</span>` : '';
  const tabs = [['tones', 'Thanh điệu'], ['initials', 'Thanh mẫu'], ['finals', 'Vận mẫu'], ['pairs', 'Cặp dễ nhầm'], ['sandhi', 'Biến điệu']];
  let body = '';
  if (p.kind === 'pinyin') {
    if (p.tab === 'tones') body = `<div class="stack">${TONES.map(([py, hz, vi, d]) => `<button class="tonecard" data-act="say" data-t="${hz}"><span class="py">${py}</span>${zh(hz)}<span class="grow"><b>${esc(vi)}</b><br><span class="tiny muted b">Thanh ${esc(d)}</span></span><span>🔊</span></button>`).join('')}</div>
      <div class="tipbox">Quy tắc 3 + 3: hai thanh 3 đi liền, thanh 3 đầu đọc thành thanh 2 — nǐ hǎo → <b>ní hǎo</b>, shuǐguǎn → <b>shuíguǎn</b>, chǎngzhǎng → <b>cháng zhǎng</b>.</div>
      <div class="row wrap" style="justify-content:center">${spk('你好', 'sm', 'nǐ hǎo')}${spk('水管', 'sm', 'shuǐguǎn')}${spk('厂长', 'sm', 'chǎngzhǎng')}</div>`;
    else if (p.tab === 'initials') body = `<p class="tiny muted b">Chạm để nghe chữ ví dụ. Chú ý cặp bật hơi / không bật hơi: b–p, d–t, g–k, j–q, zh–ch, z–c.</p><div class="grid-py">${INITIALS.map(([i, hz, py, d]) => `<button class="pycell" data-act="say" data-t="${hz}"><b>${i}</b>${H ? `<span class="zh">${hz}</span>` : `<span class="py">${py}</span>`}<small>${H ? py + ' · ' : ''}${esc(d)}</small></button>`).join('')}</div>`;
    else if (p.tab === 'finals') body = `<p class="tiny muted b">Chạm để nghe. Âm tương tự trong tiếng Việt chỉ để tham khảo — hãy bắt chước giọng mẫu.</p><div class="grid-py">${FINALS.map(([f, hz, py, d]) => `<button class="pycell" data-act="say" data-t="${hz}"><b>${f}</b>${H ? `<span class="zh">${hz}</span>` : `<span class="py">${py}</span>`}<small>${H ? py + ' · ' : ''}${esc(d)}</small></button>`).join('')}</div>`;
    else if (p.tab === 'pairs') body = `<p class="tiny muted b">Mỗi cặp chỉ khác thanh điệu hoặc phụ âm. Nghe kỹ từng âm, sau đó làm bài kiểm tra tai.</p>
      <div class="list card">${PAIRS.map(pr => `<div class="li"><button class="speak mini" data-act="say" data-t="${pr[0]}">🔊</button><span class="tx">${zh(pr[0])} <span class="py">${pr[1]}</span> <span class="tiny muted b">${esc(pr[2])}</span></span><button class="speak mini" data-act="say" data-t="${pr[3]}">🔊</button><span class="tx" style="text-align:right">${zh(pr[3])} <span class="py">${pr[4]}</span> <span class="tiny muted b">${esc(pr[5])}</span></span></div>`).join('')}</div>
      <button class="btn block" data-act="pairStart">👂 Kiểm tra tai (10 câu)</button>`;
    else if (p.tab === 'sandhi') body = `<div class="tipbox">• <b>不 bù</b> + thanh 4 → <b>bú</b>: 不是 bú shì, 不对 bú duì. Còn lại giữ bù: 不行 bù xíng.<br>• <b>一 yī</b> + thanh 4 → <b>yí</b>: 一个 yí gè, 一样 yí yàng.<br>• <b>一</b> + thanh 1, 2, 3 → <b>yì</b>: 一天 yì tiān, 一年 yì nián, 一起 yì qǐ.<br>• Khi đếm số, số thứ tự, đứng cuối: giữ <b>yī</b>: 第一 dì yī, 十一 shí yī.</div>
      <div class="vocab">${SANDHI.slice(0, 12).map(s => `<button class="chip" data-act="say" data-t="${s[0]}" style="min-height:36px">${zh(s[0])} <span class="py ${H ? 'tiny' : ''}">${s[1]}</span></button>`).join('')}</div>
      <button class="btn block" data-act="sandhiStart">🔀 Làm quiz biến điệu (10 câu)</button>`;
    return `${ptop(null, 'Bảng Pinyin')}<div class="phasebar">${tabs.map(([k, t]) => `<button class="chip ${p.tab === k ? 'on' : ''}" data-act="pyTab" data-t="${k}">${t}</button>`).join('')}</div>${body}`;
  }
  // quiz tai / biến điệu
  const q = p.q, a = p.ans;
  if (p.kind === 'pairq') {
    const right = q.a ? 0 : 1;
    body = `<p class="qtitle">Nghe và chọn đúng từ</p><div class="center">${spk(q.hz, 'round', '🔊')}</div>
      <div class="opts">${[0, 1].map(k => `<button class="opt ${a ? (k === right ? 'ok' : p.picked === k ? 'no' : '') : ''}" data-act="pqPick" data-i="${k}" ${a ? 'disabled' : ''}>${zh(q.pr[k * 3])}<span class="py" ${H ? '' : 'style="font-size:24px"'}>${q.pr[k * 3 + 1]}</span><span class="tiny muted">${esc(q.pr[k * 3 + 2])}</span></button>`).join('')}</div>`;
  } else {
    const isBu = q[0].includes('不'), k = [...q[0]].indexOf(isBu ? '不' : '一'), syl = q[1].split(' ');
    const gap = syl.map((x, j) => j === k ? '<b style="color:var(--gold)">__</b>' : esc(x)).join(' ');
    body = H ? `<p class="qtitle">Chữ <span class="zh">${isBu ? '不' : '一'}</span> trong từ này đọc là gì?</p><section class="card flash" style="padding:18px"><div class="hz md zh">${q[0]}</div>${a ? `<div class="py">${q[1]}</div>` : ''}</section>`
      : `<p class="qtitle"><span class="py">${isBu ? 'bù (không)' : 'yī (một)'}</span> trong từ này đọc là gì?</p><section class="card flash" style="padding:18px"><div class="hz md py-big">${a ? esc(q[1]) : gap}</div>${spk(q[0], 'sm', '🔊 Nghe')}</section>`;
    body += `
      <div class="opts">${q[3].map((o, k) => `<button class="opt ${a ? (o === q[2] ? 'ok' : p.picked === k ? 'no' : '') : ''}" data-act="sqPick" data-i="${k}" ${a ? 'disabled' : ''}><span class="py" style="font-size:24px">${o}</span></button>`).join('')}</div>`;
  }
  const fb = a ? `<div class="feedback ${a}"><div class="in"><div class="msg"><b class="grow">${a === 'ok' ? '✅ Chính xác!' : '❌ Chưa đúng'}</b>${spk(p.kind === 'pairq' ? q.hz : q[0])}</div><button class="btn block ${a === 'ok' ? 'jade' : ''}" data-act="${p.kind === 'pairq' ? 'pqNext' : 'sqNext'}">${p.n + 1 < 10 ? 'Tiếp tục' : 'Xem kết quả'}</button></div></div>` : '';
  return `${ptop(p.n / 10)}${body}${fb}`;
}
function newPairQ() { const pr = pick(PAIRS), a = Math.random() < .5; return { pr, a, hz: a ? pr[0] : pr[3] }; }

/* ---------- luyện số ---------- */
const NUMCATS = {
  int: () => { const n = pick([rnd(11, 99), rnd(100, 999), rnd(1000, 9999), rnd(1, 99) * 1000 + rnd(0, 1) * rnd(1, 999), rnd(1, 999) * 10000, rnd(10001, 999999)]); return { zh: ZH.int(n), show: fmtN(n) }; },
  vnd: () => { const n = pick([rnd(1, 999) * 1000, rnd(1, 99) * 100000, rnd(1, 50) * 1000000 + rnd(0, 9) * 100000]); return { zh: ZH.int(n) + '越南盾', show: fmtN(n) + ' đ' }; },
  rmb: () => { const n = pick([rnd(10, 999), rnd(1, 99) * 100, rnd(1000, 99999)]); return { zh: ZH.int(n) + '元', show: fmtN(n) + ' tệ' }; },
  measure: () => { const [u, s] = pick([['米', 'm'], ['毫米', 'mm'], ['厘米', 'cm'], ['平方米', 'm²'], ['立方米', 'm³'], ['吨', 'tấn'], ['公斤', 'kg']]); const v = Math.random() < .3 ? rnd(1, 99) + rnd(1, 9) / 10 : rnd(2, 5000); return { zh: ZH.num(v) + u, show: String(v).replace('.', ',') + ' ' + s }; },
  percent: () => { const n = rnd(1, 100); return { zh: '百分之' + ZH.int(n), show: n + '%' }; },
  date: () => { const m = rnd(1, 12), d = rnd(1, 31); return { zh: ZH.int(m) + '月' + ZH.int(d) + '号', show: `ngày ${d}/${m}` }; },
  time: () => { const h = rnd(6, 21), mm = pick([0, 30, 15, 45, rnd(1, 59)]); const h12 = h > 12 ? h - 12 : h; const hz = (h12 === 2 ? '两' : ZH.int(h12)) + '点' + (mm === 0 ? '' : mm === 30 ? '半' : (mm < 10 ? '零' : '') + ZH.int(mm) + '分'); return { zh: (h < 12 ? '上午' : h === 12 ? '中午' : h < 18 ? '下午' : '晚上') + hz, show: `${h}:${pad2(mm)}` }; },
  weekday: () => { const i = rnd(0, 6); return { zh: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'][i], show: ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ nhật'][i] }; },
};
const CATNAME = { int: 'Số đếm', vnd: 'Tiền VNĐ', rmb: 'Nhân dân tệ', measure: 'Đơn vị đo', percent: 'Phần trăm', date: 'Ngày tháng', time: 'Giờ giấc', weekday: 'Thứ' };
function newNum(p) {
  const cats = p.cats.length ? p.cats : Object.keys(NUMCATS), cat = pick(cats), gen = NUMCATS[cat];
  const item = gen(); const opts = [item]; let guard = 0;
  while (opts.length < 4 && guard++ < 50) { const o = gen(); if (!opts.some(x => x.show === o.show)) opts.push(o); }
  p.item = item; p.cat = cat; p.opts = shuffle(opts); p.ans = null; p.picked = null; p.reveal = false; p.sr = null; p.micErr = null;
}
function pNum() {
  const p = UI.play, it = p.item, a = p.ans;
  const catChips = Object.keys(NUMCATS).map(k => `<button class="chip ${p.cats.includes(k) ? 'on' : ''}" data-act="numCat" data-k="${k}" style="min-height:34px;font-size:13px">${CATNAME[k]}</button>`).join('');
  let body;
  if (p.mode === 'listen') body = `<p class="qtitle">Nghe và chọn đúng</p><div class="center">${spk(it.zh, 'round', '🔊')}</div>
    <div class="opts">${p.opts.map((o, i) => `<button class="opt ${a ? (o === it ? 'ok' : p.picked === i ? 'no' : '') : ''}" data-act="numPick" data-i="${i}" ${a ? 'disabled' : ''}>${esc(o.show)}</button>`).join('')}</div>`;
  else body = `<p class="qtitle">Nói to bằng tiếng Trung</p><section class="card flash"><div class="hz md num" style="font-family:var(--f-display)">${esc(it.show)}</div>
    ${p.reveal ? `<div class="sentence ${hzOn() ? '' : 'py-sent'}">${p.sr ? diffHtml(p.sr.m) : hzOn() ? esc(it.zh) : `<span class="py">${esc(ZH.toPy(it.zh))}</span>`}</div>${spk(it.zh, 'sm', '🔊 Nghe đáp án')}` : ''}</section>
    <div class="ctrls">${micBtn(p, 'numMic', 'Nói')}${p.reveal ? '' : '<button class="btn sm ghost" data-act="numReveal">Xem đáp án</button>'}</div>${micPanel(p)}
    ${p.sr ? `<p class="center score" style="color:${p.sr.m.score >= .8 ? 'var(--jade)' : 'var(--gold)'}">${Math.round(p.sr.m.score * 100)}% khớp · máy nghe: ${heardHtml(p.sr.heard)}</p>` : ''}`;
  const fb = a || p.reveal ? `<div class="feedback ${a === 'no' ? 'no' : 'ok'}"><div class="in">${a ? `<div class="msg"><div class="grow"><b>${a === 'ok' ? '✅ Chính xác!' : '❌ Chưa đúng'}</b>${hzOn() ? `<span class="zh">${esc(it.zh)}</span>` : `<span class="py">${esc(ZH.toPy(it.zh))}</span>`} = ${esc(it.show)}</div>${spk(it.zh)}</div>` : ''}<button class="btn block jade" data-act="numNext">Câu tiếp →</button></div></div>` : '';
  return `${ptop(null, `Luyện số · đúng ${p.ok}/${p.n}`)}
  <div class="phasebar"><button class="chip ${p.mode === 'listen' ? 'on' : ''}" data-act="numMode" data-m="listen">👂 Nghe → chọn</button><button class="chip ${p.mode === 'speak' ? 'on' : ''}" data-act="numMode" data-m="speak">🗣️ Nhìn → nói</button></div>
  <div class="chips">${catChips}</div>${body}
  ${!a && !p.reveal ? `<div class="tipbox tiny">Nhớ: wàn = 10.000 · yìbǎi wàn = 1 triệu · yì = 100 triệu · số 2 trước qiān / wàn / giờ đọc liǎng · bàn = rưỡi.</div>` : ''}${fb}`;
}

/* ---------- từ điển ngành ---------- */
function pGlossary() {
  const p = UI.play, q = (UI.gq || '').trim().toLowerCase();
  const qb = ZH.parsePy(q).base;
  const list = LESSONS.filter(l => !UI.gph || l.ph === UI.gph).flatMap(l => lessonCards(l).map(w => [...w, l.id]))
    .filter(w => !q || w[0].includes(q) || w[2].toLowerCase().includes(q) || (qb && ZH.parsePy(w[1]).base.includes(qb)));
  return `${ptop(null, 'Từ vựng')}
  <input class="input" id="g-q" data-input="gq" value="${esc(UI.gq || '')}" placeholder="Tìm pinyin hoặc tiếng Việt…" autocomplete="off">
  <div class="phasebar">${[{ id: 0, ic: '', c: 'var(--ink-2)' }, ...PHASES].map(ph => `<button class="chip ${UI.gph === ph.id ? 'on' : ''}" style="--c:${ph.c}" data-act="gph" data-p="${ph.id}">${ph.id ? ph.ic + ' GĐ ' + ph.id : 'Tất cả'}</button>`).join('')}</div>
  <p class="tiny muted b">${list.length} từ</p>
  <section class="card list" style="padding-block:4px">${list.slice(0, 250).map(([hz, py, vi, id]) => `<div class="li">${spk(hz)}${hzOn() ? `<span class="zh">${esc(hz)}</span>` : ''}<div class="tx"><span class="py ${hzOn() ? 'tiny' : ''}">${esc(py)}</span><br><span class="vi tiny">${esc(vi)}</span></div><span class="pill">T${id}</span></div>`).join('') || '<p class="muted b" style="padding:12px 0">Không tìm thấy.</p>'}</section>`;
}

/* ---------- sổ câu của tôi ---------- */
function pJournal() {
  const p = UI.play, todayN = S.notes.filter(n => n.d === today()).length;
  return `${ptop(null, 'Sổ câu của tôi')}
  <div class="say"><span class="boss">✍️</span><div class="bubble tiny">Mỗi tối ghi <b>3–5 câu ngắn</b> về chính một ngày làm việc của bạn (đi làm, ăn trưa, việc đã xong). ${hzOn() ? 'Gõ bằng bộ gõ Pinyin, nghe máy đọc lại' : 'Ghi bằng pinyin (có dấu hoặc không), nói to 3 lần'}, rồi nhờ AI sửa.</div></div>
  <form class="card stack" data-form="note">
    <div class="field"><label for="n-zh">Câu tiếng Trung (${hzOn() ? 'chữ Hán hoặc pinyin' : 'pinyin'})</label><textarea class="input ${hzOn() ? 'zh' : ''}" id="n-zh" name="zh" lang="zh-CN" rows="2" placeholder="${hzOn() ? 'VD: 今天我很忙。' : 'VD: Jīntiān wǒ hěn máng.'}"></textarea></div>
    <div class="field"><label for="n-vi">Nghĩa / ghi chú (không bắt buộc)</label><input class="input" id="n-vi" name="vi" placeholder="VD: Hôm nay tôi rất bận."></div>
    <button class="btn block" type="submit">＋ Lưu câu</button>
  </form>
  <div class="row between"><b class="h3">Hôm nay: ${todayN} câu</b>${todayN ? '<button class="btn sm ghost" data-act="noteAi">🤖 Nhờ AI sửa</button>' : ''}</div>
  <section class="card list" style="padding-block:4px">${S.notes.slice().reverse().slice(0, 100).map(n => `<div class="li">${/[\u3400-\u9fff]/.test(n.zh) ? spk(n.zh) : ''}<div class="tx"><span class="${/[\u3400-\u9fff]/.test(n.zh) ? 'zh' : 'py'}" style="font-size:19px">${esc(n.zh)}</span>${n.vi ? `<br><span class="vi tiny">${esc(n.vi)}</span>` : ''}<br><span class="tiny faint b">${esc(n.d)}</span></div><button class="x" data-act="noteDel" data-id="${esc(n.id)}" aria-label="Xóa">🗑</button></div>`).join('') || '<p class="muted b" style="padding:12px 0">Chưa có câu nào.</p>'}</section>`;
}

/* ================= hành động ================= */
const lessonItems = l => l.s.map(s => [s[0], s[1], s[2], 'Câu mẫu']).concat(l.d.map(d => [d[1], d[2], d[3], d[0]]));
function openActivity(kind, id) {
  const l = L(id); if (!l) return;
  if (!unlocked(l.id)) { toast('🔒 Bài này mở vào tuần ' + l.id + '. Bạn có thể mở khóa trong mục Tôi.'); return; }
  S.last = l.id; save();
  if (kind === 'learn') startPlay({ kind, lid: l.id, cards: lessonCards(l), i: 0 });
  else if (kind === 'quiz') startPlay({ kind, lid: l.id, qs: makeQuiz(l), i: 0, ok: 0, wrong: [] });
  else if (kind === 'shadow') startPlay({ kind, lid: l.id, items: lessonItems(l), i: 0, hide: false });
  else if (kind === 'type') startPlay({ kind, lid: l.id, items: l.s.concat(l.d.filter(d => d[0] === ME_ROLE).map(d => d.slice(1))), i: 0, ok: 0 });
  else if (kind === 'dialog') startPlay({ kind, lid: l.id, role: false, shown: {} });
  else if (kind === 'sum') startPlay({ kind, lid: l.id, v: [], show: false, text: false });
}
function finishStep(lid, step, xp) {
  const s = lp(lid); s[step] = 1; s.at = today();
  S.xp += xp || 0; markDay(step); save();
}
function startReview(keys) { if (!keys.length) return toast('Chưa có thẻ để ôn.'); startPlay({ kind: 'review', cards: shuffle(keys).slice(0, 30), i: 0, flip: false, n: 0 }); }

const ACT = {
  tab(e) { UI.tab = e.dataset.t; UI.sheet = null; render(); window.scrollTo(0, 0); },
  phase(e) { UI.phase = +e.dataset.p; render(); },
  lesson(e) { const id = +e.dataset.id; if (!unlocked(id)) return toast(`🔒 Bài tuần ${id} sẽ mở theo lộ trình, hoặc khi bạn xong bài trước.`); UI.sheet = id; UI.tipOpen = false; render(); },
  closeSheet(e, ev) { if (ev.target.closest('[data-stop]') && !e.classList.contains('x')) return; UI.sheet = null; render(); },
  say(e) { say(e.dataset.t); },
  saySlow(e) { say(e.dataset.t, 0.55); },
  async rep3(e) { for (let k = 0; k < 3; k++) { if (!UI.play) return; await say(e.dataset.t); await new Promise(r => setTimeout(r, 900)); } },
  quit() { UI.chain = null; endPlay(); },
  learn(e) { UI.chain = null; openActivity('learn', e.dataset.id); }, quiz(e) { UI.chain = null; openActivity('quiz', e.dataset.id); }, shadow(e) { UI.chain = null; openActivity('shadow', e.dataset.id); },
  type(e) { openActivity('type', e.dataset.id); }, dialog(e) { openActivity('dialog', e.dataset.id); }, sum(e) { openActivity('sum', e.dataset.id); },
  morning() { const due = dueKeys(); UI.chain = 'shadow'; if (due.length) startReview(due); else openActivity('shadow', prevLesson()); },
  evening() { UI.sheet = curLesson(); render(); },
  open(e) {
    const k = e.dataset.k, sub = e.dataset.sub;
    if (k === 'pinyin') startPlay({ kind: 'pinyin', tab: sub === 'pairs' ? 'pairs' : sub === 'sandhi' ? 'sandhi' : 'tones' });
    else if (k === 'numbers') { const p = { kind: 'num', mode: 'listen', cats: sub === 'time' ? ['date', 'time', 'weekday'] : sub === 'numbers' ? ['int', 'vnd', 'rmb', 'measure', 'percent'] : [], ok: 0, n: 0 }; newNum(p); startPlay(p); }
    else if (k === 'glossary') { UI.gq = ''; startPlay({ kind: 'glossary' }); }
    else if (k === 'journal') startPlay({ kind: 'journal' });
  },
  aiLesson(e) { copyText(aiPrompt(L(e.dataset.id)), '📋 Đã chép lời nhắc. Mở ChatGPT / Claude / Gemini và dán vào.'); markDay('talk'); save(); UI.sheet = null; UI.tab = 'talk'; render(); },
  copyAi(e) { copyText(aiPrompt(L(e.dataset.id)), '📋 Đã chép lời nhắc. Mở app AI và dán vào.'); },
  aiOpen() { markDay('talk'); save(); },
  togglePy() { const p = UI.play; p.py = !pyShow(); render(); },

  // học từ
  lprev() { const p = UI.play; if (p.i) { p.i--; render(); autoSpeak(); } },
  lnext() { const p = UI.play; if (p.i + 1 < p.cards.length) { p.i++; render(); autoSpeak(); return; }
    const t = today(); p.cards.forEach(([hz]) => { if (!S.srs[hz]) S.srs[hz] = { b: 0, d: addDays(t, 1) }; });
    finishStep(p.lid, 'learn', 20); toast('✅ Đã thêm ' + p.cards.length + ' từ vào bộ thẻ ôn tập'); openActivity('quiz', p.lid); },

  // quiz
  qpick(e) { const p = UI.play, q = p.qs[p.i], i = +e.dataset.i; if (p.ans) return; p.picked = i;
    if (q.t === 'pair') quizAnswer(i === (q.a ? 0 : 1)); else quizAnswer(q.o[i] === q.w); if (q.t !== 'pair') say(q.w[0]); },
  qtile(e) { const q = UI.play.qs[UI.play.i], i = +e.dataset.i; if (!q.pick.includes(i)) { q.pick.push(i); if (/[\u3400-\u9fff]/.test(q.sh[i])) say(q.sh[i]); } render(); },
  qunpick(e) { const q = UI.play.qs[UI.play.i]; q.pick.splice(+e.dataset.k, 1); render(); },
  qorder() { const q = UI.play.qs[UI.play.i]; quizAnswer(q.pick.map(i => q.sh[i]).join('') === q.tk.join('')); },
  qnext() { const p = UI.play; p.i++; p.ans = null; p.picked = null; p.typed = '';
    if (p.i < p.qs.length) { render(); autoSpeak(); return; }
    const acc = p.ok / p.qs.length, st = acc >= .9 ? 3 : acc >= .7 ? 2 : 1, xp = p.ok * 10;
    const s = lp(p.lid); s.st = Math.max(s.st || 0, st);
    finishStep(p.lid, 'quiz', xp);
    UI.play = { kind: 'result', lid: p.lid, stars: st, ok: p.ok, n: p.qs.length, xp, wrong: p.wrong }; render(); window.scrollTo(0, 0); },
  afterQuiz() { openActivity('shadow', UI.play.lid); },

  // shadowing
  shHide() { const p = UI.play; p.hide = !p.hide; p.reveal = false; render(); },
  shReveal() { const p = UI.play; if (p.hide) { p.reveal = true; render(); } },
  shPrev() { const p = UI.play; if (p.i) { p.i--; p.sr = null; p.micErr = null; p.reveal = false; render(); autoSpeak(); } },
  shNext() { const p = UI.play; if (p.i + 1 < p.items.length) { p.i++; p.sr = null; p.micErr = null; p.reveal = false; render(); autoSpeak(); return; }
    finishStep(p.lid, 'shadow', 20); markDay('shadow'); save(); toast('🎉 Xong phần shadowing!');
    if (UI.chain === 'shadow') { UI.chain = null; endPlay(); } else openActivity('type', p.lid); },
  mic(e) { doMic(e.dataset.t); },
  async micTest() {
    const t = UI.micTest = { run: true, lvl: 0, msg: 'Hãy nói to vài tiếng vào micro…' }; render();
    try {
      const peak = await ZH.micTest(l => { t.lvl = l; const el = document.getElementById('mic-lvl'); if (el) el.style.width = Math.round(l * 100) + '%'; });
      t.msg = peak < .06 ? 'Micro gần như không thu được âm thanh. Kiểm tra: tai nghe Bluetooth đang kết nối, ốp lưng che lỗ micro, hoặc ứng dụng khác đang dùng micro.'
        : `Micro hoạt động tốt (mức to nhất ${Math.round(peak * 100)}%). Vậy lỗi nằm ở dịch vụ nhận giọng nói: cần Internet ổn định; Android hãy cập nhật ứng dụng Google và thêm tiếng Trung (普通话) vào Giọng nói; iPhone hãy bật Đọc chính tả.`;
    } catch (e) { t.msg = ZH.srErrText(e.message); }
    t.run = false; t.lvl = 0; render();
  },

  // gõ câu
  tyHint() { UI.play.hint = true; render(); },
  tyNext() { const p = UI.play; if (p.sr && p.sr.m.score >= .8) p.ok++;
    if (p.i + 1 < p.items.length) { p.i++; p.res = null; p.sr = null; p.micErr = null; p.input = ''; p.hint = false; render(); setTimeout(() => { const t = $('#ty-in'); if (t) t.focus(); }, 50); return; }
    finishStep(p.lid, 'type', p.ok * 5 + 10); toast(hzOn() ? `⌨️ Đã gõ ${p.items.length} câu (${p.ok} câu đạt)` : `🗣️ Đã nói ${p.items.length} câu (${p.ok} câu đạt)`); openActivity('dialog', p.lid); },
  tyRetry() { const p = UI.play; p.res = null; p.sr = null; p.micErr = null; render(); setTimeout(() => { const t = $('#ty-in'); if (t) t.focus(); }, 50); },
  sayMic(e) { doMic(e.dataset.t); },

  // hội thoại
  dlgPlay() { playDialog(); },
  dlgRole() { const p = UI.play; p.role = !p.role; p.shown = {}; render(); },
  dlgLine(e) { const p = UI.play, i = +e.dataset.i, l = L(p.lid); if (p.role && l.d[i][0] === ME_ROLE && !p.shown[i]) { p.shown[i] = 1; render(); } say(l.d[i][1]); },
  dlgDone() { const p = UI.play, l = L(p.lid); p.playing = false; finishStep(p.lid, 'dialog', 15); if (l.sum && !lp(l.id).sum) openActivity('sum', l.id); else { toast('💬 Xong hội thoại! Tiếp theo: Tập nói một tình huống.'); endPlay(); UI.tab = 'talk'; render(); } },

  // tóm tắt
  async sumPlay() { const l = L(UI.play.lid); for (const d of l.d.filter(x => x[0] !== ME_ROLE)) { if (!UI.play) return; await say(d[1]); await new Promise(r => setTimeout(r, 500)); } },
  sumText() { UI.play.text = !UI.play.text; render(); },
  sumDone() { finishStep(UI.play.lid, 'sum', 15); toast('📝 Tóm tắt xong!'); endPlay(); },

  // ôn thẻ
  flip() { const p = UI.play; if (!p.flip) { p.flip = true; render(); } },
  grade(e) { const p = UI.play, g = +e.dataset.g, hz = p.cards[p.i], c = S.srs[hz] || { b: 0 };
    if (g === 0) { c.b = 0; c.d = today(); p.cards.push(hz); } else { c.b = Math.min(6, (c.b || 0) + g); c.d = addDays(today(), SR_INT[c.b]); S.xp += 2; }
    S.srs[hz] = c; p.n++; save(true);
    if (p.i + 1 < p.cards.length && p.n < 60) { p.i++; p.flip = false; render(); autoSpeak(); return; }
    markDay('review'); save(); toast('🔁 Ôn xong ' + p.n + ' lượt thẻ!');
    if (UI.chain === 'shadow') openActivity('shadow', prevLesson()); else endPlay(); },
  review() { startReview(dueKeys()); },
  reviewAll() { startReview(shuffle(Object.keys(S.srs).filter(k => WORDS[k])).slice(0, 15)); },

  // tập nói
  scene(e) { const sc = SC(e.dataset.id); if (!unlocked(sc.wk)) return toast(`🔒 Tình huống này mở từ tuần ${sc.wk}. Học tiếp các bài trước nhé!`); startPlay({ kind: 'scene', sid: e.dataset.id, i: 0, stage: 'ask', answer: '', showQ: false }); },
  scShowQ() { UI.play.showQ = !UI.play.showQ; render(); },
  scMic() { const t = SC(UI.play.sid).turns[UI.play.i]; micToggle('', alts => { UI.play.answer = bestMatch(alts, t.a[0], t.a[1]).heard; }); },
  scNext() { const p = UI.play, sc = SC(p.sid); p.micErr = null;
    if (p.i + 1 < sc.turns.length) { p.i++; p.stage = 'ask'; p.answer = ''; p.showQ = false; render(); autoSpeak(); return; }
    S.talks[sc.id] = (S.talks[sc.id] || 0) + 1; S.xp += 20; markDay('talk'); save(); toast('💬 Hoàn thành tình huống. +20 ⭐'); endPlay(); },

  // pinyin
  pyTab(e) { UI.play.tab = e.dataset.t; render(); },
  pairStart() { startPlay({ kind: 'pairq', q: newPairQ(), n: 0, ok: 0 }); },
  pqPick(e) { const p = UI.play, i = +e.dataset.i; if (p.ans) return; p.picked = i; const ok = i === (p.q.a ? 0 : 1); p.ans = ok ? 'ok' : 'no'; if (ok) p.ok++; render(); },
  pqNext() { const p = UI.play; p.n++; if (p.n >= 10) return pinyinDone(p, 'pairs'); p.q = newPairQ(); p.ans = null; p.picked = null; render(); autoSpeak(); },
  sandhiStart() { const list = shuffle(SANDHI); startPlay({ kind: 'sandhiq', list, q: list[0], n: 0, ok: 0 }); },
  sqPick(e) { const p = UI.play, i = +e.dataset.i; if (p.ans) return; p.picked = i; const ok = p.q[3][i] === p.q[2]; p.ans = ok ? 'ok' : 'no'; if (ok) p.ok++; say(p.q[0]); render(); },
  sqNext() { const p = UI.play; p.n++; if (p.n >= 10) return pinyinDone(p, 'sandhi'); p.q = p.list[p.n % p.list.length]; p.ans = null; p.picked = null; render(); },

  // số
  numMode(e) { const p = UI.play; p.mode = e.dataset.m; newNum(p); render(); autoSpeak(); },
  numCat(e) { const p = UI.play, k = e.dataset.k; p.cats = p.cats.includes(k) ? p.cats.filter(x => x !== k) : [...p.cats, k]; newNum(p); render(); autoSpeak(); },
  numPick(e) { const p = UI.play, i = +e.dataset.i; if (p.ans) return; p.picked = i; p.n++; const ok = p.opts[i] === p.item; if (ok) p.ok++; p.ans = ok ? 'ok' : 'no'; render(); },
  numReveal() { const p = UI.play; p.reveal = true; p.n++; render(); say(p.item.zh); },
  numMic() { const p = UI.play; micToggle(p.item.zh, alts => { const best = bestMatch(alts, p.item.zh, ZH.toPy(p.item.zh)); p.sr = best; p.reveal = true; p.n++; if (best.m.score >= .8) p.ok++; }); },
  numNext() { const p = UI.play; if (p.n && p.n % 10 === 0) { markDay('numbers'); S.xp += 10; save(); } newNum(p); render(); autoSpeak(); },

  // từ điển
  gph(e) { UI.gph = +e.dataset.p; render(); },

  // sổ câu
  noteDel(e) { S.notes = S.notes.filter(n => n.id !== e.dataset.id); save(); render(); },
  noteAi() { const list = S.notes.filter(n => n.d === today()); copyText(`Tôi là người Việt đang học nghe – nói tiếng Trung để ứng tuyển vị trí Trưởng nhóm / Trợ lý Giám đốc ở công ty có sếp người Trung Quốc. Tôi chưa đọc được chữ Hán. Hãy sửa các câu dưới đây (viết bằng pinyin hoặc chữ Hán): chỉ ra lỗi (thanh điệu, trật tự từ, dùng từ), viết lại câu đúng bằng PINYIN có dấu thanh kèm nghĩa tiếng Việt, không cần viết chữ Hán.\n\n${list.map((n, i) => `${i + 1}. ${n.zh}${n.vi ? ` (ý tôi: ${n.vi})` : ''}`).join('\n')}`, '📋 Đã chép. Dán vào ChatGPT / Claude / Gemini để được sửa câu.'); },

  // tài khoản
  authMode(e) { UI.authMode = e.dataset.m; UI.err = ''; UI.view = 'auth'; render(); },
  goWelcome() { UI.err = ''; UI.view = ME ? 'main' : (localStorage.getItem(MODE_KEY) === 'guest' ? 'main' : 'welcome'); render(); },
  async google() { if (!CLOUD) return; UI.busy = true; UI.err = ''; render();
    try { await CLOUD.google(); } catch (e) { UI.err = authErr(e); } UI.busy = false; render(); },
  guest() { localStorage.setItem(MODE_KEY, 'guest'); ME = null; S = readLocal(KEY()) || DEF(); applyTheme(); UI.view = S.profile.onboarded ? 'main' : 'onboard'; render(); },
  leaveGuest() { localStorage.removeItem(MODE_KEY); UI.view = 'welcome'; render(); },
  async signOut() { if (!confirm('Đăng xuất khỏi tài khoản?')) return; await push(); if (unwatch) { unwatch(); unwatch = null; } localStorage.removeItem(MODE_KEY); await CLOUD.signOut(); },
  ics() { downloadIcs(); },
  backup() { const blob = new Blob([JSON.stringify({ app: 'zhuli', v: 1, at: new Date().toISOString(), data: S }, null, 1)], { type: 'application/json' }); dl(blob, `zhuli-sao-luu-${today()}.json`); },
  reset() { if (!confirm('Xóa toàn bộ tiến độ học? Không thể hoàn tác.')) return; const prof = S.profile; S = DEF(); S.profile = Object.assign(S.profile, { name: prof.name, onboarded: true }); save(); render(); toast('Đã xóa dữ liệu học.'); },
};
function pinyinDone(p, kind) { markDay('ear'); S.xp += p.ok * 3; save(); toast(`👂 Kết quả: ${p.ok}/10 đúng`); startPlay({ kind: 'pinyin', tab: kind }); }
const authErr = e => {
  const c = (e && e.code) || '';
  return { 'auth/invalid-credential': 'Email hoặc mật khẩu chưa đúng.', 'auth/wrong-password': 'Mật khẩu chưa đúng.', 'auth/user-not-found': 'Chưa có tài khoản với email này.', 'auth/email-already-in-use': 'Email này đã được đăng ký. Hãy đăng nhập.', 'auth/weak-password': 'Mật khẩu cần ít nhất 6 ký tự.', 'auth/invalid-email': 'Email không hợp lệ.', 'auth/popup-closed-by-user': 'Bạn đã đóng cửa sổ đăng nhập.', 'auth/popup-blocked': 'Trình duyệt chặn cửa sổ đăng nhập. Hãy cho phép popup rồi thử lại.', 'auth/network-request-failed': 'Lỗi mạng. Kiểm tra kết nối rồi thử lại.', 'auth/unauthorized-domain': 'Tên miền này chưa được cho phép trong Firebase (Authentication → Settings → Authorized domains).', 'auth/operation-not-allowed': 'Cách đăng nhập này chưa được bật trong Firebase.' }[c] || 'Không đăng nhập được. ' + (e && e.message || '');
};
function copyText(t, msg) {
  const ok = () => toast(msg || 'Đã chép');
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(ok, () => fallback());
  else fallback();
  function fallback() { const ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); ok(); } catch (e) { toast('Không chép được, hãy bôi đen và chép thủ công.'); } ta.remove(); }
}
function dl(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
function downloadIcs() {
  const p = S.profile, d = today().replace(/-/g, ''), stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const url = location.href.split('#')[0];
  const ev = (id, time, mins, title, desc) => { const [h, m] = time.split(':'); return ['BEGIN:VEVENT', `UID:zhuli-${id}-${d}@zhuli`, `DTSTAMP:${stamp}`, `DTSTART:${d}T${h}${m}00`, `DURATION:PT${mins}M`, 'RRULE:FREQ=DAILY', `SUMMARY:${title}`, `DESCRIPTION:${desc}\\n${url}`, `URL:${url}`, 'BEGIN:VALARM', 'TRIGGER:-PT5M', 'ACTION:DISPLAY', `DESCRIPTION:${title}`, 'END:VALARM', 'END:VEVENT'].join('\r\n'); };
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ZhuLi//Hoc tieng Trung//VI', 'CALSCALE:GREGORIAN',
    ev('am', p.morning, 20, '☀️ Tiếng Trung 20 phút: nghe lại & nói theo', 'Ôn thẻ đến hạn + nói theo câu bài hôm trước trên ZhùLǐ.'),
    ev('pm', p.evening, 30, '🌙 Tiếng Trung 30 phút: bài mới & tập nói', 'Học từ, cụm từ, nói câu ngắn và tập hội thoại trên ZhùLǐ.'), 'END:VCALENDAR'].join('\r\n');
  dl(new Blob([ics], { type: 'text/calendar' }), 'zhuli-lich-hoc.ics');
  toast('📅 Mở file vừa tải để thêm 2 lịch nhắc hằng ngày.');
}

/* ================= sự kiện ================= */
document.addEventListener('click', ev => {
  const e = ev.target.closest('[data-act]'); if (!e) return;
  const a = e.dataset.act; if (a === 'restore' || a === 'aiOpen') { if (a === 'aiOpen') ACT.aiOpen(); return; }
  if (e.tagName === 'A' && a !== 'aiOpen') ev.preventDefault();
  // thao tác khác trong lúc đang nghe → huỷ phiên nghe (tránh giọng mẫu lọt vào micro)
  if (UI.play && UI.play.mic && !['mic', 'scMic', 'numMic', 'sayMic'].includes(a)) { UI.play.mic.cancel(); UI.play.mic = null; }
  if (ACT[a]) { lastAct = Date.now(); ACT[a](e, ev); }
});
document.addEventListener('submit', async ev => {
  const f = ev.target.closest('form[data-form]'); if (!f) return;
  ev.preventDefault(); lastAct = Date.now();
  const fd = Object.fromEntries(new FormData(f)), kind = f.dataset.form, p = UI.play;
  if (kind === 'qpy') { const r = ZH.checkPy(fd.py, p.qs[p.i].w[1]); p.typed = fd.py; quizAnswer(r === 'ok' || r === 'notone', r === 'notone'); }
  else if (kind === 'type') { const it = p.items[p.i]; p.input = fd.t; if (!fd.t.trim()) return toast('Hãy gõ câu trả lời trước.'); p.res = ZH.lcsMarks(fd.t, plain(it[0])); if (p.res.score >= .85) p.ok++; render(); say(plain(it[0])); }
  else if (kind === 'sum') { p.v = [fd.s0, fd.s1, fd.s2]; p.show = true; render(); }
  else if (kind === 'scene') { p.answer = (fd.a || '').trim(); p.stage = 'model'; render(); say(SC(p.sid).turns[p.i].a[0]); }
  else if (kind === 'note') { const zh = (fd.zh || '').trim(); if (!zh) return toast('Hãy gõ một câu tiếng Trung.'); S.notes.push({ id: Date.now().toString(36), d: today(), zh, vi: (fd.vi || '').trim() }); if (S.notes.length > 500) S.notes = S.notes.slice(-500); markDay('type'); S.xp += 3; save(); render(); if (/[\u3400-\u9fff]/.test(zh)) say(zh); }
  else if (kind === 'onboard') { Object.assign(S.profile, { name: fd.name.trim(), start: fd.start || today(), morning: fd.morning || '08:30', evening: fd.evening || '20:30', onboarded: true }); save(); UI.view = 'main'; UI.tab = 'home'; render(); toast('🚀 Bắt đầu lộ trình 24 tuần! Giai đoạn đầu học bằng pinyin.'); }
  else if (kind === 'auth') {
    const m = f.dataset.m; UI.busy = true; UI.err = ''; render();
    try {
      if (m === 'login') await CLOUD.emailSignIn(fd.email, fd.pass);
      else if (m === 'register') await CLOUD.emailSignUp(fd.name, fd.email, fd.pass);
      else { await CLOUD.resetPassword(fd.email); UI.authMode = 'login'; toast('📧 Đã gửi link đặt lại mật khẩu. Kiểm tra hộp thư (cả mục Spam).'); }
    } catch (e) { UI.err = authErr(e); }
    UI.busy = false; render();
  }
});
document.addEventListener('input', ev => {
  const e = ev.target;
  if (e.dataset.input === 'gq') { UI.gq = e.value; if (!ev.isComposing) render(); }
  else if (e.id === 'ty-in' && UI.play) UI.play.input = e.value;
  else if (e.id === 'sc-in' && UI.play) UI.play.answer = e.value;
  else if (e.id === 'q-py' && UI.play) UI.play.typed = e.value;
  else if (/^sum\d$/.test(e.id) && UI.play) UI.play.v[+e.id.slice(3)] = e.value;
  lastAct = Date.now();
});
document.addEventListener('compositionend', ev => { if (ev.target.dataset && ev.target.dataset.input === 'gq') { UI.gq = ev.target.value; render(); } });
document.addEventListener('change', ev => {
  const e = ev.target;
  if (e.dataset.set) { S.set[e.dataset.set] = e.checked; save(); render(); }
  else if (e.dataset.setv) { S.set[e.dataset.setv] = e.type === 'range' ? +e.value : e.value; save(); applyTheme(); render(); }
  else if (e.dataset.prof) { const k = e.dataset.prof; S.profile[k] = k === 'goal' ? +e.value : e.value; if (k === 'name' && !e.value.trim()) return; save(); render(); }
  else if (e.dataset.act === 'restore' && e.files[0]) {
    const r = new FileReader();
    r.onload = () => { try { const j = JSON.parse(r.result); if (!j || j.app !== 'zhuli' || !j.data) throw 0; if (!confirm('Khôi phục sẽ thay toàn bộ tiến độ hiện tại bằng dữ liệu trong file. Tiếp tục?')) return; S = merge(DEF(), j.data); save(); applyTheme(); render(); toast('✅ Đã khôi phục dữ liệu'); } catch (x) { toast('File sao lưu không hợp lệ.'); } };
    r.readAsText(e.files[0]); e.value = '';
  }
});
document.addEventListener('keydown', ev => {
  if (ev.key === 'Escape') { if (UI.sheet) { UI.sheet = null; render(); } }
  lastAct = Date.now();
});

/* ---------- đếm thời gian học ---------- */
let lastAct = Date.now();
setInterval(() => {
  if (UI.view !== 'play' || document.hidden || Date.now() - lastAct > 120000) return;
  dayRec().s += 10; save(true);
}, 10000);
['touchstart', 'pointerdown', 'scroll'].forEach(t => addEventListener(t, () => { lastAct = Date.now(); }, { passive: true }));

/* ================= khởi động & đồng bộ ================= */
function applyRemote(doc) {
  if (!doc || !doc.data) return;
  if ((doc.updatedAt || 0) <= (S.updatedAt || 0)) return;
  S = merge(DEF(), doc.data); writeLocal(); applyTheme();
}
async function onUser(u) {
  if (unwatch) { unwatch(); unwatch = null; }
  if (!u) {
    ME = null;
    if (localStorage.getItem(MODE_KEY) === 'guest') { S = readLocal(KEY()) || DEF(); UI.view = S.profile.onboarded ? 'main' : 'onboard'; }
    else { UI.view = 'welcome'; S = DEF(); }
    applyTheme(); render(); return;
  }
  ME = u; localStorage.removeItem(MODE_KEY);
  S = readLocal(KEY()) || DEF();
  try {
    const remote = await CLOUD.load(u.uid);
    if (remote && remote.data) { if ((remote.updatedAt || 0) >= (S.updatedAt || 0)) S = merge(DEF(), remote.data); else dirty = true; }
    else {
      const guest = readLocal('zhuli:data:guest');
      if (guest && (guest.xp > 0 || Object.keys(guest.lessons).length)) { S = guest; toast('☁️ Đã đưa tiến độ trên máy này lên tài khoản'); }
      dirty = true;
    }
  } catch (e) { console.warn('Không tải được dữ liệu đám mây', e); UI.syncErr = 'Đang ngoại tuyến — sẽ đồng bộ khi có mạng.'; }
  if (!S.profile.name) S.profile.name = u.name;
  writeLocal(); if (dirty) { S.updatedAt = Date.now(); push(); }
  unwatch = CLOUD.watch(u.uid, (doc, pending) => {
    if (pending || !doc) return;
    if ((doc.updatedAt || 0) > (S.updatedAt || 0)) { if (UI.view === 'play') remoteWaiting = doc; else { applyRemote(doc); render(); } }
  }, e => console.warn('Theo dõi dữ liệu lỗi', e));
  applyTheme();
  UI.view = S.profile.onboarded ? 'main' : 'onboard';
  if (UI.view === 'onboard' && !S.profile.name) S.profile.name = u.name;
  render();
}
async function boot() {
  render();
  CLOUD = await Promise.race([new Promise(r => { if ('__cloudEarly' in window) r(window.__cloudEarly); else window.__cloudResolve = r; }), new Promise(r => setTimeout(() => r(null), 8000))]);
  const hash = location.hash.replace('#', '');
  if (hash) history.replaceState(null, '', location.pathname + location.search);
  if (hash === 'guest') localStorage.setItem(MODE_KEY, 'guest');
  if (CLOUD) {
    let first = true;
    CLOUD.onAuth(u => {
      onUser(u);
      if (first && !u && (hash === 'register' || hash === 'login')) { UI.authMode = hash; UI.view = 'auth'; render(); }
      first = false;
    });
  } else {
    if (hash === 'register' || hash === 'login') localStorage.setItem(MODE_KEY, 'guest');
    onUser(null);
  }
}
if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
boot();
