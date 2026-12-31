const Ornek = (() => {
  const g0 = Oku.gunNo(2026, 1, 1);
  function kayitlar(olcek = 1, ekstra = false) {
    let t = 20260101;
    const rs = () => { t = (t * 1103515245 + 12345) & 0x7fffffff; return t / 0x7fffffff; };
    const ar = (a, b) => a + rs() * (b - a), tam = (a, b) => Math.floor(ar(a, b + 1)), yuv = x => Math.round(x * 100) / 100;
    const K = {
      kasa: ['100.01.001', 'MERKEZ KASA'], b1: ['102.01.001', 'DENİZ BANKASI TL HESABI'], b2: ['102.01.002', 'KUZEY BANK TL HESABI'], pos: ['108.01.001', 'POS HESAPLARI'],
      stok: ['150.01.001', 'KAHVE VE GIDA HAMMADDESİ'], avans: ['159.01.001', 'MERCAN MAKİNE LTD. ŞTİ.'], devk: ['190.01.001', 'DEVREDEN KDV'], k1: ['191.01.001', 'İNDİRİLECEK KDV %1'], k10: ['191.01.010', 'İNDİRİLECEK KDV %10'], k20: ['191.01.020', 'İNDİRİLECEK KDV %20'],
      pv: ['193.01.001', 'ÖDENEN GEÇİCİ VERGİ'], dem: ['255.01.001', 'ESPRESSO MAKİNELERİ'], mob: ['255.01.002', 'MOBİLYA VE DEKORASYON'], ba: ['257.01.001', 'BİRİKMİŞ AMORTİSMANLAR (-)'], oz: ['264.01.001', 'DÜKKAN TADİLATI'],
      kk: ['309.01.001', 'ŞİRKET KREDİ KARTI'], s1: ['320.01.001', 'ANADOLU KAVURMA GIDA A.Ş.'], s2: ['320.01.002', 'BEREKET SÜT ÜRÜNLERİ LTD. ŞTİ.'], s3: ['320.01.003', 'TATLI KÖŞE PASTACILIK LTD. ŞTİ.'], s4: ['320.01.004', 'PAKET DÜNYASI AMBALAJ A.Ş.'], s5: ['320.01.005', 'ŞEHİR ELEKTRİK DAĞITIM A.Ş.'], s6: ['320.01.006', 'ÇINAR YAPI MALZEMELERİ LTD. ŞTİ.'], s7: ['320.01.007', 'DENEME ORTAK BİR'], s8: ['320.01.008', 'GÜNEY REKLAM AJANSI LTD. ŞTİ.'], s9: ['320.01.009', 'MÜLK SAHİBİ GAYRİMENKUL A.Ş.'],
      o1: ['331.01.001', 'DENEME ORTAK BİR'], o2: ['331.01.002', 'DENEME ORTAK İKİ'], per: ['335.01.001', 'PERSONEL ÜCRETLERİ'], muh: ['360.01.001', 'ÖDENECEK MUHTASAR'], kdv: ['360.01.002', 'ÖDENECEK KDV'], gv: ['360.01.003', 'ÖDENECEK GEÇİCİ VERGİ'], sgk: ['361.01.001', 'ÖDENECEK SGK PRİMİ'], th: ['381.01.001', 'GİDER TAHAKKUKLARI'],
      hk: ['391.01.010', 'HESAPLANAN KDV %10'], se: ['500.01.001', 'SERMAYE'], os: ['501.01.001', 'DENEME ORTAK İKİ'], gk: ['570.01.001', 'GEÇMİŞ YILLAR KARLARI'], sat: ['600.01.010', 'YURT İÇİ SATIŞLAR %10'], smm: ['622.01.001', 'SATILAN HİZMET MALİYETİ'], paz: ['631.01.001', 'PAZARLAMA GİDERLERİ'], gyg: ['632.01.001', 'GENEL YÖNETİM GİDERLERİ'],
      kom: ['653.01.001', 'POS KOMİSYON GİDERLERİ'], kkeg: ['689.01.001', 'KANUNEN KABUL EDİLMEYEN GİDERLER'], hm: ['740.01.001', 'İLK MADDE VE MALZEME GİDERİ'], hp: ['740.01.002', 'PERSONEL ÜCRET GİDERLERİ'], hs: ['740.01.003', 'SGK İŞVEREN PAYI'], he: ['740.01.004', 'ELEKTRİK GİDERLERİ'], hk2: ['740.01.005', 'KİRA GİDERLERİ'], hb: ['740.01.006', 'BAKIM ONARIM GİDERLERİ'], ha: ['740.01.007', 'AMORTİSMAN GİDERLERİ'], hy: ['741.01.001', 'HİZMET ÜRETİM MALİYETİ YANSITMA'], rk: ['760.01.001', 'REKLAM GİDERLERİ'], ry: ['761.01.001', 'PAZARLAMA GİDERLERİ YANSITMA'], mu: ['770.01.001', 'MÜŞAVİRLİK GİDERLERİ'], my: ['771.01.001', 'GENEL YÖNETİM GİDERLERİ YANSITMA'], sm: ['329.01.001', 'MALİ MÜŞAVİRLİK HİZMETİ']
    };
    const L = [];
    let no = 0;
    const fis = (gun, acik, ...s) => { no++; for (const [k, b, a] of s) L.push({ k: K[k], gun, tip: no === 1 ? '' : 'Mahsup', fis: String(no).padStart(5, '0'), acik, b: yuv(b || 0), a: yuv(a || 0) }); };
    const gg = (a, g) => Oku.gunNo(2026, a, g), belge = (s, n) => s + '2026' + String(n).padStart(9, '0');
    fis(g0, '01.01.2026-Açılış Fişi', ['kasa', 42500], ['b1', 860000], ['b2', 214000], ['pos', 96000], ['stok', 385000], ['avans', 240000], ['dem', 920000], ['mob', 640000], ['ba', 0, 310000], ['oz', 1450000], ['s1', 0, 412000], ['s6', 0, 186000], ['sgk', 0, 92000], ['kdv', 0, 74000], ['os', 750000], ['se', 0, 3000000], ['gk', 0, 1523500]);
    const mevsim = [0.72, 0.7, 0.78, 1.05, 1.3, 1.28, 1.35, 1.4, 1.12, 0.98, 0.9, 0.95], hafta = [0.75, 0.75, 0.9, 0.85, 1.05, 1.5, 1.8];
    const sayac = { YKM: 0, YKB: 0 }, alis = { AKG: 100, BSU: 2000, TKP: 300, PDA: 40, SED: 9000, GRA: 10 };
    let devreden = 0;
    const isl = [];
    const plan = (gun, f) => isl.push([gun, f]);
    const ayH = Array(12).fill(0), ayI = Array(12).fill(0), posG = new Map();
    for (let d = 0; d < 357; d++) {
      const gun = g0 + d, dt = new Date((gun - 25569) * 864e5), a = dt.getUTCMonth(), w = (dt.getUTCDay() + 6) % 7;
      if (gun === gg(3, 17) || gun === gg(8, 9)) continue;
      const n = Math.round(52 * olcek * mevsim[a] * hafta[w] * ar(0.85, 1.15));
      plan(gun, () => {
        let kart = 0;
        for (let i = 0; i < n; i++) {
          const seri = rs() < 0.86 ? 'YKM' : 'YKB';
          sayac[seri]++;
          if (seri === 'YKB' && sayac.YKB >= 411 && sayac.YKB <= 427) sayac.YKB = 428;
          const brut = tam(6, 120) * 10 / Math.max(1, olcek * 0.7) + 90, m = yuv(brut / 1.1), v = yuv(brut - m), nak = rs() < 0.14 && a < 8;
          ayH[a] += v;
          if (!nak) kart += brut;
          fis(gun, `${Analiz.tarih(gun)}-${belge(seri, sayac[seri])}-NİHAİ TÜKETİCİ`, [nak ? 'kasa' : 'pos', brut], ['sat', 0, m], ['hk', 0, v]);
        }
        posG.set(gun, kart);
      });
      if (gun + 1 <= gg(12, 23)) plan(gun + 1, () => { const x = yuv((posG.get(gun) || 0) * (a >= 8 ? 0.91 : 1)); if (x) { const k = yuv(x * 0.021); fis(gun + 1, `${Analiz.tarih(gun + 1)}-POS gün sonu aktarımı`, ['b1', x - k], ['kom', k], ['pos', 0, x]); } });
    }
    const al = (gun, s, seri, mal, hesap, oran, tutar) => plan(gun, () => { alis[seri] = (alis[seri] || 0) + 1; const v = yuv(tutar * oran / 100); ayI[Math.min(11, new Date((gun - 25569) * 864e5).getUTCMonth())] += v; fis(gun, `${Analiz.tarih(gun)}-${belge(seri, alis[seri])}-${K[s][1]}`, [hesap, tutar], [oran === 1 ? 'k1' : oran === 10 ? 'k10' : 'k20', v], [s, 0, tutar + v]); });
    const ode = (gun, s, tutar, b = 'b1', ek = 'fatura ödemesi') => plan(gun, () => fis(gun, `${Analiz.tarih(gun)}-${K[s][1]} ${ek}`, [s, tutar], [b, 0, tutar]));
    for (let a = 1; a <= 12; a++) {
      const m = mevsim[a - 1], c = olcek > 3 ? 3 : 1;
      for (const g of [4, 11, 18, 25]) { if (a === 12 && g > 24) continue; al(gg(a, g), 's1', 'AKG', 0, 'stok', 1, yuv(ar(28000, 41000) * m * c)); al(gg(a, g + 1 > 28 ? 28 : g + 1), 's2', 'BSU', 0, 'stok', 1, yuv(ar(13000, 21000) * m * c)); al(gg(a, g), 's3', 'TKP', 0, 'stok', 1, yuv(ar(9000, 17000) * m * c)); }
      al(gg(a, 9), 's4', 'PDA', 0, 'stok', 20, yuv(ar(14000, 22000) * m * c));
      if (a !== 7) al(gg(a, 14), 's5', 'SED', 0, 'he', 20, yuv(ar(17000, 24000) * m));
      al(gg(a, 20), 's8', 'GRA', 0, 'rk', 20, yuv(ar(12000, 19000)));
      if (a <= 9) al(gg(a, 3), 's9', 'MSG', 0, 'hk2', 20, 65000);
      ode(gg(a, 26 > 24 && a === 12 ? 22 : 26), 's1', yuv(136000 * m * c)); ode(gg(a, 21), 's2', yuv(69000 * m * c), 'b2'); ode(gg(a, 22), 's3', yuv(51000 * m * c), 'b2'); ode(gg(a, 17), 's4', yuv(20500 * m * c)); ode(gg(a, 23), 's5', yuv(23500 * m)); ode(gg(a, 23), 's8', 18000); if (a <= 9) ode(gg(a, 5), 's9', 78000);
      plan(gg(a, 12), () => fis(gg(a, 12), `${Analiz.tarih(gg(a, 12))}-Hesaplar arası virman`, ['b2', 135000 * c], ['b1', 0, 135000 * c]));
      if (a <= 11) {
        const sn = gg(a + 1 > 12 ? 12 : a + 1, 1) - 1;
        plan(sn + 0.5, () => fis(sn, `${Oku.katla(Analiz.AY[a - 1])} 2026 Personel Fişi`, ['hp', 168000], ['hs', 34500], ['per', 0, 132000], ['muh', 0, 12500], ['sgk', 0, 58000]));
        plan(sn + 0.6, () => { const h = yuv(ayH[a - 1]), i = yuv(ayI[a - 1]), k1 = [], net = yuv(h - i - devreden); const s = [['hk', h]]; for (const x of ['k1', 'k10', 'k20']) { const t2 = yuv(L.filter(y => y.k === K[x]).reduce((t, y) => t + y.b - y.a, 0)); if (t2 > 0) s.push([x, 0, t2]); } const it = yuv(s.slice(1).reduce((t, y) => t + y[2], 0)), n2 = yuv(h - it - devreden); if (n2 >= 0) { s.push(['kdv', 0, n2]); if (devreden) s.push(['devk', 0, devreden]); devreden = 0; } else { s.push(['devk', yuv(-n2 - devreden)]); if (-n2 - devreden < 0) { s.pop(); s.push(['devk', 0, yuv(devreden + n2)]); } devreden = yuv(-n2); } fis(sn, `${Analiz.AY[a - 1]} 2026 KDV tahakkuku`, ...s); });
        if (a <= 11) plan(gg(a + 1, 5), () => fis(gg(a + 1, 5), `${Analiz.tarih(gg(a + 1, 5))}-${Analiz.AY[a - 1]} maaş ödemesi`, ['per', 132000], ['b1', 0, 132000]));
        if (a <= 8) { plan(gg(a + 1, 26), () => { const k = -yuv(L.filter(y => y.k === K.kdv).reduce((t, y) => t + y.b - y.a, 0)); if (k > 0) fis(gg(a + 1, 26), `${Analiz.tarih(gg(a + 1, 26))}-KDV tahsilatı`, ['kdv', k], ['b1', 0, k]); fis(gg(a + 1, 26), `${Analiz.tarih(gg(a + 1, 26))}-Muhtasar tahsilatı`, ['muh', 12500], ['b1', 0, 12500]); }); }
        plan(gg(a + 1, 28 > 24 && a === 11 ? 23 : 28), () => fis(gg(a + 1, a === 11 ? 23 : 28), `SGK prim tahsilatı ${Analiz.AY[a - 1]} 2026`, ['sgk', 58000], ['b1', 0, 58000]));
      }
    }
    plan(gg(1, 15), () => fis(gg(1, 15), '15.01.2026-KDV ve SGK tahsilatı Aralık 2025', ['kdv', 74000], ['sgk', 92000], ['b1', 0, 166000]));
    plan(gg(2, 3), () => fis(gg(2, 3), '03.02.2026-ÇINAR YAPI elden ödeme', ['s6', 86000], ['kasa', 0, 86000]));
    plan(gg(5, 8), () => { ayI[4] += 98000; fis(gg(5, 8), `08.05.2026-${belge('CYM', 17)}-ÇINAR YAPI MALZEMELERİ LTD. ŞTİ.`, ['hb', 410000], ['k20', 98000], ['s6', 0, 508000]); });
    plan(gg(5, 9), () => fis(gg(5, 9), '09.05.2026-ÇINAR YAPI fatura ödemesi', ['s6', 740000], ['b1', 0, 740000]));
    plan(gg(6, 12), () => { const v = 3360; ayI[5] += v; fis(gg(6, 12), `12.06.2026-${belge('PDA', 46)}-PAKET DÜNYASI AMBALAJ A.Ş.`, ['stok', 16800], ['k20', v], ['s4', 0, 20160]); });
    plan(gg(6, 30), () => { const v = 3360; fis(gg(6, 29), `29.06.2026-${belge('PDA', 46)}-PAKET DÜNYASI AMBALAJ A.Ş.`, ['stok', 16800], ['k20', v], ['s4', 0, 20160]); });
    plan(gg(7, 22), () => fis(gg(7, 22), '22.07.2026-Temizlik malzemesi', ['kkeg', 2700], ['kasa', 0, 7200]));
    plan(gg(10, 6), () => { ayI[9] += 1100; fis(gg(10, 6), `06.10.2026-14.02.2026-${belge('ESK', 8)}-geç gelen fatura`, ['hb', 5500], ['k20', 1100], ['s6', 0, 6600]); });
    for (const [a, g, x] of [[3, 12, 180000], [4, 20, 240000], [6, 11, 320000], [8, 6, 410000], [9, 18, 275000], [11, 4, 350000]]) plan(gg(a, g), () => fis(gg(a, g), `${Analiz.tarih(gg(a, g))}-DENEME ORTAK BİR ortaklar hesabı`, ['o1', x], ['b1', 0, x]));
    plan(gg(7, 15), () => fis(gg(7, 15), '15.07.2026-DENEME ORTAK İKİ sermaye ödemesi', ['o2', 750000], ['os', 0, 750000]));
    plan(gg(2, 10), () => fis(gg(2, 10), `10.02.2026-${belge('DOB', 1)}-DENEME ORTAK BİR`, ['mob', 260000], ['k20', 52000], ['s7', 0, 312000]));
    ayI[1] += 52000;
    for (let q = 0; q < 3; q++) {
      const sn = gg(q * 3 + 4, 1) - 1, ql = Analiz.tarih(sn);
      const kal = k => yuv(L.filter(y => y.k === K[k]).reduce((t, y) => t + y.b - y.a, 0));
      plan(sn + 0.7, () => { const s = kal('stok'), c = yuv(s * (q === 1 ? 0.93 : 0.8)); fis(sn, `${ql}-Stok sarfiyatı`, ['hm', c], ['stok', 0, c]); fis(sn, `${ql}-Amortisman tahakkuku`, ['ha', q === 2 ? 350000 : 120000], ['th', 0, q === 2 ? 350000 : 120000]); fis(sn, `${ql}-Mali müşavirlik`, ['mu', 24000], ['k20', 4800], ['sm', 0, 28800]);
        const h = ['hm', 'hp', 'hs', 'he', 'hk2', 'hb', 'ha'].reduce((t, x) => t + kal(x), 0) + kal('hy'), r = kal('rk') + kal('ry'), m = kal('mu') + kal('my');
        fis(sn, `${ql}-7/A hizmet maliyeti yansıtma`, ['smm', h], ['hy', 0, h]); fis(sn, `${ql}-7/A gider yansıtma`, ['paz', r], ['gyg', m], ['ry', 0, r], ['my', 0, m]);
        const kar = -yuv(L.filter(y => y.k[0][0] === '6').reduce((t, y) => t + y.b - y.a, 0)), kk = kal('kkeg'), once = kal('pv'), v = Math.max(0, yuv((kar + kk) * 0.25 - once));
        if (v && q !== 1) fis(sn, `2026/${q + 1} dönem geçici vergi tahakkuku`, ['pv', v], ['gv', 0, v]);
      });
      if (q < 2) plan(gg(q * 3 + 5, 17), () => { const b = -kal('gv'); if (b > 0) fis(gg(q * 3 + 5, 17), 'Geçici vergi tahsilatı', ['gv', b], ['b1', 0, b]); });
    }
    if (ekstra) {
      plan(gg(4, 2), () => fis(gg(4, 2), '02.04.2026-stok düzeltme', ['hm', 900000], ['stok', 0, 900000]));
      plan(gg(9, 9), () => fis(gg(9, 9), '09.09.2026-KDVsiz satış', ['b2', 300000], ['sat', 0, 300000]));
    }
    isl.sort((x, y) => x[0] - y[0]);
    for (const [, f] of isl) f();
    L.sort((x, y) => x.k[0] < y.k[0] ? -1 : x.k[0] > y.k[0] ? 1 : x.gun - y.gun || (x.fis < y.fis ? -1 : 1));
    return L;
  }

  const UNVAN = 'YAKAMOZ KAFE İŞLETMELERİ A.Ş. (KURGU ÖRNEK)';
  function satirlar(L, yaz) {
    let no = 1, son = null, b = 0, a = 0;
    const s = d => yaz(no++, d);
    s(['MUAVİN DEFTER']); s([UNVAN]); s(['Dönem :', '01/01/2026-31/12/2026']);
    const kapat = () => { if (son) { s(['Genel Toplam :', , , , Math.round(b * 100) / 100, Math.round(a * 100) / 100]); s([' ']); } };
    for (const x of L) {
      if (x.k !== son) { kapat(); son = x.k; b = a = 0; s([x.k[0] + ' ' + x.k[1]]); s(['TARİH', 'TİP', 'FİŞ NO', 'AÇIKLAMA', 'BORÇ', 'ALACAK', 'BAKİYE', 'B/A']); }
      b += x.b; a += x.a;
      s([x.gun, x.tip, x.fis, x.acik, x.b || undefined, x.a || undefined]);
    }
    kapat();
  }
  function defter(olcek, ekstra) { const y = new Oku.Yorumcu(); satirlar(kayitlar(olcek, ekstra), (no, d) => y.satir(no, d)); const v = y.bitir(); v.sonSatir = v.satirNo[v.n - 1]; return v; }
  return { kayitlar, satirlar, defter, UNVAN };
})();
if (typeof globalThis !== 'undefined') globalThis.Ornek = Ornek;
