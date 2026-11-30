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

  /* ---------- nhận giọng nói (Chrome / Android / Safari) ---------- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const srOk = () => !!SR;
  function listen() {
    return new Promise((res, rej) => {
      if (!SR) return rej(new Error('nosr'));
      const r = new SR(); r.lang = 'zh-CN'; r.interimResults = false; r.maxAlternatives = 3;
      let got = false;
      r.onresult = e => { got = true; const alts = [...e.results[0]].map(a => a.transcript); res(alts); };
      r.onerror = e => { if (!got) rej(new Error(e.error || 'err')); };
      r.onend = () => { if (!got) rej(new Error('nospeech')); };
      try { r.start(); } catch (e) { rej(e); }
      setTimeout(() => { try { r.stop(); } catch (e) {} }, 9000);
    });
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

  return { speak, stop, ttsOk, voiceList, srOk, listen, num, int, parsePy, checkPy, clean, lcsMarks };
})();
