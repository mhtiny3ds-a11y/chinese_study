/* Gốc Vững 4 — TOÁN 4 (bộ Kết nối tri thức với cuộc sống, 2 tập, 13 chủ đề, 73 bài).
   Mỗi bài: nen = kiến thức gốc lớp 1-3 cần nhắc lại · y = ý chính · b = cách làm từng bước
            vd = ví dụ mẫu · dang = dạng bài hay gặp trong SGK/VBT và cách làm · g = dạng câu luyện tập */
(function (W) {
  'use strict';
  const { R, pick, shuffle, fmt, gcd, mc, num, readVN } = W.GV.LIB;
  const fr = (a, b) => `${a}/${b}`;
  const simp = (a, b) => { const g = gcd(a, b); return [a / g, b / g]; };
  const frS = (a, b) => { const [x, y] = simp(a, b); return y === 1 ? String(x) : fr(x, y); };

  /* ---------- dạng câu luyện tập lớp 4 ---------- */
  const G = {
    docso() { const n = R(10000, 9999999); const right = readVN(n);
      const s = String(n); const w1 = readVN(+s.split('').reverse().join('') || 1); const w2 = readVN(n + (R(1, 9) * Math.pow(10, R(0, 2)))); const w3 = readVN(Math.floor(n / 10));
      return mc(`Số ${fmt(n)} đọc là:`, right, [w2, w3, w1], { hint: 'Tách số thành từng lớp 3 chữ số từ phải sang trái, đọc từ lớp cao nhất.', exp: `${fmt(n)}: ${right}.` }); },
    vietso() { const n = R(10000, 999999); return num(`Viết số: "${readVN(n)}"`, n, { hint: 'Viết từng lớp: lớp nghìn trước, lớp đơn vị sau (luôn đủ 3 chữ số).', exp: `${readVN(n)} → ${fmt(n)}` }); },
    hang() { const n = R(100000, 9999999); const s = String(n); const L = s.length;
      const names = ['đơn vị', 'chục', 'trăm', 'nghìn', 'chục nghìn', 'trăm nghìn', 'triệu'];
      const i = R(0, L - 1); const d = s[L - 1 - i]; const val = +d * Math.pow(10, i);
      if (d !== '0' && Math.random() < .5) return mc(`Trong số ${fmt(n)}, chữ số ${d} ở hàng ${names[i]} có giá trị là:`, fmt(val), [fmt(+d * Math.pow(10, Math.max(0, i - 1))), fmt(+d * Math.pow(10, i + 1)), d], { hint: 'Giá trị = chữ số × (1, 10, 100, 1000 … tùy hàng).', exp: `${d} ở hàng ${names[i]} → ${fmt(val)}` });
      return mc(`Trong số ${fmt(n)}, chữ số hàng ${names[i]} là:`, d, s.split('').concat(['0']), { hint: 'Đếm từ phải sang trái: đơn vị, chục, trăm, nghìn, chục nghìn, trăm nghìn, triệu.', exp: `Hàng ${names[i]} là chữ số ${d}.` }); },
    lop() { const n = R(1000000, 99999999); const s = fmt(n).split(' ');
      return mc(`Số ${fmt(n)}: lớp nghìn gồm các chữ số nào?`, s[s.length - 2], [s[s.length - 1], s[0], s[s.length - 2].split('').reverse().join('')], { hint: 'Tách số thành nhóm 3 chữ số từ phải sang: lớp đơn vị, lớp nghìn, lớp triệu.', exp: `Lớp đơn vị: ${s[s.length - 1]}, lớp nghìn: ${s[s.length - 2]}, lớp triệu: ${s[0]}.` }); },
    sosanhL() { const a = R(100000, 9999999); const s = String(a).split(''); const k = R(1, s.length - 1); s[k] = String((+s[k] + R(1, 9)) % 10); let b = +s.join(''); if (Math.random() < .25) b = Math.floor(a / 10);
      const r = a > b ? '>' : a < b ? '<' : '='; return mc(`${fmt(a)} … ${fmt(b)}`, r, ['>', '<', '='].filter(x => x !== r), { hint: 'Đếm số chữ số trước; bằng nhau thì so từng hàng từ trái sang.', exp: `${fmt(a)} ${r} ${fmt(b)}` }); },
    lonnhat() { const base = R(100000, 899999); const arr = shuffle([base, base + R(1, 9) * 1000, base - R(1, 9) * 100, base + R(10, 99)]); const mx = Math.max(...arr);
      return mc(`Số lớn nhất trong các số: ${arr.map(fmt).join('; ')}`, fmt(mx), arr.filter(x => x !== mx).map(fmt), { hint: 'So từng hàng từ trái sang phải.', exp: `${fmt(mx)} lớn nhất.` }); },
    lamtron() { const n = R(1000000, 9999999); const t = pick([[100000, 'trăm nghìn'], [10000, 'chục nghìn'], [1000, 'nghìn']]); const r = Math.round(n / t[0]) * t[0];
      return num(`Làm tròn ${fmt(n)} đến hàng ${t[1]}.`, r, { hint: `Nhìn chữ số ngay bên phải hàng ${t[1]}: < 5 giữ nguyên, ≥ 5 cộng thêm 1.`, exp: `${fmt(n)} ≈ ${fmt(r)}` }); },
    chanle() { const n = R(100, 999999); const ch = n % 2 === 0; const t = R(0, 1);
      if (t) return mc(`Số ${fmt(n)} là:`, ch ? 'Số chẵn' : 'Số lẻ', [ch ? 'Số lẻ' : 'Số chẵn'], { hint: 'Nhìn chữ số tận cùng.', exp: `Tận cùng ${n % 10} → ${ch ? 'chẵn' : 'lẻ'}.` });
      const a = R(10, 90) * 2; return num(`Số chẵn liền sau số ${a} là:`, a + 2, { hint: 'Hai số chẵn liên tiếp hơn kém nhau 2 đơn vị.', exp: `${a} + 2 = ${a + 2}` }); },
    bieuthuc() { const a = R(2, 9), b = R(10, 60), c = R(2, 9); const t = R(0, 2);
      if (t === 0) return num(`Tính giá trị của biểu thức ${b} + a × ${c} với a = ${a}.`, b + a * c, { hint: 'Thay a bằng số, rồi nhân trước cộng sau.', exp: `${b} + ${a} × ${c} = ${b} + ${a * c} = ${b + a * c}` });
      if (t === 1) return num(`Tính (a + b) × 2 với a = ${b}, b = ${a}.`, (a + b) * 2, { hint: 'Thay chữ bằng số, tính trong ngoặc trước.', exp: `(${b} + ${a}) × 2 = ${a + b} × 2 = ${(a + b) * 2}` });
      return num(`Chu vi hình vuông P = a × 4. Tính P với a = ${b} cm.`, b * 4, { hint: 'Thay a bằng số đã cho.', exp: `P = ${b} × 4 = ${b * 4} (cm)` }); },
    ba_buoc() { const a = R(20, 60), b = R(5, 15), k = R(2, 4);
      return num(`Kho thứ nhất có ${a} tấn thóc. Kho thứ hai nhiều hơn kho thứ nhất ${b} tấn. Kho thứ ba gấp ${k} lần kho thứ nhất. Cả ba kho có bao nhiêu tấn thóc?`, a + (a + b) + a * k, { hint: 'Tìm kho 2, rồi kho 3, rồi cộng cả ba.', exp: `Kho 2: ${a} + ${b} = ${a + b}; Kho 3: ${a} × ${k} = ${a * k}; Cả ba: ${a} + ${a + b} + ${a * k} = ${a + a + b + a * k} (tấn).` }); },
    goc() { const d = pick([30, 45, 60, 75, 89, 90, 100, 120, 135, 150, 180]); const right = d < 90 ? 'Góc nhọn' : d === 90 ? 'Góc vuông' : d < 180 ? 'Góc tù' : 'Góc bẹt';
      return mc(`Góc có số đo ${d}° là góc gì?`, right, ['Góc nhọn', 'Góc vuông', 'Góc tù', 'Góc bẹt'].filter(x => x !== right), { hint: 'Nhọn < 90° · Vuông = 90° · 90° < Tù < 180° · Bẹt = 180°.', exp: `${d}° → ${right}.` }); },
    gocbank() { return W.GV.LIB.fromBank(pick([
      ['Đơn vị đo góc là:', ['độ (°)', 'xăng-ti-mét', 'mét vuông', 'giây'], 'Kí hiệu là vòng tròn nhỏ.', 'Đơn vị đo góc là độ, kí hiệu °.'],
      ['Dụng cụ để đo góc là:', ['Thước đo góc', 'Ê-ke', 'Com-pa', 'Thước kẻ'], 'Hình nửa vòng tròn có vạch số.', 'Thước đo góc dùng để đo số đo góc.'],
      ['Góc bẹt bằng mấy góc vuông?', ['2 góc vuông', '1 góc vuông', '3 góc vuông', '4 góc vuông'], '180° = 90° + 90°.', 'Góc bẹt 180° = 2 × 90°.'],
      ['Khi đo góc, tâm thước đo góc phải đặt ở đâu?', ['Trùng với đỉnh của góc', 'Ở giữa cạnh', 'Ở đầu cạnh bất kì', 'Ở ngoài góc'], 'Đỉnh là điểm chung của hai cạnh.', 'Đặt tâm thước trùng đỉnh góc, một cạnh trùng vạch 0°.']])); },
    doiKL() { const t = R(0, 3);
      if (t === 0) { const a = R(2, 9); return num(`${a} tạ = ? kg`, a * 100, { hint: '1 tạ = 100 kg.', exp: `${a} × 100 = ${a * 100} kg` }); }
      if (t === 1) { const a = R(2, 9); return num(`${a} tấn = ? kg`, a * 1000, { hint: '1 tấn = 1000 kg.', exp: `${a} × 1000 = ${fmt(a * 1000)} kg` }); }
      if (t === 2) { const a = R(2, 9); return num(`${a} yến = ? kg`, a * 10, { hint: '1 yến = 10 kg.', exp: `${a} × 10 = ${a * 10} kg` }); }
      const a = R(2, 9); return num(`${a * 10} tạ = ? tấn`, a, { hint: '1 tấn = 10 tạ.', exp: `${a * 10} : 10 = ${a} tấn` }); },
    doiDT() { const t = R(0, 2);
      if (t === 0) { const a = R(2, 9); return num(`${a} dm² = ? cm²`, a * 100, { hint: '1 dm² = 100 cm².', exp: `${a} × 100 = ${a * 100} cm²` }); }
      if (t === 1) { const a = R(2, 9); return num(`${a} m² = ? dm²`, a * 100, { hint: '1 m² = 100 dm².', exp: `${a} × 100 = ${a * 100} dm²` }); }
      const a = R(2, 9); return num(`${a} cm² = ? mm²`, a * 100, { hint: '1 cm² = 100 mm².', exp: `${a} × 100 = ${a * 100} mm²` }); },
    doiTG() { const t = R(0, 2);
      if (t === 0) { const a = R(2, 5); return num(`${a} phút = ? giây`, a * 60, { hint: '1 phút = 60 giây.', exp: `${a} × 60 = ${a * 60} giây` }); }
      if (t === 1) { const a = R(2, 9); return num(`${a} thế kỉ = ? năm`, a * 100, { hint: '1 thế kỉ = 100 năm.', exp: `${a} × 100 = ${a * 100} năm` }); }
      const y = R(1901, 2099); const c = Math.ceil(y / 100); const ro = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];
      return mc(`Năm ${y} thuộc thế kỉ nào?`, 'Thế kỉ ' + ro[c], ['Thế kỉ ' + ro[c - 1], 'Thế kỉ ' + (c + 1 > 21 ? ro[c - 3] : ro[c + 1]), 'Thế kỉ ' + ro[c - 2]], { hint: 'Từ năm 1901 đến 2000 là thế kỉ XX; từ 2001 đến 2100 là thế kỉ XXI.', exp: `${y} → thế kỉ ${ro[c]}.` }); },
    cong() { const a = R(10000, 899999), b = R(1000, 99999); return num(`${fmt(a)} + ${fmt(b)} = ?`, a + b, { hint: 'Đặt tính thẳng hàng, cộng từ phải sang trái, nhớ 1 khi được từ 10.', exp: `${fmt(a)} + ${fmt(b)} = ${fmt(a + b)}`, col: [a, b, '+'] }); },
    tru() { const b = R(1000, 99999), a = b + R(10000, 800000); return num(`${fmt(a)} − ${fmt(b)} = ?`, a - b, { hint: 'Không trừ được thì mượn 10, nhớ trả 1 ở hàng bên trái.', exp: `${fmt(a)} − ${fmt(b)} = ${fmt(a - b)}`, col: [a, b, '−'] }); },
    timx4() { const a = R(1000, 9999), x = R(1000, 9999); return Math.random() < .5 ? num(`? + ${fmt(a)} = ${fmt(a + x)}`, x, { hint: 'Số hạng = Tổng − số hạng kia.', exp: `${fmt(a + x)} − ${fmt(a)} = ${fmt(x)}` }) : num(`? − ${fmt(a)} = ${fmt(x)}`, a + x, { hint: 'Số bị trừ = Hiệu + số trừ.', exp: `${fmt(x)} + ${fmt(a)} = ${fmt(a + x)}` }); },
    tinhnhanh() { const p = pick([[25, 75], [36, 64], [48, 52], [125, 875], [250, 750], [99, 1]]); const c = R(10, 99);
      return num(`Tính bằng cách thuận tiện: ${p[0]} + ${c} + ${p[1]}`, p[0] + c + p[1], { hint: `Ghép ${p[0]} với ${p[1]} cho tròn trước.`, exp: `(${p[0]} + ${p[1]}) + ${c} = ${p[0] + p[1]} + ${c} = ${p[0] + p[1] + c}` }); },
    tonghieu() { const s = R(4, 30) * 2 + (R(0, 1) * 0), h = R(1, s / 2 - 1) * 2; const S = s * 5, H = h * 5; const big = (S + H) / 2;
      const t = R(0, 1);
      if (t === 0) return num(`Tổng hai số là ${S}, hiệu là ${H}. Tìm số LỚN.`, big, { hint: 'Số lớn = (Tổng + Hiệu) : 2.', exp: `(${S} + ${H}) : 2 = ${big}; số bé = ${S} − ${big} = ${S - big}.` });
      return num(`Hai lớp trồng được ${S} cây. Lớp 4A trồng ít hơn lớp 4B ${H} cây. Lớp 4A trồng được bao nhiêu cây?`, (S - H) / 2, { hint: 'Số bé = (Tổng − Hiệu) : 2.', exp: `(${S} − ${H}) : 2 = ${(S - H) / 2} (cây)` }); },
    vuonggoc() { return W.GV.LIB.fromBank(pick([
      ['Hai đường thẳng vuông góc tạo thành mấy góc vuông?', ['4 góc vuông', '2 góc vuông', '1 góc vuông', '3 góc vuông'], 'Vẽ dấu + ra nháp rồi đếm.', 'Hai đường thẳng vuông góc tạo thành 4 góc vuông chung đỉnh.'],
      ['Dùng dụng cụ nào để vẽ hai đường thẳng vuông góc?', ['Ê-ke', 'Com-pa', 'Thước đo góc chỉ', 'Bút màu'], 'Dụng cụ có góc vuông.', 'Dùng ê-ke.'],
      ['Hai cạnh kề nhau của hình chữ nhật thì:', ['vuông góc với nhau', 'song song với nhau', 'bằng nhau', 'không gặp nhau'], 'Ở mỗi đỉnh HCN có góc vuông.', 'Hai cạnh kề nhau của HCN vuông góc.']])); },
    songsong() { return W.GV.LIB.fromBank(pick([
      ['Hai đường thẳng song song thì:', ['không bao giờ cắt nhau', 'cắt nhau tạo góc vuông', 'cắt nhau tại một điểm', 'trùng nhau'], 'Như hai thanh ray đường tàu.', 'Song song: kéo dài mãi cũng không gặp nhau.'],
      ['Hai cạnh đối diện của hình chữ nhật thì:', ['song song với nhau', 'vuông góc với nhau', 'cắt nhau', 'dài gấp đôi nhau'], 'Như mép trên và mép dưới của quyển vở.', 'Các cạnh đối diện của HCN song song.'],
      ['Vật nào cho ta hình ảnh hai đường thẳng song song?', ['Hai mép đối diện của cái thước kẻ', 'Hai kim đồng hồ lúc 3 giờ', 'Dấu cộng +', 'Chữ X'], 'Hai đường luôn cách đều nhau.', 'Hai mép thước kẻ song song.']])); },
    hinhbh() { return W.GV.LIB.fromBank(pick([
      ['Hình bình hành có:', ['hai cặp cạnh đối diện song song và bằng nhau', 'bốn góc vuông', 'bốn cạnh bằng nhau và bốn góc vuông', 'chỉ một cặp cạnh song song'], 'Như HCN bị "xô nghiêng".', 'Hình bình hành: 2 cặp cạnh đối diện song song và bằng nhau.'],
      ['Hình thoi có:', ['bốn cạnh bằng nhau, hai cặp cạnh đối diện song song', 'bốn góc vuông', 'ba cạnh', 'hai cạnh bằng nhau'], 'Như hình quả trám.', 'Hình thoi có 4 cạnh bằng nhau.'],
      ['Hình vuông có phải là hình thoi không?', ['Có, vì có 4 cạnh bằng nhau và các cạnh đối song song', 'Không bao giờ', 'Chỉ khi để nghiêng', 'Không, vì có góc vuông'], 'Kiểm tra điều kiện của hình thoi.', 'Hình vuông thỏa mãn mọi điều kiện của hình thoi.']])); },
    nhan1() { const a = R(1000, 99999), b = R(2, 9); return num(`${fmt(a)} × ${b} = ?`, a * b, { hint: 'Nhân từ phải sang trái, nhớ cộng số nhớ.', exp: `${fmt(a)} × ${b} = ${fmt(a * b)}`, col: [a, b, '×'] }); },
    chia1() { const b = R(2, 9), q = R(1000, 20000); const r = Math.random() < .3 ? R(1, b - 1) : 0; const a = b * q + r;
      return num(`${fmt(a)} : ${b} = ? ${r ? '(chỉ ghi thương)' : ''}`, q, { hint: 'Chia từ trái sang phải: chia → nhân → trừ → hạ.', exp: `${fmt(a)} : ${b} = ${fmt(q)}${r ? ' (dư ' + r + ')' : ''}` }); },
    giaohoanNhan() { const p = pick([[2, 50], [4, 25], [5, 20], [8, 125], [5, 200]]); const c = R(3, 39);
      return num(`Tính bằng cách thuận tiện: ${p[0]} × ${c} × ${p[1]}`, p[0] * c * p[1], { hint: `Đổi chỗ, ghép ${p[0]} × ${p[1]} trước cho tròn.`, exp: `(${p[0]} × ${p[1]}) × ${c} = ${p[0] * p[1]} × ${c} = ${fmt(p[0] * p[1] * c)}` }); },
    nhan10() { const a = R(12, 999), k = pick([10, 100, 1000]); const t = R(0, 1);
      if (t === 0) return num(`${a} × ${fmt(k)} = ?`, a * k, { hint: `Nhân với ${fmt(k)}: viết thêm ${String(k).length - 1} chữ số 0 vào bên phải.`, exp: `${a} × ${fmt(k)} = ${fmt(a * k)}` });
      return num(`${fmt(a * k)} : ${fmt(k)} = ?`, a, { hint: `Chia cho ${fmt(k)}: bỏ bớt ${String(k).length - 1} chữ số 0 ở bên phải.`, exp: `${fmt(a * k)} : ${fmt(k)} = ${a}` }); },
    phanphoi() { const a = R(12, 99), b = pick([[7, 3], [6, 4], [8, 2], [45, 55], [98, 2]]);
      return num(`Tính bằng cách thuận tiện: ${a} × ${b[0]} + ${a} × ${b[1]}`, a * (b[0] + b[1]), { hint: `Lấy ${a} chung ra ngoài: ${a} × (${b[0]} + ${b[1]}).`, exp: `${a} × (${b[0]} + ${b[1]}) = ${a} × ${b[0] + b[1]} = ${fmt(a * (b[0] + b[1]))}` }); },
    nhan2() { const a = R(100, 999), b = R(11, 99); return num(`${a} × ${b} = ?`, a * b, { hint: `Nhân ${a} với hàng đơn vị (${b % 10}), rồi với hàng chục (${Math.floor(b / 10)}) — tích riêng thứ hai lùi sang trái 1 cột — rồi cộng.`, exp: `${a} × ${b % 10} = ${fmt(a * (b % 10))}; ${a} × ${Math.floor(b / 10)} chục = ${fmt(a * Math.floor(b / 10) * 10)}; cộng lại: ${fmt(a * b)}`, col: [a, b, '×'] }); },
    chia2() { const b = R(12, 79), q = R(12, 299); return num(`${fmt(b * q)} : ${b} = ?`, q, { hint: `Ước lượng: làm tròn ${b} thành ${Math.round(b / 10) * 10} để nhẩm thương mỗi lượt.`, exp: `${fmt(b * q)} : ${b} = ${q}. Thử lại: ${q} × ${b} = ${fmt(b * q)} ✓` }); },
    uocluong() { const a = R(21, 89), b = R(21, 89); const r = Math.round(a / 10) * 10 * Math.round(b / 10) * 10;
      return mc(`Ước lượng ${a} × ${b} khoảng bao nhiêu? (làm tròn mỗi số đến hàng chục)`, fmt(r), [fmt(r * 10), fmt(Math.max(100, r - 1000)), fmt(r + 1000)], { hint: `${a} ≈ ${Math.round(a / 10) * 10}, ${b} ≈ ${Math.round(b / 10) * 10}.`, exp: `${Math.round(a / 10) * 10} × ${Math.round(b / 10) * 10} = ${fmt(r)}` }); },
    tbc() { const k = R(3, 4); const avg = R(20, 60); const arr = []; let s = 0; for (let i = 0; i < k - 1; i++) { const v = avg + R(-10, 10); arr.push(v); s += v; } arr.push(avg * k - s);
      return num(`Tìm số trung bình cộng của: ${arr.join('; ')}`, avg, { hint: `Cộng tất cả lại, rồi chia cho ${k} (số các số hạng).`, exp: `(${arr.join(' + ')}) : ${k} = ${avg * k} : ${k} = ${avg}` }); },
    rutdv() { const k = R(3, 8), u = R(3, 15), m = R(2, 9); return num(`Mua ${k} quyển vở hết ${fmt(k * u * 1000)} đồng. Hỏi mua ${m} quyển vở như thế hết bao nhiêu đồng?`, m * u * 1000, { hint: `Bước 1: tìm giá 1 quyển (chia cho ${k}). Bước 2: nhân với ${m}.`, exp: `1 quyển: ${fmt(k * u * 1000)} : ${k} = ${fmt(u * 1000)} đồng; ${m} quyển: ${fmt(u * 1000)} × ${m} = ${fmt(m * u * 1000)} đồng.` }); },
    dayso() { const names = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu']; const v = names.map(() => R(10, 40)); const t = R(0, 2);
      const txt = `Số chai nhựa lớp 4A thu được: ${names.map((n, i) => n + ': ' + v[i]).join(', ')}.`;
      if (t === 0) { const mx = Math.max(...v); return mc(txt + ' Ngày nào thu được nhiều nhất?', names[v.indexOf(mx)], names.filter((_, i) => i !== v.indexOf(mx)).slice(0, 3), { hint: 'Tìm số lớn nhất trong dãy.', exp: `${names[v.indexOf(mx)]}: ${mx} chai.` }); }
      if (t === 1) { const s = v.reduce((a, b) => a + b, 0); return num(txt + ' Cả tuần thu được bao nhiêu chai?', s, { hint: 'Cộng tất cả các số.', exp: `${v.join(' + ')} = ${s}` }); }
      return num(txt + ' Thứ Tư thu được bao nhiêu chai?', v[2], { hint: 'Tìm đúng ngày Thứ Tư trong dãy.', exp: `Thứ Tư: ${v[2]} chai.` }); },
    bieudo() { const names = ['4A', '4B', '4C', '4D']; const v = names.map(() => R(2, 9) * 5); const i = R(0, 3);
      return num(`Biểu đồ cột: số cây trồng được của ${names.map((n, k) => 'lớp ' + n + ' cột cao ' + v[k]).join(', ')}. Lớp ${names[i]} trồng được bao nhiêu cây?`, v[i], { hint: 'Tìm cột của lớp đó, dóng ngang sang trục số.', exp: `Cột lớp ${names[i]} cao đến vạch ${v[i]}.` }); },
    xacsuat() { const n = R(10, 20), s = R(2, n - 2); return num(`Tung đồng xu ${n} lần, có ${s} lần mặt sấp. Có bao nhiêu lần mặt ngửa?`, n - s, { hint: 'Mỗi lần tung chỉ ra sấp HOẶC ngửa.', exp: `${n} − ${s} = ${n - s} lần.` }); },
    xsbank() { return W.GV.LIB.fromBank(pick([
      ['Hộp có 5 bi đỏ, không có bi xanh. Lấy 1 viên, sự kiện "lấy được bi xanh" là:', ['Không thể xảy ra', 'Chắc chắn', 'Có thể', 'Thường xuyên'], 'Trong hộp có bi xanh không?', 'Không có bi xanh nên không thể lấy được bi xanh.'],
      ['Gieo xúc xắc, "xuất hiện mặt có số chấm nhỏ hơn 7" là sự kiện:', ['Chắc chắn', 'Không thể', 'Có thể', 'Hiếm khi'], 'Xúc xắc có các mặt từ 1 đến 6.', 'Mọi mặt đều < 7 → chắc chắn.']])); },
    psDoc() { const b = R(2, 9), a = R(1, b - 1); return mc(`Phân số ${fr(a, b)} có tử số và mẫu số là:`, `Tử số ${a}, mẫu số ${b}`, [`Tử số ${b}, mẫu số ${a}`, `Tử số ${a}, mẫu số ${a + b}`, `Tử số ${b}, mẫu số ${b}`], { hint: 'Tử số ở TRÊN gạch ngang, mẫu số ở DƯỚI.', exp: `${fr(a, b)}: tử ${a} (số phần lấy), mẫu ${b} (số phần bằng nhau chia ra).` }); },
    psHinh() { const b = R(3, 8), a = R(1, b - 1); return num(`Cái bánh chia làm ${b} phần bằng nhau, ăn ${a} phần. Phân số chỉ phần bánh đã ăn là? (viết dạng a/b)`, fr(a, b), { hint: 'Mẫu số = số phần chia ra; tử số = số phần lấy đi.', exp: `Đã ăn ${fr(a, b)} cái bánh.`, frac: 1 }); },
    psThuong() { const a = R(1, 9), b = R(2, 9); return num(`Viết thương ${a} : ${b} dưới dạng phân số.`, fr(a, b), { hint: 'Số bị chia là tử số, số chia là mẫu số.', exp: `${a} : ${b} = ${fr(a, b)}`, frac: 1 }); },
    psBang() { const a = R(1, 5), b = R(a + 1, 9), k = R(2, 5); return num(`${fr(a, b)} = ?/${b * k}  (điền tử số)`, a * k, { hint: `Mẫu số nhân với ${k} thì tử số cũng nhân với ${k}.`, exp: `${fr(a, b)} = ${fr(a + ' × ' + k, b + ' × ' + k)} = ${fr(a * k, b * k)}` }); },
    psRutgon() { let a, b; do { b = R(2, 9); a = R(1, b - 1); } while (gcd(a, b) !== 1); const k = R(2, 6);
      return num(`Rút gọn phân số ${fr(a * k, b * k)} (viết dạng a/b tối giản)`, fr(a, b), { hint: 'Tìm số mà cả tử và mẫu đều chia hết, chia đến khi không chia được nữa.', exp: `${fr(a * k, b * k)} = ${fr(a * k + ' : ' + k, b * k + ' : ' + k)} = ${fr(a, b)}`, frac: 1 }); },
    psQD() { const b1 = R(2, 5), k = R(2, 4), b2 = b1 * k, a1 = R(1, b1 - 1); return num(`Quy đồng mẫu số ${fr(a1, b1)} với mẫu số ${b2}: ${fr(a1, b1)} = ?/${b2}`, a1 * k, { hint: `${b2} : ${b1} = ${k}, nhân cả tử và mẫu với ${k}.`, exp: `${fr(a1, b1)} = ${fr(a1 * k, b2)}` }); },
    psSS() { const t = R(0, 2); let a, b, c, d;
      if (t === 0) { b = d = R(5, 12); a = R(1, b - 1); do { c = R(1, b - 1); } while (c === a); }
      else if (t === 1) { a = c = R(1, 5); b = R(a + 1, 12); do { d = R(a + 1, 12); } while (d === b); }
      else { b = R(2, 5); d = b * 2; a = R(1, b - 1); c = R(1, d - 1); }
      const L = a * d, Rr = c * b; const r = L > Rr ? '>' : L < Rr ? '<' : '=';
      return mc(`${fr(a, b)} … ${fr(c, d)}`, r, ['>', '<', '='].filter(x => x !== r), { hint: t === 0 ? 'Cùng mẫu: tử lớn hơn thì phân số lớn hơn.' : t === 1 ? 'Cùng tử: mẫu BÉ hơn thì phân số LỚN hơn (chia ít phần, mỗi phần to).' : 'Quy đồng mẫu số trước rồi so tử.', exp: `${fr(a, b)} ${r} ${fr(c, d)}` }); },
    psCong() { const t = R(0, 1); let a, b, c, d;
      if (t === 0) { b = d = R(3, 12); a = R(1, b - 2); c = R(1, b - a - 1 || 1); }
      else { b = R(2, 5); d = b * R(2, 3); a = R(1, b - 1); c = R(1, d - 1); }
      const n = a * (d / b) + c; return num(`${fr(a, b)} + ${fr(c, d)} = ? (rút gọn nếu được)`, frS(n, d), { hint: t === 0 ? 'Cùng mẫu: cộng hai tử, giữ nguyên mẫu.' : `Quy đồng: ${fr(a, b)} = ${fr(a * d / b, d)} rồi cộng.`, exp: `= ${fr(a * d / b, d)} + ${fr(c, d)} = ${fr(n, d)}${frS(n, d) !== fr(n, d) ? ' = ' + frS(n, d) : ''}`, frac: 1 }); },
    psTru() { const t = R(0, 1); let a, b, c, d;
      if (t === 0) { b = d = R(4, 12); a = R(2, b - 1); c = R(1, a - 1); }
      else { b = R(2, 5); d = b * R(2, 3); a = R(1, b - 1); c = R(1, a * d / b - 1 || 1); }
      const n = a * (d / b) - c; return num(`${fr(a, b)} − ${fr(c, d)} = ? (rút gọn nếu được)`, frS(n, d), { hint: t === 0 ? 'Cùng mẫu: trừ hai tử, giữ nguyên mẫu.' : `Quy đồng: ${fr(a, b)} = ${fr(a * d / b, d)} rồi trừ.`, exp: `= ${fr(a * d / b, d)} − ${fr(c, d)} = ${fr(n, d)}${frS(n, d) !== fr(n, d) ? ' = ' + frS(n, d) : ''}`, frac: 1 }); },
    psNhan() { const a = R(1, 5), b = R(2, 7), c = R(1, 5), d = R(2, 7); return num(`${fr(a, b)} × ${fr(c, d)} = ? (rút gọn nếu được)`, frS(a * c, b * d), { hint: 'Tử nhân tử, mẫu nhân mẫu.', exp: `${fr(a + ' × ' + c, b + ' × ' + d)} = ${fr(a * c, b * d)}${frS(a * c, b * d) !== fr(a * c, b * d) ? ' = ' + frS(a * c, b * d) : ''}`, frac: 1 }); },
    psChia() { const a = R(1, 5), b = R(2, 7), c = R(1, 5), d = R(2, 7); return num(`${fr(a, b)} : ${fr(c, d)} = ? (rút gọn nếu được)`, frS(a * d, b * c), { hint: `Chia cho phân số = nhân với phân số ĐẢO NGƯỢC: ${fr(d, c)}.`, exp: `${fr(a, b)} × ${fr(d, c)} = ${fr(a * d, b * c)}${frS(a * d, b * c) !== fr(a * d, b * c) ? ' = ' + frS(a * d, b * c) : ''}`, frac: 1 }); },
    psCuaSo() { const b = R(2, 9), a = R(1, b - 1), q = R(2, 12); return num(`Tìm ${fr(a, b)} của ${b * q}.`, a * q, { hint: `Lấy ${b * q} nhân với ${fr(a, b)}: chia cho ${b} rồi nhân với ${a}.`, exp: `${b * q} : ${b} × ${a} = ${q} × ${a} = ${a * q}` }); },
  };

  /* ---------- 13 chủ đề ---------- */
  const CD = [
    { n: 1, tap: 1, ten: 'Ôn tập và bổ sung', icon: '🌱', c: '#1F9E78' },
    { n: 2, tap: 1, ten: 'Góc và đơn vị đo góc', icon: '📐', c: '#3B82C4' },
    { n: 3, tap: 1, ten: 'Số có nhiều chữ số', icon: '🔢', c: '#7C5CC4' },
    { n: 4, tap: 1, ten: 'Một số đơn vị đo đại lượng', icon: '⚖️', c: '#D9822B' },
    { n: 5, tap: 1, ten: 'Phép cộng và phép trừ', icon: '➕', c: '#D7263D' },
    { n: 6, tap: 1, ten: 'Đường thẳng vuông góc, đường thẳng song song', icon: '📏', c: '#0E8A9E' },
    { n: 7, tap: 1, ten: 'Ôn tập học kì 1', icon: '🏁', c: '#B7791F' },
    { n: 8, tap: 2, ten: 'Phép nhân và phép chia', icon: '✖️', c: '#D7263D' },
    { n: 9, tap: 2, ten: 'Làm quen với yếu tố thống kê, xác suất', icon: '📊', c: '#3B82C4' },
    { n: 10, tap: 2, ten: 'Phân số', icon: '🍕', c: '#7C5CC4' },
    { n: 11, tap: 2, ten: 'Phép cộng, phép trừ phân số', icon: '➕', c: '#1F9E78' },
    { n: 12, tap: 2, ten: 'Phép nhân, phép chia phân số', icon: '✖️', c: '#D9822B' },
    { n: 13, tap: 2, ten: 'Ôn tập cuối năm', icon: '🏆', c: '#B7791F' },
  ];

  // Các khối giải thích dùng chung (tránh chép lại nhiều lần)
  const LUYENTAPCHUNG = ['Bài "Luyện tập chung" gom lại các dạng của cả chủ đề — không có kiến thức mới.', 'Đây là lúc tốt nhất để con tự tin lên: làm chậm, làm đúng còn hơn làm nhanh.'];
  const B_LTC = ['Đọc đề 2 lần, gạch chân con số và câu hỏi.', 'Nhận ra bài thuộc DẠNG nào đã học (xem danh sách bên dưới).', 'Làm từng bước như bài đã học, làm xong THỬ LẠI.'];
  const B_GIAITOAN = ['Đọc đề 2 lần, gạch chân cái đã cho và cái cần tìm.', 'Tóm tắt (vẽ sơ đồ đoạn thẳng nếu được).', 'Hỏi: muốn tìm cái cần tìm phải biết gì trước? → tính cái đó trước.', 'Viết lời giải + phép tính + đáp số có đơn vị.'];

  /* ---------- 73 bài ---------- */
  const L = [
    // ===== CHỦ ĐỀ 1 =====
    { n: 1, cd: 1, t: 'Ôn tập các số đến 100 000', nen: ['t3_hang', 't3_sosanh'],
      y: ['Số có 5 chữ số gồm: chục nghìn, nghìn, trăm, chục, đơn vị.', 'Đọc số: đọc từ trái sang phải, đọc "nghìn" sau 2 chữ số đầu.', 'Viết số thành tổng: 52 714 = 50 000 + 2 000 + 700 + 10 + 4.'],
      b: ['Tách số: đếm 3 chữ số từ phải sang, đặt một khoảng trống.', 'Đọc phần bên trái + "nghìn", rồi đọc 3 chữ số cuối.', 'So sánh: số chữ số trước, rồi từng hàng từ trái sang.'],
      vd: '63 405 → 63 | 405 → "sáu mươi ba nghìn bốn trăm linh năm"\n63 405 = 60 000 + 3 000 + 400 + 5',
      dang: [['Đọc, viết số', 'Tách lớp, đọc từng phần, chữ số 0 ở hàng chục đọc là "linh".'], ['Viết số thành tổng các hàng', 'Mỗi chữ số nhân với giá trị hàng của nó; bỏ qua chữ số 0.'], ['Điền số vào tia số / dãy số', 'Tìm khoảng cách giữa 2 số liền nhau, rồi cộng thêm đều.'], ['So sánh, sắp xếp', 'Số chữ số → hàng cao nhất → hàng tiếp theo.']],
      g: ['docso', 'vietso', 'sosanhL', 'lonnhat'] },
    { n: 2, cd: 1, t: 'Ôn tập các phép tính trong phạm vi 100 000', nen: ['t2_conghn', 't2_truhn', 't3_nhan1', 't3_chia1'],
      y: ['Cộng, trừ, nhân: tính từ PHẢI sang TRÁI.', 'Chia: tính từ TRÁI sang PHẢI.', 'Luôn thử lại: lấy kết quả làm phép ngược lại.'],
      b: ['Đặt tính thẳng cột (đơn vị dưới đơn vị).', 'Tính từng hàng, ghi số nhớ nhỏ phía trên.', 'Thử lại: hiệu + số trừ = số bị trừ; thương × số chia = số bị chia.'],
      vd: '  35 728\n+ 14 516\n────────\n  50 244',
      dang: [['Đặt tính rồi tính', 'Viết thẳng cột, làm chậm từng hàng, ghi "nhớ 1" lên đầu cột.'], ['Tính nhẩm số tròn nghìn', '30 000 + 20 000: nghĩ 3 chục nghìn + 2 chục nghìn = 5 chục nghìn.'], ['Tìm thành phần chưa biết', 'Dùng quy tắc tìm số hạng, số bị trừ, thừa số…'], ['Bài toán có lời văn', 'Xác định phép tính bằng câu hỏi "nhiều hơn/ít hơn/gấp/chia đều".']],
      g: ['cong', 'tru', 'nhan1', 'chia1'] },
    { n: 3, cd: 1, t: 'Số chẵn, số lẻ', nen: ['t2_chanle', 't1_lienke'],
      y: ['Số chia hết cho 2 là SỐ CHẴN (tận cùng 0, 2, 4, 6, 8).', 'Số không chia hết cho 2 là SỐ LẺ (tận cùng 1, 3, 5, 7, 9).', 'Hai số chẵn (hoặc hai số lẻ) liên tiếp hơn kém nhau 2.'],
      b: ['Chỉ nhìn chữ số hàng đơn vị.', 'Đối chiếu với nhóm 0-2-4-6-8 hay 1-3-5-7-9.'],
      vd: '1 234 → tận cùng 4 → chẵn\n4 321 → tận cùng 1 → lẻ',
      dang: [['Tìm số chẵn/lẻ trong dãy', 'Che hết, chỉ để lộ chữ số cuối cùng.'], ['Viết các số chẵn/lẻ liên tiếp', 'Cộng thêm 2 mỗi lần.'], ['Đếm số nhà chẵn/lẻ trên phố', 'Một bên phố số chẵn, bên kia số lẻ.']],
      g: ['chanle', 'chanle', 'chanle'] },
    { n: 4, cd: 1, t: 'Biểu thức chứa chữ', nen: ['t3_bieuthuc', 't3_hinh'],
      y: ['Chữ (a, b, c…) là "cái hộp" để đựng một số.', 'Thay chữ bằng số → được biểu thức số → tính như lớp 3.', 'Công thức chu vi P = a × 4, P = (a + b) × 2 cũng là biểu thức chứa chữ.'],
      b: ['Viết lại biểu thức, thay MỖI chữ bằng số đã cho.', 'Tính theo thứ tự: ngoặc → nhân chia → cộng trừ.', 'Viết kết luận: "Với a = …, giá trị biểu thức là …".'],
      vd: 'Với a = 5: 12 + a × 3 = 12 + 5 × 3 = 12 + 15 = 27',
      dang: [['Tính giá trị biểu thức với a = …', 'Thay số, tính đúng thứ tự.'], ['Hoàn thành bảng', 'Mỗi cột một giá trị của chữ, tính lần lượt.'], ['Tính chu vi bằng công thức', 'Thay độ dài cạnh vào công thức.']],
      g: ['bieuthuc', 'bieuthuc', 'bieuthuc'] },
    { n: 5, cd: 1, t: 'Giải bài toán có ba bước tính', nen: ['t3_giaitoan', 't3_gaplan'],
      y: ['Bài toán 3 bước: phải tìm 2 "cái trung gian" trước khi ra đáp số.', 'Sơ đồ đoạn thẳng giúp thấy rõ "nhiều hơn", "gấp".'],
      b: B_GIAITOAN,
      vd: 'Mai có 15 nhãn vở. Lan nhiều hơn Mai 6 cái. Hồng gấp đôi Mai. Cả ba có?\nLan: 15 + 6 = 21\nHồng: 15 × 2 = 30\nCả ba: 15 + 21 + 30 = 66 (nhãn vở)',
      dang: [['Toán 3 bước "nhiều hơn – gấp – tổng"', 'Tính từng bạn một, cuối cùng cộng lại.'], ['Toán mua bán', 'Tìm tiền đã tiêu → tìm tiền còn lại.']],
      g: ['ba_buoc', 'ba_buoc'] },
    { n: 6, cd: 1, t: 'Luyện tập chung', nen: ['t3_timx', 't3_giaitoan'], ltc: 1,
      y: LUYENTAPCHUNG, b: B_LTC, vd: 'Ôn: đọc số, cộng trừ nhân chia, số chẵn lẻ, biểu thức chứa chữ, toán 3 bước.',
      dang: [['Đọc, so sánh số', 'Bài 1'], ['Đặt tính rồi tính', 'Bài 2'], ['Chẵn – lẻ', 'Bài 3'], ['Biểu thức chứa chữ', 'Bài 4'], ['Toán 3 bước', 'Bài 5']],
      g: ['docso', 'cong', 'chanle', 'bieuthuc', 'ba_buoc'] },
    // ===== CHỦ ĐỀ 2 =====
    { n: 7, cd: 2, t: 'Đo góc, đơn vị đo góc', nen: ['t3_goc'],
      y: ['Đơn vị đo góc là ĐỘ, kí hiệu °.', 'Góc vuông = 90°.', 'Dùng THƯỚC ĐO GÓC (hình nửa vòng tròn) để đo.'],
      b: ['Đặt TÂM thước trùng ĐỈNH góc.', 'Một cạnh góc nằm trên vạch 0° của thước.', 'Nhìn cạnh còn lại chỉ vào vạch số nào → đó là số đo góc. (Đếm từ vạch 0° của chính cạnh đó!)'],
      vd: 'Cạnh thứ hai chỉ vạch 60 → góc 60°.',
      dang: [['Đọc số đo góc trên hình', 'Kiểm tra cạnh nằm ở vạch 0 bên trái hay bên phải để đọc đúng hàng số.'], ['Đo góc bằng thước', 'Tâm – đỉnh, vạch 0 – một cạnh.']],
      g: ['gocbank', 'gocbank', 'goc'] },
    { n: 8, cd: 2, t: 'Góc nhọn, góc tù, góc bẹt', nen: ['t3_goc'],
      y: ['Góc NHỌN: bé hơn góc vuông (< 90°).', 'Góc VUÔNG: 90°.', 'Góc TÙ: lớn hơn góc vuông, bé hơn góc bẹt (90° → 180°).', 'Góc BẸT: 180° — hai cạnh nằm thẳng hàng.'],
      b: ['Ướm ê-ke vào góc.', 'Hẹp hơn góc ê-ke → nhọn. Rộng hơn → tù. Thẳng tắp → bẹt.'],
      vd: '45° nhọn · 90° vuông · 120° tù · 180° bẹt',
      dang: [['Gọi tên góc trên hình', 'Dùng ê-ke để so.'], ['Kim đồng hồ tạo góc gì', '3 giờ: vuông; 6 giờ: bẹt; 1 giờ: nhọn; 5 giờ: tù.']],
      g: ['goc', 'goc', 'goc', 'gocbank'] },
    { n: 9, cd: 2, t: 'Luyện tập chung', nen: ['t3_goc'], ltc: 1, y: LUYENTAPCHUNG, b: B_LTC, vd: 'Ôn: đọc số đo góc, phân loại góc nhọn/vuông/tù/bẹt.',
      dang: [['Đo góc', 'Tâm thước trùng đỉnh.'], ['Phân loại góc', 'So với 90° và 180°.']], g: ['goc', 'gocbank', 'goc'] },
    // ===== CHỦ ĐỀ 3 =====
    { n: 10, cd: 3, t: 'Số có sáu chữ số. Số 1 000 000', nen: ['t3_hang', 't1_lienke'],
      y: ['10 chục nghìn = 1 TRĂM NGHÌN (100 000).', 'Số có 6 chữ số: trăm nghìn, chục nghìn, nghìn, trăm, chục, đơn vị.', '10 trăm nghìn = 1 TRIỆU (1 000 000).'],
      b: ['Tách 3 chữ số cuối ra (lớp đơn vị).', 'Đọc 3 chữ số đầu + "nghìn".', 'Đọc tiếp 3 chữ số cuối.'],
      vd: '432 516 → "bốn trăm ba mươi hai nghìn năm trăm mười sáu"',
      dang: [['Đọc, viết số có 6 chữ số', 'Luôn tách thành 2 nhóm 3 chữ số.'], ['Viết số thành tổng', '432 516 = 400 000 + 30 000 + 2 000 + 500 + 10 + 6'], ['Đếm thêm 100 000', 'Chỉ chữ số đầu tiên thay đổi.']],
      g: ['docso', 'vietso', 'hang'] },
    { n: 11, cd: 3, t: 'Hàng và lớp', nen: ['t3_hang'],
      y: ['Cứ 3 hàng gộp thành 1 LỚP.', 'Lớp ĐƠN VỊ: đơn vị, chục, trăm.', 'Lớp NGHÌN: nghìn, chục nghìn, trăm nghìn.', 'Lớp TRIỆU: triệu, chục triệu, trăm triệu.'],
      b: ['Từ phải sang trái, đếm 3 chữ số → cách 1 khoảng trống.', 'Mỗi nhóm 3 chữ số là một lớp.'],
      vd: '12 | 345 | 678\nlớp triệu | lớp nghìn | lớp đơn vị',
      dang: [['Chữ số thuộc hàng nào, lớp nào', 'Kẻ bảng hàng – lớp ra nháp.'], ['Giá trị của chữ số', 'Chữ số × giá trị hàng (5 ở hàng nghìn = 5 000).']],
      g: ['hang', 'lop', 'hang'] },
    { n: 12, cd: 3, t: 'Các số trong phạm vi lớp triệu', nen: ['t3_hang'],
      y: ['Lớp triệu gồm: triệu, chục triệu, trăm triệu.', 'Đọc: đọc từng lớp từ trái sang, sau mỗi lớp đọc tên lớp ("triệu", "nghìn").'],
      b: ['Tách số thành các lớp.', 'Đọc lớp triệu + "triệu".', 'Đọc lớp nghìn + "nghìn" (nếu cả lớp là 000 thì bỏ qua).', 'Đọc lớp đơn vị.'],
      vd: '25 300 400 → "hai mươi lăm triệu ba trăm nghìn bốn trăm"',
      dang: [['Đọc, viết số đến lớp triệu', 'Tách lớp trước rồi mới đọc.'], ['Số liệu thực tế (dân số, khoảng cách)', 'Đọc chậm từng lớp.']],
      g: ['docso', 'lop', 'hang'] },
    { n: 13, cd: 3, t: 'Làm tròn số đến hàng trăm nghìn', nen: ['t3_lamtron'],
      y: ['Quy tắc như lớp 3: nhìn chữ số ngay bên phải hàng cần làm tròn.', '< 5 → giữ nguyên; ≥ 5 → thêm 1. Các hàng sau đều thành 0.'],
      b: ['Gạch chân hàng cần làm tròn.', 'Khoanh chữ số ngay bên phải nó.', 'So với 5, rồi viết số mới.'],
      vd: 'Làm tròn 3 682 514 đến hàng trăm nghìn: hàng chục nghìn là 8 ≥ 5 → 3 700 000',
      dang: [['Làm tròn đến hàng chục/trăm nghìn', 'Gạch chân – khoanh – so với 5.'], ['Làm tròn số liệu thực tế', '"Khoảng", "gần" nghĩa là làm tròn.']],
      g: ['lamtron', 'lamtron', 'lamtron'] },
    { n: 14, cd: 3, t: 'So sánh các số có nhiều chữ số', nen: ['t3_sosanh'],
      y: ['Số nào nhiều chữ số hơn thì lớn hơn.', 'Cùng số chữ số: so từng hàng từ trái sang phải.'],
      b: ['Đếm số chữ số của 2 số.', 'Bằng nhau → viết thẳng hàng 2 số, so từng cặp từ trái sang.', 'Cặp đầu tiên khác nhau quyết định kết quả.'],
      vd: '693 251 < 693 500 (đến hàng trăm: 2 < 5)',
      dang: [['Điền >, <, =', 'So từng hàng.'], ['Tìm số lớn nhất/bé nhất', 'So hàng cao nhất trước.'], ['Sắp xếp theo thứ tự', 'Tìm số bé nhất, gạch đi, tìm tiếp.']],
      g: ['sosanhL', 'lonnhat', 'sosanhL'] },
    { n: 15, cd: 3, t: 'Làm quen với dãy số tự nhiên', nen: ['t1_lienke', 't2_chanle'],
      y: ['Dãy số tự nhiên: 0, 1, 2, 3, 4, … (không có số lớn nhất).', 'Hai số tự nhiên liên tiếp hơn kém nhau 1.', 'Số 0 là số tự nhiên bé nhất.'],
      b: ['Liền sau: + 1. Liền trước: − 1.', 'Dãy cách đều: tìm khoảng cách, cộng tiếp.'],
      vd: '99 999, 100 000, 100 001 là ba số tự nhiên liên tiếp.',
      dang: [['Viết số liền trước, liền sau', '± 1'], ['Điền số còn thiếu vào dãy', 'Tìm quy luật (thêm mấy mỗi lần).']],
      g: ['chanle', 'sosanhL'], nenG: ['t1_lienke'] },
    { n: 16, cd: 3, t: 'Luyện tập chung', nen: ['t3_hang', 't3_lamtron'], ltc: 1, y: LUYENTAPCHUNG, b: B_LTC, vd: 'Ôn: đọc viết số lớp triệu, hàng và lớp, làm tròn, so sánh.',
      dang: [['Đọc viết số', 'Tách lớp.'], ['Làm tròn', 'So với 5.'], ['So sánh', 'Từ trái sang.']], g: ['docso', 'hang', 'lamtron', 'sosanhL'] },
    // ===== CHỦ ĐỀ 4 =====
    { n: 17, cd: 4, t: 'Yến, tạ, tấn', nen: ['t3_khoiluong'],
      y: ['1 yến = 10 kg. 1 tạ = 100 kg. 1 tấn = 1 000 kg.', '1 tạ = 10 yến; 1 tấn = 10 tạ.', 'Bậc thang: tấn → tạ → yến → kg, mỗi bậc gấp 10.'],
      b: ['Lớn → nhỏ: NHÂN (10, 100, 1000).', 'Nhỏ → lớn: CHIA.', 'Phép tính có đơn vị: tính như số, giữ nguyên tên đơn vị.'],
      vd: '3 tạ = 300 kg\n5 tấn 20 kg = 5 020 kg',
      dang: [['Đổi đơn vị', 'Dùng bậc thang, mỗi bậc × 10.'], ['So sánh khối lượng', 'Đổi về CÙNG đơn vị rồi mới so.'], ['Toán có lời văn về xe chở hàng', 'Đổi đơn vị trước khi tính.']],
      g: ['doiKL', 'doiKL', 'doiKL'] },
    { n: 18, cd: 4, t: 'Đề-xi-mét vuông, mét vuông, mi-li-mét vuông', nen: ['t3_hinh'],
      y: ['1 dm² = diện tích hình vuông cạnh 1 dm.', '1 dm² = 100 cm²; 1 m² = 100 dm²; 1 cm² = 100 mm².', 'Đơn vị diện tích: mỗi bậc gấp 100 (không phải 10!).'],
      b: ['Lớn → nhỏ: nhân 100.', 'Nhỏ → lớn: chia 100.'],
      vd: '5 m² = 500 dm²\n300 cm² = 3 dm²',
      dang: [['Đọc, viết đơn vị diện tích', '"xăng-ti-mét vuông" viết cm².'], ['Đổi đơn vị', 'Mỗi bậc × 100.'], ['Tính diện tích HCN, HV', 'Nhớ cùng đơn vị đo.']],
      g: ['doiDT', 'doiDT', 'doiDT'] },
    { n: 19, cd: 4, t: 'Giây, thế kỉ', nen: ['t2_gio'],
      y: ['1 phút = 60 giây.', '1 thế kỉ = 100 năm.', 'Năm 1 → 100: thế kỉ I; 1901 → 2000: thế kỉ XX; 2001 → 2100: thế kỉ XXI.', 'Thế kỉ viết bằng số La Mã.'],
      b: ['Đổi phút ↔ giây: × 60 hoặc : 60.', 'Tìm thế kỉ: bỏ 2 chữ số cuối, nếu 2 chữ số cuối khác 00 thì cộng 1.'],
      vd: '2 phút = 120 giây\nNăm 1945 → 19 + 1 = 20 → thế kỉ XX',
      dang: [['Đổi đơn vị thời gian', 'Nhớ 60 và 100.'], ['Năm … thuộc thế kỉ nào', 'Bỏ 2 chữ số cuối, cộng 1.']],
      g: ['doiTG', 'doiTG', 'doiTG'] },
    { n: 20, cd: 4, t: 'Thực hành và trải nghiệm sử dụng một số đơn vị đo đại lượng', nen: ['t3_khoiluong', 't2_dodai'],
      y: ['Bài thực hành: cân, đo, ước lượng đồ vật thật trong nhà.', 'Ước lượng trước, đo sau, so xem mình đoán sát không.'],
      b: ['Chọn đúng dụng cụ: cân → khối lượng; thước → độ dài; đồng hồ → thời gian.', 'Ghi kết quả có đơn vị.'],
      vd: 'Ước lượng quyển sách nặng 200 g → cân thật được 230 g.',
      dang: [['Chọn đơn vị phù hợp', 'Con voi: tấn; quả cam: g; bao gạo: kg/yến.'], ['Ước lượng', 'So với vật đã biết (1 kg ≈ túi đường).']],
      g: ['doiKL', 'doiDT', 'doiTG'] },
    { n: 21, cd: 4, t: 'Luyện tập chung', nen: ['t3_khoiluong'], ltc: 1, y: LUYENTAPCHUNG, b: B_LTC, vd: 'Ôn: yến tạ tấn, dm² m² mm², giây thế kỉ.',
      dang: [['Đổi khối lượng', '× 10'], ['Đổi diện tích', '× 100'], ['Thời gian', '60 giây; 100 năm']], g: ['doiKL', 'doiDT', 'doiTG', 'doiKL'] },
    // ===== CHỦ ĐỀ 5 =====
    { n: 22, cd: 5, t: 'Phép cộng các số có nhiều chữ số', nen: ['t2_conghn'],
      y: ['Cách cộng y hệt lớp 3, chỉ dài hơn.', 'Đặt thẳng hàng TỪ BÊN PHẢI (đơn vị thẳng đơn vị).'],
      b: ['Viết số dài ở trên, số ngắn ở dưới, căn PHẢI.', 'Cộng từ phải sang trái, nhớ 1 khi ≥ 10.', 'Thử lại: tổng − một số hạng = số hạng kia.'],
      vd: '  367 859\n+ 541 728\n─────────\n  909 587',
      dang: [['Đặt tính rồi tính', 'Căn phải thật thẳng, dùng vở ô li.'], ['Toán có lời văn', '"Cả hai", "tất cả" → cộng.']],
      g: ['cong', 'cong', 'cong'] },
    { n: 23, cd: 5, t: 'Phép trừ các số có nhiều chữ số', nen: ['t2_truhn'],
      y: ['Trừ từ phải sang trái.', 'Không trừ được → mượn 10, hàng bên trái trả 1.'],
      b: ['Căn phải, viết thẳng hàng.', 'Mỗi cột: (có trả 1 không?) → trừ.', 'Thử lại: hiệu + số trừ = số bị trừ.'],
      vd: '  647 253\n− 285 749\n─────────\n  361 504',
      dang: [['Đặt tính rồi tính', 'Ghi chấm nhỏ nhắc "trả 1".'], ['Toán "ít hơn", "còn lại"', 'Dùng phép trừ.']],
      g: ['tru', 'tru', 'tru'] },
    { n: 24, cd: 5, t: 'Tính chất giao hoán và kết hợp của phép cộng', nen: ['t1_cong20'],
      y: ['GIAO HOÁN: đổi chỗ các số hạng, tổng không đổi: a + b = b + a.', 'KẾT HỢP: (a + b) + c = a + (b + c).', 'Dùng để TÍNH NHANH: ghép các số tròn chục, tròn trăm với nhau.'],
      b: ['Tìm 2 số cộng lại tròn (ví dụ 25 + 75 = 100).', 'Ghép chúng vào ngoặc, tính trước.', 'Cộng phần còn lại.'],
      vd: '37 + 64 + 63 = (37 + 63) + 64 = 100 + 64 = 164',
      dang: [['Tính bằng cách thuận tiện', 'Tìm cặp "bạn tròn trăm".'], ['Điền số vào chỗ chấm', 'a + b = b + …']],
      g: ['tinhnhanh', 'tinhnhanh', 'cong'] },
    { n: 25, cd: 5, t: 'Tìm hai số biết tổng và hiệu của hai số đó', nen: ['t3_giaitoan', 't2_truhn'],
      y: ['Số LỚN = (Tổng + Hiệu) : 2.', 'Số BÉ = (Tổng − Hiệu) : 2.', 'Vẽ sơ đồ 2 đoạn thẳng: đoạn dài hơn đoạn ngắn một khúc bằng hiệu.'],
      b: ['Gạch chân TỔNG và HIỆU trong đề.', 'Vẽ sơ đồ.', 'Tính số lớn (hoặc số bé) bằng công thức.', 'Số còn lại = Tổng − số vừa tìm.', 'Thử lại: cộng 2 số = tổng? trừ = hiệu?'],
      vd: 'Tổng 50, hiệu 10.\nSố lớn: (50 + 10) : 2 = 30\nSố bé: 50 − 30 = 20',
      dang: [['Cho rõ tổng, hiệu', 'Dùng công thức.'], ['Tổng/hiệu "giấu" trong đề (tuổi, chu vi)', 'Chu vi HCN → nửa chu vi là tổng dài + rộng.']],
      g: ['tonghieu', 'tonghieu', 'tonghieu'] },
    { n: 26, cd: 5, t: 'Luyện tập chung', nen: ['t2_conghn', 't2_truhn'], ltc: 1, y: LUYENTAPCHUNG, b: B_LTC, vd: 'Ôn: cộng, trừ nhiều chữ số; tính thuận tiện; tổng – hiệu.',
      dang: [['Đặt tính', 'Căn phải.'], ['Tính thuận tiện', 'Ghép số tròn.'], ['Tổng – hiệu', 'Công thức.']], g: ['cong', 'tru', 'tinhnhanh', 'tonghieu', 'timx4'] },
    // ===== CHỦ ĐỀ 6 =====
    { n: 27, cd: 6, t: 'Hai đường thẳng vuông góc', nen: ['t3_goc'],
      y: ['Hai đường thẳng cắt nhau tạo thành 4 GÓC VUÔNG → vuông góc với nhau.', 'Kí hiệu: AB ⊥ CD.', 'Kiểm tra bằng ê-ke.'],
      b: ['Đặt góc vuông ê-ke vào chỗ 2 đường cắt nhau.', 'Hai cạnh ê-ke trùng 2 đường → vuông góc.'],
      vd: 'Hai cạnh kề nhau của hình chữ nhật vuông góc với nhau.',
      dang: [['Kiểm tra vuông góc bằng ê-ke', 'Ê-ke "khít" là đúng.'], ['Kể tên các cặp cạnh vuông góc trong hình', 'Kiểm tra từng đỉnh.']],
      g: ['vuonggoc', 'vuonggoc', 'goc'] },
    { n: 28, cd: 6, t: 'Thực hành và trải nghiệm vẽ hai đường thẳng vuông góc', nen: ['t3_goc'],
      y: ['Vẽ đường thẳng vuông góc với một đường cho trước bằng ê-ke và thước.'],
      b: ['Đặt một cạnh góc vuông ê-ke trùng đường thẳng đã cho.', 'Trượt ê-ke đến điểm cần vẽ.', 'Kẻ theo cạnh góc vuông còn lại.'],
      vd: 'Vẽ đường cao: từ đỉnh, kẻ đường vuông góc xuống cạnh đáy.',
      dang: [['Vẽ qua một điểm cho trước', 'Ê-ke trùng đường thẳng, cạnh kia đi qua điểm.'], ['Gấp giấy tạo đường vuông góc', 'Gấp đôi 2 lần.']],
      g: ['vuonggoc', 'vuonggoc'] },
    { n: 29, cd: 6, t: 'Hai đường thẳng song song', nen: ['t3_hinh'],
      y: ['Hai đường thẳng SONG SONG: kéo dài mãi mà không bao giờ cắt nhau.', 'Kí hiệu: AB // CD.', 'Hai cạnh đối diện của hình chữ nhật song song.'],
      b: ['Tưởng tượng kéo dài 2 đường thật xa.', 'Không gặp nhau → song song.'],
      vd: 'Hai thanh ray đường tàu, hai mép bảng.',
      dang: [['Kể tên các cặp cạnh song song', 'Tìm cặp cạnh đối diện.'], ['Nhận biết trong đời sống', 'Song song luôn cách đều nhau.']],
      g: ['songsong', 'songsong', 'vuonggoc'] },
    { n: 30, cd: 6, t: 'Thực hành và trải nghiệm vẽ hai đường thẳng song song', nen: ['t3_goc'],
      y: ['Vẽ đường song song bằng cách vẽ HAI LẦN vuông góc.'],
      b: ['Vẽ đường vuông góc với đường đã cho.', 'Vẽ tiếp một đường vuông góc với đường vừa vẽ, đi qua điểm cần vẽ.', 'Đường cuối cùng song song với đường ban đầu.'],
      vd: 'Vuông góc + vuông góc = song song.',
      dang: [['Vẽ qua một điểm, song song với đường cho trước', '2 lần ê-ke.'], ['Vẽ hình chữ nhật', 'Dùng cả vuông góc và song song.']],
      g: ['songsong', 'vuonggoc'] },
    { n: 31, cd: 6, t: 'Hình bình hành, hình thoi', nen: ['t3_hinh', 't3_goc'],
      y: ['HÌNH BÌNH HÀNH: 2 cặp cạnh đối diện SONG SONG và BẰNG NHAU.', 'HÌNH THOI: hai cặp cạnh đối diện song song + 4 cạnh BẰNG NHAU.', 'Hình chữ nhật, hình vuông cũng là hình bình hành đặc biệt.'],
      b: ['Kiểm tra các cặp cạnh đối diện có song song không.', 'Đo xem các cạnh có bằng nhau không.'],
      vd: 'Hình bình hành giống hình chữ nhật bị "đẩy nghiêng".',
      dang: [['Nhận dạng hình', 'Kiểm tra song song – bằng nhau.'], ['Ghép, cắt hình', 'Cắt tam giác ở hình bình hành ghép thành HCN.']],
      g: ['hinhbh', 'hinhbh', 'songsong'] },
    { n: 32, cd: 6, t: 'Luyện tập chung', nen: ['t3_goc'], ltc: 1, y: LUYENTAPCHUNG, b: B_LTC, vd: 'Ôn: vuông góc, song song, hình bình hành, hình thoi.',
      dang: [['Vuông góc', 'Ê-ke.'], ['Song song', 'Không cắt nhau.'], ['Hình bình hành, hình thoi', 'Đặc điểm cạnh.']], g: ['vuonggoc', 'songsong', 'hinhbh', 'goc'] },
    // ===== CHỦ ĐỀ 7 =====
    { n: 33, cd: 7, t: 'Ôn tập các số đến lớp triệu', nen: ['t3_hang', 't3_sosanh', 't3_lamtron'], ltc: 1, y: ['Ôn cách đọc, viết, so sánh, làm tròn số đến lớp triệu.'], b: B_LTC, vd: '7 050 300 → "bảy triệu không trăm năm mươi nghìn ba trăm"',
      dang: [['Đọc, viết số', 'Tách lớp.'], ['Hàng và lớp', 'Kẻ bảng.'], ['Làm tròn', 'So với 5.']], g: ['docso', 'hang', 'lamtron', 'sosanhL'] },
    { n: 34, cd: 7, t: 'Ôn tập phép cộng, phép trừ', nen: ['t2_conghn', 't2_truhn'], ltc: 1, y: ['Ôn cộng, trừ số nhiều chữ số, tính thuận tiện, tổng – hiệu.'], b: B_LTC, vd: 'Nhớ: căn phải khi đặt tính, thử lại sau khi tính.',
      dang: [['Đặt tính', 'Căn phải.'], ['Tính thuận tiện', 'Giao hoán, kết hợp.'], ['Tổng – hiệu', 'Công thức.']], g: ['cong', 'tru', 'tinhnhanh', 'tonghieu'] },
    { n: 35, cd: 7, t: 'Ôn tập hình học', nen: ['t3_goc', 't3_hinh'], ltc: 1, y: ['Ôn góc, vuông góc, song song, hình bình hành, hình thoi.'], b: B_LTC, vd: 'Nhọn < 90° = Vuông < Tù < 180° = Bẹt',
      dang: [['Góc', 'Đo, phân loại.'], ['Đường thẳng', 'Vuông góc, song song.'], ['Hình', 'Bình hành, thoi.']], g: ['goc', 'vuonggoc', 'songsong', 'hinhbh'] },
    { n: 36, cd: 7, t: 'Ôn tập đo lường', nen: ['t3_khoiluong', 't2_gio'], ltc: 1, y: ['Ôn đơn vị khối lượng, diện tích, thời gian.'], b: B_LTC, vd: 'Khối lượng × 10 · Diện tích × 100 · Phút = 60 giây · Thế kỉ = 100 năm',
      dang: [['Đổi đơn vị', 'Bậc thang.'], ['So sánh', 'Cùng đơn vị.']], g: ['doiKL', 'doiDT', 'doiTG'] },
    { n: 37, cd: 7, t: 'Ôn tập chung', nen: ['t3_giaitoan', 't3_timx'], ltc: 1, y: ['Tổng ôn học kì 1.'], b: B_LTC, vd: 'Làm chậm – làm đúng – thử lại.',
      dang: [['Số', ''], ['Phép tính', ''], ['Hình', ''], ['Đo lường', ''], ['Giải toán', '']], g: ['docso', 'cong', 'tru', 'goc', 'doiKL', 'tonghieu'] },
    // ===== CHỦ ĐỀ 8 =====
    { n: 38, cd: 8, t: 'Nhân với số có một chữ số', nen: ['t3_bangnhan', 't3_nhan1'],
      y: ['Giống lớp 3, chỉ dài hơn: nhân từ phải sang trái.', 'Nhân xong mỗi hàng nhớ CỘNG số nhớ.'],
      b: ['Đặt tính: số nhiều chữ số ở trên, thừa số 1 chữ số ở dưới bên phải.', 'Nhân lần lượt từng chữ số từ phải sang.', 'Viết đơn vị, nhớ chục sang hàng kế bên.'],
      vd: '  24 135\n×      4\n────────\n  96 540',
      dang: [['Đặt tính rồi tính', 'Bảng cửu chương phải thuộc.'], ['Toán có lời văn', '"Mỗi … có …, … như thế" → nhân.']],
      g: ['nhan1', 'nhan1', 'nhan1'] },
    { n: 39, cd: 8, t: 'Chia cho số có một chữ số', nen: ['t3_bangchia', 't3_chia1'],
      y: ['Chia từ TRÁI sang PHẢI.', 'Mỗi lượt: CHIA → NHÂN → TRỪ → HẠ.', 'Số dư phải nhỏ hơn số chia.'],
      b: ['Lấy chữ số đầu (hoặc 2 chữ số đầu nếu chữ số đầu nhỏ hơn số chia).', 'Chia, viết thương; nhân ngược; trừ; hạ chữ số tiếp.', 'Lặp lại đến hết.'],
      vd: '128 472 : 6 = 21 412',
      dang: [['Đặt tính rồi tính', 'Nói thầm "chia – nhân – trừ – hạ".'], ['Phép chia có dư', 'Kiểm tra dư < số chia.'], ['Toán chia đều', '"Chia đều", "mỗi … được" → chia.']],
      g: ['chia1', 'chia1', 'chia1'] },
    { n: 40, cd: 8, t: 'Tính chất giao hoán và kết hợp của phép nhân', nen: ['t3_bangnhan'],
      y: ['GIAO HOÁN: a × b = b × a.', 'KẾT HỢP: (a × b) × c = a × (b × c).', 'Cặp "bạn tròn": 2 × 5 = 10, 4 × 25 = 100, 8 × 125 = 1000.'],
      b: ['Tìm cặp nhân ra số tròn.', 'Đổi chỗ, ghép chúng vào ngoặc.', 'Nhân với số còn lại.'],
      vd: '4 × 37 × 25 = (4 × 25) × 37 = 100 × 37 = 3 700',
      dang: [['Tính thuận tiện', 'Tìm cặp bạn tròn.'], ['Điền số', 'a × b = b × …']],
      g: ['giaohoanNhan', 'giaohoanNhan', 'nhan1'] },
    { n: 41, cd: 8, t: 'Nhân, chia với 10, 100, 1 000, …', nen: ['t3_bangnhan'],
      y: ['Nhân với 10, 100, 1000: viết thêm 1, 2, 3 chữ số 0 vào bên phải.', 'Chia số tròn chục, tròn trăm cho 10, 100, 1000: bỏ bớt 1, 2, 3 chữ số 0.'],
      b: ['Đếm số chữ số 0 của 10/100/1000.', 'Nhân: thêm từng ấy số 0. Chia: bớt từng ấy số 0.'],
      vd: '35 × 100 = 3 500\n42 000 : 1 000 = 42',
      dang: [['Tính nhẩm', 'Thêm/bớt số 0.'], ['Đổi đơn vị', '3 tấn = 3 × 1000 = 3 000 kg.'], ['Nhân với số tròn chục', '23 × 40 = 23 × 4 × 10.']],
      g: ['nhan10', 'nhan10', 'nhan10'] },
    { n: 42, cd: 8, t: 'Tính chất phân phối của phép nhân đối với phép cộng', nen: ['t3_bieuthuc'],
      y: ['a × (b + c) = a × b + a × c.', 'Ngược lại: a × b + a × c = a × (b + c) → "lấy số chung ra ngoài".'],
      b: ['Tìm số giống nhau xuất hiện ở cả hai tích.', 'Viết số chung × (tổng hai số còn lại).', 'Tính trong ngoặc trước (thường ra số tròn).'],
      vd: '36 × 7 + 36 × 3 = 36 × (7 + 3) = 36 × 10 = 360',
      dang: [['Tính bằng 2 cách', 'Cách 1 tính lần lượt, cách 2 dùng tính chất.'], ['Tính thuận tiện', 'Tìm số chung.']],
      g: ['phanphoi', 'phanphoi', 'giaohoanNhan'] },
    { n: 43, cd: 8, t: 'Nhân với số có hai chữ số', nen: ['t3_bangnhan', 't3_nhan1', 't2_conghn'],
      y: ['Nhân 2 lần rồi cộng.', 'Tích riêng thứ nhất: nhân với chữ số hàng ĐƠN VỊ.', 'Tích riêng thứ hai: nhân với chữ số hàng CHỤC, viết LÙI sang trái 1 cột.'],
      b: ['Đặt tính.', 'Nhân với chữ số hàng đơn vị → tích riêng 1.', 'Nhân với chữ số hàng chục → tích riêng 2, viết lùi trái 1 ô.', 'Cộng hai tích riêng.'],
      vd: '    36\n×   23\n──────\n   108   (36 × 3)\n   72    (36 × 2, lùi 1 ô)\n──────\n   828',
      dang: [['Đặt tính rồi tính', 'Nhớ LÙI tích riêng thứ hai.'], ['Toán có lời văn', 'Nhân để tìm tổng nhiều nhóm bằng nhau.']],
      g: ['nhan2', 'nhan2', 'nhan2'] },
    { n: 44, cd: 8, t: 'Chia cho số có hai chữ số', nen: ['t3_chia1', 't3_lamtron', 't3_bangnhan'],
      y: ['Vẫn "chia – nhân – trừ – hạ" như cũ.', 'Mẹo ƯỚC LƯỢNG thương: che bớt chữ số hàng đơn vị (hoặc làm tròn số chia).'],
      b: ['Lấy đủ chữ số ở số bị chia để chia được.', 'Ước lượng: 86 : 21 → nghĩ 8 : 2 = 4.', 'Thử nhân: 21 × 4 = 84 ≤ 86 ✓ → trừ được 2.', 'Nếu nhân ra lớn hơn → giảm thương 1; nếu dư ≥ số chia → tăng thương 1.'],
      vd: '672 : 21\n67 : 21 được 3 (21 × 3 = 63, dư 4)\nHạ 2 được 42; 42 : 21 = 2 → 672 : 21 = 32',
      dang: [['Đặt tính rồi tính', 'Ước lượng – thử – sửa.'], ['Toán chia đều', 'Xếp vào hộp, chia hàng.']],
      g: ['chia2', 'chia2', 'chia2'] },
    { n: 45, cd: 8, t: 'Thực hành và trải nghiệm ước lượng trong tính toán', nen: ['t3_lamtron'],
      y: ['Ước lượng: làm tròn các số rồi tính nhẩm để biết kết quả KHOẢNG bao nhiêu.', 'Dùng để kiểm tra kết quả có hợp lí không.'],
      b: ['Làm tròn từng số đến hàng chục (hoặc trăm).', 'Tính nhẩm với số tròn.', 'So với kết quả tính thật.'],
      vd: '48 × 31 ≈ 50 × 30 = 1 500 (thật: 1 488)',
      dang: [['Ước lượng kết quả', 'Làm tròn → nhẩm.'], ['Đi chợ ước lượng tiền', 'Làm tròn giá tiền.']],
      g: ['uocluong', 'uocluong'] },
    { n: 46, cd: 8, t: 'Tìm số trung bình cộng', nen: ['t2_conghn', 't3_chia1'],
      y: ['Số TRUNG BÌNH CỘNG = TỔNG các số : SỐ CÁC SỐ HẠNG.', 'Nghĩa là "san đều" cho bằng nhau.'],
      b: ['Cộng tất cả các số.', 'Đếm có bao nhiêu số.', 'Chia tổng cho số đó.'],
      vd: 'TBC của 12, 15, 18: (12 + 15 + 18) : 3 = 45 : 3 = 15',
      dang: [['Tìm TBC của các số', 'Tổng : số số hạng.'], ['TBC trong bài toán (trung bình mỗi ngày…)', 'Tổng số lượng : số ngày.']],
      g: ['tbc', 'tbc', 'tbc'] },
    { n: 47, cd: 8, t: 'Bài toán liên quan đến rút về đơn vị', nen: ['t3_chia1', 't3_nhan1'],
      y: ['Bước 1 — RÚT VỀ ĐƠN VỊ: tìm giá trị của 1 phần (phép chia).', 'Bước 2: tìm giá trị của nhiều phần (phép nhân).'],
      b: ['Tìm 1 phần: lấy tổng chia số phần.', 'Tìm nhiều phần: lấy 1 phần nhân số phần cần tìm.'],
      vd: '4 hộp có 48 bút. 7 hộp có?\n1 hộp: 48 : 4 = 12 (bút)\n7 hộp: 12 × 7 = 84 (bút)',
      dang: [['Rút về đơn vị dạng 1 (chia rồi nhân)', 'Tìm 1 phần trước.'], ['Dạng có tiền', 'Tìm giá 1 cái trước.']],
      g: ['rutdv', 'rutdv', 'rutdv'] },
    { n: 48, cd: 8, t: 'Luyện tập chung', nen: ['t3_bangnhan', 't3_chia1'], ltc: 1, y: LUYENTAPCHUNG, b: B_LTC, vd: 'Ôn: nhân, chia; tính chất; TBC; rút về đơn vị.',
      dang: [['Nhân, chia', 'Đặt tính.'], ['Tính thuận tiện', 'Giao hoán, kết hợp, phân phối.'], ['TBC, rút về đơn vị', 'Công thức.']], g: ['nhan2', 'chia2', 'phanphoi', 'tbc', 'rutdv'] },
    // ===== CHỦ ĐỀ 9 =====
    { n: 49, cd: 9, t: 'Dãy số liệu thống kê', nen: ['t3_thongke'],
      y: ['Dãy số liệu: các số ghi lại kết quả thu thập (đếm, đo).', 'Biết đọc: số thứ mấy, lớn nhất, bé nhất, tổng.'],
      b: ['Đọc tên dãy để biết số liệu nói về gì.', 'Đánh số thứ tự 1, 2, 3… dưới mỗi số.', 'Trả lời câu hỏi bằng cách dò đúng vị trí.'],
      vd: 'Chiều cao 4 bạn (cm): 130; 135; 128; 140\nBạn cao nhất: 140 cm.',
      dang: [['Đọc dãy số liệu', 'Đánh số thứ tự.'], ['Sắp xếp dãy số liệu', 'Từ bé đến lớn.']],
      g: ['dayso', 'dayso', 'dayso'] },
    { n: 50, cd: 9, t: 'Biểu đồ cột', nen: ['t3_thongke'],
      y: ['Mỗi CỘT biểu diễn một số liệu, cột càng cao số càng lớn.', 'Đọc số: dóng ngang từ đỉnh cột sang trục số bên trái.'],
      b: ['Đọc tên biểu đồ, tên các cột.', 'Dóng đỉnh cột sang trục số.', 'So sánh, cộng, trừ theo câu hỏi.'],
      vd: 'Cột 4A cao đến vạch 30 → lớp 4A trồng 30 cây.',
      dang: [['Đọc biểu đồ', 'Dóng ngang.'], ['Hoàn thành biểu đồ', 'Vẽ cột đúng chiều cao.']],
      g: ['bieudo', 'bieudo', 'dayso'] },
    { n: 51, cd: 9, t: 'Số lần xuất hiện của một sự kiện', nen: ['t3_thongke'],
      y: ['Làm thí nghiệm nhiều lần (tung xu, gieo xúc xắc) rồi ĐẾM số lần sự kiện xảy ra.', 'Dùng vạch kiểm đếm |||| để đếm cho đúng.'],
      b: ['Mỗi lần thử ghi 1 vạch.', 'Đếm số vạch → số lần xuất hiện.'],
      vd: 'Tung xu 10 lần: 6 lần sấp, 4 lần ngửa.',
      dang: [['Đếm số lần xuất hiện', 'Vạch kiểm đếm.'], ['Chắc chắn – có thể – không thể', 'Nghĩ xem có xảy ra được không.']],
      g: ['xacsuat', 'xsbank', 'xacsuat'] },
    { n: 52, cd: 9, t: 'Luyện tập chung', nen: ['t3_thongke'], ltc: 1, y: LUYENTAPCHUNG, b: B_LTC, vd: 'Ôn: dãy số liệu, biểu đồ cột, số lần xuất hiện.',
      dang: [['Dãy số liệu', ''], ['Biểu đồ cột', ''], ['Sự kiện', '']], g: ['dayso', 'bieudo', 'xacsuat'] },
    // ===== CHỦ ĐỀ 10 =====
    { n: 53, cd: 10, t: 'Khái niệm phân số', nen: ['t3_motphan'],
      y: ['Phân số gồm TỬ SỐ (ở trên) và MẪU SỐ (ở dưới), giữa là gạch ngang.', 'Mẫu số: chia hình thành mấy phần BẰNG NHAU. Tử số: lấy mấy phần.', 'Đọc 3/4 là "ba phần tư".'],
      b: ['Đếm tổng số phần bằng nhau → mẫu số.', 'Đếm số phần được tô màu → tử số.', 'Viết tử/mẫu.'],
      vd: 'Hình chia 5 phần, tô 2 phần → 2/5 (hai phần năm)',
      dang: [['Viết phân số chỉ phần tô màu', 'Mẫu = tất cả, tử = tô màu.'], ['Đọc, viết phân số', 'Tử "phần" mẫu.']],
      g: ['psDoc', 'psHinh', 'psHinh'] },
    { n: 54, cd: 10, t: 'Phân số và phép chia số tự nhiên', nen: ['t3_chia1', 't3_motphan'],
      y: ['Thương của phép chia có thể viết thành phân số: a : b = a/b.', 'Số bị chia là tử số, số chia là mẫu số.', 'Mọi số tự nhiên đều viết được thành phân số có mẫu 1: 5 = 5/1.'],
      b: ['Số bị chia → lên trên.', 'Số chia → xuống dưới.'],
      vd: '3 : 4 = 3/4\n8 : 2 = 8/2 = 4',
      dang: [['Viết thương thành phân số', 'Trên – dưới.'], ['Chia đều bánh', '3 cái bánh chia 4 bạn: mỗi bạn 3/4 cái.']],
      g: ['psThuong', 'psThuong', 'psDoc'] },
    { n: 55, cd: 10, t: 'Tính chất cơ bản của phân số', nen: ['t3_bangnhan', 't3_bangchia'],
      y: ['Nhân (hoặc chia) CẢ tử và mẫu với CÙNG một số khác 0 → được phân số BẰNG phân số cũ.', 'Như cắt bánh nhỏ hơn: 1/2 = 2/4 = 4/8.'],
      b: ['Xem mẫu số đã nhân/chia với mấy.', 'Làm y hệt với tử số.'],
      vd: '2/3 = (2 × 4)/(3 × 4) = 8/12',
      dang: [['Điền số để được 2 phân số bằng nhau', 'Mẫu × mấy thì tử × bấy nhiêu.'], ['Tìm phân số bằng phân số đã cho', 'Nhân cả tử và mẫu.']],
      g: ['psBang', 'psBang', 'psBang'] },
    { n: 56, cd: 10, t: 'Rút gọn phân số', nen: ['t3_bangchia'],
      y: ['Rút gọn = chia cả tử và mẫu cho cùng một số, để được phân số có tử và mẫu NHỎ hơn.', 'Phân số TỐI GIẢN: không rút gọn được nữa.'],
      b: ['Tìm số mà tử và mẫu đều chia hết (thử 2, 3, 5, …).', 'Chia cả tử và mẫu.', 'Lặp lại đến khi không chia được nữa.'],
      vd: '12/18 = 6/9 (chia 2) = 2/3 (chia 3)',
      dang: [['Rút gọn phân số', 'Thử chia lần lượt cho 2, 3, 5, 7.'], ['Tìm phân số tối giản', 'Tử và mẫu không cùng chia hết cho số nào (trừ 1).']],
      g: ['psRutgon', 'psRutgon', 'psRutgon'] },
    { n: 57, cd: 10, t: 'Quy đồng mẫu số các phân số', nen: ['t3_bangnhan'],
      y: ['Quy đồng = làm cho 2 phân số có CÙNG MẪU SỐ mà giá trị không đổi.', 'Trường hợp hay gặp: mẫu này chia hết cho mẫu kia → chọn mẫu lớn làm mẫu chung.'],
      b: ['Lấy mẫu lớn chia mẫu bé xem được mấy.', 'Nhân cả tử và mẫu của phân số có mẫu bé với số đó.', 'Giữ nguyên phân số có mẫu lớn.'],
      vd: 'Quy đồng 1/3 và 5/6: 6 : 3 = 2 → 1/3 = 2/6; giữ 5/6.',
      dang: [['Quy đồng khi mẫu chia hết', 'Tìm số lần gấp.'], ['Quy đồng tổng quát', 'Mẫu chung = tích hai mẫu.']],
      g: ['psQD', 'psQD', 'psBang'] },
    { n: 58, cd: 10, t: 'So sánh phân số', nen: ['t3_sosanh'],
      y: ['CÙNG MẪU: tử lớn hơn → phân số lớn hơn.', 'CÙNG TỬ: mẫu BÉ hơn → phân số LỚN hơn.', 'Khác mẫu: QUY ĐỒNG rồi so tử.', 'Tử < mẫu → phân số < 1; tử = mẫu → = 1; tử > mẫu → > 1.'],
      b: ['Xem cùng mẫu hay cùng tử.', 'Nếu không cùng → quy đồng mẫu.', 'So sánh tử.'],
      vd: '3/7 < 5/7 (cùng mẫu)\n2/3 > 2/5 (cùng tử, 3 < 5)',
      dang: [['Điền >, <, =', 'Chọn quy tắc phù hợp.'], ['Sắp xếp phân số', 'Quy đồng tất cả.'], ['So sánh với 1', 'So tử với mẫu.']],
      g: ['psSS', 'psSS', 'psSS'] },
    { n: 59, cd: 10, t: 'Luyện tập chung', nen: ['t3_motphan'], ltc: 1, y: LUYENTAPCHUNG, b: B_LTC, vd: 'Ôn: phân số, tính chất, rút gọn, quy đồng, so sánh.',
      dang: [['Đọc viết', ''], ['Rút gọn', ''], ['Quy đồng', ''], ['So sánh', '']], g: ['psDoc', 'psRutgon', 'psQD', 'psSS'] },
    // ===== CHỦ ĐỀ 11 =====
    { n: 60, cd: 11, t: 'Phép cộng phân số', nen: ['t1_cong20'],
      y: ['CÙNG MẪU: cộng hai tử, GIỮ NGUYÊN mẫu.', 'KHÁC MẪU: quy đồng trước, rồi cộng như cùng mẫu.', 'Không bao giờ cộng mẫu với mẫu!'],
      b: ['Kiểm tra mẫu có giống nhau không.', 'Khác → quy đồng.', 'Cộng tử, giữ mẫu.', 'Rút gọn kết quả nếu được.'],
      vd: '2/7 + 3/7 = 5/7\n1/2 + 1/4 = 2/4 + 1/4 = 3/4',
      dang: [['Tính', 'Quy đồng nếu cần.'], ['Toán có lời văn', '"Cả hai" → cộng phân số.']],
      g: ['psCong', 'psCong', 'psCong'] },
    { n: 61, cd: 11, t: 'Phép trừ phân số', nen: ['t1_cong20'],
      y: ['CÙNG MẪU: trừ hai tử, GIỮ NGUYÊN mẫu.', 'KHÁC MẪU: quy đồng trước.'],
      b: ['Kiểm tra mẫu.', 'Quy đồng nếu khác.', 'Trừ tử, giữ mẫu, rút gọn.'],
      vd: '5/8 − 3/8 = 2/8 = 1/4\n2/3 − 1/6 = 4/6 − 1/6 = 3/6 = 1/2',
      dang: [['Tính', 'Quy đồng nếu cần.'], ['Tìm phần còn lại', '1 − phân số đã dùng (1 = mẫu/mẫu).']],
      g: ['psTru', 'psTru', 'psTru'] },
    { n: 62, cd: 11, t: 'Luyện tập chung', nen: ['t1_cong20'], ltc: 1, y: LUYENTAPCHUNG, b: B_LTC, vd: 'Ôn: cộng, trừ phân số cùng mẫu và khác mẫu.',
      dang: [['Cộng', ''], ['Trừ', ''], ['Giải toán', '']], g: ['psCong', 'psTru', 'psCong', 'psTru'] },
    // ===== CHỦ ĐỀ 12 =====
    { n: 63, cd: 12, t: 'Phép nhân phân số', nen: ['t3_bangnhan'],
      y: ['TỬ nhân TỬ, MẪU nhân MẪU.', 'Không cần quy đồng!', 'Nhân phân số với số tự nhiên: 2/5 × 3 = 6/5 (chỉ nhân tử).'],
      b: ['Nhân hai tử → tử mới.', 'Nhân hai mẫu → mẫu mới.', 'Rút gọn.'],
      vd: '2/3 × 4/5 = 8/15',
      dang: [['Tính', 'Tử × tử, mẫu × mẫu.'], ['Diện tích HCN có cạnh là phân số', 'dài × rộng.']],
      g: ['psNhan', 'psNhan', 'psNhan'] },
    { n: 64, cd: 12, t: 'Phép chia phân số', nen: ['t3_bangnhan'],
      y: ['Chia cho một phân số = NHÂN với phân số ĐẢO NGƯỢC.', 'Đảo ngược: đổi chỗ tử và mẫu (3/4 → 4/3).'],
      b: ['Giữ nguyên phân số thứ nhất.', 'Đổi dấu : thành ×.', 'Lật ngược phân số thứ hai.', 'Nhân như bình thường, rút gọn.'],
      vd: '2/5 : 3/4 = 2/5 × 4/3 = 8/15',
      dang: [['Tính', 'Giữ – đổi – lật.'], ['Tìm chiều dài khi biết diện tích và chiều rộng', 'Diện tích : chiều rộng.']],
      g: ['psChia', 'psChia', 'psChia'] },
    { n: 65, cd: 12, t: 'Tìm phân số của một số', nen: ['t3_motphan'],
      y: ['Tìm 2/3 của 12: lấy 12 × 2/3 = 8.', 'Cách nhẩm: chia cho mẫu, rồi nhân với tử: 12 : 3 × 2 = 8.'],
      b: ['Chia số đó cho MẪU số.', 'Nhân kết quả với TỬ số.'],
      vd: '3/4 của 20 quả cam: 20 : 4 × 3 = 15 (quả)',
      dang: [['Tìm phân số của một số', 'Chia mẫu – nhân tử.'], ['Toán có lời văn', '"… số học sinh là nữ" → tìm phân số của tổng.']],
      g: ['psCuaSo', 'psCuaSo', 'psCuaSo'] },
    { n: 66, cd: 12, t: 'Luyện tập chung', nen: ['t3_motphan'], ltc: 1, y: LUYENTAPCHUNG, b: B_LTC, vd: 'Ôn: nhân, chia phân số, tìm phân số của một số.',
      dang: [['Nhân', ''], ['Chia', ''], ['Phân số của một số', '']], g: ['psNhan', 'psChia', 'psCuaSo'] },
    // ===== CHỦ ĐỀ 13 =====
    { n: 67, cd: 13, t: 'Ôn tập số tự nhiên', nen: ['t3_hang', 't3_sosanh'], ltc: 1, y: ['Ôn đọc, viết, so sánh, làm tròn số; số chẵn lẻ; dãy số tự nhiên.'], b: B_LTC, vd: 'Tách lớp – đọc – so sánh.',
      dang: [['Đọc viết', ''], ['So sánh', ''], ['Chẵn lẻ', '']], g: ['docso', 'sosanhL', 'lamtron', 'chanle'] },
    { n: 68, cd: 13, t: 'Ôn tập phép tính với số tự nhiên', nen: ['t2_conghn', 't3_bangnhan'], ltc: 1, y: ['Ôn 4 phép tính, tính chất, tính thuận tiện, TBC.'], b: B_LTC, vd: 'Cộng trừ nhân: phải → trái. Chia: trái → phải.',
      dang: [['Đặt tính', ''], ['Tính thuận tiện', ''], ['TBC', '']], g: ['cong', 'tru', 'nhan2', 'chia2', 'tbc'] },
    { n: 69, cd: 13, t: 'Ôn tập phân số', nen: ['t3_motphan'], ltc: 1, y: ['Ôn khái niệm, tính chất, rút gọn, quy đồng, so sánh phân số.'], b: B_LTC, vd: '6/8 = 3/4 · 1/2 = 3/6',
      dang: [['Rút gọn', ''], ['Quy đồng', ''], ['So sánh', '']], g: ['psRutgon', 'psQD', 'psSS'] },
    { n: 70, cd: 13, t: 'Ôn tập phép tính với phân số', nen: ['t3_bangnhan'], ltc: 1, y: ['Ôn cộng, trừ, nhân, chia phân số, tìm phân số của một số.'], b: B_LTC, vd: 'Cộng trừ: cần cùng mẫu. Nhân: thẳng. Chia: lật ngược.',
      dang: [['Cộng trừ', ''], ['Nhân chia', ''], ['Phân số của một số', '']], g: ['psCong', 'psTru', 'psNhan', 'psChia', 'psCuaSo'] },
    { n: 71, cd: 13, t: 'Ôn tập hình học và đo lường', nen: ['t3_hinh', 't3_goc'], ltc: 1, y: ['Ôn góc, đường thẳng, hình bình hành, hình thoi; đơn vị đo.'], b: B_LTC, vd: 'Khối lượng × 10 · Diện tích × 100',
      dang: [['Hình', ''], ['Đo lường', '']], g: ['goc', 'hinhbh', 'doiKL', 'doiDT', 'doiTG'] },
    { n: 72, cd: 13, t: 'Ôn tập một số yếu tố thống kê và xác suất', nen: ['t3_thongke'], ltc: 1, y: ['Ôn dãy số liệu, biểu đồ cột, số lần xuất hiện.'], b: B_LTC, vd: 'Dóng ngang từ đỉnh cột sang trục số.',
      dang: [['Dãy số liệu', ''], ['Biểu đồ', ''], ['Xác suất', '']], g: ['dayso', 'bieudo', 'xacsuat'] },
    { n: 73, cd: 13, t: 'Ôn tập chung', nen: ['t3_giaitoan'], ltc: 1, y: ['Tổng ôn cả năm. Con đã đi một chặng đường dài — cố lên! 🎉'], b: B_LTC, vd: 'Đọc kĩ – làm chậm – thử lại.',
      dang: [['Số và phép tính', ''], ['Phân số', ''], ['Hình học, đo lường', ''], ['Giải toán', '']], g: ['docso', 'nhan2', 'psCong', 'goc', 'tonghieu', 'rutdv'] },
  ];

  // Gắn tập + thông tin chủ đề
  L.forEach(l => { const c = CD[l.cd - 1]; l.tap = c.tap; l.id = 'T' + l.n; });

  function genLesson(l, k) {
    const out = []; const g = l.g || []; let i = 0;
    while (out.length < k && g.length) { const f = G[g[i % g.length]]; if (f) out.push(f()); i++; if (i > 40) break; }
    return out;
  }
  W.GV = Object.assign(W.GV || {}, { TOAN: { CD, L, G, gen: genLesson } });
})(window);
