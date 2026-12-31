const Profil = (() => {
  const { katla, topla, sirala, medyan } = Analiz;
  const KAT = [
    ['huzur', 'Huzur hakkı', /HUZUR HAK/],
    ['amortisman', 'Amortisman', /AMORT|ITFA PAY|TUKENME/],
    ['personel', 'Personel', /UCRET(?!SIZ)|MAAS|\bSGK\b|SGDP|ISSIZLIK|KIDEM|IHBAR TAZ|IKRAMIYE|FAZLA MESAI|PERSONEL|ISCILIK|YEVMIYE|SOSYAL GUVENLIK|SIGORTA PRIM|MEMUR/],
    ['yakit', 'Yakıt', /AKARYAKIT|BENZIN|MOTORIN|MAZOT|\bYAKIT\b/],
    ['enerji', 'Elektrik, su ve ısınma', /ELEKTRIK|DOGAL ?GAZ|\bSU\b|ENERJI|ISINMA|ISITMA|\bLPG\b/],
    ['makinekira', 'Makine kirası', /(MAKINE|MAKINA|VINC|EKIPMAN|CIHAZ).{0,14}KIRA/],
    ['arac', 'Araç giderleri', /\bHGS\b|\bOGS\b|OTOYOL|KASKO|TRAFIK SIG|LASTIK|OTOPARK|\bMTV\b|MOTORLU TASIT|\bARAC|TASIT|\bOTO\b/],
    ['kira', 'Kira', /\bKIRA/],
    ['taseron', 'Taşeron ve fason', /TASERON|FASON|ALT YUKLENICI|DISARIDAN (ALINAN|SAGLANAN)|DISARDAN/],
    ['ofis', 'Ofis ve temizlik', /KIRTASIYE|TEMIZLIK|BURO MALZ/],
    ['malzeme', 'Malzeme', /ILK MADDE|HAMMADDE|HAM MADDE|MALZEME|AMBALAJ|YARDIMCI MADDE|DIMM/],
    ['reklam', 'Reklam', /REKLAM|\bILAN\b|TANITIM|SOSYAL MEDYA|SPONSOR|\bFUAR/],
    ['bakim', 'Bakım ve onarım', /BAKIM|ONARIM|TAMIR|TADILAT/],
    ['nakliye', 'Nakliye ve kargo', /NAKLIYE|KARGO|NAVLUN|LOJISTIK|TASIMA/],
    ['danisman', 'Müşavirlik ve danışmanlık', /MUSAVIR|DANISMAN|AVUKAT|HUKUK|DENETIM|MUHASEBE|\bSMMM\b|\bYMM\b/],
    ['sigorta', 'Sigorta', /SIGORTA|POLICE/],
    ['haberlesme', 'Haberleşme', /HABERLESME|TELEFON|INTERNET|POSTA|ILETISIM/],
    ['yazilim', 'Yazılım ve bulut', /YAZILIM|BULUT|SUNUCU|LISANS|BILGISAYAR|ABONELIK|HOSTING/],
    ['seyahat', 'Seyahat ve temsil', /SEYAHAT|YOLLUK|KONAKLAMA|ULASIM|HARCIRAH|TEMSIL|AGIRLAMA/],
    ['komisyon', 'Komisyon', /KOMISYON|\bPOS\b/],
    ['faiz', 'Faiz ve banka masrafı', /FAIZ|KREDI|BANKA/],
    ['vergi', 'Vergi, harç ve aidat', /VERGI|HARC|DAMGA|ODASI|AIDAT|BELEDIYE|NOTER/]
  ];
  const KATAD = Object.fromEntries(KAT.map(x => [x[0], x[1]]));
  const KURUM = /\b(ANONIM|LIMITED|LTD|STI|SIRKETI|KOOPERATIF|KOOPERATIFI|DERNEGI|DERNEK|VAKFI|VAKIF|SENDIKASI|KOLLEKTIF|KOMANDIT|BELEDIYESI|ODASI|BIRLIGI|A ?S)\b/;
  const FIRMA = {
    yeme: [4, /KAHVE|\bCAFE|KAFE|COFFEE|RESTORAN|RESTAURANT|LOKANTA|KEBAP|\bDONER|PASTANE|\bFIRIN|\bBUFE|CATERING|YEMEK|\bOTEL|PIZZA|BURGER|KOFTE|\bCAY EVI/],
    insaat: [3, /INSAAT|\bYAPI\b|HAFRIYAT|TAAHHUT|MIMARLIK/],
    nakliye: [4, /NAKLIYAT|LOJISTIK|TASIMACILIK|KARGO|SERVIS TASIMA/],
    imalat: [3, /IMALAT|URETIM|FABRIKA|KALIP|DOKUM|PLASTIK|MAKINA|MAKINE|\bMETAL\b|KIMYA/],
    hizmet: [3, /YAZILIM|BILISIM|DANISMANLIK|AJANS|EGITIM|REKLAM|GUVENLIK|SAGLIK|KLINIK|HUKUK|MUSAVIR|MUHENDISLIK/],
    ticaret: [3, /PAZARLAMA|\bMARKET|TOPTAN|DAGITIM|MAGAZA|ECZANE|OTOMOTIV|TICARETHANE/]
  };
  const SATISAD = [['nakliye', 4, /NAKLIY|NAVLUN|TASIMA/], ['insaat', 3, /HAKEDIS|INSAAT/], ['imalat', 3, /MAMUL/], ['ticaret', 3, /TICARI MAL/], ['yeme', 4, /YEMEK|ICECEK|RESTORAN|KAFE|KONAKLAMA/], ['hizmet', 3, /DANISMAN|LISANS|PROJE|EGITIM|ABONELIK|YAZILIM|HIZMET GEL|HIZMET SAT/]];

  const giderMi = a => (a >= 700 && a < 790 && a % 10 === 0) || (a >= 790 && a <= 797);
  const YEDIB = { 790: 'malzeme', 791: 'personel', 792: 'personel', 793: 'diger', 794: 'diger', 795: 'vergi', 796: 'amortisman', 797: 'faiz' };

  function katBul(x) {
    const a = +x.ana;
    if (a === 653) return 'komisyon';
    if (a === 660 || a === 661 || a === 780 || a === 797) return /KOMISYON|\bPOS\b/.test(x.fad) ? 'komisyon' : 'faiz';
    for (const [k, , r] of KAT) if (r.test(x.fad)) return k;
    if (a >= 790) return YEDIB[a] || 'diger';
    if (a === 710) return 'malzeme';
    if (a === 720) return 'personel';
    return 'diger';
  }

  function yas(c, uygun, artis) {
    const l = [], g = [0, 0, 0, 0];
    for (const x of c.H) {
      if (!uygun(x)) continue;
      const s = c.satirlar(x.i), art = [];
      let az = 0;
      for (const i of s) { const n = artis * c.net(i); if (n > 0) art.push([c.acilis[i] ? c.ilk - 1 : c.T[i], n]); else az -= n; }
      const y = [0, 0, 0, 0];
      for (const [t, n] of art) { const k = Math.min(az, n), kal = n - k; az -= k; if (kal > 0) { const d = c.son - t; y[d <= 30 ? 0 : d <= 60 ? 1 : d <= 90 ? 2 : 3] += kal; } }
      const t = y[0] + y[1] + y[2] + y[3];
      if (t < 100) continue;
      for (let k = 0; k < 4; k++) g[k] += y[k];
      l.push({ i: x.i, ad: x.ad, y, t });
    }
    return { l: l.sort((a, b) => b.t - a.t), g, t: g[0] + g[1] + g[2] + g[3] };
  }

  function cikar(c, firma) {
    const ayN = c.ayN, bos = () => new Float64Array(ayN), kat = {}, hk = new Map(), var7 = c.H.some(x => giderMi(+x.ana) && x.borc > 0), fad = katla(firma.ad || '').replace(/[^A-Z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
    const kaynak = a => var7 ? giderMi(a) || a === 653 || a === 659 : (a >= 630 && a <= 632) || a === 653 || a === 659 || a === 660 || a === 661;
    for (const x of c.H) if (kaynak(+x.ana) && x.adet) hk.set(x.i, katBul(x));
    for (const [h, k] of hk) { const m = kat[k] || (kat[k] = bos()), a = +c.H[h].ana; for (const i of c.satirlar(h)) if (!c.ozel[i]) m[c.ay[i]] += c.borc[i] - (a === 653 || a === 659 ? c.alacak[i] : 0); }

    const belge = bos(), tah = { kasa: 0, pos: 0, cari: 0, banka: 0 }, must = new Map();
    let satT = 0, hak = 0, hakS = 0, yaygin = 0, satG = 0;
    for (let f = 0; f < c.F.length; f++) {
      const k = c.F[f];
      if (k.acilis || k.kapanis || k.yansitma) continue;
      let s = 0, d = 0, m = 0, h = 0, st = 0;
      for (const i of c.fisSatir(f)) { const a = c.ana[i]; if (a >= 600 && a <= 602) s += c.alacak[i]; else if (a === 350) h += c.alacak[i]; else if ((a === 295 || a === 193) && c.borc[i]) st += c.borc[i]; m = c.ay[i]; }
      if (h > 0) { hak += h; hakS += st; }
      if (s + h <= 0) continue;
      if (s > 0) { belge[m]++; satG++; }
      for (const i of c.fisSatir(f)) {
        const a = c.ana[i], n = c.borc[i];
        if (!n) continue;
        const p = a === 108 || /\bPOS\b|KREDI KARTI TAH/.test(c.H[c.hesap[i]].fad);
        if (a === 100) tah.kasa += n; else if (p) tah.pos += n; else if (a === 102) tah.banka += n; else if (a === 120 || a === 121 || a === 101 || a === 127) { tah.cari += n; must.set(c.hesap[i], (must.get(c.hesap[i]) || 0) + n); } else continue;
        satT += n;
      }
    }
    for (const x of c.H) if (x.ana === '170') yaygin += x.borc - Math.max(0, x.devir);
    const ciro = c.satis + hak, gunS = [...c.gunSatis].filter(x => x > 0).length, uz = c.son - c.ilk + 1;
    let sg = c.gunSatis.length - 1; while (sg > 0 && c.gunSatis[sg] <= 0) sg--;
    const pay = Object.fromEntries(Object.entries(tah).map(([k, v]) => [k, satT ? v / satT : 0])), ortB = satG ? c.satis / satG : 0;
    const perakende = c.satis > 0 && gunS >= 25 && gunS / (sg + 1) >= 0.85 && (pay.kasa + pay.pos + pay.banka >= 0.5 || (satG / Math.max(1, gunS) >= 15 && ortB < 1000000));
    const tip = perakende ? 'perakende' : hak > c.satis ? 'hakedis' : pay.cari >= 0.5 ? 'cari' : 'karma';

    const puan = { yeme: 0, ticaret: 0, insaat: 0, imalat: 0, nakliye: 0, hizmet: 0 }, neden = Object.fromEntries(Object.keys(puan).map(k => [k, []])), ek = (k, p, n) => { puan[k] += p; if (n) neden[k].push(n); };
    const ozet = fad.replace(KURUM, ' '), vur = Object.entries(FIRMA).filter(([, v]) => v[1].test(ozet));
    for (const [k, v] of vur) ek(k, vur.length > 1 ? Math.max(1, v[0] - vur.length + 1) : v[0], 'firmanın unvanı');
    if (hak > ciro * 0.1 || yaygin > c.onem * 5) ek('insaat', 7, 'yıllara yayılan iş ve hakediş hesapları');
    const b = a => { const x = c.A(a); let t = 0; for (let m = 0; m < ayN; m++) t += x.b[m]; return t; };
    const uret = b(710) + b(711) + b(720) + b(730), mam = b(151) + b(152);
    if (uret > c.onem && mam > c.onem) ek('imalat', 7, 'üretim ve mamul hesapları'); else if (uret > c.onem) ek('imalat', 3, 'üretim gideri hesapları');
    const m621 = b(621), m620 = b(620), alimT = (() => { let t = 0; for (let a = 150; a < 158; a++) t += b(a); return t; })();
    if (m621 > ciro * 0.25) ek('ticaret', 5, 'alıp satılan ticari mal');
    if (m620 > ciro * 0.25) ek('imalat', 2);
    const kt = k => kat[k] ? topla([...kat[k]], x => x) : 0;
    if (ciro > 0) {
      const y = kt('yakit') / ciro, p = kt('personel') / ciro;
      if (y >= 0.12) ek('nakliye', 6, 'yakıtın satışa oranı'); else if (y >= 0.06) ek('nakliye', 2, 'yakıt gideri');
      if (p >= 0.25 && alimT < ciro * 0.12 && !m621 && !uret && !hak) ek('hizmet', 4, 'giderin çoğunun personel olması');
      const tasit = topla(c.H.filter(x => x.ana === '254'), x => Math.max(0, x.bakiye));
      if (tasit > ciro * 0.25 && y >= 0.06) ek('nakliye', 2);
    }
    for (const x of c.H) if (x.ana === '600' && x.alacak > c.satis * 0.2) for (const [k, p, r] of SATISAD) if (r.test(x.fad)) { ek(k, p, 'satış hesabının adı'); break; }
    const S = Analiz.SEKTOR, sf = {}, alSat = new Map();
    let alT = 0;
    for (const x of c.H) if (x.ana === '320' || x.ana === '329') { const t = Math.max(0, x.alacak - Math.max(0, -x.devir)); if (!t) continue; alT += t; alSat.set(x.i, t); if (/GIDA|KAHVE|CAFE|COFFEE|\bSUT\b|\bET\b|SEBZE|MEYVE|FIRIN|PASTA|ICECEK|MESRUBAT|\bCAY\b|UNLU/.test(x.fad)) sf.gida = (sf.gida || 0) + t; if (S.insaat[1].test(x.fad)) sf.insaat = (sf.insaat || 0) + t; }
    if (alT > 0) {
      const g = (sf.gida || 0) / alT;
      if (g >= 0.25) { if (perakende && m621 < ciro * 0.25) ek('yeme', 4, 'alımların önemli bölümünün gıda satıcılarından yapılması'); else ek('ticaret', 1.5); }
      if ((sf.insaat || 0) / alT >= 0.4) ek('insaat', 2, 'alımların yapı malzemesi satıcılarından yapılması');
    }
    if (perakende) { ek('yeme', 1); ek('ticaret', 1); }
    if (perakende && b(740) > c.onem && !m621) ek('yeme', 1);
    const sr = Object.entries(puan).sort((x, y) => y[1] - x[1]), guven = sr[0][1] >= 5 && sr[0][1] - sr[1][1] >= 2 ? 1 : sr[0][1] >= 3 && sr[0][1] - sr[1][1] >= 1 ? 0.6 : 0.2, tahmin = guven >= 0.6 ? sr[0][0] : '';

    const kurum = !fad || KURUM.test(fad) || c.H.some(x => /KURUMLAR V|KURUM GECICI|KURUM VERGI/.test(x.fad)) || new Set(c.H.filter(x => x.ana === '500').map(x => x.fad)).size > 1;
    const t2 = fad.split(' ').slice(0, 2).join(' '), sahis = !kurum && t2.includes(' ') && c.H.some(x => ['131', '331', '500'].includes(x.ana) && x.fad.includes(t2));

    const alacak = yas(c, x => x.ana === '120' || x.ana === '127', 1), borc = yas(c, x => x.ana === '320' || x.ana === '329', -1);
    const gA = c.gunluk(c.hesapListe(x => ['120', '121', '101'].includes(x.ana))), gB = c.gunluk(c.hesapListe(x => x.ana === '320' || x.ana === '321'));
    const devirGun = (g, akim) => { const r = []; for (const [bas, son] of [[0, Math.floor(ayN / 2)], [Math.floor(ayN / 2), ayN]]) { let ak = 0, st = 0, n = 0, gn = 0; for (let m = bas; m < son; m++) { ak += akim[m]; const d = Math.min(c.son, c.aylar[m].son) - c.ilk; st += g[d]; n++; gn += new Date(Date.UTC(c.aylar[m].yil, c.aylar[m].ay + 1, 0)).getUTCDate(); } r.push(ak > 0 && n ? Math.max(0, st / n) / (ak / gn) : 0); } return r; };
    const cariAy = bos(), alimAy = bos();
    for (const h of c.hesapListe(x => ['120', '121', '101', '127'].includes(x.ana))) for (const i of c.satirlar(h)) if (!c.ozel[i] && c.borc[i]) { for (const j of c.fisSatir(c.fisIdx[i])) if ((c.ana[j] >= 600 && c.ana[j] <= 602) || c.ana[j] === 350) { cariAy[c.ay[i]] += c.borc[i]; break; } }
    for (const h of c.hesapListe(x => x.ana === '320')) for (const i of c.satirlar(h)) if (!c.ozel[i] && c.alacak[i]) alimAy[c.ay[i]] += c.alacak[i];
    const cariT = topla([...cariAy], x => x), alimC = topla([...alimAy], x => x);

    const krH = c.H.filter(x => ['300', '303', '304', '400'].includes(x.ana)), kredi = { bas: topla(krH, x => Math.max(0, -x.devir)), son: topla(krH, x => Math.max(0, -x.bakiye)), giren: 0, faiz: 0, ort: 0 };
    for (const x of krH) for (const i of c.satirlar(x.i)) if (!c.ozel[i] && c.alacak[i] && [...c.karsi(i)].some(a => a === 102)) kredi.giren += c.alacak[i];
    if (krH.length) { const g = c.gunluk(krH.map(x => x.i)); kredi.ort = Math.max(0, -topla([...g], x => x) / g.length); }
    for (const x of c.H) if ((+x.ana === 780 || +x.ana === 797 || (!var7 && (+x.ana === 660 || +x.ana === 661))) || (giderMi(+x.ana) && /FAIZ/.test(x.fad))) for (const i of c.satirlar(x.i)) if (!c.ozel[i] && c.borc[i]) kredi.faiz += c.borc[i];

    const son = (h, g) => { let t = 0; for (const x of c.H) { if (!h(x)) continue; const s = c.satirlar(x.i); for (let k = s.length - 1; k >= 0; k--) { const i = s[k]; if (c.ozel[i] || (g && !g(i))) continue; if (c.T[i] > t) t = c.T[i]; break; } } return t; }, al = i => c.alacak[i] > 0;
    const alan = { satis: Math.max(son(x => x.ana === '600' || x.ana === '601', al), son(x => x.ana === '350', al)), banka: son(x => x.ana === '102'), kart: son(x => x.ana === '309'), alis: 0, bordro: son(x => x.ana === '335', al), maliyet: c.maliyetGun[c.maliyetGun.length - 1] || 0 };
    const ara = g => { const l = [...new Set(g)].sort((a, b) => a - b); let m = 0; for (let k = 1; k < l.length; k++) m = Math.max(m, l[k] - l[k - 1]); return m; }, gs = [], ga = [];
    c.gunSatis.forEach((x, d) => { if (x > 0) gs.push(c.ilk + d); });
    if (hak) for (const h of c.hesapListe(x => x.ana === '350')) for (const i of c.satirlar(h)) if (c.alacak[i] && !c.ozel[i]) gs.push(c.T[i]);
    for (const h of c.hesapListe(x => x.ana === '320')) for (const i of c.satirlar(h)) if (c.alacak[i] && !c.ozel[i]) ga.push(c.T[i]);
    const alanMax = { satis: ara(gs), alis: ara(ga) };
    for (const h of c.hesapListe(x => x.ana === '320')) { const s = c.satirlar(h); for (let k = s.length - 1; k >= 0; k--) { const i = s[k]; if (c.T[i] <= alan.alis) break; if (c.ozel[i] || !c.alacak[i]) continue; let al = false, od = false; for (const j of c.fisSatir(c.fisIdx[i])) { const a = c.ana[j]; if (a === 191 || (c.borc[j] && ((a >= 150 && a < 158) || giderMi(a)))) al = true; if (a >= 100 && a < 110) od = true; } if (al && !od) { alan.alis = c.T[i]; break; } } }

    return {
      k: tahmin, puan, guven, neden: tahmin ? [...new Set(neden[tahmin])] : [], tip, sahis, pay, ciro, hak, hakS, yaygin, kat, hk, belge: [...belge], ortB, satG,
      musteri: { n: must.size, l: sirala([...must], x => x[1]).slice(0, 8).map(([h, t]) => ({ i: h, ad: c.H[h].ad, t, pay: satT ? t / satT : 0 })) },
      alacak, borc, tahsil: cariT > c.onem * 3 ? devirGun(gA, cariAy) : null, odeme: alimC > c.onem * 3 ? devirGun(gB.map(x => -x), alimAy) : null, kredi, alan, alanMax, uret, m621, alimT, cariAy: [...cariAy]
    };
  }

  return { cikar, KATAD, giderMi, medyan };
})();
if (typeof globalThis !== 'undefined') globalThis.Profil = Profil;
