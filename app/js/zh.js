/* ZhùLǐ — tiện ích tiếng Trung: đọc (TTS), nghe giọng nói, số đếm, so pinyin, so câu. */
const ZH = (() => {
  /* ---------- đọc bằng giọng máy (Web Speech API) ---------- */
  let voices = [];
  const loadVoices = () => { try { voices = speechSynthesis.getVoices().filter(v => /^(zh|cmn)/i.test(v.lang)); } catch (e) { voices = []; } };
  if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
  const pickVoice = pref => {
    if (!voices.length) loadVoices();
    if (pref) { const v = voices.find(x => x.voiceURI === pref); if (v) return v; }
    return voices.find(v => /zh[-_]CN/i.test(v.lang) && /(natural|online|neural|premium|enhanced)/i.test(v.name))
      || voices.find(v => /zh[-_]CN/i.test(v.lang)) || voices.find(v => /cmn|zh[-_]Hans/i.test(v.lang)) || voices[0] || null;
  };
  function speak(text, opt = {}) {
    return new Promise(res => {
      if (!('speechSynthesis' in window) || !text) return res(false);
      try {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(String(text).replace(/\s+/g, ''));
        u.lang = 'zh-CN';
        const v = pickVoice(opt.voice); if (v) u.voice = v;
        u.rate = opt.rate || 0.85; u.pitch = 1;
        let ok = false; const fin = () => { if (!ok) { ok = true; res(true); } };
        u.onend = fin; u.onerror = fin;
        setTimeout(fin, 2500 + String(text).length * 600 / (u.rate || 1));
        speechSynthesis.speak(u);
      } catch (e) { res(false); }
    });
  }
  const stop = () => { try { speechSynthesis.cancel(); } catch (e) {} };
  const ttsOk = () => 'speechSynthesis' in window;
  const voiceList = () => { loadVoices(); return voices.map(v => ({ id: v.voiceURI, name: `${v.name} (${v.lang})` })); };

  /* ---------- nhận giọng nói (Chrome / Android / Safari) ----------
     Phiên nghe liên tục: nghe đến khi người học chạm nút lần nữa (đã đọc xong) hoặc hết giờ.
     Android hay tự ngắt khi im lặng → tự khởi động lại; báo đúng nguyên nhân lỗi. */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const srOk = () => !!SR;
  const UA = navigator.userAgent || '';
  const inApp = /FBAN|FBAV|Instagram|Zalo|Line\/|MicroMessenger|TikTok|; wv\)/i.test(UA);
  const isIOS = /iPhone|iPad|iPod/i.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  // lời giải thích lỗi bằng tiếng Việt
  function srErrText(code) {
    switch (code) {
      case 'nosr': return inApp
        ? 'Trình duyệt trong ứng dụng (Zalo, Facebook…) không hỗ trợ nhận giọng nói. Hãy mở trang bằng Chrome (Android) hoặc Safari (iPhone).'
        : 'Trình duyệt này không hỗ trợ nhận giọng nói. Hãy dùng Chrome trên Android hoặc Safari trên iPhone.';
      case 'not-allowed': return isIOS
        ? 'Chưa có quyền dùng micro. iPhone: Cài đặt → Safari → Micro → Cho phép (hoặc chạm "aA" trên thanh địa chỉ → Cài đặt trang web → Micro).'
        : 'Chưa có quyền dùng micro. Chạm biểu tượng ổ khoá cạnh địa chỉ trang → Quyền → Micro → Cho phép, rồi tải lại trang.';
      case 'service-not-allowed': return isIOS
        ? 'iPhone đang tắt dịch vụ nhận giọng nói. Vào Cài đặt → Chung → Bàn phím → bật "Đọc chính tả"' + (standalone ? '; nếu vẫn lỗi, mở app bằng Safari thay vì biểu tượng ngoài màn hình chính.' : '.')
        : 'Dịch vụ nhận giọng nói bị chặn. Kiểm tra quyền micro của trình duyệt và ứng dụng Google trong Cài đặt điện thoại.';
      case 'audio-capture': return 'Không mở được micro. Có thể ứng dụng khác (gọi điện, ghi âm, Zalo) đang giữ micro — hãy tắt chúng rồi thử lại.';
      case 'network': return 'Mất kết nối tới máy chủ nhận giọng nói. Chức năng này cần Internet — kiểm tra Wi-Fi/4G rồi thử lại.';
      case 'language-not-supported': return 'Thiết bị chưa hỗ trợ nhận tiếng Trung. Android: mở ứng dụng Google → Cài đặt → Giọng nói → Ngôn ngữ → thêm 中文 (普通话).';
      case 'no-speech': return 'Micro không thu được tiếng nói nào. Hãy nói to, rõ, cách micro khoảng 10–20 cm, ngay sau khi nút chuyển sang "Đang nghe".';
      case 'empty': return 'Micro có thu âm nhưng máy không nhận ra câu tiếng Trung nào. Hãy đọc chậm và rõ hơn, rồi thử lại.';
      case 'busy': return 'Micro đang bận. Đợi 1–2 giây rồi chạm lại.';
      default: return 'Nhận giọng nói gặp lỗi (' + code + '). Hãy thử lại; nếu vẫn lỗi, tải lại trang.';
    }
  }
  let active = null;
  /* listenSession({ onUpdate(text, state), maxMs }) → { stop(), cancel(), done: Promise<{ alts:[text…] }> }
     state: 'starting' | 'listening' | 'speech' | 'stopping' */
  function listenSession(opt = {}) {
    const onUpdate = opt.onUpdate || (() => {});
    const maxMs = opt.maxMs || 45000;
    let resolve, reject;
    const done = new Promise((a, b) => { resolve = a; reject = b; });
    if (!SR) { reject(new Error('nosr')); return { stop() {}, cancel() {}, done }; }
    if (active) active.cancel();
    stop(); // tắt giọng đọc mẫu để không lẫn vào micro
    let finals = [];       // văn bản đã chốt của các lượt trước (khi Android tự ngắt rồi bật lại)
    let cur = { fin: [], interim: '', longest: '' }; // lượt hiện tại
    let alts = [];         // các phương án của kết quả cuối
    let stopping = false, cancelled = false, finished = false, lastErr = null, heardAudio = false, restarts = 0, rec = null;
    const t0 = Date.now();
    const text = () => finals.join('') + cur.fin.join('') + cur.interim;
    const candidates = () => {
      const base = finals.join('');
      const c = [text(), base + cur.longest, ...alts.map(a => base + a)];
      return [...new Set(c.map(x => x.trim()).filter(Boolean))];
    };
    const finish = () => {
      if (finished) return; finished = true; clearTimeout(maxT); clearTimeout(stopT);
      if (active === api) active = null;
      const c = candidates();
      if (cancelled) reject(new Error('aborted'));
      else if (c.length) resolve({ alts: c });
      else reject(new Error(lastErr && lastErr !== 'aborted' ? lastErr : heardAudio ? 'empty' : 'no-speech'));
    };
    const start = () => {
      rec = new SR();
      rec.lang = 'zh-CN'; rec.continuous = true; rec.interimResults = true; rec.maxAlternatives = 3;
      rec.onstart = () => onUpdate(text(), 'listening');
      rec.onaudiostart = () => onUpdate(text(), 'listening');
      rec.onsoundstart = rec.onspeechstart = () => { heardAudio = true; onUpdate(text(), 'speech'); };
      rec.onresult = e => {
        heardAudio = true;
        const fin = [], longest = []; let interim = '';
        for (let i = 0; i < e.results.length; i++) {
          const r = e.results[i], t = r[0].transcript;
          if (r.isFinal) { fin.push(t); if (i === e.results.length - 1 || i === e.resultIndex) alts = [...r].map(a => a.transcript); }
          else interim += t;
          longest.push(t);
        }
        // Android đôi khi lặp lại văn bản cũ trong mỗi kết quả → giữ thêm kết quả dài nhất để chấm điểm
        cur = { fin, interim, longest: longest.sort((a, b) => b.length - a.length)[0] || '' };
        onUpdate(text(), 'speech');
      };
      rec.onerror = e => { lastErr = e.error || 'err'; };
      rec.onend = () => {
        // gộp lượt vừa xong
        const got = cur.fin.join('') + cur.interim;
        if (got) finals.push(got);
        cur = { fin: [], interim: '', longest: '' };
        const fatal = ['not-allowed', 'service-not-allowed', 'audio-capture', 'language-not-supported'].includes(lastErr);
        if (!stopping && !fatal && Date.now() - t0 < maxMs && restarts < 12 && lastErr !== 'network') {
          restarts++; lastErr = null;
          try { start(); return; } catch (err) { lastErr = 'busy'; }
        }
        finish();
      };
      rec.start();
    };
    const maxT = setTimeout(() => api.stop(), maxMs);
    let stopT = null;
    const api = {
      stop() { // người học đã đọc xong: dừng và lấy kết quả cuối cùng
        if (stopping || finished) return; stopping = true; onUpdate(text(), 'stopping');
        try { rec && rec.stop(); } catch (e) {}
        stopT = setTimeout(() => { try { rec && rec.abort(); } catch (e) {} finish(); }, 2500); // Safari đôi khi không gọi onend
      },
      cancel() { stopping = true; cancelled = true; try { rec && rec.abort(); } catch (e) {} finish(); },
      done,
    };
    try { start(); active = api; onUpdate('', 'starting'); }
    catch (e) { finished = true; clearTimeout(maxT); reject(new Error(e && e.name === 'InvalidStateError' ? 'busy' : 'err')); }
    return api;
  }
  // tương thích cũ: nghe một câu rồi tự dừng sau 9 giây
  function listen() { const s = listenSession({ maxMs: 9000 }); return s.done.then(r => r.alts); }
  // kiểm tra micro: đo âm lượng trong ~3 giây (không dùng chung lúc với nhận giọng nói)
  async function micTest(onLevel) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('nosr');
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch (e) { throw new Error(e.name === 'NotAllowedError' ? 'not-allowed' : e.name === 'NotFoundError' ? 'audio-capture' : 'audio-capture'); }
    const AC = window.AudioContext || window.webkitAudioContext, ac = new AC();
    try {
      await ac.resume();
      const an = ac.createAnalyser(); an.fftSize = 1024; ac.createMediaStreamSource(stream).connect(an);
      const buf = new Float32Array(an.fftSize); let peak = 0;
      const t0 = Date.now();
      while (Date.now() - t0 < 3000) {
        await new Promise(r => setTimeout(r, 80));
        an.getFloatTimeDomainData(buf);
        let sum = 0; for (const v of buf) sum += v * v;
        const lvl = Math.min(1, Math.sqrt(sum / buf.length) * 8);
        peak = Math.max(peak, lvl); onLevel && onLevel(lvl);
      }
      return peak;
    } finally { stream.getTracks().forEach(t => t.stop()); try { ac.close(); } catch (e) {} }
  }

  /* ---------- tách pinyin thành âm tiết (để tô màu theo từng chữ Hán) ---------- */
  const FOLD = { 'ü': 'v', 'Ü': 'v' };
  const fold = s => [...s].map(ch => FOLD[ch] || ch.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()).join('');
  const SYL = /^(?:(?:zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?(?:(?:iang|iong|uang|ueng|ang|eng|ing|ong)(?![aeiouv])|(?:ian|uan|van|an|en|in|un|vn)(?![aeiouv])|iao|uai|ai|ei|ao|ou|ia|ie|iu|ua|uo|ui|ue|ve|er(?![aeiouv])|a|o|e|i|u|v)|r(?![aeiouv]))/;
  // trả về [{ t: chuỗi gốc, syl: true|false }]
  function pySyllables(py) {
    const out = [], src = [...String(py || '')], f = [...fold(src.join(''))];
    let i = 0, plainBuf = '';
    const flush = () => { if (plainBuf) { out.push({ t: plainBuf, syl: false }); plainBuf = ''; } };
    while (i < src.length) {
      const acro = /[0-9]/.test(src[i]) || (/[A-Z]/.test(src[i]) && /[A-Z0-9]/.test(src[i + 1] || ''));
      const m = !acro && /[a-z]/.test(f[i]) ? SYL.exec(f.slice(i).join('')) : null;
      if (m && m[0].length) { flush(); out.push({ t: src.slice(i, i + m[0].length).join(''), syl: true }); i += m[0].length; }
      else if (/[0-9A-Z]/.test(src[i])) { flush(); let j = i; while (j < src.length && /[0-9A-Z]/.test(src[j])) { out.push({ t: src[j], syl: true }); j++; } i = j; }
      else { plainBuf += src[i]; i++; }
    }
    flush();
    return out;
  }

  /* ---------- số → chữ Hán ---------- */
  const D = '零一二三四五六七八九';
  function sec(x) { // 1..9999
    const ds = [Math.floor(x / 1000), Math.floor(x / 100) % 10, Math.floor(x / 10) % 10, x % 10], u = ['千', '百', '十', ''];
    let s = '', zero = false;
    ds.forEach((d, i) => { if (!d) { if (s) zero = true; return; } if (zero) { s += '零'; zero = false; } s += D[d] + u[i]; });
    return s;
  }
  function int(n) {
    n = Math.floor(Math.abs(n));
    if (n === 0) return '零';
    const yi = Math.floor(n / 1e8), wan = Math.floor(n / 1e4) % 1e4, rest = n % 1e4;
    let s = '';
    if (yi) s += sec(yi) + '亿';
    if (wan) { if (s && wan < 1000) s += '零'; s += sec(wan) + '万'; }
    if (rest) { if (s && (rest < 1000 || !wan)) s += '零'; s += sec(rest); }
    s = s.replace(/零+/g, '零');
    if (s.startsWith('一十')) s = s.slice(1);
    return s.replace(/^二(?=[千万亿])/, '两');
  }
  function num(n) { // hỗ trợ số thập phân: 12.5 → 十二点五
    const [a, b] = String(n).split('.');
    return int(+a) + (b ? '点' + [...b].map(d => D[+d]).join('') : '');
  }

  /* ---------- pinyin ---------- */
  const MARK = { '\u0304': 1, '\u0301': 2, '\u030C': 3, '\u0300': 4 };
  // chuẩn hóa: bỏ dấu thanh, ü → v, bỏ khoảng trắng/dấu nháy/số; trả về { base, tones[] } (tones: chỉ các âm tiết có thanh 1-4)
  function parsePy(s) {
    s = String(s || '').toLowerCase().normalize('NFD').replace(/u:/g, 'v').replace(/u\u0308/g, 'v');
    const tones = [];
    for (const ch of s) { if (MARK[ch]) tones.push(MARK[ch]); else if (/[1-4]/.test(ch)) tones.push(+ch); }
    const base = s.replace(/[\u0300-\u036f]/g, '').replace(/[^a-zv]/g, '');
    return { base, tones };
  }
  // so pinyin người học gõ với đáp án. Kết quả: 'ok' | 'notone' (đúng âm, không gõ thanh) | 'tone' (sai thanh) | 'no'
  function checkPy(input, target) {
    const a = parsePy(input), b = parsePy(target);
    if (!a.base) return 'no';
    if (a.base !== b.base) return 'no';
    if (!a.tones.length) return 'notone';
    return a.tones.join() === b.tones.join() ? 'ok' : 'tone';
  }

  /* ---------- so câu chữ Hán (độ khớp theo dãy con chung dài nhất) ---------- */
  const clean = s => String(s || '').replace(/[\s，。？！、；：,.?!;:“”"'（）()·…—-]/g, '').toUpperCase();
  function lcsMarks(input, target) {
    const a = [...clean(input)], b = [...clean(target)];
    const m = a.length, n = b.length, L = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const hit = new Array(n).fill(false);
    let i = 0, j = 0;
    while (i < m && j < n) { if (a[i] === b[j]) { hit[j] = true; i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
    const score = n ? L[0][0] / Math.max(n, m) : 0;
    return { chars: b, hit, score };
  }

  return { speak, stop, ttsOk, voiceList, srOk, listen, listenSession, srErrText, micTest, pySyllables, num, int, parsePy, checkPy, clean, lcsMarks };
})();
