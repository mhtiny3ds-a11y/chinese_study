/* Gốc Vững 4 — KHO KIẾN THỨC GỐC lớp 1, 2, 3 (Toán + Tiếng Việt) và các hàm tạo câu hỏi.
   Mỗi "gốc" được bài lớp 4 gọi lại ở phần "Nhớ lại gốc", và được nhắc lại theo lịch ôn ngắt quãng ở tab Hôm nay. */
(function (W) {
  'use strict';
  /* ---------- tiện ích ---------- */
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fmt = n => { const s = String(Math.abs(n)); let o = ''; for (let i = 0; i < s.length; i++) { if (i && (s.length - i) % 3 === 0) o += ' '; o += s[i]; } return (n < 0 ? '−' : '') + o; };
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  // Trắc nghiệm: đáp án đúng + các phương án nhiễu (tự loại trùng, tự trộn)
  function mc(q, right, wrongs, extra) {
    const seen = new Set([String(right)]); const opts = [right];
    for (const w of wrongs) { if (opts.length >= 4) break; if (w === undefined || w === null || seen.has(String(w))) continue; seen.add(String(w)); opts.push(w); }
    const o = shuffle(opts);
    return Object.assign({ t: 'mc', q, opts: o.map(String), a: o.indexOf(right) }, extra || {});
  }
  // Điền số / điền đáp án ngắn (bàn phím số lớn trên màn hình)
  const num = (q, a, extra) => Object.assign({ t: 'num', q, a: String(a) }, extra || {});
  // Câu hỏi từ ngân hàng cố định: [câu hỏi, [đúng, nhiễu...], gợi ý, giải thích]
  const fromBank = b => { const [q, o, hint, exp] = b; return mc(q, o[0], o.slice(1), { hint, exp }); };

  /* ---------- đọc số bằng chữ (dùng nhiều ở lớp 4) ---------- */
  const DIGIT = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
  function read3(n, full) { // n < 1000; full = nhóm không đứng đầu → đọc đủ "không trăm"
    const h = Math.floor(n / 100), t = Math.floor(n / 10) % 10, u = n % 10; const w = [];
    if (h || full) w.push(DIGIT[h] + ' trăm');
    if (t === 0) { if (u && (h || full)) w.push('linh'); }
    else if (t === 1) w.push('mười');
    else w.push(DIGIT[t] + ' mươi');
    if (u) { if (u === 1 && t > 1) w.push('mốt'); else if (u === 5 && t > 0) w.push('lăm'); else w.push(DIGIT[u]); }
    return w.join(' ');
  }
  function readVN(n) {
    if (n === 0) return 'không';
    const units = ['', ' nghìn', ' triệu', ' tỉ']; const g = []; let x = n;
    while (x > 0) { g.push(x % 1000); x = Math.floor(x / 1000); }
    const out = [];
    for (let i = g.length - 1; i >= 0; i--) { if (g[i] === 0) continue; out.push(read3(g[i], i < g.length - 1) + units[i]); }
    return out.join(' ');
  }

  const LIB = { R, pick, shuffle, fmt, gcd, mc, num, fromBank, readVN };

  /* =====================================================================
     GỐC TOÁN — lớp 1, 2, 3
     ly: lời nhắc thật ngắn (mỗi dòng một ý) · vd: ví dụ có lời giải · gen: tạo 1 câu hỏi
     ===================================================================== */
  const TOAN = [
    { id: 't1_lienke', lop: 1, icon: '🔢', ten: 'Số liền trước, số liền sau',
      ly: ['Số liền sau = số đó cộng thêm 1.', 'Số liền trước = số đó bớt đi 1.', 'Mẹo: tưởng tượng các số xếp hàng trên tia số, liền sau đứng bên phải.'],
      vd: 'Số liền sau của 49 là 50.\nSố liền trước của 70 là 69.',
      gen() { const big = Math.random() < .5; const n = big ? R(1000, 99999) : R(10, 99); const s = Math.random() < .5;
        return num(`Số liền ${s ? 'sau' : 'trước'} của ${fmt(n)} là bao nhiêu?`, s ? n + 1 : n - 1, { hint: s ? 'Liền sau: cộng thêm 1.' : 'Liền trước: bớt đi 1.', exp: `${fmt(n)} ${s ? '+' : '−'} 1 = ${fmt(s ? n + 1 : n - 1)}` }); } },
    { id: 't1_cong20', lop: 1, icon: '➕', ten: 'Cộng, trừ trong phạm vi 20',
      ly: ['Cộng qua 10: tách số thứ hai để "làm tròn 10" trước.', 'Ví dụ 8 + 5: tách 5 = 2 + 3 → 8 + 2 = 10 → 10 + 3 = 13.', 'Trừ: đếm lùi, hoặc nghĩ "số nào cộng với số trừ thì bằng số bị trừ".'],
      vd: '9 + 6 = 9 + 1 + 5 = 10 + 5 = 15\n14 − 6: vì 6 + 8 = 14 nên 14 − 6 = 8',
      gen() { if (Math.random() < .55) { const a = R(5, 9), b = R(11 - a, 9); return num(`${a} + ${b} = ?`, a + b, { hint: `Tách ${b} để ${a} được tròn 10: ${a} + ${10 - a} = 10.`, exp: `${a} + ${10 - a} = 10, còn ${b - (10 - a)} → ${a + b}` }); }
        const c = R(11, 18), b = R(c - 9, 9); return num(`${c} − ${b} = ?`, c - b, { hint: `Nghĩ: ${b} cộng mấy thì bằng ${c}?`, exp: `${b} + ${c - b} = ${c} nên ${c} − ${b} = ${c - b}` }); } },
    { id: 't2_conghn', lop: 2, icon: '🧮', ten: 'Cộng có nhớ (đặt tính)',
      ly: ['Đặt tính: hàng đơn vị thẳng hàng đơn vị, chục thẳng chục.', 'Tính từ PHẢI sang TRÁI.', 'Cộng được 10 trở lên: viết chữ số đơn vị, NHỚ 1 sang hàng bên trái.'],
      vd: '  47\n+ 38\n────\n  85\n7 + 8 = 15, viết 5 nhớ 1; 4 + 3 = 7, thêm 1 bằng 8.',
      gen() { const big = Math.random() < .5; const a = big ? R(1000, 8999) : R(15, 69), b = big ? R(100, 999) : R(15, 29);
        return num(`Đặt tính rồi tính: ${fmt(a)} + ${fmt(b)}`, a + b, { hint: 'Cộng từ phải sang trái, nhớ dấu "nhớ 1" khi được 10 trở lên.', exp: `${fmt(a)} + ${fmt(b)} = ${fmt(a + b)}`, col: [a, b, '+'] }); } },
    { id: 't2_truhn', lop: 2, icon: '➖', ten: 'Trừ có nhớ (đặt tính)',
      ly: ['Tính từ phải sang trái.', 'Chữ số trên nhỏ hơn chữ số dưới: MƯỢN 1 chục (thêm 10 vào số trên).', 'Đã mượn thì hàng bên trái phải TRẢ: cộng thêm 1 vào số trừ ở hàng đó.'],
      vd: '  62\n− 27\n────\n  35\n2 không trừ được 7, lấy 12 − 7 = 5, viết 5 nhớ 1; 2 thêm 1 là 3, 6 − 3 = 3.',
      gen() { const big = Math.random() < .5; const b = big ? R(100, 999) : R(12, 39); const a = b + (big ? R(500, 8000) : R(10, 50));
        return num(`Đặt tính rồi tính: ${fmt(a)} − ${fmt(b)}`, a - b, { hint: 'Không trừ được thì mượn 10, rồi nhớ trả 1 ở hàng bên trái.', exp: `${fmt(a)} − ${fmt(b)} = ${fmt(a - b)}. Thử lại: ${fmt(a - b)} + ${fmt(b)} = ${fmt(a)} ✓`, col: [a, b, '−'] }); } },
    { id: 't2_chanle', lop: 2, icon: '⚖️', ten: 'Số chẵn, số lẻ',
      ly: ['Chỉ cần nhìn CHỮ SỐ CUỐI CÙNG (hàng đơn vị).', 'Tận cùng 0, 2, 4, 6, 8 → số chẵn.', 'Tận cùng 1, 3, 5, 7, 9 → số lẻ.'],
      vd: '3 456 tận cùng là 6 → chẵn.\n10 001 tận cùng là 1 → lẻ.',
      gen() { const n = R(10, 999999); const ch = n % 2 === 0; return mc(`Số ${fmt(n)} là số chẵn hay số lẻ?`, ch ? 'Số chẵn' : 'Số lẻ', [ch ? 'Số lẻ' : 'Số chẵn'], { hint: `Nhìn chữ số cuối: ${n % 10}.`, exp: `Chữ số cuối là ${n % 10} → ${ch ? 'chẵn' : 'lẻ'}.` }); } },
    { id: 't2_bang25', lop: 2, icon: '✖️', ten: 'Bảng nhân 2 và 5',
      ly: ['Phép nhân là phép cộng các số GIỐNG NHAU.', '3 × 5 = 5 + 5 + 5 = 15.', 'Bảng 5 luôn tận cùng 0 hoặc 5; bảng 2 là đếm thêm 2.'],
      vd: '5 × 4 = 5 + 5 + 5 + 5 = 20',
      gen() { const a = pick([2, 5]), b = R(1, 10); return num(`${a} × ${b} = ?`, a * b, { hint: `Đếm thêm ${a}, đếm ${b} lần.`, exp: `${a} × ${b} = ${a * b}` }); } },
    { id: 't2_dodai', lop: 2, icon: '📏', ten: 'Đơn vị đo độ dài (cm, dm, m, km)',
      ly: ['1 dm = 10 cm; 1 m = 10 dm = 100 cm; 1 km = 1000 m.', 'Đổi từ đơn vị LỚN sang NHỎ: nhân. Từ NHỎ sang LỚN: chia.', 'Nhớ "bậc thang": km → hm → dam → m → dm → cm → mm, mỗi bậc gấp 10.'],
      vd: '3 m = 300 cm\n50 dm = 5 m',
      gen() { const t = R(0, 2); if (t === 0) { const m = R(2, 9); return num(`${m} m = ? cm`, m * 100, { hint: '1 m = 100 cm.', exp: `${m} × 100 = ${m * 100} cm` }); }
        if (t === 1) { const d = R(2, 9); return num(`${d} dm = ? cm`, d * 10, { hint: '1 dm = 10 cm.', exp: `${d} × 10 = ${d * 10} cm` }); }
        const k = R(2, 9); return num(`${k} km = ? m`, k * 1000, { hint: '1 km = 1000 m.', exp: `${k} × 1000 = ${fmt(k * 1000)} m` }); } },
    { id: 't2_gio', lop: 2, icon: '⏰', ten: 'Giờ, phút, ngày, tháng',
      ly: ['1 giờ = 60 phút; 1 ngày = 24 giờ.', 'Kim ngắn chỉ GIỜ, kim dài chỉ PHÚT.', 'Kim dài chỉ số 3 → 15 phút; số 6 → 30 phút (rưỡi); số 9 → 45 phút.'],
      vd: '2 giờ = 120 phút\n8 giờ 30 phút = 8 giờ rưỡi',
      gen() { const t = R(0, 2); if (t === 0) { const h = R(2, 5); return num(`${h} giờ = ? phút`, h * 60, { hint: '1 giờ = 60 phút.', exp: `${h} × 60 = ${h * 60} phút` }); }
        if (t === 1) { const k = pick([[3, 15], [6, 30], [9, 45], [12, 0], [4, 20]]); return num(`Kim dài chỉ vào số ${k[0]}. Đó là bao nhiêu phút?`, k[1], { hint: 'Mỗi số trên mặt đồng hồ cách nhau 5 phút.', exp: `${k[0]} × 5 = ${k[1]} phút` }); }
        const d = R(2, 4); return num(`${d} ngày = ? giờ`, d * 24, { hint: '1 ngày = 24 giờ.', exp: `${d} × 24 = ${d * 24} giờ` }); } },
    { id: 't3_bangnhan', lop: 3, icon: '🧠', ten: 'Bảng nhân 2 → 9',
      ly: ['Đổi chỗ không đổi kết quả: 7 × 8 = 8 × 7 → chỉ cần nhớ một nửa bảng!', 'Quên thì "đếm thêm": 6 × 7 = 6 × 6 + 6 = 36 + 6 = 42.', 'Bảng 9: chữ số hàng chục + hàng đơn vị luôn bằng 9 (9×4 = 36 → 3 + 6 = 9).'],
      vd: '7 × 8 = 56\n6 × 9 = 54 (5 + 4 = 9 ✓)',
      gen() { const a = R(3, 9), b = R(3, 9); return num(`${a} × ${b} = ?`, a * b, { hint: `Nhớ ${a} × ${b - 1} = ${a * (b - 1)}, thêm ${a} nữa.`, exp: `${a} × ${b} = ${a * b}` }); } },
    { id: 't3_bangchia', lop: 3, icon: '➗', ten: 'Bảng chia 2 → 9',
      ly: ['Chia là "ngược" của nhân.', '56 : 8 = ? → nghĩ: 8 nhân mấy bằng 56? → 8 × 7 = 56 → 56 : 8 = 7.'],
      vd: '42 : 6 = 7 vì 6 × 7 = 42',
      gen() { const a = R(2, 9), b = R(2, 9); return num(`${a * b} : ${a} = ?`, b, { hint: `${a} nhân mấy thì bằng ${a * b}?`, exp: `${a} × ${b} = ${a * b} nên ${a * b} : ${a} = ${b}` }); } },
    { id: 't3_hang', lop: 3, icon: '🏠', ten: 'Hàng đơn vị, chục, trăm, nghìn, chục nghìn',
      ly: ['Đếm từ PHẢI sang TRÁI: đơn vị → chục → trăm → nghìn → chục nghìn.', 'Mỗi hàng gấp 10 lần hàng bên phải nó.', 'Chữ số 0 nghĩa là hàng đó "không có gì", nhưng vẫn phải viết để giữ chỗ.'],
      vd: '45 307: 4 chục nghìn, 5 nghìn, 3 trăm, 0 chục, 7 đơn vị.\n45 307 = 40 000 + 5 000 + 300 + 7',
      gen() { const n = R(10000, 99999); const s = String(n); const names = ['chục nghìn', 'nghìn', 'trăm', 'chục', 'đơn vị']; const i = R(0, 4);
        return mc(`Trong số ${fmt(n)}, chữ số ở hàng ${names[i]} là chữ số nào?`, s[i], shuffle(s.split('').filter((c, k) => k !== i).concat(['0', '9', '1'])), { hint: 'Đếm từ phải sang trái: đơn vị, chục, trăm, nghìn, chục nghìn.', exp: `${s.split('').map((c, k) => c + ' (' + names[k] + ')').join(', ')}` }); } },
    { id: 't3_sosanh', lop: 3, icon: '🐊', ten: 'So sánh các số',
      ly: ['Số nào NHIỀU chữ số hơn thì lớn hơn.', 'Cùng số chữ số: so từng cặp từ TRÁI sang PHẢI, gặp cặp khác nhau đầu tiên thì dừng.', 'Miệng cá sấu (>, <) luôn há về phía số lớn.'],
      vd: '9 999 < 10 000 (4 chữ số < 5 chữ số)\n35 482 > 35 428 (đến hàng chục: 8 > 2)',
      gen() { const a = R(1000, 99999); let b = a; const s = String(a).split(''); const k = R(1, s.length - 1); s[k] = String((+s[k] + R(1, 8)) % 10); b = +s.join(''); if (Math.random() < .2) b = a;
        const r = a > b ? '>' : a < b ? '<' : '=';
        return mc(`${fmt(a)} … ${fmt(b)}`, r, ['>', '<', '='].filter(x => x !== r), { hint: 'So từng chữ số từ trái sang phải.', exp: `${fmt(a)} ${r} ${fmt(b)}` }); } },
    { id: 't3_nhan1', lop: 3, icon: '✖️', ten: 'Nhân với số có một chữ số',
      ly: ['Đặt tính, nhân từ PHẢI sang TRÁI.', 'Mỗi lần nhân được số có 2 chữ số: viết hàng đơn vị, NHỚ hàng chục.', 'Lần nhân sau: nhân xong rồi CỘNG thêm số nhớ.'],
      vd: '  126\n×   3\n─────\n  378\n3×6 = 18 viết 8 nhớ 1; 3×2 = 6 thêm 1 là 7; 3×1 = 3.',
      gen() { const a = R(12, 999), b = R(2, 9); return num(`${fmt(a)} × ${b} = ?`, a * b, { hint: 'Nhân từ hàng đơn vị, đừng quên cộng số nhớ.', exp: `${fmt(a)} × ${b} = ${fmt(a * b)}`, col: [a, b, '×'] }); } },
    { id: 't3_chia1', lop: 3, icon: '🍬', ten: 'Chia cho số có một chữ số',
      ly: ['Chia từ TRÁI sang PHẢI (ngược với cộng, trừ, nhân!).', 'Mỗi lượt 3 bước: CHIA → NHÂN → TRỪ, rồi hạ chữ số tiếp theo.', 'Số dư luôn NHỎ HƠN số chia.'],
      vd: '96 : 4\n9 chia 4 được 2, 2 × 4 = 8, 9 − 8 = 1\nHạ 6 được 16; 16 chia 4 được 4 → 96 : 4 = 24',
      gen() { const b = R(2, 9), q = R(11, 199); const r = Math.random() < .3 ? R(1, b - 1) : 0; const a = b * q + r;
        if (r) return num(`${a} : ${b} được thương là bao nhiêu? (bỏ qua số dư)`, q, { hint: 'Chia → nhân → trừ, lặp lại.', exp: `${a} : ${b} = ${q} (dư ${r})` });
        return num(`${a} : ${b} = ?`, q, { hint: 'Chia từ trái sang phải: chia → nhân → trừ → hạ.', exp: `${a} : ${b} = ${q}. Thử lại: ${q} × ${b} = ${a} ✓` }); } },
    { id: 't3_timx', lop: 3, icon: '🔍', ten: 'Tìm thành phần chưa biết',
      ly: ['Số hạng = Tổng − số hạng kia.', 'Số bị trừ = Hiệu + số trừ. Số trừ = Số bị trừ − hiệu.', 'Thừa số = Tích : thừa số kia. Số bị chia = Thương × số chia.', 'Mẹo: thay số nhỏ để kiểm tra, ví dụ ? + 2 = 5 → ? = 5 − 2.'],
      vd: '? + 35 = 80 → ? = 80 − 35 = 45\n? × 6 = 48 → ? = 48 : 6 = 8',
      gen() { const t = R(0, 3); const a = R(12, 90), b = R(3, 9);
        if (t === 0) return num(`? + ${a} = ${a + 47}. Số cần tìm là:`, 47, { hint: 'Số hạng = Tổng − số hạng kia.', exp: `${a + 47} − ${a} = 47` });
        if (t === 1) return num(`? − ${a} = 25. Số cần tìm là:`, a + 25, { hint: 'Số bị trừ = Hiệu + số trừ.', exp: `25 + ${a} = ${a + 25}` });
        if (t === 2) return num(`? × ${b} = ${b * 7}. Số cần tìm là:`, 7, { hint: 'Thừa số = Tích : thừa số kia.', exp: `${b * 7} : ${b} = 7` });
        return num(`? : ${b} = 12. Số cần tìm là:`, b * 12, { hint: 'Số bị chia = Thương × số chia.', exp: `12 × ${b} = ${b * 12}` }); } },
    { id: 't3_bieuthuc', lop: 3, icon: '🪜', ten: 'Tính giá trị biểu thức (thứ tự tính)',
      ly: ['Có NGOẶC: tính trong ngoặc trước.', 'Không ngoặc, có cả × : và + −: làm NHÂN, CHIA trước, CỘNG, TRỪ sau.', 'Chỉ có + − (hoặc chỉ × :): làm lần lượt từ TRÁI sang PHẢI.'],
      vd: '20 + 5 × 3 = 20 + 15 = 35\n(20 + 5) × 3 = 25 × 3 = 75',
      gen() { const a = R(10, 50), b = R(2, 9), c = R(2, 9); const t = R(0, 2);
        if (t === 0) return num(`${a} + ${b} × ${c} = ?`, a + b * c, { hint: 'Nhân trước, cộng sau.', exp: `${b} × ${c} = ${b * c}; ${a} + ${b * c} = ${a + b * c}` });
        if (t === 1) return num(`(${a} + ${b}) × ${c} = ?`, (a + b) * c, { hint: 'Trong ngoặc trước.', exp: `${a} + ${b} = ${a + b}; ${a + b} × ${c} = ${(a + b) * c}` });
        const d = b * c; return num(`${a} − ${d} : ${b} = ?`, a - c, { hint: 'Chia trước, trừ sau.', exp: `${d} : ${b} = ${c}; ${a} − ${c} = ${a - c}` }); } },
    { id: 't3_hinh', lop: 3, icon: '📐', ten: 'Chu vi, diện tích hình chữ nhật, hình vuông',
      ly: ['CHU VI = đường đi một vòng quanh hình (cộng tất cả các cạnh).', 'Chu vi HCN = (dài + rộng) × 2. Chu vi hình vuông = cạnh × 4.', 'DIỆN TÍCH = phần mặt bên trong. HCN = dài × rộng; hình vuông = cạnh × cạnh.', 'Diện tích có đơn vị "vuông": cm², dm², m².'],
      vd: 'HCN dài 8 cm, rộng 5 cm:\nChu vi = (8 + 5) × 2 = 26 cm\nDiện tích = 8 × 5 = 40 cm²',
      gen() { const d = R(5, 15), r = R(2, d - 1); const t = R(0, 2);
        if (t === 0) return num(`Hình chữ nhật dài ${d} cm, rộng ${r} cm. Chu vi là bao nhiêu xăng-ti-mét?`, (d + r) * 2, { hint: 'Chu vi = (dài + rộng) × 2.', exp: `(${d} + ${r}) × 2 = ${(d + r) * 2} cm` });
        if (t === 1) return num(`Hình chữ nhật dài ${d} cm, rộng ${r} cm. Diện tích là bao nhiêu xăng-ti-mét vuông?`, d * r, { hint: 'Diện tích = dài × rộng.', exp: `${d} × ${r} = ${d * r} cm²` });
        return num(`Hình vuông cạnh ${r} cm. Chu vi là bao nhiêu xăng-ti-mét?`, r * 4, { hint: 'Chu vi hình vuông = cạnh × 4.', exp: `${r} × 4 = ${r * 4} cm` }); } },
    { id: 't3_goc', lop: 3, icon: '📐', ten: 'Góc vuông, góc không vuông',
      ly: ['Góc gồm 1 ĐỈNH và 2 CẠNH xuất phát từ đỉnh.', 'Dùng ê-ke để kiểm tra góc vuông: đặt đỉnh góc vuông của ê-ke trùng đỉnh, một cạnh trùng cạnh.', 'Góc ở 4 đỉnh của hình chữ nhật, hình vuông đều là góc vuông.'],
      vd: 'Góc ở góc trang vở là góc vuông.',
      bank: [
        ['Hình chữ nhật có mấy góc vuông?', ['4', '2', '3', '0'], 'Nhìn 4 đỉnh của trang vở.', 'Hình chữ nhật có 4 góc vuông.'],
        ['Dụng cụ nào dùng để kiểm tra góc vuông?', ['Ê-ke', 'Com-pa', 'Thước dây', 'Đồng hồ'], 'Dụng cụ hình tam giác có một góc vuông.', 'Ê-ke dùng để kiểm tra và vẽ góc vuông.'],
        ['Một góc có mấy đỉnh?', ['1', '2', '3', '4'], 'Đỉnh là điểm chung của hai cạnh.', 'Góc có 1 đỉnh và 2 cạnh.'],
        ['Kim giờ và kim phút lúc 3 giờ đúng tạo thành góc gì?', ['Góc vuông', 'Góc không vuông nhỏ', 'Không tạo góc', 'Góc rất nhỏ'], 'Kim dài chỉ 12, kim ngắn chỉ 3.', 'Lúc 3 giờ, hai kim tạo thành góc vuông.']] },
    { id: 't3_gaplan', lop: 3, icon: '🎈', ten: 'Gấp lên, giảm đi một số lần',
      ly: ['GẤP lên 3 lần → NHÂN với 3.', 'GIẢM đi 3 lần → CHIA cho 3.', 'Còn "thêm 3 đơn vị" → CỘNG 3; "bớt 3 đơn vị" → TRỪ 3. Đừng nhầm!'],
      vd: '6 gấp lên 4 lần: 6 × 4 = 24\n24 giảm đi 4 lần: 24 : 4 = 6',
      gen() { const a = R(3, 12), k = R(2, 6); const t = R(0, 2);
        if (t === 0) return num(`${a} gấp lên ${k} lần được bao nhiêu?`, a * k, { hint: 'Gấp lên → nhân.', exp: `${a} × ${k} = ${a * k}` });
        if (t === 1) return num(`${a * k} giảm đi ${k} lần được bao nhiêu?`, a, { hint: 'Giảm đi … lần → chia.', exp: `${a * k} : ${k} = ${a}` });
        return mc(`"${a} thêm ${k} đơn vị" thì làm phép tính nào?`, `${a} + ${k}`, [`${a} × ${k}`, `${a} − ${k}`, `${a} : ${k}`], { hint: '"Thêm" khác với "gấp".', exp: 'Thêm → cộng; gấp → nhân.' }); } },
    { id: 't3_motphan', lop: 3, icon: '🍕', ten: 'Một phần mấy của một số',
      ly: ['Chia cái bánh thành các phần BẰNG NHAU.', 'Tìm 1/3 của 12: lấy 12 : 3 = 4.', 'Đây chính là "hạt giống" của PHÂN SỐ ở lớp 4.'],
      vd: '1/4 của 20 cái kẹo là 20 : 4 = 5 cái kẹo.',
      gen() { const k = R(2, 9), q = R(2, 9); return num(`1/${k} của ${k * q} là bao nhiêu?`, q, { hint: `Lấy ${k * q} chia cho ${k}.`, exp: `${k * q} : ${k} = ${q}` }); } },
    { id: 't3_lamtron', lop: 3, icon: '🎯', ten: 'Làm tròn số',
      ly: ['Nhìn chữ số NGAY BÊN PHẢI hàng cần làm tròn.', 'Chữ số đó < 5 (0,1,2,3,4) → giữ nguyên, các số sau thành 0.', 'Chữ số đó ≥ 5 (5,6,7,8,9) → cộng thêm 1 vào hàng làm tròn, các số sau thành 0.'],
      vd: 'Làm tròn 3 462 đến hàng trăm: nhìn hàng chục là 6 ≥ 5 → 3 500',
      gen() { const n = R(1000, 9999); const r = Math.round(n / 100) * 100; return num(`Làm tròn ${fmt(n)} đến hàng trăm.`, r, { hint: `Nhìn chữ số hàng chục: ${Math.floor(n / 10) % 10}.`, exp: `Hàng chục là ${Math.floor(n / 10) % 10} ${Math.floor(n / 10) % 10 >= 5 ? '≥ 5 → làm tròn lên' : '< 5 → giữ nguyên'}: ${fmt(r)}` }); } },
    { id: 't3_khoiluong', lop: 3, icon: '⚖️', ten: 'Gam, ki-lô-gam, mi-li-lít, lít',
      ly: ['1 kg = 1000 g.', '1 l = 1000 ml.', 'Cùng đơn vị mới được cộng trừ: 1 kg + 300 g = 1000 g + 300 g = 1300 g.'],
      vd: '3 kg = 3000 g\n2 l = 2000 ml',
      gen() { const a = R(2, 9); return Math.random() < .5 ? num(`${a} kg = ? g`, a * 1000, { hint: '1 kg = 1000 g.', exp: `${a} × 1000 = ${fmt(a * 1000)} g` }) : num(`${a} l = ? ml`, a * 1000, { hint: '1 l = 1000 ml.', exp: `${a} × 1000 = ${fmt(a * 1000)} ml` }); } },
    { id: 't3_giaitoan', lop: 3, icon: '🧩', ten: 'Giải bài toán có lời văn (2 bước)',
      ly: ['Bước 1: ĐỌC 2 lần. Gạch chân cái ĐÃ CHO và cái CẦN TÌM.', 'Bước 2: Tóm tắt bằng sơ đồ hoặc vài chữ.', 'Bước 3: Hỏi "Muốn tìm cái cần tìm, phải biết gì trước?" → tính cái đó trước.', 'Bước 4: Viết câu trả lời + phép tính + đáp số (nhớ ghi đơn vị).'],
      vd: 'Lan có 12 bông hoa, Mai có nhiều hơn Lan 5 bông. Cả hai có bao nhiêu bông?\nBước 1: Mai có: 12 + 5 = 17 (bông)\nBước 2: Cả hai: 12 + 17 = 29 (bông)\nĐáp số: 29 bông hoa.',
      gen() { const a = R(12, 40), b = R(3, 15); const t = R(0, 1);
        if (t === 0) return num(`Thùng thứ nhất có ${a} lít dầu, thùng thứ hai có nhiều hơn thùng thứ nhất ${b} lít. Cả hai thùng có bao nhiêu lít dầu?`, a + a + b, { hint: `Tìm thùng thứ hai trước: ${a} + ${b}.`, exp: `Thùng hai: ${a} + ${b} = ${a + b} (l). Cả hai: ${a} + ${a + b} = ${2 * a + b} (l).` });
        const k = R(2, 4); return num(`Bao gạo nhỏ nặng ${a} kg, bao to nặng gấp ${k} lần bao nhỏ. Cả hai bao nặng bao nhiêu ki-lô-gam?`, a + a * k, { hint: `Tìm bao to trước: ${a} × ${k}.`, exp: `Bao to: ${a} × ${k} = ${a * k} (kg). Cả hai: ${a} + ${a * k} = ${a + a * k} (kg).` }); } },
    { id: 't3_thongke', lop: 3, icon: '📊', ten: 'Đọc bảng số liệu',
      ly: ['Đọc TÊN bảng trước để biết bảng nói về cái gì.', 'Đọc hàng tiêu đề, rồi dò theo hàng — theo cột như chơi "tọa độ".', 'Hỏi "nhiều nhất" → tìm số lớn nhất; "tất cả" → cộng hết.'],
      vd: 'Lớp 4A: Táo 8 bạn, Cam 12 bạn, Chuối 5 bạn.\nNhiều bạn thích nhất: Cam (12).',
      gen() { const names = shuffle(['Táo', 'Cam', 'Chuối', 'Xoài']).slice(0, 3); const v = names.map(() => R(3, 20)); const mx = Math.max(...v); if (v.filter(x => x === mx).length > 1) v[0] = mx + 1; const m2 = Math.max(...v);
        return mc(`Số bạn thích mỗi loại quả: ${names.map((n, i) => n + ' ' + v[i]).join(', ')}. Quả nào được thích nhiều nhất?`, names[v.indexOf(m2)], names.filter((_, i) => i !== v.indexOf(m2)), { hint: 'Tìm số lớn nhất.', exp: `${names[v.indexOf(m2)]}: ${m2} bạn là nhiều nhất.` }); } },
  ];

  /* =====================================================================
     GỐC TIẾNG VIỆT — lớp 1, 2, 3 (ngân hàng câu hỏi cố định)
     ===================================================================== */
  const TV = [
    { id: 'v1_ckg', lop: 1, icon: '🔤', ten: 'Chính tả c/k, g/gh, ng/ngh',
      ly: ['Trước e, ê, i: viết K, GH, NGH (k-ẹo, ghế, nghỉ).', 'Trước các vần còn lại: viết C, G, NG (cá, gà, ngô).', 'Câu thần chú: "K, GH, NGH đi với E, Ê, I".'],
      vd: 'cái kéo · gà gô · ghi nhớ · nghe nhạc · ngủ ngon',
      bank: [
        ['Từ nào viết ĐÚNG chính tả?', ['nghỉ ngơi', 'ngỉ ngơi', 'nghỉ nghơi', 'ngỉ nghơi'], 'NGH đi với e, ê, i.', '"nghỉ" có i nên viết ngh; "ngơi" có ơ nên viết ng.'],
        ['Điền vào chỗ trống: cái …ế', ['gh', 'g', 'ng', 'c'], 'Chữ ê đứng sau.', 'Trước ê viết gh: cái ghế.'],
        ['Từ nào viết SAI?', ['cẻ vở', 'kẻ vở', 'cá rô', 'con kiến'], 'Trước e phải dùng k.', 'Phải viết "kẻ vở".'],
        ['Điền: …é thăm', ['gh', 'g', 'ngh', 'k'], 'Chữ e đứng sau, nghĩa là "ghé qua".', 'ghé thăm.'],
        ['Từ nào viết ĐÚNG?', ['ngọn cờ', 'nghọn cờ', 'ngọn kờ', 'nghọn kờ'], 'ọ và ờ không phải e, ê, i.', 'ngọn cờ.']] },
    { id: 'v1_dau', lop: 1, icon: '🎵', ten: 'Dấu thanh: sắc, huyền, hỏi, ngã, nặng',
      ly: ['Tiếng Việt có 6 thanh: ngang (ma), huyền (mà), sắc (má), hỏi (mả), ngã (mã), nặng (mạ).', 'Đọc to, chậm, nghe giọng lên hay xuống.', 'Dấu đặt trên/dưới NGUYÊN ÂM chính (hoà, khoẻ, quả).'],
      vd: 'ma – mà – má – mả – mã – mạ',
      bank: [
        ['Tiếng "mã" mang dấu thanh gì?', ['Dấu ngã', 'Dấu hỏi', 'Dấu sắc', 'Dấu nặng'], 'Dấu như hình sóng nhỏ.', 'mã: dấu ngã.'],
        ['Từ nào viết ĐÚNG dấu?', ['suy nghĩ', 'suy nghỉ', 'xuy nghĩ', 'suy nghỹ'], '"nghĩ" là suy nghĩ trong đầu (dấu ngã).', 'suy nghĩ (ngã); nghỉ là nghỉ ngơi (hỏi).'],
        ['Chọn từ đúng: "Em … ngơi sau giờ học."', ['nghỉ', 'nghĩ', 'nghị', 'nghi'], 'Nghỉ ngơi là dừng làm việc.', 'nghỉ ngơi — dấu hỏi.'],
        ['Từ nào viết ĐÚNG?', ['vẽ tranh', 'vẻ tranh', 'vẹ tranh', 've tranh'], 'Vẽ bằng bút màu.', 'vẽ tranh — dấu ngã.']] },
    { id: 'v2_hoa', lop: 2, icon: '🅰️', ten: 'Viết hoa chữ đầu câu và tên riêng',
      ly: ['Chữ ĐẦU CÂU phải viết hoa.', 'TÊN RIÊNG của người, sông, núi, tỉnh, thành phố phải viết hoa từng tiếng.', 'Sau dấu chấm, chấm hỏi, chấm than → viết hoa chữ tiếp theo.'],
      vd: 'Nguyễn Văn An sống ở Hà Nội, gần sông Hồng.',
      bank: [
        ['Tên riêng nào viết ĐÚNG?', ['Thành phố Hồ Chí Minh', 'thành phố hồ chí minh', 'Thành phố hồ Chí minh', 'thành Phố Hồ chí Minh'], 'Tên riêng viết hoa từng tiếng.', 'Hồ Chí Minh là tên riêng: viết hoa cả 3 tiếng.'],
        ['Câu nào viết hoa ĐÚNG?', ['Bạn Lan đi học ở Đà Nẵng.', 'bạn lan đi học ở đà nẵng.', 'Bạn lan đi học ở Đà nẵng.', 'bạn Lan đi học ở Đà Nẵng.'], 'Hoa đầu câu + hoa tên riêng.', '"Bạn" đầu câu, "Lan", "Đà Nẵng" là tên riêng.'],
        ['Từ nào là tên riêng, cần viết hoa?', ['Cửu Long', 'dòng sông', 'quê hương', 'ngọn núi'], 'Tên riêng là tên gọi của MỘT sự vật cụ thể.', 'Cửu Long là tên một con sông cụ thể.']] },
    { id: 'v2_tuloai', lop: 2, icon: '🧺', ten: 'Từ chỉ sự vật, hoạt động, đặc điểm',
      ly: ['Từ chỉ SỰ VẬT: người, con vật, đồ vật, cây cối… (bạn, mèo, bàn, cây). → lớp 4 gọi là DANH TỪ.', 'Từ chỉ HOẠT ĐỘNG, trạng thái: chạy, học, ngủ, vui… → lớp 4 gọi là ĐỘNG TỪ.', 'Từ chỉ ĐẶC ĐIỂM: đỏ, cao, ngoan, chăm chỉ… → lớp 4 gọi là TÍNH TỪ.'],
      vd: 'Con mèo (sự vật) chạy (hoạt động) rất nhanh (đặc điểm).',
      bank: [
        ['Từ nào chỉ SỰ VẬT?', ['quyển sách', 'đọc', 'đẹp', 'nhanh'], 'Sự vật là thứ ta có thể gọi tên, chỉ vào được.', 'quyển sách là sự vật (danh từ).'],
        ['Từ nào chỉ HOẠT ĐỘNG?', ['nhảy dây', 'cái bàn', 'xanh lam', 'cao lớn'], 'Hoạt động là việc làm.', 'nhảy dây là hoạt động (động từ).'],
        ['Từ nào chỉ ĐẶC ĐIỂM?', ['chăm chỉ', 'cô giáo', 'viết bài', 'trường học'], 'Đặc điểm trả lời câu hỏi "thế nào?".', 'chăm chỉ là đặc điểm (tính từ).'],
        ['Trong câu "Chú chim hót líu lo", từ chỉ hoạt động là:', ['hót', 'chú chim', 'líu lo', 'chú'], 'Chim đang làm gì?', 'Chim đang hót → hót là hoạt động.'],
        ['Nhóm nào toàn từ chỉ sự vật?', ['bút, thước, cặp', 'bút, viết, đẹp', 'chạy, nhảy, múa', 'xanh, đỏ, vàng'], 'Tìm nhóm toàn đồ vật.', 'bút, thước, cặp đều là đồ vật.']] },
    { id: 'v2_kieucau', lop: 2, icon: '🧱', ten: 'Câu giới thiệu, câu nêu hoạt động, câu nêu đặc điểm',
      ly: ['Câu GIỚI THIỆU (Ai là gì?): Bạn Hoa là lớp trưởng.', 'Câu NÊU HOẠT ĐỘNG (Ai làm gì?): Bạn Hoa đang quét lớp.', 'Câu NÊU ĐẶC ĐIỂM (Ai thế nào?): Bạn Hoa rất chăm chỉ.', 'Phần "Ai?" sau này lên lớp 4 gọi là CHỦ NGỮ; phần còn lại là VỊ NGỮ.'],
      vd: 'Mẹ em | là bác sĩ.  (Ai | là gì?)\nMẹ em | đang nấu cơm. (Ai | làm gì?)',
      bank: [
        ['"Bố em là kĩ sư." là câu gì?', ['Câu giới thiệu', 'Câu nêu hoạt động', 'Câu nêu đặc điểm', 'Câu hỏi'], 'Có chữ "là".', 'Ai là gì? → câu giới thiệu.'],
        ['"Đàn gà đang mổ thóc." là câu gì?', ['Câu nêu hoạt động', 'Câu giới thiệu', 'Câu nêu đặc điểm', 'Câu cảm'], 'Đàn gà đang làm gì?', 'mổ thóc là hoạt động.'],
        ['"Bầu trời trong xanh." là câu gì?', ['Câu nêu đặc điểm', 'Câu nêu hoạt động', 'Câu giới thiệu', 'Câu hỏi'], 'Bầu trời thế nào?', 'trong xanh là đặc điểm.'],
        ['Trong câu "Chú mèo đang ngủ.", bộ phận trả lời câu hỏi "Ai (cái gì, con gì)?" là:', ['Chú mèo', 'đang ngủ', 'ngủ', 'đang'], 'Con gì đang ngủ?', 'Chú mèo → sau này gọi là chủ ngữ.']] },
    { id: 'v2_dauchamc', lop: 2, icon: '❗', ten: 'Dấu chấm, dấu chấm hỏi, dấu chấm than',
      ly: ['Dấu CHẤM (.) cuối câu kể.', 'Dấu CHẤM HỎI (?) cuối câu hỏi.', 'Dấu CHẤM THAN (!) cuối câu bộc lộ cảm xúc hoặc câu yêu cầu, đề nghị.'],
      vd: 'Em đi học. · Bạn đi đâu đấy? · Ôi, đẹp quá!',
      bank: [
        ['"Bạn tên là gì…" cần dấu gì?', ['?', '.', '!', ','], 'Đây là câu hỏi.', 'Câu hỏi kết thúc bằng dấu chấm hỏi.'],
        ['"Ôi, bông hoa đẹp quá…" cần dấu gì?', ['!', '?', '.', ':'], 'Câu thể hiện cảm xúc.', 'Câu cảm dùng dấu chấm than.'],
        ['"Hôm nay em được điểm 10…" cần dấu gì?', ['.', '?', '!', ','], 'Câu kể lại một việc.', 'Câu kể dùng dấu chấm.']] },
    { id: 'v3_dauphay', lop: 3, icon: '〰️', ten: 'Dấu phẩy, dấu hai chấm',
      ly: ['Dấu PHẨY ngăn cách các từ cùng loại đứng liền nhau: Vườn có cam, quýt, bưởi.', 'Dấu phẩy ngăn cách phần chỉ thời gian, nơi chốn đầu câu: Sáng nay, em đi học.', 'Dấu HAI CHẤM báo hiệu phần liệt kê hoặc lời nói sắp tới.'],
      vd: 'Mẹ mua: rau, thịt, cá.\nSáng sớm, chim hót líu lo.',
      bank: [
        ['Câu nào đặt dấu phẩy ĐÚNG?', ['Trong vườn, hoa nở rực rỡ.', 'Trong, vườn hoa nở rực rỡ.', 'Trong vườn hoa, nở rực rỡ.', 'Trong vườn hoa nở, rực rỡ.'], 'Phần "ở đâu" đứng đầu câu thì có dấu phẩy sau nó.', '"Trong vườn" chỉ nơi chốn, đứng đầu câu → thêm dấu phẩy.'],
        ['Câu nào dùng dấu phẩy đúng?', ['Em thích đọc truyện, vẽ tranh, đá bóng.', 'Em, thích đọc truyện vẽ tranh đá bóng.', 'Em thích, đọc truyện vẽ tranh đá bóng.', 'Em thích đọc, truyện vẽ, tranh đá bóng.'], 'Ngăn cách các hoạt động liệt kê.', 'Các hoạt động liệt kê được ngăn bằng dấu phẩy.']] },
    { id: 'v3_sosanh', lop: 3, icon: '🪞', ten: 'Biện pháp so sánh',
      ly: ['So sánh = tìm cái GIỐNG NHAU giữa 2 sự vật.', 'Từ so sánh hay gặp: như, giống như, tựa, là, hơn, kém.', 'Mẫu: [sự vật 1] + [từ so sánh] + [sự vật 2]: Mặt trăng tròn NHƯ quả bóng.'],
      vd: 'Trẻ em như búp trên cành.',
      bank: [
        ['Câu nào có hình ảnh SO SÁNH?', ['Mặt trời đỏ như quả cầu lửa.', 'Mặt trời mọc lúc 6 giờ.', 'Em ngắm mặt trời.', 'Mặt trời ở phía đông.'], 'Tìm từ "như".', 'Mặt trời được so sánh với quả cầu lửa.'],
        ['Trong câu "Lá cờ đỏ như máu", từ so sánh là:', ['như', 'lá cờ', 'đỏ', 'máu'], 'Từ nối hai sự vật.', '"như" là từ so sánh.']] },
    { id: 'v3_nghiatu', lop: 3, icon: '🔁', ten: 'Từ có nghĩa giống nhau, trái ngược nhau',
      ly: ['Từ có nghĩa GIỐNG nhau: siêng năng – chăm chỉ; to – lớn.', 'Từ có nghĩa TRÁI ngược: cao – thấp; vui – buồn.', 'Mẹo: thay từ này bằng từ kia trong câu, câu vẫn đúng nghĩa → nghĩa giống nhau.'],
      vd: 'đẹp – xinh (giống) · nóng – lạnh (trái ngược)',
      bank: [
        ['Từ nào có nghĩa GIỐNG với "chăm chỉ"?', ['siêng năng', 'lười biếng', 'thông minh', 'vui vẻ'], 'Thay vào câu "Em học rất …".', 'chăm chỉ = siêng năng.'],
        ['Từ nào TRÁI nghĩa với "dũng cảm"?', ['hèn nhát', 'gan dạ', 'can đảm', 'mạnh mẽ'], 'Trái nghĩa là ngược lại.', 'dũng cảm ↔ hèn nhát.'],
        ['Cặp nào là cặp từ trái nghĩa?', ['sáng – tối', 'to – lớn', 'đẹp – xinh', 'nhanh – lẹ'], 'Tìm cặp có nghĩa ngược nhau.', 'sáng ↔ tối.']] },
    { id: 'v3_chinhta', lop: 3, icon: '✍️', ten: 'Chính tả hay nhầm: l/n, s/x, tr/ch, dấu hỏi/ngã',
      ly: ['Đọc thật chậm, nghĩ NGHĨA của từ.', 'L thường đứng trước âm đệm (loan, luyến); N thì không ("noa" không có).', 'Không chắc → tra từ điển hoặc hỏi ba mẹ, ghi vào "sổ từ hay sai".'],
      vd: 'lo lắng · nắng nóng · sản xuất · trung thực · chăm chỉ',
      bank: [
        ['Từ nào viết ĐÚNG?', ['sản xuất', 'xản xuất', 'sản suất', 'xản suất'], 'Hai tiếng khác phụ âm đầu.', 'sản xuất: s rồi x.'],
        ['Từ nào viết ĐÚNG?', ['lo lắng', 'no lắng', 'lo nắng', 'no nắng'], '"Lo lắng" là cảm thấy không yên.', 'lo lắng — cả hai tiếng đều l.'],
        ['Từ nào viết ĐÚNG?', ['trung thực', 'chung thực', 'trung thựt', 'chung thựt'], 'Trung thực là thật thà.', 'trung thực.'],
        ['Chọn từ đúng: "Cánh đồng lúa … vàng."', ['chín', 'trín', 'chính', 'trính'], 'Lúa đã chín.', 'chín (ch).']] },
    { id: 'v3_doanvan', lop: 3, icon: '📝', ten: 'Viết đoạn văn: mở – thân – kết',
      ly: ['Đoạn văn có CÂU MỞ đầu (giới thiệu), các CÂU GIỮA (kể/tả/nêu ý), CÂU KẾT (cảm nghĩ).', 'Bắt đầu đoạn văn: lùi vào 1 ô, viết hoa chữ đầu.', 'Mỗi câu chỉ nói 1 ý. Viết 5–7 câu là đủ.'],
      vd: 'Mở: Nhà em có nuôi một chú mèo tên là Mướp.\nThân: Mướp có bộ lông vàng óng. Mắt nó tròn xoe. Mướp rất thích bắt chuột.\nKết: Em rất yêu quý chú mèo Mướp.',
      bank: [
        ['Câu nào hợp làm CÂU MỞ ĐẦU cho đoạn văn tả cây bàng?', ['Sân trường em có một cây bàng rất to.', 'Em rất yêu cây bàng.', 'Lá bàng xanh mướt.', 'Cành bàng xòe rộng.'], 'Câu mở giới thiệu sự vật.', 'Câu mở đầu giới thiệu cây bàng ở đâu.'],
        ['Câu nào hợp làm CÂU KẾT?', ['Em mong cây bàng mãi xanh tươi.', 'Thân bàng sần sùi.', 'Cây bàng có nhiều cành.', 'Lá bàng to như bàn tay.'], 'Câu kết nói cảm nghĩ, mong ước.', 'Câu kết nêu tình cảm, mong ước.']] },
    { id: 'v3_doc', lop: 3, icon: '📖', ten: 'Đọc hiểu: ai? làm gì? vì sao?',
      ly: ['Đọc 1 lần cho biết bài nói về ai, về cái gì.', 'Đọc câu hỏi, rồi quay lại tìm đoạn có chứa câu trả lời — gạch chân bằng bút chì.', 'Trả lời đủ câu, dùng lại từ ngữ trong câu hỏi.'],
      vd: 'Hỏi: Vì sao bạn Nam xin lỗi?\nTrả lời: Bạn Nam xin lỗi vì đã làm vỡ lọ hoa.',
      bank: [
        ['Muốn trả lời câu hỏi đọc hiểu, việc làm ĐẦU TIÊN là:', ['Đọc kĩ câu hỏi rồi tìm đoạn có câu trả lời', 'Đoán ngay', 'Chép cả bài', 'Hỏi bạn bên cạnh'], 'Câu trả lời nằm trong bài.', 'Đọc câu hỏi → tìm đoạn → gạch chân.'],
        ['Câu hỏi "Vì sao…?" thì câu trả lời thường có chữ:', ['vì', 'ở', 'khi', 'nên'], 'Hỏi lí do.', 'Trả lời: "… vì …".'],
        ['Câu trả lời nào ĐỦ Ý cho câu hỏi "Bạn nhỏ đi đâu?"', ['Bạn nhỏ đi thăm bà ngoại.', 'Thăm bà.', 'Bà ngoại.', 'Đi.'], 'Trả lời thành câu, dùng lại chữ của câu hỏi.', 'Câu trả lời đầy đủ có cả "Bạn nhỏ đi…".']] },
    { id: 'v3_khinao', lop: 3, icon: '🕰️', ten: 'Bộ phận trả lời "Khi nào? Ở đâu? Vì sao?"',
      ly: ['KHI NÀO? → chỉ thời gian: sáng nay, mùa hè, lúc 7 giờ.', 'Ở ĐÂU? → chỉ nơi chốn: trong lớp, ngoài sân.', 'VÌ SAO? → chỉ lí do: vì trời mưa.', 'Lên lớp 4, những phần này đứng đầu câu gọi là TRẠNG NGỮ.'],
      vd: 'Sáng nay (khi nào), ở sân trường (ở đâu), chúng em chào cờ.',
      bank: [
        ['Trong câu "Mùa hè, ve kêu râm ran.", bộ phận nào trả lời câu hỏi "Khi nào?"', ['Mùa hè', 've', 'kêu', 'râm ran'], 'Chỉ thời gian.', 'Mùa hè chỉ thời gian.'],
        ['"Ngoài đồng, bà con đang gặt lúa." Bộ phận trả lời "Ở đâu?" là:', ['Ngoài đồng', 'bà con', 'gặt lúa', 'đang'], 'Chỉ nơi chốn.', 'Ngoài đồng chỉ nơi chốn.']] },
  ];

  const ALL = TOAN.map(x => Object.assign({ mon: 'toan' }, x)).concat(TV.map(x => Object.assign({ mon: 'tv' }, x)));
  const BY = {}; ALL.forEach(n => { BY[n.id] = n; });
  // Tạo 1 câu hỏi cho một "gốc"
  function ask(id) {
    const n = BY[id]; if (!n) return null;
    const q = n.gen ? n.gen() : fromBank(pick(n.bank));
    q.nen = id; return q;
  }
  // Tạo k câu khác nhau (với ngân hàng cố định thì không lặp nếu đủ câu)
  function askMany(id, k) {
    const n = BY[id]; const out = [];
    if (n && n.bank) { shuffle(n.bank).slice(0, k).forEach(b => { const q = fromBank(b); q.nen = id; out.push(q); }); return out; }
    for (let i = 0; i < k; i++) out.push(ask(id));
    return out;
  }
  W.GV = Object.assign(W.GV || {}, { LIB, NEN: ALL, NEN_BY: BY, askNen: ask, askNenMany: askMany });
})(window);
