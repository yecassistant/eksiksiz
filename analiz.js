const Analiz = (() => {
  const katla = Oku.katla, gunNo = Oku.gunNo;
  const tarihNesne = g => new Date((g - 25569) * 86400000);
  const ik = x => String(x).padStart(2, '0');
  const tarih = g => { const d = tarihNesne(g); return ik(d.getUTCDate()) + '.' + ik(d.getUTCMonth() + 1) + '.' + d.getUTCFullYear(); };
  const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  const tl = k => { const n = Math.round(k / 100); return (n === 0 ? 0 : n).toLocaleString('tr-TR') + ' TL'; };
  const kurus = k => (k / 100).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const sayi = n => n.toLocaleString('tr-TR');
  const yuzde = (x, h = 1) => { const s = Math.abs(x * 100).toLocaleString('tr-TR', { minimumFractionDigits: h, maximumFractionDigits: h }); return (x < 0 && /[1-9]/.test(s) ? '-%' : '%') + s; };
  const medyan = a => { if (!a.length) return 0; const s = Float64Array.from(a).sort(), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const topla = (a, f) => a.reduce((t, x) => t + f(x), 0);
  const sirala = (a, f) => [...a].sort((x, y) => f(y) - f(x));
  const listele = (a, n = 3) => a.length <= n ? a.length > 1 ? a.slice(0, -1).join(', ') + ' ve ' + a[a.length - 1] : a[0] || '' : a.slice(0, n).join(', ') + ' ve ' + (a.length - n) + ' diğeri';

  const DUZENLEYICI = new Set(['103', '119', '122', '124', '129', '137', '139', '158', '199', '222', '224', '229', '237', '239', '241', '243', '244', '246', '247', '249', '257', '268', '278', '298', '299', '302', '308', '322', '337', '371', '402', '408', '422', '437', '501', '503', '580', '591']);
  const ANA_AD = {
    100: 'Kasa', 101: 'Alınan çekler', 102: 'Bankalar', 103: 'Verilen çekler', 108: 'Diğer hazır değerler', 120: 'Alıcılar', 121: 'Alacak senetleri', 126: 'Verilen depozito', 127: 'Diğer ticari alacaklar', 131: 'Ortaklardan alacaklar', 135: 'Personelden alacaklar', 136: 'Diğer çeşitli alacaklar', 150: 'İlk madde ve malzeme', 151: 'Yarı mamuller', 152: 'Mamuller', 153: 'Ticari mallar', 157: 'Diğer stoklar', 159: 'Verilen sipariş avansları', 180: 'Gelecek aylara ait giderler', 190: 'Devreden KDV', 191: 'İndirilecek KDV', 192: 'Diğer KDV', 193: 'Peşin ödenen vergiler', 195: 'İş avansları', 196: 'Personel avansları', 197: 'Sayım noksanları', 253: 'Tesis, makine', 254: 'Taşıtlar', 255: 'Demirbaşlar', 257: 'Birikmiş amortisman', 258: 'Yapılmakta olan yatırımlar', 260: 'Haklar', 264: 'Özel maliyetler', 268: 'Birikmiş amortisman', 280: 'Gelecek yıllara ait giderler', 300: 'Banka kredileri', 303: 'Kredi anapara taksitleri', 309: 'Diğer mali borçlar', 320: 'Satıcılar', 321: 'Borç senetleri', 329: 'Diğer ticari borçlar', 331: 'Ortaklara borçlar', 335: 'Personele borçlar', 336: 'Diğer çeşitli borçlar', 340: 'Alınan sipariş avansları', 360: 'Ödenecek vergi ve fonlar', 361: 'Ödenecek SGK', 368: 'Vadesi geçmiş vergi', 370: 'Vergi karşılığı', 371: 'Peşin ödenen vergi karşılığı', 380: 'Gelecek aylara ait gelirler', 381: 'Gider tahakkukları', 391: 'Hesaplanan KDV', 397: 'Sayım fazlaları', 400: 'Banka kredileri (uzun)', 500: 'Sermaye', 501: 'Ödenmemiş sermaye', 540: 'Yasal yedekler', 570: 'Geçmiş yıl kârları', 580: 'Geçmiş yıl zararları', 590: 'Dönem net kârı', 591: 'Dönem net zararı', 600: 'Yurt içi satışlar', 601: 'Yurt dışı satışlar', 602: 'Diğer gelirler', 610: 'Satıştan iadeler', 611: 'Satış iskontoları', 620: 'Satılan mamul maliyeti', 621: 'Satılan ticari mal maliyeti', 622: 'Satılan hizmet maliyeti', 630: 'Ar-Ge giderleri', 631: 'Pazarlama giderleri', 632: 'Genel yönetim giderleri', 642: 'Faiz gelirleri', 646: 'Kambiyo kârları', 649: 'Diğer olağan gelir', 653: 'Komisyon giderleri', 656: 'Kambiyo zararları', 659: 'Diğer olağan gider', 660: 'Kısa vadeli borçlanma giderleri', 679: 'Diğer olağandışı gelir', 689: 'Diğer olağandışı gider', 690: 'Dönem kârı veya zararı', 710: 'Direkt ilk madde', 720: 'Direkt işçilik', 730: 'Genel üretim giderleri', 740: 'Hizmet üretim maliyeti', 741: 'Hizmet üretim yansıtma', 750: 'Ar-Ge giderleri', 760: 'Pazarlama satış dağıtım', 761: 'Pazarlama yansıtma', 770: 'Genel yönetim giderleri', 771: 'Genel yönetim yansıtma', 780: 'Finansman giderleri', 781: 'Finansman yansıtma'
  };

  const giderHesabi = a => (a >= 700 && a < 790 && a % 10 === 0) || (a >= 790 && a <= 797);

  const VARSAYILAN = {
    onemlilik: 0, nakitHaddi: 30000, demirbasHaddi: { 2024: 6900, 2025: 9900, 2026: 12000 }, kurumlar: 25, adatKdv: 20, faiz: 0,
    faizler: [{ bas: '01.01.2020', oran: 42.25 }, { bas: '20.12.2025', oran: 39.75 }, { bas: '17.12.2026', oran: 37.75 }]
  };

  function hazirla(v, ayar) {
    const { n, hesap, tarih: T, borc, alacak } = v, H = v.hesaplar;
    let ilk = 1e9, son = 0, tB = 0, tA = 0;
    for (let i = 0; i < n; i++) { if (T[i] < ilk) ilk = T[i]; if (T[i] > son) son = T[i]; tB += borc[i]; tA += alacak[i]; }
    const d0 = tarihNesne(ilk), y0 = d0.getUTCFullYear(), a0 = d0.getUTCMonth(), d1 = tarihNesne(son);
    const ayN = (d1.getUTCFullYear() - y0) * 12 + d1.getUTCMonth() - a0 + 1;
    const gunAy = new Int16Array(son - ilk + 1);
    for (let g = ilk; g <= son; g++) { const d = tarihNesne(g); gunAy[g - ilk] = (d.getUTCFullYear() - y0) * 12 + d.getUTCMonth() - a0; }
    const ay = new Int16Array(n);
    for (let i = 0; i < n; i++) ay[i] = gunAy[T[i] - ilk];
    const aylar = Array.from({ length: ayN }, (_, i) => { const m = (a0 + i) % 12, y = y0 + Math.floor((a0 + i) / 12); return { ad: AY[m], kisa: AY[m].slice(0, 3), ay: m, yil: y, son: gunNo(m === 11 ? y + 1 : y, m === 11 ? 1 : m + 2, 1) - 1 }; });

    for (const h of H) { h.ana = h.kod.slice(0, 3); h.borc = h.alacak = h.adet = h.devir = 0; h.ilk = 1e9; h.son = 0; h.sonHareket = 0; h.fad = katla(h.ad); }
    const hBas = new Int32Array(H.length + 1), hSira = new Int32Array(n);
    for (let i = 0; i < n; i++) hBas[hesap[i] + 1]++;
    for (let i = 0; i < H.length; i++) hBas[i + 1] += hBas[i];
    const yer = hBas.slice();
    for (let i = 0; i < n; i++) hSira[yer[hesap[i]]++] = i;
    for (let h = 0; h < H.length; h++) hSira.subarray(hBas[h], hBas[h + 1]).sort((a, b) => T[a] - T[b] || a - b);

    const grupla = tipli => {
      const harita = new Map(), adlar = new Map(), fisIdx = new Int32Array(n), kayit = [];
      for (let i = 0; i < n; i++) {
        let f = adlar.get(v.fis[i]);
        if (f === undefined) { f = adlar.size; adlar.set(v.fis[i], f); }
        const a = (f * 64 + (tipli ? v.tip[i] % 64 : 0)) * 1e5 + T[i];
        let x = harita.get(a);
        if (x === undefined) { x = kayit.length; harita.set(a, x); kayit.push({ no: v.fis[i], tarih: T[i], borc: 0, alacak: 0, n: 0 }); }
        fisIdx[i] = x;
        const k = kayit[x]; k.borc += borc[i]; k.alacak += alacak[i]; k.n++;
      }
      return { fisIdx, kayit, bozuk: kayit.reduce((t, k) => t + (Math.abs(k.borc - k.alacak) > 1 ? 1 : 0), 0) };
    };
    let g = grupla(false);
    if (g.bozuk) { const g2 = grupla(true); if (g2.bozuk < g.bozuk) g = g2; }
    const F = g.kayit, fisIdx = g.fisIdx, fBas = new Int32Array(F.length + 1), fSira = new Int32Array(n);
    for (let i = 0; i < n; i++) fBas[fisIdx[i] + 1]++;
    for (let i = 0; i < F.length; i++) fBas[i + 1] += fBas[i];
    const fy = fBas.slice();
    for (let i = 0; i < n; i++) fSira[fy[fisIdx[i]]++] = i;

    const ana = new Uint16Array(n);
    for (let i = 0; i < n; i++) ana[i] = +H[hesap[i]].ana;
    for (let f = 0; f < F.length; f++) {
      const k = F[f];
      let ac = false, sonuc = false, yans = false, gelir = 0, bilanco = 0;
      for (let p = fBas[f]; p < fBas[f + 1]; p++) {
        const i = fSira[p], a = ana[i];
        if (!ac && (v.fis[i] === 'DEVİR' || /AÇILIŞ|ACILIŞ|AÇILIS|Açılış|açılış|ACILIS/.test(v.acik[i]))) ac = true;
        if (a >= 690 && a <= 692) sonuc = true;
        if ((a >= 700 && a < 790 && a % 10 === 1) || a === 798 || a === 799) yans = true;
        if (a >= 600) gelir++; else bilanco++;
      }
      k.acilis = ac && gelir === 0 && (k.tarih - ilk < 5);
      k.kapanis = sonuc || (/KAPAN/.test(katla(v.acik[fSira[fBas[f]]] || '')) && k.n > 5);
      k.yansitma = yans;
    }
    const acilis = new Uint8Array(n), ozel = new Uint8Array(n);
    for (let i = 0; i < n; i++) { const k = F[fisIdx[i]]; if (k.acilis) acilis[i] = 1; if (k.acilis || k.kapanis || k.yansitma) ozel[i] = 1; }

    const anaAy = new Map();
    for (let i = 0; i < n; i++) {
      const a = ana[i];
      let m = anaAy.get(a);
      if (!m) { m = { b: new Float64Array(ayN), a: new Float64Array(ayN), devir: 0, n: 0 }; anaAy.set(a, m); }
      const h = H[hesap[i]];
      h.borc += borc[i]; h.alacak += alacak[i]; h.adet++;
      if (T[i] < h.ilk) h.ilk = T[i];
      if (T[i] > h.son) h.son = T[i];
      m.n++;
      if (acilis[i]) { m.devir += borc[i] - alacak[i]; h.devir += borc[i] - alacak[i]; } else { m.b[ay[i]] += borc[i]; m.a[ay[i]] += alacak[i]; if (T[i] > h.sonHareket) h.sonHareket = T[i]; }
    }
    for (const h of H) { h.bakiye = h.borc - h.alacak; h.sira = h.sira ?? 0; }
    H.forEach((h, i) => { h.i = i; });
    const bosAna = { b: new Float64Array(ayN), a: new Float64Array(ayN), devir: 0, n: 0 };
    const A = k => anaAy.get(k) || bosAna;

    const yillar = new Set(aylar.map(a => a.yil));
    const c = { v, n, H, T, borc, alacak, hesap, ay, ayN, aylar, ilk, son, tB, tA, hBas, hSira, F, fBas, fSira, fisIdx, ana, acilis, ozel, anaAy, A, yil: yillar.size === 1 ? [...yillar][0] : 0, tamYilBasi: a0 === 0 };
    c.tamYil = a0 === 0 && ayN >= 11 && yillar.size === 1;
    c.dn = c.tamYil ? { ic: 'Yıl içinde', icK: 'yıl içinde', boyu: 'yıl boyunca', bas: 'Yıl başında', basK: 'yıl başından', butun: 'bütün yıl', nin: 'Yılın' } : { ic: 'Dönem içinde', icK: 'dönem içinde', boyu: 'dönem boyunca', bas: 'Dönem başında', basK: 'dönem başından', butun: 'bütün dönem', nin: 'Dönemin' };
    c.ayBitti = m => aylar[m].son <= son + 3;
    c.satisAy = Array.from({ length: ayN }, (_, m) => { let t = 0; for (const [k, x] of anaAy) if (k >= 600 && k <= 602) t += x.a[m] - x.b[m]; else if (k >= 610 && k <= 612) t -= x.b[m] - x.a[m]; return t; });
    c.satis = topla(c.satisAy, x => x);
    c.gunSatis = new Float64Array(son - ilk + 1);
    for (let i = 0; i < n; i++) if (ana[i] >= 600 && ana[i] <= 601 && !ozel[i]) c.gunSatis[T[i] - ilk] += alacak[i] - borc[i];
    c.ayar = { ...VARSAYILAN, ...ayar };
    const taban = c.satis > 0 ? c.satis * 0.005 : tB * 0.0005;
    const yuvarla = x => { const b = Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(1, x))) - 1)); return Math.round(x / b) * b; };
    c.onem = c.ayar.onemlilik > 0 ? c.ayar.onemlilik * 100 : Math.max(250000, yuvarla(taban / 100) * 100);
    c.satirlar = h => c.hSira.subarray(c.hBas[h], c.hBas[h + 1]);
    c.fisSatir = f => c.fSira.subarray(c.fBas[f], c.fBas[f + 1]);
    c.net = i => borc[i] - alacak[i];
    c.karsi = i => { const b = borc[i] - alacak[i] >= 0, s = new Set(); for (const j of c.fisSatir(fisIdx[i])) if (j !== i && (borc[j] - alacak[j] >= 0) !== b) s.add(ana[j]); return s; };
    c.gunluk = liste => {
      const g = new Float64Array(son - ilk + 1);
      for (const h of liste) for (const i of c.satirlar(h)) g[T[i] - ilk] += borc[i] - alacak[i];
      for (let k = 1; k < g.length; k++) g[k] += g[k - 1];
      return g;
    };
    c.hesapListe = f => H.filter(f).map(h => h.i);
    c.haddi = () => { const y = tarihNesne(son).getUTCFullYear(), d = c.ayar.demirbasHaddi; return (typeof d === 'number' ? d : d[y] || d[Math.max(...Object.keys(d))]) * 100; };
    c.donemSonu = tarihNesne(son).getUTCMonth() === 11 && tarihNesne(son).getUTCDate() >= 20;
    c.maliyetGun = [...new Set(Array.from({ length: n }, (_, i) => i).filter(i => ana[i] >= 620 && ana[i] <= 623 && borc[i] > 0 && !F[fisIdx[i]].kapanis).map(i => T[i]))].sort((a, b) => a - b);
    return c;
  }

  const KURUM_EKI = /\b(ANONIM|LIMITED|SIRKETI|SIRKET|SANAYI|SANAYII|SAN|VE|TICARET|TIC|LTD|STI|AS|A S|A|S|TURIZM|GIDA|INSAAT|PAZARLAMA|HIZMETLERI|SMMM|YMM|HS|HESABI|TEKSTIL)\b/g;
  const sahis = h => h.fad.replace(/[^A-Z0-9 ]/g, ' ').replace(KURUM_EKI, ' ').replace(/\s+/g, ' ').trim();
  const sade = s => s.replace(/^(?:[\d./]+\s*-\s*)+/, '').replace(/^[A-Z0-9]{3}20\d{11}\s*-\s*/, '').trim() || s;
  const kisaAd = s => { const x = s.replace(/\s+/g, ' ').trim(); return x.length > 44 ? x.slice(0, 42).replace(/\s+\S*$/, '') + '…' : x; };

  function vade(h, t) {
    const d = tarihNesne(t), y = d.getUTCFullYear(), a = d.getUTCMonth() + 1, g = d.getUTCDate();
    const ileri = (n, gun) => { const m = a - 1 + n; return gunNo(y + Math.floor(m / 12), m % 12 + 1, gun); };
    if (h.ana === '361') return ileri(2, 1) - 1;
    if (/GECICI/.test(h.fad)) { const c = Math.floor((a - 1) / 3), once = (a - 1) % 3 === 0 || ((a - 1) % 3 === 1 && g <= 17) ? c - 1 : c, m = once * 3 + 4; return gunNo(y + Math.floor(m / 12), m % 12 + 1, 17); }
    if (/KURUMLAR/.test(h.fad)) return a <= 4 ? gunNo(y, 4, 30) : t + 30;
    if (/KDV ?2|SORUMLU|TEVKIFAT/.test(h.fad)) return ileri(1, 25);
    if (/KDV/.test(h.fad)) return ileri(1, 28);
    return ileri(1, 26);
  }

  const KURALLAR = [];
  const kural = (grup, ad, calis) => KURALLAR.push({ id: 'K' + ik(KURALLAR.length + 1), grup, ad, calis });
  const G = { but: 'Defter bütünlüğü', nak: 'Kasa, banka ve POS', cari: 'Cari hesaplar', ort: 'Ortaklar ve özkaynak', stok: 'Stok ve maliyet', ver: 'KDV, vergi ve SGK', gid: 'Gider ve duran varlık', kal: 'Olağandışı kayıtlar', son: 'Dönem sonu' };

  kural(G.but, 'Defterin borç ve alacak toplamı eşit mi', c => {
    if (Math.abs(c.tB - c.tA) <= 1) return null;
    return { sev: 3, baslik: 'Defterin borç ve alacak toplamı tutmuyor', tutar: Math.abs(c.tB - c.tA),
      yorum: `Toplam borç ${kurus(c.tB)}, toplam alacak ${kurus(c.tA)}. Aradaki fark ${kurus(c.tB - c.tA)} TL. Tam bir muavin dökümünde bu iki toplam eşit olmak zorundadır.`,
      oneri: 'Dökümün bütün hesapları ve bütün dönemi kapsadığını kontrol edin. Hesap aralığı ya da tarih aralığı kısıtlanarak alınmış dökümlerde bu fark normaldir; o durumda diğer bulgular da eksik veriye göre çıkar.', kanit: [] };
  });

  kural(G.but, 'Her fiş kendi içinde dengeli mi', c => {
    const b = []; c.F.forEach((k, f) => { if (Math.abs(k.borc - k.alacak) > 1) b.push(f); });
    if (!b.length) return null;
    if (b.length > c.F.length * 0.3) return { atla: 'Döküm bütün hesapları içermediği için fiş dengesi ölçülemedi.' };
    const s = sirala(b, f => Math.abs(c.F[f].borc - c.F[f].alacak));
    return { sev: 3, baslik: `${sayi(b.length)} fişte borç ve alacak eşit değil`, tutar: topla(b, f => Math.abs(c.F[f].borc - c.F[f].alacak)),
      yorum: `Her fişin borcu ile alacağı birbirini kapatmalıdır. En büyük fark ${s[0] !== undefined ? c.F[s[0]].no + ' numaralı fişte, ' + kurus(Math.abs(c.F[s[0]].borc - c.F[s[0]].alacak)) + ' TL' : ''}.`,
      oneri: 'Bu fişleri programda açıp eksik ya da silinmiş satırı bulun.',
      tablo: { bas: ['Fiş', 'Tarih', 'Borç', 'Alacak', 'Fark'], sag: [2, 3, 4], satir: s.slice(0, 40).map(f => [c.F[f].no, tarih(c.F[f].tarih), kurus(c.F[f].borc), kurus(c.F[f].alacak), kurus(c.F[f].borc - c.F[f].alacak)]) },
      kanit: s.slice(0, 40).flatMap(f => [...c.fisSatir(f)]) };
  });

  kural(G.but, 'Okunan tutarlar dosyanın kendi toplamlarıyla aynı mı', c => {
    const k = c.v.kontrol;
    const fark = [];
    for (const [h, x] of k) if (Math.abs(x.borc - c.H[h].borc) > 1 || Math.abs(x.alacak - c.H[h].alacak) > 1) fark.push([h, x]);
    if (!fark.length && !c.v.okunamayanSayi) return k.size ? null : { atla: 'Dosyada hesap toplamı satırı yok; karşılaştırma yapılamadı.' };
    return { sev: fark.length ? 3 : 2, baslik: fark.length ? `${fark.length} hesapta dosyanın toplamı satırların toplamından farklı` : `${sayi(c.v.okunamayanSayi)} satır okunamadı`, tutar: topla(fark, ([h, x]) => Math.abs(x.borc - c.H[h].borc) + Math.abs(x.alacak - c.H[h].alacak)),
      yorum: fark.length ? 'Dosyada yazan hesap toplamı ile satırların toplamı uyuşmuyor. Döküm alındıktan sonra satır silinmiş, eklenmiş ya da elle değiştirilmiş olabilir.' : 'Tutar içeren bazı satırların tarihi, hesabı ya da tutarı anlaşılamadı ve hesaba katılmadı.',
      oneri: 'Dökümü programdan yeniden alın ve elle değiştirmeden yükleyin.',
      tablo: fark.length ? { bas: ['Hesap', 'Dosyadaki borç', 'Satırlardan borç', 'Dosyadaki alacak', 'Satırlardan alacak'], sag: [1, 2, 3, 4], satir: fark.slice(0, 40).map(([h, x]) => [c.H[h].kod + ' ' + kisaAd(c.H[h].ad), kurus(x.borc), kurus(c.H[h].borc), kurus(x.alacak), kurus(c.H[h].alacak)]) } : { bas: ['Satır', 'Neden', 'İçerik'], satir: c.v.okunamayan.slice(0, 40).map(x => [String(x.no), x.neden, x.icerik]) }, kanit: [] };
  });

  kural(G.but, 'Fiş numaralarında atlama var mı', c => {
    const s = [], g = new Map();
    for (const k of c.F) { if (!/^\d+$/.test(k.no)) continue; const x = +k.no; s.push(x); g.set(x, (g.get(x) || 0) + 1); }
    if (s.length < c.F.length * 0.9 || g.size < s.length * 0.98) return { atla: 'Fiş numaraları tek bir sıra izlemiyor; atlama kontrolü yapılmadı.' };
    s.sort((a, b) => a - b);
    const e = [];
    let t = 0;
    for (let i = 1; i < s.length; i++) if (s[i] - s[i - 1] > 1) { t += s[i] - s[i - 1] - 1; e.push([s[i - 1] + 1, s[i] - 1]); }
    if (!t) return null;
    const son = c.F.find(k => +k.no === s[s.length - 1]);
    return { sev: 1, baslik: `Fiş sırasında ${sayi(t)} numara boş`, tutar: 0,
      yorum: `${s[0]} ile ${s[s.length - 1]} arasında ${sayi(t)} fiş numarası kullanılmamış. Genellikle silinen fişlerden kalır. Son numara ${son.no}, tarihi ${tarih(son.tarih)}.`,
      oneri: 'Defter kesinleşmeden önce fiş numaralarını yeniden sıralayın; e-Defterde yevmiye madde numaraları atlamasız olmalıdır.',
      tablo: { bas: ['Boş aralık', 'Adet'], sag: [1], satir: sirala(e, x => x[1] - x[0]).slice(0, 20).map(([a, b]) => [a === b ? String(a) : a + ' – ' + b, sayi(b - a + 1)]) }, kanit: [] };
  });

  kural(G.but, 'Fiş tarihi açıklamadaki belge tarihiyle uyumlu mu', c => {
    const l = [], r = /(?<!\d)(\d{2})[./](\d{2})[./](\d{4})/g;
    for (let i = 0; i < c.n; i++) {
      if (c.ozel[i]) continue;
      const s = c.v.acik[i];
      if (s.length < 10 || /\d{4}\s+[-–]\s+\d{2}[./]|SARF|Sarf/.test(s)) continue;
      const a = c.ana[i];
      if (a !== 191 && a !== 320 && a !== 329 && a < 600 && a !== 193 && a !== 360 && a !== 150 && a !== 153 && a !== 255) continue;
      if (a >= 600 && a < 620) continue;
      let m, en = 0, eg = 0;
      r.lastIndex = 0;
      while ((m = r.exec(s))) { if (+m[2] < 1 || +m[2] > 12 || +m[3] < 2000) continue; const g = gunNo(+m[3], +m[2], +m[1]), f = c.T[i] - g; if (f > en) { en = f; eg = g; } }
      if (en >= 25) l.push({ i, en, eg });
    }
    if (!l.length) return null;
    const f = new Map();
    for (const x of l) { const k = c.fisIdx[x.i]; if (!f.has(k) || f.get(k).en < x.en) f.set(k, x); }
    const u = sirala([...f.values()], x => x.en), kdv = u.filter(x => [...c.fisSatir(c.fisIdx[x.i])].some(j => c.ana[j] === 191));
    return { sev: kdv.length ? 2 : 1, baslik: `${f.size} fiş, açıklamasındaki tarihten en az 25 gün sonra kaydedilmiş`, tutar: topla(u, x => c.F[c.fisIdx[x.i]].borc),
      yorum: `En büyük fark ${u[0].en} gün: ${c.F[c.fisIdx[u[0].i]].no} numaralı fiş ${tarih(c.F[c.fisIdx[u[0].i]].tarih)} tarihli, açıklamasında ${tarih(u[0].eg)} yazıyor.` + (kdv.length ? ` ${kdv.length} fişte KDV indirimi de var.` : ''),
      oneri: 'Geç gelen belge mi, yanlış tarih mi, yoksa başka dönemden kopyalanmış açıklama mı ayırın. Geç gelen faturada KDV, faturanın yılını izleyen takvim yılı sonuna kadar indirilebilir.', dayanak: 'KDVK md. 29/3, VUK md. 219',
      tablo: { bas: ['Fiş', 'Fiş tarihi', 'Açıklamadaki tarih', 'Gün', 'Tutar'], sag: [3, 4], satir: u.slice(0, 30).map(x => { const k = c.F[c.fisIdx[x.i]]; return [k.no, tarih(k.tarih), tarih(x.eg), String(x.en), kurus(k.borc)]; }) }, kanit: u.map(x => x.i) };
  });

  kural(G.but, 'Kapanan döneme sonradan kayıt girilmiş mi', c => {
    if (!c.maliyetGun.length) return { atla: 'Dönem kapanış fişi yok.' };
    let sayisal = 0;
    for (const k of c.F) if (/^\d+$/.test(k.no)) sayisal++;
    if (sayisal < c.F.length * 0.98) return { atla: 'Fiş numaraları sayısal değil; giriş sırası anlaşılamadı.' };
    const kap = new Map();
    c.F.forEach((k, f) => { if (k.kapanis) return; for (const i of c.fisSatir(f)) if (c.ana[i] >= 620 && c.ana[i] <= 623 && c.borc[i]) { kap.set(k.tarih, Math.max(kap.get(k.tarih) || 0, +k.no)); break; } });
    const g = [...kap].sort((a, b) => a[0] - b[0]), l = [];
    c.F.forEach((k, f) => { if (k.acilis || k.kapanis) return; for (const [t, no] of g) if (k.tarih <= t && +k.no > no + 30) { let e = 0, kd = 0; for (const i of c.fisSatir(f)) { const a = c.ana[i]; if (a >= 600) e += Math.abs(c.net(i)); if (a === 191 || a === 391) kd += Math.abs(c.net(i)); } l.push({ f, t, e, kd }); break; } });
    if (!l.length) return null;
    const et = l.filter(x => x.e || x.kd), u = sirala(l, x => c.F[x.f].borc), t = topla(et, x => x.e || x.kd);
    return { sev: et.length ? 2 : 1, baslik: `Kapatılan dönemlere sonradan ${sayi(l.length)} fiş girilmiş`, tutar: topla(l, x => c.F[x.f].borc),
      yorum: `Bu fişlerin tarihi maliyeti kapatılmış bir çeyreğe ait ama fiş numaraları kapanış fişinden çok sonra. ` + (et.length ? `${sayi(et.length)} tanesi kârı ya da KDV’yi etkiliyor (${tl(t)}).` : 'Hiçbiri kârı ya da KDV’yi etkilemiyor.'),
      oneri: et.length ? 'O dönemlerin geçici vergi ve KDV beyannameleri bu kayıtlardan önce verildiyse düzeltme gerekip gerekmediğine bakın. e-Defter beratı yüklenmiş aya kayıt eklenmemelidir.' : 'Berat yüklenmiş aya kayıt eklenmediğinden emin olun.', dayanak: 'VUK md. 217, 219, 1 Sıra No.lu Elektronik Defter Tebliği',
      tablo: { bas: ['Fiş', 'Tarih', 'Kapanış tarihi', 'Tutar', 'Kâr ya da KDV etkisi'], sag: [3, 4], satir: u.slice(0, 30).map(x => [c.F[x.f].no, tarih(c.F[x.f].tarih), tarih(x.t), kurus(c.F[x.f].borc), kurus(x.e || x.kd)]) }, kanit: u.slice(0, 40).flatMap(x => [...c.fisSatir(x.f)]) };
  });

  kural(G.nak, 'Kasa eksiye düşmüş mü', c => {
    const h = c.hesapListe(x => x.ana === '100');
    if (!h.length) return { atla: 'Defterde kasa hesabı yok.' };
    const r = [];
    for (const k of h) { const g = c.gunluk([k]); let en = 0, eg = 0, n = 0; for (let d = 0; d < g.length; d++) if (g[d] < -1) { n++; if (g[d] < en) { en = g[d]; eg = d; } } if (n) r.push({ k, en, eg, n }); }
    if (!r.length) return null;
    const u = r.sort((a, b) => a.en - b.en)[0];
    return { sev: 3, baslik: `Kasa ${topla(r, x => x.n)} gün eksi bakiye vermiş`, tutar: -u.en,
      yorum: `Kasada olmayan para harcanamaz. En düşük nokta ${tarih(c.ilk + u.eg)} tarihinde ${tl(u.en)}. İncelemede kayıt dışı gelir ya da kayda alınmamış ${c.sahis ? 'şahsi para' : 'ortak parası'} şüphesi doğurur.`,
      oneri: `O günlerdeki tahsilat ve ödeme tarihlerini belgeleriyle karşılaştırın; ${c.sahis ? 'işletme sahibi kasaya para koyduysa kaydı olmalıdır' : 'ortak kasaya para koyduysa 331 hesapta görünmelidir'}.`, dayanak: 'VUK md. 134, md. 30',
      tablo: { bas: ['Hesap', 'Eksi gün', 'En düşük', 'Tarih'], sag: [1, 2], satir: r.map(x => [c.H[x.k].kod + ' ' + kisaAd(c.H[x.k].ad), String(x.n), kurus(x.en), tarih(c.ilk + x.eg)]) },
      kanit: r.flatMap(x => [...c.satirlar(x.k)].filter(i => Math.abs(c.T[i] - c.ilk - x.eg) <= 2)) };
  });

  kural(G.nak, 'Kasada bekleyen para gerçek mi', c => {
    const h = c.H.filter(x => x.ana === '100' && x.bakiye > 0 && c.son - (x.sonHareket || x.ilk) >= 45);
    const buyuk = h.filter(x => x.bakiye >= Math.min(c.onem, 5000000));
    if (!c.H.some(x => x.ana === '100')) return { atla: 'Defterde kasa hesabı yok.' };
    if (!buyuk.length) { const y = c.H.filter(x => x.ana === '100' && x.bakiye > c.onem * 2); if (!y.length) return null; const t = topla(y, x => x.bakiye); return { sev: 2, baslik: 'Kasa bakiyesi yüksek', tutar: t, yorum: `Dönem sonunda kasada ${tl(t)} görünüyor.` + (c.profil && c.profil.pay.kasa > 0.05 ? ` Bu, yaklaşık ${sayi(Math.round(t / (c.profil.ciro * 1.1 * c.profil.pay.kasa / (c.son - c.ilk + 1))))} günlük nakit satışa eşit; bu kadar nakit bir iş yerinde beklemez.` : ''), oneri: 'Fiili kasa sayımı yapıp tutanağa bağlayın.', dayanak: 'KVK md. 13', kanit: y.flatMap(x => [...c.satirlar(x.i)].slice(-10)) }; }
    const x = sirala(buyuk, y => y.bakiye)[0], son = [...c.satirlar(x.i)].filter(i => Math.abs(c.net(i)) >= 1000000).pop();
    return { sev: 2, baslik: `Kasada ${tl(x.bakiye)} duruyor, hesap ${c.son - (x.sonHareket || x.ilk)} gündür hareketsiz`, tutar: x.bakiye,
      yorum: `Son hareket ${tarih(x.sonHareket || x.ilk)} tarihli.` + (son !== undefined ? ` Hesaptaki son büyük kayıt ${tarih(c.T[son])}, ${kurus(Math.abs(c.net(son)))} TL (${kisaAd(sade(c.v.acik[son]))}).` : '') + ' Aylarca dokunulmayan nakit, paranın aslında kasada olmadığını düşündürür.',
      oneri: 'Kasayı sayıp tutanağa bağlayın. Para ortaktaysa ortak hesabına alın ve faizini hesaplayın; harcandıysa belgesini bulun.', dayanak: 'KVK md. 13, VUK md. 134', kanit: sirala([...c.satirlar(x.i)], i => Math.abs(c.net(i))).slice(0, 25) };
  });

  kural(G.nak, 'Nakit sınırını aşan kasa hareketi var mı', c => {
    const had = c.ayar.nakitHaddi * 100, l = [];
    for (const h of c.hesapListe(x => x.ana === '100')) for (const i of c.satirlar(h)) {
      if (c.ozel[i] || Math.abs(c.net(i)) <= had) continue;
      const k = c.karsi(i);
      if ([...k].every(a => a >= 100 && a <= 108)) continue;
      if (c.sahis && [...k].every(a => a === 131 || a === 331 || a === 500)) continue;
      l.push(i);
    }
    if (!c.H.some(x => x.ana === '100')) return { atla: 'Defterde kasa hesabı yok.' };
    if (!l.length) return null;
    const t = topla(l, i => Math.abs(c.net(i)));
    return { sev: 3, baslik: `${l.length} kasa hareketi nakit sınırının üzerinde`, tutar: t,
      yorum: `KDV dahil ${tl(had)} üzerindeki tahsilat ve ödemeler banka, PTT ya da ödeme kuruluşundan geçmek zorunda. Bu hareketlerin toplamı ${tl(t)}. Aynı işlemi parçalara bölmek sonucu değiştirmez.`,
      oneri: 'Dekontu olanların karşı hesabını bankaya düzeltin. Gerçekten elden yapılanlar için özel usulsüzlük cezası riskini müşteriye yazılı bildirin.', dayanak: 'VUK mük. md. 257, 459 ve 575 Sıra No.lu Tebliğler', kanit: sirala(l, i => Math.abs(c.net(i))) };
  });

  kural(G.nak, 'Nakit satış kaydı kesilmiş mi', c => {
    const nk = new Float64Array(c.ayN), kt = new Float64Array(c.ayN), son = [];
    for (let f = 0; f < c.F.length; f++) {
      if (c.F[f].acilis || c.F[f].kapanis) continue;
      let s = 0, k = 0, d = 0, m = 0, li = -1;
      for (const i of c.fisSatir(f)) { const a = c.ana[i]; m = c.ay[i]; if (a === 600) s += c.alacak[i]; else if (a === 100) { k += c.borc[i]; li = i; } else if (c.borc[i] && a < 400) d += c.borc[i]; }
      if (s > 0) { nk[m] += k; kt[m] += d; if (k) son.push(li); }
    }
    const ilkN = nk.findIndex(x => x > 0);
    if (ilkN < 0) return { atla: 'Satışların hiçbiri kasaya kaydedilmemiş; karşılaştırılacak nakit satış yok.' };
    let sonN = c.ayN - 1;
    while (sonN >= 0 && !nk[sonN]) sonN--;
    const sonra = []; for (let m = sonN + 1; m < c.ayN; m++) if (kt[m] > 0) sonra.push(m);
    if (sonra.length < 2) return null;
    const oran = nk[sonN] / (nk[sonN] + kt[sonN]), tah = topla(sonra, m => kt[m]) * oran;
    if (tah < c.onem / 4 || (c.profil && c.profil.tip !== 'perakende')) return null;
    return { sev: tah > c.onem / 2 ? 3 : 2, baslik: `${c.aylar[sonN].ad} ayından sonra hiç nakit satış yok`, tutar: Math.round(tah),
      yorum: `${c.aylar[sonN].ad} ayında satışların ${yuzde(oran)} kadarı nakitmiş. Sonraki ${sonra.length} ayda ${tl(topla(sonra, m => kt[m]))} satışın tamamı kart ya da POS hesabına yazılmış. Nakit satışların POS hesabına kaydedildiği ya da hiç kaydedilmediği akla gelir; aynı oran sürseydi nakit satış ${tl(tah)} dolayında olurdu.`,
      oneri: 'Yazarkasa Z raporlarındaki nakit ve kart ayrımını kontrol edin. POS hesabında bankaya hiç geçmeyen bakiye varsa kaynağı büyük olasılıkla budur.', dayanak: 'VUK md. 219, md. 30',
      tablo: { bas: ['Ay', 'Nakit satış', 'Kart ve diğer'], sag: [1, 2], satir: c.aylar.map((a, m) => [a.ad, kurus(nk[m]), kurus(kt[m])]) }, kanit: son.slice(-15) };
  });

  kural(G.nak, 'Banka hesabı eksiye düşmüş mü', c => {
    const h = c.hesapListe(x => x.ana === '102');
    if (!h.length) return { atla: 'Defterde banka hesabı yok.' };
    const r = [];
    for (const k of h) { const g = c.gunluk([k]); let en = 0, eg = 0, n = 0; for (let d = 0; d < g.length; d++) if (g[d] < -100) { n++; if (g[d] < en) { en = g[d]; eg = d; } } if (n) r.push({ k, en, eg, n }); }
    if (!r.length) return null;
    r.sort((a, b) => a.en - b.en);
    const u = r[0];
    return { sev: -u.en > c.onem / 4 ? 2 : 1, baslik: `${r.length} banka hesabı eksi bakiye vermiş`, tutar: -u.en,
      yorum: `${hesapli(c.H[u.k].ad.split(' - ')[0])} ${u.n} gün eksi görünüyor, en düşük ${kurus(u.en)} TL (${tarih(c.ilk + u.eg)}). Kredili mevduat değilse kayıt sırası ya da eksik bir giriş söz konusudur.`,
      oneri: 'O günlerin ekstresini satır satır karşılaştırın. Kredili hesapsa eksi bakiyeyi 300 hesaba alın.',
      tablo: { bas: ['Hesap', 'Eksi gün', 'En düşük', 'Tarih'], sag: [1, 2], satir: r.map(x => [c.H[x.k].kod + ' ' + kisaAd(c.H[x.k].ad), String(x.n), kurus(x.en), tarih(c.ilk + x.eg)]) },
      kanit: r.flatMap(x => [...c.satirlar(x.k)].filter(i => Math.abs(c.T[i] - c.ilk - x.eg) <= 1)).slice(0, 80) };
  });

  kural(G.nak, 'POS satışları bankaya geçmiş mi', c => {
    const h = c.H.filter(x => (x.ana === '108' || ((x.ana === '102' || x.ana === '127' || x.ana === '120') && /\bPOS\b|KREDI KARTI TAHSIL/.test(x.fad))) && x.adet > 1);
    if (!h.length) return { atla: 'Defterde POS hesabı yok.' };
    const g = c.gunluk(h.map(x => x.i)), satis = new Float64Array(c.son - c.ilk + 1);
    for (const x of h) for (const i of c.satirlar(x.i)) if (c.borc[i] && !c.acilis[i]) { let s = false; for (const j of c.fisSatir(c.fisIdx[i])) if (c.ana[j] >= 600 && c.ana[j] <= 602) { s = true; break; } if (s) satis[c.T[i] - c.ilk] += c.borc[i]; }
    let sg = satis.length - 1;
    while (sg > 0 && !satis[sg]) sg--;
    if (sg < 10) return { atla: 'POS hesabında satış kaydı bulunamadı.' };
    const pen = Math.min(30, sg + 1), ort = topla([...satis.slice(sg - pen + 1, sg + 1)], x => x) / pen;
    const bak = g[g.length - 1], gun = bak / ort, ayS = c.aylar.map(a => g[Math.min(g.length - 1, a.son - c.ilk)]);
    let ref = c.ayN - 1;
    if (ref > 0 && (c.ayBitti(ref) === false || sg < g.length - 4)) ref--;
    const tepe = ayS[ref], tGun = tepe / ort, eksi = h.filter(x => x.bakiye < -c.onem / 4);
    if (Math.max(gun, tGun) < 4 && !eksi.length) return null;
    return { sev: Math.max(tepe, bak) > c.onem ? 3 : 2, baslik: `POS hesabında bankaya geçmemiş ${tl(Math.max(tepe, bak))} birikmiş`, tutar: Math.max(tepe, bak),
      yorum: `Kart satışları bankaya genelde birkaç günde geçer. ${c.aylar[ref].ad} sonunda POS hesaplarında ${tl(tepe)} bekliyordu, bu yaklaşık ${Math.round(tGun)} günlük satış demek. ` + (dv => tepe > dv * 1.2 ? `${c.dn.bas} bu tutar ${tl(dv)} idi, yani fark ${c.dn.icK} büyümüş.` : `${c.dn.bas} de ${tl(dv)} bekliyordu, yani fark eskiden geliyor.`)(h.reduce((t, x) => t + x.devir, 0)) + (eksi.length ? ` Ayrıca ${listele(eksi.map(x => hesapli(x.ad)))} ${tl(-topla(eksi, x => x.bakiye))} ters bakiyede; son virman yapılmamış görünüyor.` : ''),
      oneri: 'Banka POS ekstrelerini ay ay satışla eşleştirin. Bankaya hiç gelmeyecek kısım nakit satış, yemek kartı ya da çift kayıt olabilir; doğru hesaba alın. Bloke ve komisyon farklarını ayrıca kontrol edin.',
      tablo: { bas: ['Ay sonu', 'Bankaya geçmemiş POS', 'Kaç günlük satış'], sag: [1, 2], satir: c.aylar.map((a, m) => [a.ad, kurus(ayS[m]), (ayS[m] / ort).toLocaleString('tr-TR', { maximumFractionDigits: 1 })]) },
      kanit: sirala(h.flatMap(x => [...c.satirlar(x.i)]).filter(i => c.son - c.T[i] <= 45 && c.alacak[i] > 0), i => c.alacak[i]).slice(0, 40) };
  });

  kural(G.nak, 'Eldeki para kısa vadeli borçları karşılıyor mu', c => {
    const el = c.H.filter(x => ['100', '101', '102', '108'].includes(x.ana)), bo = c.H.filter(x => ['300', '303', '309', '320', '321', '329', '335', '336', '360', '361', '368'].includes(x.ana) && x.bakiye < 0);
    if (!el.length || !bo.length) return { atla: 'Hazır değer ya da borç hesabı yok.' };
    const e = topla(el, x => x.bakiye), b = -topla(bo, x => x.bakiye), o = e / b;
    if (o >= 0.3 || b < c.onem) return null;
    const g = [...new Set(bo.map(x => x.ana))].map(a => [a + ' ' + (ANA_AD[a] || ''), -topla(bo.filter(x => x.ana === a), x => x.bakiye)]).sort((x, y) => y[1] - x[1]);
    return { sev: 2, baslik: e <= 0 ? 'Kasa ve banka hesaplarında para görünmüyor' : `Eldeki para kısa vadeli borcun ${yuzde(Math.max(0, o), 0)} kadarını karşılıyor`, tutar: b - Math.max(0, e),
      yorum: `Deftere göre kasa, banka ve POS hesaplarında ${e < 0 ? 'toplam ' + tl(-e) + ' eksi bakiye' : tl(e)} var. Banka, satıcı, personel, vergi ve SGK borçlarının toplamı ${tl(b)}. En büyük kalem ${g[0][0]}, ${tl(g[0][1])}.`,
      oneri: 'Ödemeleri vade sırasına koyun, vergi ve SGK borcunu öne alın. Ortaklardan alacak varsa tahsilatı bu açığı kapatmanın en hızlı yoludur.',
      tablo: { bas: ['Borç', 'Tutar'], sag: [1], satir: [...g.map(x => [x[0], kurus(x[1])]), ['Toplam', kurus(b)]] }, kanit: [] };
  });

  kural(G.cari, 'Firmalara borç para verilmiş mi', c => {
    const m = new Map();
    for (const x of c.H) {
      if (!['120', '127', '136', '159', '320', '329', '336', '326'].includes(x.ana)) continue;
      for (const i of c.satirlar(x.i)) {
        if (c.ozel[i] || !/bor[çc]|[öo]d[üu]n[çc]/i.test(c.v.acik[i]) || !/BORC (VER|IADE|OLARAK|PARA|AL)|ODUNC|[-\s]BORC\s*-/.test(katla(c.v.acik[i]))) continue;
        if (![...c.karsi(i)].some(a => a >= 100 && a < 110)) continue;
        const y = m.get(x.i) || m.set(x.i, { x, ver: 0, al: 0, l: [] }).get(x.i);
        if (c.borc[i]) y.ver += c.borc[i]; else y.al += c.alacak[i];
        y.l.push(i);
      }
    }
    const l = [...m.values()].filter(y => y.ver + y.al >= Math.max(5000000, c.onem / 4)).sort((a, b) => b.ver + b.al - a.ver - a.al);
    if (!l.length) return null;
    const t = topla(l, y => y.ver + y.al);
    return { sev: t > c.onem ? 2 : 1, baslik: `${listele(l.map(y => kisaAd(y.x.ad)), 2)} ile borç para alışverişi var`, tutar: t,
      yorum: `Banka açıklamalarında “borç” yazan transferler ${listele([...new Set(l.map(y => y.x.ana + ' ' + (ANA_AD[y.x.ana] || '')))])} hesabında izlenmiş. ${l.length === 1 ? `Toplam ${tl(l[0].ver)} çıkmış, ${tl(l[0].al)} geri gelmiş` : l.map(y => `${kisaAd(y.x.ad)}: ${tl(y.ver)} çıkış, ${tl(y.al)} giriş`).slice(0, 3).join('; ')}. Mal ya da hizmet karşılığı olmayan bu tutarlar finansmandır, ticari borçla karışınca satıcı bakiyesi yanıltır.`,
      oneri: 'Borç hareketlerini 136 ya da 336 hesaba ayırın. Ortaklık ya da yönetim bağı varsa ilişkili kişi sayılır; faizsiz verilen borç için emsal faiz ve KDV hesaplayıp fatura kesin.', dayanak: 'KVK md. 13, KDVK md. 1',
      tablo: { bas: ['Hesap', 'Çıkan', 'Giren', 'Fark'], sag: [1, 2, 3], satir: l.map(y => [y.x.kod + ' ' + kisaAd(y.x.ad), kurus(y.ver), kurus(y.al), kurus(y.ver - y.al)]) }, kanit: l.flatMap(y => y.l) };
  });

  kural(G.cari, 'Ters bakiye veren hesap var mı', c => {
    const l = [];
    for (const x of c.H) {
      const a = +x.ana;
      if (a >= 600 || a === 331 || a === 131 || a === 108 || a === 391 || a === 191 || a === 102 || a === 100 || a === 320 || a === 590 || a === 591 || a === 501 || a === 371 || a === 370) continue;
      const aktif = a < 300, ters = DUZENLEYICI.has(x.ana);
      if (Math.abs(x.bakiye) < 10000) continue;
      if ((aktif !== ters) === (x.bakiye > 0)) continue;
      l.push(x);
    }
    if (!l.length) return null;
    const u = sirala(l, x => Math.abs(x.bakiye)), t = topla(u, x => Math.abs(x.bakiye));
    return { sev: t > c.onem ? 2 : 1, baslik: `${u.length} hesap ters bakiye veriyor`, tutar: t,
      yorum: `Varlık hesapları borç, kaynak hesapları alacak bakiyesi vermelidir. En büyüğü ${u[0].kod} ${kisaAd(u[0].ad)}, ${tl(Math.abs(u[0].bakiye))}.`,
      oneri: 'Karşı tarafla mutabakat yapın. Kalıcıysa dönem sonunda karşı hesap grubuna virmanlayın (ör. alacak bakiyeli müşteri 340 hesaba).', dayanak: 'MSUGT, bilanço ilkeleri',
      tablo: { bas: ['Hesap', 'Bakiye', 'Yön', 'Son hareket'], sag: [1], satir: u.slice(0, 40).map(x => [x.kod + ' ' + kisaAd(x.ad), kurus(Math.abs(x.bakiye)), x.bakiye > 0 ? 'Borç' : 'Alacak', tarih(x.son)]) }, kanit: u.slice(0, 10).flatMap(x => [...c.satirlar(x.i)].slice(-4)) };
  });

  kural(G.cari, 'Parası ödenip faturası gelmeyen satıcı var mı', c => {
    const l = c.H.filter(x => x.ana === '320' && x.bakiye > 10000);
    if (!c.H.some(x => x.ana === '320')) return { atla: 'Defterde satıcılar hesabı yok.' };
    if (!l.length) return null;
    const u = sirala(l, x => x.bakiye), hic = u.filter(x => x.alacak < 100), t = topla(u, x => x.bakiye);
    return { sev: t > c.onem || hic.length ? 3 : 1, baslik: `${u.length} satıcıya faturasından fazla ödeme yapılmış`, tutar: t,
      yorum: `Toplam fazla ödeme ${tl(t)}. En büyüğü ${kisaAd(u[0].ad)}, ${tl(u[0].bakiye)}.` + (hic.length ? ` ${listele(hic.map(x => kisaAd(x.ad)))} için ${c.dn.boyu} hiç fatura kaydı yok, yalnızca ödeme var.` : ''),
      oneri: 'Eksik faturayı isteyin ya da ödemeyi geri alın. Avanssa 159 hesaba virmanlayın. Yıl kapanmadan gelmeyen faturanın gideri bu yıla yazılamayabilir.', dayanak: 'VUK md. 227, md. 231/5',
      tablo: { bas: ['Satıcı', 'Fatura', 'Ödeme', 'Fazla ödeme', 'Son hareket'], sag: [1, 2, 3], satir: u.map(x => [kisaAd(x.ad), kurus(x.alacak), kurus(x.borc), kurus(x.bakiye), tarih(x.son)]) }, kanit: u.slice(0, 12).flatMap(x => [...c.satirlar(x.i)].slice(-6)) };
  });

  kural(G.cari, 'Aynı kişi birden fazla hesapta mı', c => {
    const m = new Map();
    for (const x of c.H) { const a = +x.ana; if (!((a >= 120 && a < 200) || (a >= 300 && a < 350) || a === 500 || a === 431)) continue; if ([150, 151, 152, 153, 157, 180, 190, 191, 193].includes(a)) continue; const k = sahis(x); if (k.length < 6 || !k.includes(' ')) continue; const s = k.split(' ').slice(0, 3).join(' '); (m.get(s) || m.set(s, []).get(s)).push(x); }
    const l = [];
    for (const [, g] of m) { if (new Set(g.map(x => x.ana)).size < 2) continue; const acik = g.filter(x => Math.abs(x.bakiye) >= 100 && +x.ana < 500); const b = acik.filter(x => x.bakiye > 0), a = acik.filter(x => x.bakiye < 0); if (b.length && a.length) l.push({ g, mah: Math.min(topla(b, x => x.bakiye), -topla(a, x => x.bakiye)) }); else if (acik.length > 1 && new Set(acik.map(x => x.ana)).size > 1) l.push({ g, mah: 0 }); }
    if (!l.length) return null;
    l.sort((x, y) => y.mah - x.mah);
    const t = topla(l, x => x.mah);
    return { sev: t > c.onem ? 2 : 1, baslik: `${l.length} kişi ya da firma birden fazla hesapta açık bakiye taşıyor`, tutar: t,
      yorum: `${kisaAd(l[0].g[0].ad)} ${listele([...new Set(l[0].g.filter(x => +x.ana < 500 && Math.abs(x.bakiye) >= 100).map(x => x.ana))], 6)} hesaplarında ayrı ayrı görünüyor.` + (t ? ` Birbirine mahsup edilebilecek tutar ${tl(t)}.` : ''),
      oneri: 'Gerçek alacak ve borcu görmek için bakiyeleri mutabakat yaparak birleştirin. Fatura karşılığı olan ile ortak ya da avans niteliğinde olanı karıştırmayın.',
      tablo: { bas: ['Hesap', 'Ad', 'Bakiye', 'Yön'], sag: [2], satir: l.flatMap(x => x.g.filter(y => +y.ana < 500 && Math.abs(y.bakiye) >= 100).map(y => [y.kod, kisaAd(y.ad), kurus(Math.abs(y.bakiye)), y.bakiye > 0 ? 'Borç' : 'Alacak'])).slice(0, 40) }, kanit: l.flatMap(x => x.g.flatMap(y => [...c.satirlar(y.i)].slice(-3))).slice(0, 80) };
  });

  kural(G.cari, 'Uzun süredir kapanmayan bakiye var mı', c => {
    const uygun = new Set(['120', '121', '126', '127', '128', '135', '136', '159', '195', '196', '320', '321', '329', '336', '340']);
    if (c.son - c.ilk < 150) return { atla: 'Defter 5 aydan kısa; yaşlandırma yapılmadı.' };
    const l = c.H.filter(x => uygun.has(x.ana) && Math.abs(x.bakiye) >= 100000 && c.son - (x.sonHareket || c.ilk) >= 120);
    if (!l.length) return null;
    const u = sirala(l, x => Math.abs(x.bakiye)), t = topla(u, x => Math.abs(x.bakiye)), hic = u.filter(x => !x.sonHareket);
    return { sev: t > c.onem ? 2 : 1, baslik: `${u.length} cari hesap en az 4 aydır hareketsiz`, tutar: t,
      yorum: `Açık duran toplam ${tl(t)}.` + (hic.length ? ` ${hic.length} hesap ${c.dn.basK} beri hiç oynamamış.` : '') + ` En büyüğü ${u[0].kod} ${kisaAd(u[0].ad)}, ${tl(Math.abs(u[0].bakiye))}.`,
      oneri: 'Karşı tarafa mutabakat gönderin. Ödenmeyecek borç gelir yazılmalı, tahsil edilemeyen alacak için şüpheli alacak şartlarına bakılmalı, teslim alınan avanslar maliyete ya da gidere aktarılmalı.', dayanak: 'VUK md. 322, 323, 324',
      tablo: { bas: ['Hesap', 'Bakiye', 'Yön', 'Son hareket', 'Gün'], sag: [1, 4], satir: u.slice(0, 40).map(x => [x.kod + ' ' + kisaAd(x.ad), kurus(Math.abs(x.bakiye)), x.bakiye > 0 ? 'Borç' : 'Alacak', x.sonHareket ? tarih(x.sonHareket) : 'Açılıştan beri yok', String(c.son - (x.sonHareket || c.ilk))]) }, kanit: u.slice(0, 20).flatMap(x => [...c.satirlar(x.i)].slice(-3)) };
  });

  kural(G.cari, 'Az faturayla yüksek alım yapılan satıcı var mı', c => {
    const l = [];
    let top = 0;
    for (const x of c.H) if (x.ana === '320' || x.ana === '329') {
      const f = faturalar(c, x);
      const t = topla(f, i => c.alacak[i]);
      top += t;
      if (f.length && !GENEL_TEDARIK.test(x.fad) && f.length <= 5 && t >= c.onem * 2) l.push({ x, f, t });
    }
    if (!l.length) return null;
    l.sort((a, b) => b.t - a.t);
    const t = topla(l, y => y.t);
    return { sev: 2, baslik: `${l.length} satıcıdan birkaç faturayla ${tl(t)} alım yapılmış`, tutar: t,
      yorum: `Bu alımlar kayıtlı alımların ${yuzde(t / top, 0)} kadarı. İlk sırada ${kisaAd(l[0].x.ad)} var: ${l[0].f.length} fatura, ${tl(l[0].t)}. Az sayıda, yüksek tutarlı fatura kesen satıcılar vergi idaresinin risk taramasında ilk sorulanlardandır. Bu bir usulsüzlük tespiti değildir.`,
      oneri: (l.length > 1 ? 'Her biri için' : 'Bu alımlar için') + ' dosya hazırlayın: sipariş ya da sözleşme, irsaliye, teslim tutanağı, banka dekontu ve malın nerede kullanıldığı. Satıcının faaliyet konusunun kesilen faturayla uyumuna bakın.', dayanak: 'VUK md. 3, md. 134',
      tablo: { bas: ['Satıcı', 'Fatura', 'Toplam', 'En büyük fatura', 'Kaydedildiği hesap'], sag: [1, 2, 3], satir: l.slice(0, 25).map(y => { const b = sirala(y.f, i => c.alacak[i])[0]; return [kisaAd(y.x.ad), String(y.f.length), kurus(y.t), kurus(c.alacak[b]), [...c.karsi(b)].filter(a => a !== 191).map(a => a + ' ' + (ANA_AD[a] || '')).join(', ')]; }) }, kanit: l.flatMap(y => y.f) };
  });

  kural(G.ort, 'Ortaklar şirkete borçlu mu, faizi hesaplanmış mı', c => {
    const h = c.H.filter(x => ['131', '231', '331', '431'].includes(x.ana));
    if (c.sahis) return { atla: 'Şahıs işletmesinde işletme sahibinin çektiği para borç sayılmaz, faiz hesaplanmaz.' };
    if (!h.length) return { atla: 'Defterde ortaklar hesabı yok.' };
    const fz = c.ayar.faiz > 0 ? [{ g: 0, o: c.ayar.faiz }] : c.ayar.faizler.map(f => ({ g: Oku.tarihCoz(f.bas), o: f.oran }));
    const oran = g => { let o = fz[0].o; for (const f of fz) if (f.g <= g) o = f.o; return o; };
    const r = [];
    for (const x of h) {
      const g = c.gunluk([x.i]);
      let adat = 0, faiz = 0, tepe = 0;
      for (let d = 0; d < g.length; d++) if (g[d] > 0) { adat += g[d]; faiz += g[d] * oran(c.ilk + d) / 36500; if (g[d] > tepe) tepe = g[d]; }
      if (adat > 0) r.push({ x, adat, faiz, tepe, son: g[g.length - 1] });
    }
    if (!r.length) return null;
    let kayitli = 0;
    for (const x of c.H) if (['642', '649', '602', '600'].includes(x.ana)) { const ad = /ADAT|ORTAK/.test(x.fad); for (const i of c.satirlar(x.i)) if (c.alacak[i] && !c.ozel[i] && (ad || (x.ana !== '600' && /ADAT|ORTAK/i.test(c.v.acik[i])))) kayitli += c.alacak[i]; }
    const t = topla(r, y => Math.max(0, y.son)), f = Math.round(topla(r, y => y.faiz)), kdv = Math.round(f * c.ayar.adatKdv / 100);
    if (f < 10000) return null;
    if (kayitli >= f * 0.9) return { temiz: `Ortaklar için ${tl(kayitli)} faiz kaydedilmiş, hesaplanan ${tl(f)} ile uyumlu.` };
    r.sort((a, b) => b.faiz - a.faiz);
    const dvr = topla(h, x => Math.max(0, x.devir)), acikB = t >= 100000;
    const ay = c.aylar.map(a => topla(h, x => 0) + c.gunluk(h.map(x => x.i))[Math.min(c.son, a.son) - c.ilk]);
    const y331 = topla(h.filter(x => x.ana === '331' && x.bakiye > 0), x => x.bakiye);
    return { sev: t > c.onem || f > c.onem / 4 ? 3 : 2, baslik: acikB ? `Ortaklar şirkete ${tl(t)} borçlu, bu paranın faizi ${tl(f)}` : `Ortakların kullandığı para için ${tl(f)} faiz hesaplanmamış`, tutar: acikB ? t : f,
      yorum: (!acikB ? `Ortaklar ${c.dn.icK} şirketten para kullanmış, dönem sonunda kapatmış.` : t > dvr * 1.05 ? 'Ortaklar yıl içinde şirketten koyduklarından fazla para çekmiş.'.replace('yıl içinde', c.dn.icK) : `Borcun ${tl(dvr)} kadarı önceki dönemden devretmiş ve kapanmamış.`) + (y331 > 0 && acikB ? ` ${y331 >= t - 100 ? 'Tutarın tamamı' : 'Bunun ' + tl(y331) + ' kadarı'} 331 Ortaklara Borçlar hesabında borç bakiyesi olarak duruyor; bilançoda 131 Ortaklardan Alacaklar hesabında görünmesi gerekir.` : '') + ` Günlük bakiyeler üzerinden, TCMB avans faiziyle hesaplanan emsal faiz ${tl(f)}, KDV’si ${tl(kdv)}.` + (kayitli > 0 ? ` Defterde ortaklara kesilmiş ${tl(kayitli)} faiz var, hesaplananın altında kalıyor.` : ' Defterde ortaklara kesilmiş bir faiz geliri kaydı bulunamadı.'),
      oneri: `${acikB && y331 > 0 ? 'Borç bakiyelerini 131 hesaba alın. ' : ''}${c.yil && c.donemSonu ? '31.12.' + c.yil + ' tarihli faiz faturasını en geç 7 Ocak ' + (c.yil + 1) + ' gününe kadar kesin.' : 'Dönem sonunda faiz faturasını kesin.'} Şirketin kullandığı krediden ortağa para aktarıldıysa kredi faiz oranını esas alın. Huzur hakkı ya da kâr payıyla kapatma seçeneğini vergi yüküyle birlikte değerlendirin.`, dayanak: 'KVK md. 13, KDVK md. 24/c, VUK md. 231/5',
      tablo: { bas: ['Ortak', 'Dönem sonu borcu', 'Yıl içi en yüksek', 'Hesaplanan faiz', 'KDV'], sag: [1, 2, 3, 4], satir: [...r.map(y => [y.x.kod.slice(0, 3) + ' ' + kisaAd(y.x.ad), kurus(Math.max(0, y.son)), kurus(y.tepe), kurus(Math.round(y.faiz)), kurus(Math.round(y.faiz * c.ayar.adatKdv / 100))]), ['Toplam', kurus(t), '', kurus(f), kurus(kdv)]] },
      seri: { ad: 'Ortakların toplam bakiyesi', deger: ay }, kanit: sirala(h.flatMap(x => [...c.satirlar(x.i)]).filter(i => c.borc[i] > 0 && !c.acilis[i]), i => c.borc[i]).slice(0, 120) };
  });

  kural(G.ort, 'Sermaye borcu gerçekten ödenmiş mi', c => {
    const h = c.H.filter(x => x.ana === '501');
    if (c.sahis) return { atla: 'Şahıs işletmesinde sermaye taahhüdü olmaz.' };
    if (!h.length) return { atla: 'Ödenmemiş sermaye hesabı yok.' };
    const l = h.flatMap(x => [...c.satirlar(x.i)]).filter(i => c.alacak[i] > 0 && !c.ozel[i] && ![...c.karsi(i)].some(a => a >= 100 && a <= 108));
    const kalan = topla(h, x => x.bakiye);
    if (!l.length) return kalan > 100 ? { sev: 1, baslik: `Ortakların ${tl(kalan)} sermaye borcu duruyor`, tutar: kalan, yorum: 'Taahhüt edilen sermayenin bir kısmı hâlâ ödenmemiş.', oneri: 'Ödeme takvimini kontrol edin; nakit taahhüdün kalanı tescilden itibaren 24 ay içinde ödenmelidir.', dayanak: 'TTK md. 344', kanit: h.flatMap(x => [...c.satirlar(x.i)]) } : null;
    const t = topla(l, i => c.alacak[i]), k = [...new Set(l.flatMap(i => [...c.karsi(i)]))];
    return { sev: 3, baslik: `${tl(t)} sermaye borcu bankaya para girmeden kapatılmış`, tutar: t,
      yorum: `Ödenmemiş sermaye hesabı ${tarih(c.T[l[0]])} tarihinde ${listele(k.map(a => a + ' ' + (ANA_AD[a] || '')))} hesabına karşı kapatılmış. Fişte banka ya da kasa girişi yok. Yani sermaye fiilen ödenmemiş, ortağın şirkete borcuna çevrilmiş görünüyor.`,
      oneri: 'Paranın bankaya geldiğini gösteren dekont varsa kaydı ona göre düzeltin. Yoksa ortaklar tutarı şirket hesabına yatırmalı; bu haliyle hem taahhüt ödenmiş sayılmaz hem de faiz hesabını büyütür.', dayanak: 'TTK md. 344, 358, 482', kanit: l.flatMap(i => [...c.fisSatir(c.fisIdx[i])]) };
  });

  kural(G.ort, 'Özkaynak yasal sınırın altında mı', c => {
    if (c.sahis) return { atla: 'Bu kontrol şirketler için geçerli.' };
    if (!c.H.some(x => x.ana === '500')) return { atla: 'Defterde sermaye hesabı yok.' };
    let oz = 0, ser = 0;
    for (const x of c.H) { const a = +x.ana; if (a >= 500 && a < 600) oz -= x.bakiye; if (a === 500 || a === 501 || a === 540) ser -= x.bakiye; if (a >= 600 && a < 690) oz -= x.bakiye; if (a >= 700 && a < 800) oz -= x.bakiye; }
    if (ser <= 0) return { atla: 'Sermaye bakiyesi hesaplanamadı.' };
    const o = oz / ser, sari = Math.max(0, topla(c.H.filter(x => x.ana === '350'), x => -x.bakiye) - topla(c.H.filter(x => x.ana === '170'), x => x.bakiye));
    if (o >= 0.5) return null;
    if (sari > 0 && (oz + sari) / ser >= 0.5) return { temiz: `Özkaynak ${tl(oz)} görünüyor ama devam eden işlerin henüz gelir yazılmamış ${tl(sari)} farkı var; bu eklenince yasal sınırın üzerinde.` };
    return { sev: o < 1 / 3 ? 3 : 2, baslik: oz < 0 ? 'Özkaynak eksiye düşmüş' : `Sermayenin ${yuzde(1 - o, 0)} kadarı kaybolmuş`, tutar: Math.abs(oz),
      yorum: `Kayıtlı sermaye ve yasal yedek ${tl(ser)}, deftere göre özkaynak ${tl(oz)}. ` + (oz < 0 ? 'Borçlar varlıkları aşıyor.' : 'Türk Ticaret Kanunu yarı ve üçte iki kayıpta yönetime ayrı ayrı görev yükler.'),
      oneri: 'Yönetim organına yazılı bildirin. Genel kurul, sermaye tamamlama, azaltma ya da artırma seçeneklerini konuşun.', dayanak: 'TTK md. 376, 633', kanit: [] };
  });

  kural(G.ort, 'Ortak aynı zamanda satıcı mı', c => {
    const o = new Map();
    for (const x of c.H) if (['131', '331', '500', '501'].includes(x.ana)) { const k = sahis(x).split(' ').slice(0, 3).join(' '); if (k.length > 5) o.set(k, x); }
    if (c.sahis) return { atla: 'Bu kontrol şirketler için geçerli.' };
    if (!o.size) return { atla: 'Defterde ortak hesabı yok.' };
    const l = c.H.filter(x => ['320', '120', '329', '159'].includes(x.ana) && o.has(sahis(x).split(' ').slice(0, 3).join(' ')) && x.adet);
    if (!l.length) return null;
    const t = topla(l, x => Math.max(x.borc, x.alacak));
    return { sev: 2, baslik: `${listele(l.map(x => kisaAd(x.ad)))} hem ortak hem ticari taraf`, tutar: t,
      yorum: `Ortakla yapılan alım satımlar ilişkili kişi işlemidir. Bu hesaplardan geçen toplam ${tl(t)}, dönem sonu bakiyesi ${tl(topla(l, x => Math.abs(x.bakiye)))}.`,
      oneri: 'Fiyatın piyasaya uygun olduğunu gösteren karşılaştırmayı dosyalayın ve kurumlar vergisi beyannamesindeki ilişkili kişi formuna ekleyin.', dayanak: 'KVK md. 13',
      tablo: { bas: ['Hesap', 'Borç', 'Alacak', 'Bakiye'], sag: [1, 2, 3], satir: l.map(x => [x.kod + ' ' + kisaAd(x.ad), kurus(x.borc), kurus(x.alacak), kurus(Math.abs(x.bakiye)) + (x.bakiye > 0 ? ' B' : ' A')]) }, kanit: l.flatMap(x => [...c.satirlar(x.i)]).slice(0, 80) };
  });

  kural(G.stok, 'Stok eksiye düşmüş mü', c => {
    const h = c.hesapListe(x => +x.ana >= 150 && +x.ana <= 157);
    if (!h.length) return { atla: 'Defterde stok hesabı yok.' };
    const r = [];
    for (const k of h) { const g = c.gunluk([k]); let en = 0, eg = 0, n = 0; for (let d = 0; d < g.length; d++) if (g[d] < -100) { n++; if (g[d] < en) { en = g[d]; eg = d; } } if (n) r.push({ k, en, eg, n }); }
    if (!r.length) return null;
    r.sort((a, b) => a.en - b.en);
    return { sev: 3, baslik: `${r.length} stok hesabı eksiye düşmüş`, tutar: -r[0].en, yorum: `Olmayan mal satılamaz. En düşük nokta ${tarih(c.ilk + r[0].eg)}, ${tl(r[0].en)}. Faturası gelmemiş alım ya da fazla maliyet kaydı olduğunu gösterir.`, oneri: 'Eksik alış faturalarını ve maliyet fişini kontrol edin. Stok gözetimi vergi idaresinin güncel denetim başlıklarındandır.', dayanak: 'VUK md. 186, KDVK md. 9/2',
      tablo: { bas: ['Hesap', 'Eksi gün', 'En düşük', 'Tarih'], sag: [1, 2], satir: r.map(x => [c.H[x.k].kod + ' ' + kisaAd(c.H[x.k].ad), String(x.n), kurus(x.en), tarih(c.ilk + x.eg)]) }, kanit: r.flatMap(x => [...c.satirlar(x.k)].filter(i => Math.abs(c.T[i] - c.ilk - x.eg) <= 2)).slice(0, 60) };
  });

  kural(G.stok, 'Stok, malzeme kullanımına göre fazla mı', c => {
    const h = c.H.filter(x => +x.ana >= 150 && +x.ana <= 157);
    if (!h.length) return { atla: 'Defterde stok hesabı yok.' };
    let cik = 0, fis = new Set(), gir = 0;
    for (const x of h) for (const i of c.satirlar(x.i)) { if (c.acilis[i]) continue; if (c.borc[i]) gir += c.borc[i]; if (c.alacak[i] && [...c.karsi(i)].some(a => a >= 620)) { cik += c.alacak[i]; fis.add(c.fisIdx[i]); } }
    const son = topla(h, x => x.bakiye), sonM = c.maliyetGun[c.maliyetGun.length - 1];
    if (!cik) return gir > c.onem && c.satis > 0 ? { sev: 3, baslik: `${tl(gir)} mal alınmış ama hiç maliyet kaydı yok`, tutar: gir, yorum: 'Satış var, alış var, stoktan çıkış yok. Kâr olduğundan yüksek görünür.', oneri: 'Sayım yapıp maliyet fişini kesin.', dayanak: 'VUK md. 186', kanit: [] } : { atla: 'Stok çıkışı yok; hız hesaplanamadı.' };
    const gun = (sonM || c.son) - c.ilk + 1, g0 = c.gunluk(h.map(x => x.i))[(sonM || c.son) - c.ilk], stokGun = g0 / (cik / gun), sonraki = c.son - (sonM || c.son) > 20;
    const toplu = fis.size <= Math.max(4, c.ayN / 2);
    if (stokGun < 60 && !toplu) return null;
    const simdi = son / (cik / gun);
    return { sev: simdi > 60 && son > c.onem ? 2 : 1, baslik: `Stokta ${tl(son)} görünüyor, sayımla doğrulanmalı`, tutar: son,
      yorum: `${c.dn.ic} ${tl(gir)} alım, ${tl(cik)} kullanım kaydedilmiş.` + (toplu ? ` Kullanım yalnızca ${fis.size} toplu fişle yazılmış, yani günlük stok takibi yok; rakam tahmine dayanıyor olabilir.` : '') + (sonraki ? ` Son maliyet fişi ${tarih(sonM)} tarihli; o günden bu yana yapılan alımlar stokta birikmiş.` : '') + ` Bugünkü stok, bu hızla yaklaşık ${Math.round(simdi)} günlük kullanıma eşit.`,
      oneri: `Dönem sonu sayımını miktar ve tutar olarak yapın, ${c.sektor === 'yeme' ? 'bozulan ve fire olanları' : c.sektor === 'imalat' ? 'hurda ve firesi olanları' : 'eskiyen ve satılamaz durumda olanları'} ayırın, maliyet fişini sayıma göre kesin.`, dayanak: 'VUK md. 186, md. 278',
      tablo: { bas: ['Hesap', 'Alım', 'Çıkış', 'Bakiye'], sag: [1, 2, 3], satir: h.map(x => [x.kod + ' ' + kisaAd(x.ad), kurus(x.borc), kurus(x.alacak), kurus(x.bakiye)]) }, kanit: [...fis].flatMap(f => [...c.fisSatir(f)]) };
  });

  kural(G.stok, 'Kâr marjı dönemden döneme oynuyor mu', c => {
    let d = donemler(c);
    if (d.length < 2) return { atla: 'En az iki maliyet dönemi gerekiyor.' };
    if (d.length > 4) { const g = []; for (const x of d) { const q = Math.floor(c.aylar[x.son].ay / 3), y = g[g.length - 1]; if (y && y.q === q) { y.satis += x.satis; y.maliyet += x.maliyet; y.son = x.son; } else g.push({ ...x, q }); } d = g.map(x => ({ ...x, ad: x.bas === x.son ? c.aylar[x.son].ad : c.aylar[x.bas].ad + ' – ' + c.aylar[x.son].ad, marj: (x.satis - x.maliyet) / x.satis })); }
    if (d.length < 2) return { atla: 'En az iki maliyet dönemi gerekiyor.' };
    const m = d.map(x => x.marj), f = Math.max(...m) - Math.min(...m);
    if (f < 0.05) return { temiz: `Brüt marj dönemler arasında ${yuzde(Math.min(...m), 0)} – ${yuzde(Math.max(...m), 0)} aralığında kalmış.` };
    const e = d.reduce((a, b) => b.marj < a.marj ? b : a), y = d.reduce((a, b) => b.marj > a.marj ? b : a);
    let sebep = '', nk = '';
    if (c.profil) {
      const or = (k, x) => { let t = 0; for (let z = x.bas; z <= x.son; z++) t += c.profil.kat[k][z]; return t / x.satis; };
      const l = Object.keys(c.profil.kat).filter(k => k !== 'diger' && k !== 'komisyon' && k !== 'faiz' && k !== 'huzur' && k !== 'reklam').map(k => ({ k, a: or(k, e), b: or(k, y) })).sort((p, q) => (q.a - q.b) - (p.a - p.b))[0];
      if (l && l.a - l.b > f * 0.35) nk = l.k;
      if (nk) sebep = ` Farkın en büyük kaynağı ${Profil.KATAD[l.k].toLocaleLowerCase('tr')}: satışa oranı ${e.ad} döneminde ${yuzde(l.a, 0)}, ${y.ad} döneminde ${yuzde(l.b, 0)}.`;
      else if (c.profil.m621 > 0) sebep = ' Alınıp satılan malda bu, alış fiyatının artıp satış fiyatına yansımaması, iskonto ya da stok sayım farkı olabilir.';
    }
    return { sev: f > 0.12 || (y.marj - e.marj) * e.satis > c.onem * 2 ? 2 : 1, baslik: `Brüt kâr marjı ${yuzde(e.marj, 0)} ile ${yuzde(y.marj, 0)} arasında değişiyor`, tutar: Math.round((y.marj - e.marj) * e.satis),
      yorum: `En yüksek marj ${y.ad}, en düşük marj ${e.ad} döneminde.` + (sebep || ` Aynı iş yapılırken marjın ${(f * 100).toFixed(0)} puan oynaması maliyetin dönemlere düzgün dağılmadığını düşündürür.`) + (e.marj < -0.2 ? ` ${e.ad} döneminde maliyet satışı aşıyor; satış eksik yazılmış ya da maliyet yanlış döneme alınmış olabilir.` : '') + ` Düşük dönemde marj öteki dönemdeki gibi olsaydı kâr ${tl(Math.round((y.marj - e.marj) * e.satis))} daha yüksek çıkardı.`,
      oneri: nk === 'personel' ? 'Personel maliyeti satıştan bağımsız mı artmış bakın: zam, yeni alım ve satışın düşmesi ayrı ayrı değerlendirilmeli.' : nk === 'malzeme' ? 'Alış fiyatını, kullanım miktarını ve fireyi ayrı ayrı karşılaştırın; dönem sonu sayımı da farkı açıklayabilir.' : nk ? `${Profil.KATAD[nk]} kaleminde o döneme toplu yazılmış fatura, sigorta ya da yıllık ödeme var mı bakın; varsa aylara bölünmeli.` : c.H.some(x => +x.ana >= 150 && +x.ana < 158 && x.borc > 0) ? 'Dönem sonu stoklarını, tahakkukları ve bir döneme toplu yazılan giderleri kontrol edin. Alış fiyatı arttıysa satış fiyatının ne zaman güncellendiğine bakın.' : 'Tahakkukları ve bir döneme toplu yazılan giderleri (kira, sigorta, amortisman, bakım) kontrol edin.',
      tablo: { bas: ['Dönem', 'Net satış', 'Maliyet', 'Brüt marj'], sag: [1, 2, 3], satir: d.map(x => [x.ad, kurus(x.satis), kurus(x.maliyet), yuzde(x.marj)]) }, kanit: Array.from({ length: c.n }, (_, i) => i).filter(i => c.ana[i] >= 620 && c.ana[i] <= 623 && c.borc[i] > 0).slice(0, 30) };
  });

  function donemler(c) {
    const r = [];
    let bas = 0;
    const m = [...new Set(c.maliyetGun.map(g => c.ay[c.hSira[0]] === undefined ? 0 : (tarihNesne(g).getUTCFullYear() - c.aylar[0].yil) * 12 + tarihNesne(g).getUTCMonth() - c.aylar[0].ay))].sort((a, b) => a - b);
    for (const s of m) {
      let sat = 0, mal = 0;
      for (let k = bas; k <= s; k++) { sat += c.satisAy[k]; for (let a = 620; a <= 623; a++) mal += c.A(a).b[k] - c.A(a).a[k]; }
      if (sat > 0) r.push({ ad: bas === s ? c.aylar[s].ad : c.aylar[bas].ad + ' – ' + c.aylar[s].ad, satis: sat, maliyet: mal, marj: (sat - mal) / sat, bas, son: s });
      bas = s + 1;
    }
    return r;
  }

  kural(G.ver, 'Vadesi geçmiş vergi ve SGK borcu var mı', c => {
    const l = [], odenen = [];
    for (const x of c.H) {
      if (!['360', '361', '368'].includes(x.ana) || x.bakiye > -10000) continue;
      const q = [];
      for (const i of c.satirlar(x.i)) if (c.alacak[i] > 0) q.push({ i, kal: c.alacak[i], v: c.acilis[i] ? c.ilk + 30 : vade(x, c.T[i]) });
      let k0 = 0;
      for (const i of c.satirlar(x.i)) { let od = c.borc[i]; while (od > 0 && k0 < q.length) { const y = q[k0], k = Math.min(od, y.kal); y.kal -= k; od -= k; if (y.kal < 1) { y.kal = 0; if (c.alacak[y.i] >= 100000 && !c.acilis[y.i] && [...c.karsi(i)].some(a => a >= 100 && a < 110)) odenen.push(c.T[i] - y.v); k0++; } } }
      for (const y of q) if (y.kal > 100 && y.v < c.son) l.push({ x, ...y });
    }
    if (!c.H.some(x => ['360', '361'].includes(x.ana))) return { atla: 'Defterde vergi ve SGK borç hesabı yok.' };
    if (!l.length) return null;
    l.sort((a, b) => a.v - b.v);
    const t = topla(l, y => y.kal), ort = topla(c.H.filter(x => x.ana === '331' || x.ana === '131'), x => Math.max(0, x.bakiye)), gec = odenen.filter(d => d > 3), sg = l.some(y => y.x.ana === '361'), vg = l.some(y => y.x.ana !== '361'), ne = sg && vg ? 'vergi ve SGK' : sg ? 'SGK' : 'vergi';
    return { sev: t > c.onem / 2 || (c.son - l[0].v > 60 && t > c.onem / 8) ? 3 : 2, baslik: `Vadesi gelmiş ${tl(t)} ${ne} borcu ödenmemiş görünüyor`, tutar: t,
      yorum: (l.length > 1 ? `Defterde ${l.length} tahakkukun ödeme kaydı yok. En eskisi ${kisaAd(l[0].x.ad)}, vadesi ${tarih(l[0].v)}.` : `${kisaAd(l[0].x.ad)} hesabındaki tahakkukun ödeme kaydı yok, vadesi ${tarih(l[0].v)}.`) + (gec.length >= 4 && gec.length >= odenen.length * 0.25 ? ` Ödenmiş görünen ${odenen.length} tahakkukun ${gec.length} tanesi de vadesinden ortalama ${Math.round(topla(gec, d => d) / gec.length)} gün sonra ödenmiş; gecikme yeni başlamamış.` : '') + (ort > t ? ` Aynı tarihte ortaklar şirkete ${tl(ort)} borçlu; şirketten çıkan para bu borçların tamamını karşılardı.` : ''),
      oneri: (sg && vg ? 'Önce İnteraktif Vergi Dairesi ve SGK borç dökümüyle karşılaştırın; ödeme yapılıp kaydı unutulmuş olabilir.' : sg ? 'Önce SGK borç dökümüyle karşılaştırın; ödeme yapılıp kaydı unutulmuş olabilir.' : 'Önce İnteraktif Vergi Dairesi borç dökümüyle karşılaştırın; ödeme yapılıp kaydı unutulmuş olabilir.') + ' Gerçekten ödenmediyse gecikme zammını hesaplayın ve tecil ya da taksit başvurusunu değerlendirin.' + (sg ? ' Süresinde ödenmeyen SGK primi gider yazılamaz.' : ''), dayanak: '6183 sayılı Kanun md. 48 ve 51' + (sg ? ', 5510 sayılı Kanun md. 88' : ''),
      tablo: { bas: ['Borç', 'Tahakkuk', 'Tahmini vade', 'Gecikme (gün)', 'Kalan'], sag: [3, 4], satir: [...l.map(y => [y.x.kod.slice(0, 3) + ' ' + kisaAd(y.x.ad), tarih(c.T[y.i]), tarih(y.v), String(c.son - y.v), kurus(y.kal)]), ['Toplam', '', '', '', kurus(t)]] }, kanit: l.map(y => y.i), not: 'Vadeler genel takvime göre hesaplanır; hafta sonu ve idarece uzatılan süreler dikkate alınmaz.' };
  });

  kural(G.ver, 'Satışlarda KDV oranı doğru mu', c => {
    const oranlar = [0, 1, 10, 20, 8, 18], l = [];
    let say = 0, kdvsiz = 0, kt = 0;
    const kl = [];
    for (let f = 0; f < c.F.length; f++) {
      const k = c.F[f];
      if (k.acilis || k.kapanis) continue;
      let s = 0, v = 0, var6 = false, bir = -1;
      for (const i of c.fisSatir(f)) { const a = c.ana[i]; if (a === 600 || a === 602) { s += c.alacak[i] - c.borc[i]; var6 = true; bir = i; } else if (a === 391) v += c.alacak[i] - c.borc[i]; }
      if (!var6 || s < 10000) continue;
      if (v <= 0) { if (c.ana[bir] === 600) { kdvsiz++; kt += s; if (kl.length < 100) kl.push(bir); } continue; }
      say++;
      const o = v / s * 100;
      if (o > 20.5 || (c.ana[bir] === 600 && o < 0.9)) l.push({ f, bir, s, v, o });
    }
    if (!say) return { atla: 'Aynı fişte satış ve hesaplanan KDV bulunamadı; oran ölçülemedi.' };
    if (!l.length && !kdvsiz) return null;
    const t = topla(l, x => x.s) + kt;
    return { sev: t > c.onem ? 3 : 1, baslik: `${sayi(l.length + kdvsiz)} satış fişinde KDV oranı beklenmedik`, tutar: t, yorum: (kdvsiz ? `${sayi(kdvsiz)} satışta KDV satırı yok (${tl(kt)}). ` : '') + (l.length ? `${sayi(l.length)} fişte oran bilinen oranların dışında.` : ''), oneri: 'İstisna ya da ihracat değilse KDV’yi düzeltin.', dayanak: 'KDVK md. 28', kanit: [...l.map(x => x.bir), ...kl].slice(0, 200) };
  });

  kural(G.ver, 'Alışlarda KDV oranı doğru mu', c => {
    const l = [];
    let say = 0;
    for (let f = 0; f < c.F.length; f++) {
      const k = c.F[f];
      if (k.acilis || k.kapanis || k.n > 12) continue;
      let m = 0, v = 0, bir = -1, oiv = false;
      for (const i of c.fisSatir(f)) { const a = c.ana[i], x = c.borc[i]; if (!x) continue; if (a === 191) { v += x; bir = i; } else if ((a >= 150 && a < 160) || (a >= 250 && a < 270) || (a >= 700 && a < 800) || a === 180 || a === 280 || a === 689 || a === 653) m += x; if (/ILETISIM|HABERLESME|SIGORTA/.test(c.H[c.hesap[i]].fad)) oiv = true; }
      if (!v || !m) continue;
      say++;
      const o = v / m * 100;
      if (o > 20.4 && v > 5000 && !oiv) l.push({ f, bir, m, v, o });
    }
    if (!say) return { atla: 'KDV’li alış fişi bulunamadı.' };
    if (!l.length) return null;
    const t = topla(l, x => Math.max(0, x.v - x.m * 0.2));
    return { sev: t > c.onem / 10 ? 3 : 2, baslik: `${l.length} alış fişinde indirilen KDV matrahın %20’sini aşıyor`, tutar: Math.round(t), yorum: `En yüksek oran ${yuzde(Math.max(...l.map(x => x.o)) / 100)}. KDV fazla indirilmiş ya da matrahın bir kısmı başka hesaba yazılmış olabilir.`, oneri: 'Faturaları açıp KDV satırını karşılaştırın.', dayanak: 'KDVK md. 29, 34',
      tablo: { bas: ['Fiş', 'Tarih', 'Matrah', 'KDV', 'Oran'], sag: [2, 3, 4], satir: sirala(l, x => x.v).slice(0, 30).map(x => [c.F[x.f].no, tarih(c.F[x.f].tarih), kurus(x.m), kurus(x.v), yuzde(x.o / 100)]) }, kanit: l.map(x => x.bir) };
  });

  kural(G.ver, 'Yurt dışı dijital hizmetlerde sorumlu KDV hesaplanmış mı', c => {
    const YD = [['Facebook', /FACEBK|FACEBOOK|\bMETA (PLATFORMS|IRELAND)|[İI]NSTAGRAM ADS/i], ['Google', /GOOGLE ?\*|GOOGLE (ADS|CLOUD|WORKSPACE|[İI]RELAND|PLAY|PAYMENT|ONE)/i], ['TikTok', /T[İI]KTOK/i], ['LinkedIn', /L[İI]NKED[İI]N/i], ['Amazon', /AMAZON WEB|\bAWS\b/i], ['Microsoft', /M[İI]CROSOFT [İI]RELAND|\bAZURE\b/i], ['Adobe', /\bADOBE\b/i], ['Canva', /\bCANVA\b/i], ['OpenAI', /OPENA[İI]/i], ['Anthropic', /ANTHROP[İI]C/i], ['Shopify', /SHOP[İI]FY/i], ['Mailchimp', /MA[İI]LCH[İI]MP/i], ['Zoom', /\bZOOM\.US|ZOOM V[İI]DEO/i], ['GitHub', /G[İI]THUB/i], ['Figma', /\bF[İI]GMA\b/i], ['Slack', /\bSLACK\b/i], ['Hetzner', /HETZNER/i], ['yurt dışı firma', /\b[İI]RELAND\b|\bDUBL[İI]N\b|LUXEMBOURG/i]], r = { test: x => YD.some(y => y[1].test(x)) }, ay = new Map(), var2 = [], yok = [];
    for (let i = 0; i < c.n; i++) {
      const a = c.ana[i];
      if (!(giderHesabi(a) || a === 689 || a === 631 || a === 632) || !c.borc[i] || c.ozel[i] || c.v.acik[i].length < 4 || !r.test(c.v.acik[i])) continue;
      let k = false;
      for (const j of c.fisSatir(c.fisIdx[i])) if (c.ana[j] === 191 || (c.ana[j] === 360 && /SORUMLU|TEVKIFAT|KDV ?2/.test(c.H[c.hesap[j]].fad))) k = true;
      (k ? var2 : yok).push(i);
      const y = ay.get(c.ay[i]) || ay.set(c.ay[i], [0, 0]).get(c.ay[i]);
      y[k ? 0 : 1] += c.borc[i];
    }
    if (!var2.length && !yok.length) return { atla: 'Yurt dışı dijital hizmet harcaması görülmedi.' };
    const t = topla(yok, i => c.borc[i]);
    if (t < 100000) return null;
    const kim = new Map(); for (const i of yok) { const k = YD.find(y => y[1].test(c.v.acik[i]))[0]; kim.set(k, (kim.get(k) || 0) + c.borc[i]); }
    const kimL = [...kim].sort((a, b) => b[1] - a[1]).map(x => x[0]).slice(0, 3), kartli = yok.filter(i => [...c.karsi(i)].some(a => a === 309)).length > yok.length / 2;
    const ad = [...ay].filter(x => x[1][1] > 0).sort((a, b) => a[0] - b[0]).map(x => c.aylar[x[0]].ad);
    return { sev: t > Math.max(c.onem / 2, 10000000) ? 3 : 2, baslik: `${tl(t)} yurt dışı reklam ve hizmet için sorumlu KDV hesaplanmamış`, tutar: Math.round(t * 0.2),
      yorum: `${listele(kimL)} için ${kartli ? 'şirket kartından' : 'bankadan'} yapılan ${yok.length} ödemede KDV2 kaydı yok (${ad.length === c.ayN && ad.length > 3 ? 'bütün aylar' : listele(ad, 6)}).` + (var2.length ? ` Aynı tür harcamanın ${var2.length} tanesinde ise hesaplanmış, yani uygulama ${c.dn.icK} değişmiş.` : '') + ` %20 üzerinden hesaplanması gereken KDV ${tl(Math.round(t * 0.2))}.`,
      oneri: 'Faturayı yurt dışındaki firma kesiyorsa eksik aylar için 2 No.lu KDV beyannamesini düzeltin; ödenen KDV aynı dönemin 1 No.lu beyannamesinde indirilebilir. Fatura Türkiye’deki bir şirketten geliyorsa sorumlu KDV gerekmez, faturayı isteyin. İnternet reklamında stopaj yükümlülüğünü de kontrol edin.', dayanak: 'KDVK md. 9/1, KVK md. 30, 476 sayılı Cumhurbaşkanı Kararı',
      tablo: { bas: ['Ay', 'KDV’si hesaplanan', 'KDV’si hesaplanmayan', 'Eksik KDV'], sag: [1, 2, 3], satir: [...ay].sort((a, b) => a[0] - b[0]).map(([m, y]) => [c.aylar[m].ad, kurus(y[0]), kurus(y[1]), kurus(Math.round(y[1] * 0.2))]) }, kanit: yok };
  });

  kural(G.ver, 'Her ayın KDV’si kapatılmış mı', c => {
    if (!c.H.some(x => x.ana === '391')) return { atla: 'Hesaplanan KDV hesabı yok.' };
    const g1 = c.gunluk(c.hesapListe(x => x.ana === '391')), g2 = c.gunluk(c.hesapListe(x => x.ana === '191')), l = [];
    for (let m = 0; m < c.ayN; m++) { const d = Math.min(c.son, c.aylar[m].son) - c.ilk, a = -g1[d], b = g2[d]; if (Math.abs(a) > Math.max(500000, c.onem / 10) || Math.abs(b) > Math.max(500000, c.onem / 10)) l.push({ m, a, b }); }
    if (!l.length) return null;
    const son = l.length === 1 && l[0].m === c.ayN - 1, x = l[l.length - 1];
    return { sev: son ? 1 : 2, baslik: son ? `${c.aylar[x.m].ad} KDV’si henüz kapatılmamış` : `${l.length} ayda KDV hesapları kapatılmamış`, tutar: Math.abs(x.a),
      yorum: son ? `Hesaplanan KDV ${tl(x.a)}, indirilecek KDV ${tl(x.b)}. Şu haliyle ödenecek KDV ${tl(Math.max(0, x.a - x.b))}.` : `Ay sonlarında 191 ve 391 hesapları sıfırlanmalı. ${listele(l.map(y => c.aylar[y.m].ad), 6)} aylarında açık kalmış.`,
      oneri: 'Ay sonu KDV tahakkuk fişini kesin ve beyannameyle karşılaştırın.', dayanak: 'KDVK md. 29, 41',
      tablo: { bas: ['Ay sonu', '391 bakiyesi', '191 bakiyesi'], sag: [1, 2], satir: l.map(y => [c.aylar[y.m].ad, kurus(y.a), kurus(y.b)]) }, kanit: [] };
  });

  function geciciHesap(c) {
    if (!c.yil || !c.tamYilBasi) return null;
    const r = [], kk = c.H.filter(x => +x.ana >= 600 && +x.ana < 690 && /KANUNEN KABUL|KKEG|OZEL ILETISIM|6802/.test(x.fad));
    for (let q = 0; q < 4; q++) {
      const s = q * 3 + 2;
      if (s >= c.ayN || !c.ayBitti(s)) break;
      if (!c.maliyetGun.some(g => { const m = tarihNesne(g).getUTCMonth(); return m >= q * 3 && m <= s; }) && c.H.some(x => +x.ana >= 700)) break;
      let kar = 0, kkeg = 0, kay = 0;
      for (let i = 0; i < c.n; i++) { const a = c.ana[i]; if (a >= 600 && a < 690 && c.ay[i] <= s && !c.F[c.fisIdx[i]].kapanis) kar += c.alacak[i] - c.borc[i]; }
      for (const x of kk) for (const i of c.satirlar(x.i)) if (c.ay[i] <= s) kkeg += c.borc[i] - c.alacak[i];
      for (const x of c.H) if (x.ana === '193' && /GECICI/.test(x.fad)) for (const i of c.satirlar(x.i)) { if (c.acilis[i] || !c.borc[i]) continue; const d = c.T[i], son = c.aylar[s].son; if (d <= son + 50 && !(d > c.aylar[s].son - 5 && false)) kay += c.borc[i]; }
      r.push({ q, kar, kkeg, vergi: Math.max(0, Math.round((kar + kkeg) * c.oran / 100)), kay });
    }
    return r;
  }

  kural(G.ver, 'Geçici vergi defterdeki kârla tutuyor mu', c => {
    const r = geciciHesap(c);
    if (!r || !r.length) return { atla: 'Yıl başından başlayan ve dönem maliyeti kapatılmış bir defter gerekiyor.' };
    const beyan = q => gunNo(c.yil + (q === 3 ? 1 : 0), [5, 8, 11, 2][q], 17);
    while (r.length && beyan(r[r.length - 1].q) > c.son && r[r.length - 1].kay <= (r.length > 1 ? r[r.length - 2].kay : 0) + 100) r.pop();
    if (!r.length) return { atla: 'Geçici vergi beyan tarihi henüz gelmemiş.' };
    if (!r.some(x => x.kay)) return r[r.length - 1].vergi > c.onem ? { sev: 2, baslik: 'Kâr var ama geçici vergi kaydı yok', tutar: r[r.length - 1].vergi, yorum: `${r[r.length - 1].q + 1}. dönem sonuna kadar defterde ${tl(r[r.length - 1].kar)} kâr var; buna göre ${tl(r[r.length - 1].vergi)} geçici vergi çıkıyor, ama 193 hesapta kaydı yok. Beyan tarihi ${tarih(beyan(r[r.length - 1].q))} günü geçmiş.`, oneri: 'Geçici vergi beyannamesi verildi mi bakın. Verildiyse tahakkuku deftere işleyin; geçmiş yıl zararı ya da istisna varsa bunu gösteren notu dosyaya koyun.', dayanak: 'KVK md. 32/2', kanit: [] } : null;
    const f = r.filter(x => Math.abs(x.vergi - x.kay) > Math.max(100000, x.vergi * 0.01)), son = r[r.length - 1];
    const tablo = { bas: ['Dönem (birikimli)', 'Ticari kâr', 'KKEG', 'Olması gereken', 'Kayıtlı'], sag: [1, 2, 3, 4], satir: r.map(x => [(x.q + 1) + '. dönem', kurus(x.kar), kurus(x.kkeg), kurus(x.vergi), kurus(x.kay)]) };
    if (!f.length) return { temiz: `${r.length} dönemin geçici vergisi defterdeki kârdan yeniden hesaplandı, kayıtla tutuyor (${kurus(son.vergi)} TL).`, tablo };
    const e = f.reduce((a, b) => Math.abs(b.vergi - b.kay) > Math.abs(a.vergi - a.kay) ? b : a), kapandi = !f.includes(son);
    return { sev: kapandi ? 1 : 2, baslik: `Geçici vergi ${listele(f.map(x => (x.q + 1) + '.'))} dönemde defterdeki kârla tutmuyor`, tutar: Math.abs(e.vergi - e.kay), yorum: `${e.q + 1}. dönem sonuna kadar kâr ve KKEG üzerinden ${tl(e.vergi)} çıkıyor, kayıtlı tutar ${tl(e.kay)}; fark ${tl(Math.abs(e.vergi - e.kay))}.` + (kapandi ? ` ${son.q + 1}. dönemde hesap yeniden tutuyor, yani fark sonradan kapanmış. Beyandan sonra o döneme kayıt girilmiş olabilir.` : ''), oneri: 'Fark geçmiş yıl zararı, istisna ya da beyanname sonrası yapılan kayıttan gelebilir. Beyannameyle karşılaştırın, gerekirse düzeltme verin.', dayanak: 'KVK md. 32/2, GVK mük. md. 120', tablo, kanit: c.H.filter(x => x.ana === '193').flatMap(x => [...c.satirlar(x.i)]).slice(0, 40) };
  });

  kural(G.gid, 'Belgesiz gider tahakkuku var mı', c => {
    const l = [];
    for (const x of c.H) if (['381', '481', '379', '479'].includes(x.ana)) for (const i of c.satirlar(x.i)) if (c.alacak[i] > 0 && !c.ozel[i] && [...c.karsi(i)].some(a => a >= 600)) l.push(i);
    const acik = topla(c.H.filter(x => ['381', '481'].includes(x.ana)), x => Math.max(0, -x.bakiye));
    if (!l.length) return null;
    const t = topla(l, i => c.alacak[i]), yuv = l.filter(i => c.alacak[i] % 1000000 === 0), am = l.filter(i => /AMORT/.test(katla(c.v.acik[i]))), ki = l.filter(i => /KIRA/.test(katla(c.v.acik[i])));
    return { sev: t > c.onem ? 3 : 2, baslik: `${tl(t)} gider, faturasız tahakkuk olarak yazılmış`, tutar: t,
      yorum: `${l.length} fişte gider doğrudan 381 Gider Tahakkukları hesabına karşı yazılmış.` + (yuv.length ? ` ${yuv.length} tanesi yuvarlak tutar (${listele(yuv.map(i => tl(c.alacak[i])))}).` : '') + (am.length ? ` Amortisman için ${tl(topla(am, i => c.alacak[i]))} bu yolla ayrılmış; doğru karşı hesap 257 ya da 268 olmalıydı.` : '') + (ki.length ? ` Kira için ${tl(topla(ki, i => c.alacak[i]))} yazılmış ama stopaj ya da fatura görünmüyor.` : '') + ` Bu giderler olmasaydı geçici vergi matrahı ${tl(t)} daha yüksek çıkardı; vergi etkisi ${tl(Math.round(t * c.oran / 100))}.`,
      oneri: `${ki.length || am.length ? listele([...(ki.length ? ['kira için sözleşme ile fatura ya da stopaj beyanını'] : []), ...(am.length ? ['amortisman için kıymet listesini'] : [])]).replace(/^./, h => h.toLocaleUpperCase('tr')) : 'Bu giderlerin faturasını, sözleşmesini ya da hesap dökümünü'} dosyaya koyun. Dayanağı olmayan tutarı beyannamede KKEG olarak dikkate alın.`, dayanak: 'VUK md. 227, 313-320, GVK md. 94/5',
      kanit: l.flatMap(i => [...c.fisSatir(c.fisIdx[i])]) };
  });

  kural(G.gid, 'Amortisman doğru ayrılmış mı', c => {
    const kiy = c.H.filter(x => (['253', '254', '255', '256', '260', '263', '264', '267', '252'].includes(x.ana)) && x.bakiye > 0);
    if (!kiy.length || topla(kiy, x => x.bakiye) < 1000000) return { atla: 'Defterde amortismana tabi kıymet yok.' };
    const t = topla(kiy, x => x.bakiye), ayr = topla(c.H.filter(x => x.ana === '257' || x.ana === '268'), x => x.alacak + Math.min(0, x.devir)), gid = c.H.filter(x => +x.ana >= 630 && /AMORT|ITFA/.test(x.fad)), g = topla(gid, x => x.borc);
    if (ayr > 100) return null;
    if (!c.donemSonu && !g) return { atla: 'Defter yıl sonuna gelmemiş; amortisman yıl sonunda ayrılabilir.' };
    const yeni = topla(kiy, x => x.borc - Math.max(0, x.devir)), onc = -topla(c.H.filter(x => x.ana === '257' || x.ana === '268'), x => Math.min(0, x.devir));
    return { sev: 2, baslik: `${tl(t)} duran varlığa bu ${c.tamYil ? 'yıl' : 'dönem'} birikmiş amortisman (257/268) yazılmamış`, tutar: t,
      yorum: `${yeni > 0 ? c.dn.ic + ' ' + tl(yeni) + ' yeni kıymet alınmış.' : 'Kıymetler önceki yıllardan geliyor.'}` + (g ? ` Gider tarafında ${tl(g)} amortisman yazılmış ama birikmiş amortisman hesaplarına gitmemiş${onc > 100 ? `; orada yalnızca açılıştan gelen ${tl(onc)} duruyor` : ''}. Bilançoda kıymetler olduğundan yüksek görünüyor. Yazılan tutar toplam kıymetin ${yuzde(g / t, 0)} kadarı; kıymet listesiyle kontrol edilmeli.` : ' Gider tarafında da amortisman kaydı yok.' + (onc > 100 ? ` Birikmiş amortisman olarak yalnızca açılıştan gelen ${tl(onc)} var.` : '') + ' Yılında ayrılmayan amortisman sonraki yıl gider yazılamaz.'),
      oneri: 'Kıymet bazında amortisman tablosunu hazırlayın (alış tarihi, faydalı ömür, yöntem). Karşı hesabı 257 ve 268 olarak düzeltin. Kira ile kullanılan yere yapılan özel maliyeti kira süresine bölün.', dayanak: 'VUK md. 313-320, md. 327',
      tablo: { bas: ['Ana hesap', 'Kıymet tutarı', 'Yıl içinde alınan'], sag: [1, 2], satir: [...new Set(kiy.map(x => x.ana))].map(a => { const k = kiy.filter(x => x.ana === a); return [a + ' ' + (ANA_AD[a] || ''), kurus(topla(k, x => x.bakiye)), kurus(topla(k, x => x.borc - Math.max(0, x.devir)))]; }) }, kanit: [...gid.flatMap(x => [...c.satirlar(x.i)]), ...c.H.filter(x => x.ana === '257' || x.ana === '268').flatMap(x => [...c.satirlar(x.i)])].slice(0, 40) };
  });

  kural(G.gid, 'Doğrudan gider yazılan büyük bakım ve demirbaş var mı', c => {
    const had = c.haddi(), l = [];
    for (const x of c.H) if (+x.ana >= 600 && +x.ana < 800) { const dem = /DEMIRBAS|MOBILYA|CIHAZ/.test(x.fad), bak = /BAKIM|ONARIM|TADILAT|TAMIR/.test(x.fad); if (!dem && !bak) continue; for (const i of c.satirlar(x.i)) if (!c.ozel[i] && c.borc[i] > (dem ? had : Math.max(had * 8, c.onem / 3)) && !/last[iİ]k|ya[gğ] de[gğ][iİ][sş]|per[iİ]yod[iİ]k/i.test(c.v.acik[i])) l.push(i); }
    if (!l.length) return null;
    const t = topla(l, i => c.borc[i]), u = sirala(l, i => c.borc[i]);
    return { sev: t > c.onem ? 2 : 1, baslik: `${tl(t)} bakım ve demirbaş harcaması doğrudan gider yazılmış`, tutar: t,
      yorum: `${u.length} kayıt var; en büyüğü ${tl(c.borc[u[0]])} (${kisaAd(sade(c.v.acik[u[0]]))}). ${c.yil || ''} yılında ${tl(had)} üzerindeki demirbaş doğrudan gider yazılamaz. Kıymetin ömrünü uzatan ya da değerini artıran bakım da maliyete eklenir.`,
      oneri: 'Faturaların içeriğine bakın. Yenileme ya da ilave ise 255 veya 264 hesaba alıp amortisman ayırın.', dayanak: 'VUK md. 272, 313', kanit: u };
  });

  kural(G.gid, 'Kanunen kabul edilmeyen giderler', c => {
    const h = c.H.filter(x => +x.ana >= 600 && /KANUNEN KABUL|KKEG|OZEL ILETISIM|6802/.test(x.fad));
    const t = topla(h, x => x.borc - x.alacak);
    if (t <= 0) return null;
    const m = new Map();
    for (const x of h) for (const i of c.satirlar(x.i)) if (c.borc[i]) { const g = sade(c.v.acik[i]).replace(/\d+/g, ' ').replace(/[^\p{L} ]/gu, ' ').replace(/\s+/g, ' ').trim().split(' ').slice(0, 3).join(' ') || 'Diğer', k = katla(g); const y = m.get(k) || { t: 0, n: 0, g }; y.t += c.borc[i]; y.n++; m.set(k, y); }
    const u = [...m].sort((a, b) => b[1].t - a[1].t), kart = h.flatMap(x => [...c.satirlar(x.i)]).filter(i => c.borc[i] && [...c.karsi(i)].some(a => a === 309 || a === 300));
    return { sev: 1, baslik: `${tl(t)} gider vergi matrahına eklenecek`, tutar: t,
      yorum: `Kanunen kabul edilmeyen gider olarak ${sayi(topla(h, x => x.adet))} kayıt var${u[0] && u[0][1].t > t * 0.2 ? `, en büyük grup “${u[0][1].g}” (${tl(u[0][1].t)})` : ''}. Matraha eklenince ${tl(Math.round(t * c.oran / 100))} vergi doğurur.`,
      oneri: kart.length > 5 ? `Bunların ${sayi(kart.length)} tanesi şirket kartından yapılmış harcama (${tl(topla(kart, i => c.borc[i]))}). Faturası bulunanlar gidere ya da maliyete alınabilir; listeyi müşteriyle geçin.` : 'Listeyi müşteriyle geçin, belgesi sonradan bulunan harcama gidere alınabilir.', dayanak: 'KVK md. 11, GVK md. 41',
      tablo: { bas: ['Açıklama', 'Kayıt', 'Toplam'], sag: [1, 2], satir: u.slice(0, 20).map(([, y]) => [y.g, String(y.n), kurus(y.t)]) }, kanit: sirala(h.flatMap(x => [...c.satirlar(x.i)]), i => c.borc[i]).slice(0, 80) };
  });

  kural(G.gid, 'Matraha eklenecek kalem normal gidere yazılmış mı', c => {
    const r = /HAYAT.{0,30}POLICE|POLICE.{0,30}HAYAT|HAYAT SIGORTA|FERDI KAZA|TRAFIK CEZA|IDARI PARA|USULSUZLUK|VERGI ZIYA|GECIKME ZAMM|PISMANLIK ZAMM|\bMTV\b|MOTORLU TASIT|BAGIS|\bCEZA(SI|LARI)?\b|OZEL ILETISIM V/, l = [];
    for (const x of c.H) { const a = +x.ana; if (!(giderHesabi(a) || (a >= 653 && a <= 660)) || /KANUNEN KABUL|KKEG|6802|OZEL ILETISIM/.test(x.fad)) continue; for (const i of c.satirlar(x.i)) if (c.borc[i] && !c.ozel[i] && (r.test(katla(c.v.acik[i])) || /\bMTV\b|\bCEZA|BAGIS/.test(x.fad))) l.push(i); }
    const t = topla(l, i => c.borc[i]);
    if (t < 50000) return null;
    const u = sirala(l, i => c.borc[i]);
    return { sev: t > c.onem ? 2 : 1, baslik: `${tl(t)} gider, KKEG olması gerekirken normal gidere yazılmış olabilir`, tutar: t,
      yorum: `Ceza, gecikme zammı, bağış ya da şahsi sigorta gibi ${l.length} kayıt indirilebilir gider hesabında duruyor. En büyüğü ${tl(c.borc[u[0]])} (${kisaAd(sade(c.v.acik[u[0]]))}).`,
      oneri: 'Hayat ve ferdi kaza poliçesi ortak ya da yakını adınaysa KKEG yazın, çalışan adınaysa ücretle ilişkilendirin. Ceza ve gecikme zamlarını 689 hesaba alın.', dayanak: 'KVK md. 11, GVK md. 40, 41', kanit: u };
  });

  kural(G.gid, 'POS komisyon oranı yükselmiş mi', c => {
    const k = new Float64Array(c.ayN), p = new Float64Array(c.ayN);
    for (let i = 0; i < c.n; i++) {
      if (c.ozel[i]) continue;
      const a = c.ana[i], f = c.H[c.hesap[i]].fad;
      if ((a === 653 || a === 659 || a === 780 || a === 760) && /POS|KOMISYON/.test(f) && !/MASRAF VE KOM/.test(f)) k[c.ay[i]] += c.borc[i] - c.alacak[i];
      if ((a === 108 || (a === 102 && /\bPOS\b/.test(f))) && c.borc[i]) for (const j of c.fisSatir(c.fisIdx[i])) if (c.ana[j] === 600) { p[c.ay[i]] += c.borc[i]; break; }
    }
    const l = c.aylar.map((_, m) => m).filter(m => c.ayBitti(m) && p[m] > 0 && k[m] > 0);
    if (l.length < 6) return { atla: 'Komisyon oranını ölçmek için en az 6 tam ay gerekiyor.' };
    if (c.gunSatis.slice(c.aylar[l[l.length - 1]].son - c.ilk - 4, c.aylar[l[l.length - 1]].son - c.ilk + 1).every(x => !x)) l.pop();
    const or = m => topla(m, x => k[x]) / topla(m, x => p[x]), b = l.slice(0, 3), s = l.slice(-3), o1 = or(b), o2 = or(s), en = Math.min(...l.map(m => k[m] / p[m]));
    if (o2 - o1 < 0.003) return null;
    const f = topla(l, m => Math.max(0, k[m] - p[m] * o1));
    if (f < 1000000) return null;
    return { sev: f > c.onem / 2 ? 2 : 1, baslik: `POS komisyon oranı ${yuzde(o1, 2)} iken ${yuzde(o2, 2)} olmuş`, tutar: Math.round(f),
      yorum: `Defterin ilk üç ayında kart satışının ${yuzde(o1, 2)} kadarı komisyona giderken son üç tam ayda ${yuzde(o2, 2)} gidiyor. İlk oran sürseydi ${c.dn.icK} ${tl(f)} daha az komisyon ödenirdi.`,
      oneri: 'Bankalardan güncel oran teklifi alın, taksitli ve ertesi gün ödemeli işlemlerin payına bakın. Oranı düşük bankanın POS’unu öne alın.',
      tablo: { bas: ['Ay', 'Kart satışı', 'Komisyon', 'Oran'], sag: [1, 2, 3], satir: l.map(m => [c.aylar[m].ad, kurus(p[m]), kurus(k[m]), yuzde(k[m] / p[m], 2)]) }, kanit: [] };
  });

  kural(G.gid, 'Düzenli giderlerde eksik ay var mı', c => {
    if (c.ayN < 6) return { atla: 'Kalıp çıkarmak için en az 6 ay gerekiyor.' };
    const l = [], sonAy = c.ayBitti(c.ayN - 1) ? c.ayN : c.ayN - 1;
    for (const x of c.H) {
      const a = +x.ana;
      if (!(giderHesabi(a) || a === 335 || a === 361 || a === 653)) continue;
      const m = new Float64Array(c.ayN);
      for (const i of c.satirlar(x.i)) if (!c.ozel[i]) m[c.ay[i]] += a < 400 ? c.alacak[i] : c.borc[i];
      const v = []; for (let k = 0; k < sonAy; k++) if (m[k] > 0) v.push(k);
      if (v.length < 5) continue;
      const bas = v[0], uz = sonAy - bas;
      if (v.length / uz < 0.7) continue;
      const md = medyan(v.map(k => m[k]));
      if (md < 100000) continue;
      const ek = []; for (let k = bas; k < sonAy; k++) if (m[k] < md * 0.1) ek.push(k);
      if (ek.length) l.push({ x, ek, md });
    }
    const prs = y => /UCRET|MAAS|SGK|SGDP|SIGORTA|ISSIZLIK|HUZUR|IKRAMIYE|BORDRO/.test(y.x.fad), sonM = sonAy - 1;
    const pg = l.filter(y => +y.x.ana !== 335 && +y.x.ana !== 361 && prs(y)), pAy = new Set(pg.flatMap(y => y.ek));
    for (let i = l.length - 1; i >= 0; i--) if ((+l[i].x.ana === 335 || +l[i].x.ana === 361) && l[i].ek.every(k => pAy.has(k))) l.splice(i, 1);
    if (!l.length) return null;
    l.sort((a, b) => b.md * b.ek.length - a.md * a.ek.length);
    const t = topla(l, y => y.md * y.ek.length), br = l.filter(y => prs(y) && y.ek.length === 1 && y.ek[0] === sonM), dg = l.filter(y => !br.includes(y)), A = c.aylar[sonM].ad;
    const bord = br.length > 1, D = bord ? dg : l;
    return { sev: t > c.onem ? 2 : 1, baslik: bord ? `${A} bordrosu işlenmemiş` + (dg.length ? `, ${dg.length} giderde de boş ay var` : '') : `${l.length} düzenli giderde kaydı olmayan ay var`, tutar: Math.round(t),
      yorum: (bord ? `Önceki aylarda ücret, SGK payı ve benzeri ${br.length} personel gideri düzenli yazılmış, ${A} ayında hiçbiri yok. Diğer aylara bakılırsa eksik kalan tutar ${tl(topla(br, y => y.md))} dolayında.` : '') + (D.length ? `${bord ? ' Ayrıca ' : ''}${D.slice(0, 2).map(y => `${kisaAd(y.x.ad)} hesabı ${listele(y.ek.map(k => c.aylar[k].ad), 4)}`).join(', ')} ${topla(D.slice(0, 2), y => y.ek.length) > 1 ? 'aylarında' : 'ayında'} boş kalmış.` + (bord ? '' : ` Diğer aylara bakılırsa eksik kalan toplam ${tl(t)} dolayında.`) : ''),
      oneri: (bord ? `${A} bordrosunu ve SGK tahakkukunu deftere işleyin; bunlar girmeden dönemin gideri eksik kalır.` : '') + (D.length ? (bord ? ' ' : '') + 'Faturası gelmemiş mi, başka hesaba mı yazılmış, yoksa kayıt mı unutulmuş bakın.' : ''),
      tablo: { bas: ['Hesap', 'Boş ay', 'Aylık olağan tutar'], sag: [2], satir: l.slice(0, 30).map(y => [y.x.kod + ' ' + kisaAd(y.x.ad), listele(y.ek.map(k => c.aylar[k].ad), 6), kurus(y.md)]) }, kanit: [] };
  });

  kural(G.kal, 'Aynı belge iki kez kaydedilmiş mi', c => {
    const m = new Map(), r = /\b([A-Z0-9]{3}20\d{2}\d{9})\b/;
    for (let i = 0; i < c.n; i++) {
      const a = c.ana[i];
      if (c.ozel[i] || (a !== 320 && a !== 329 && a !== 600 && a !== 120)) continue;
      const x = r.exec(c.v.acik[i]);
      if (!x) continue;
      const yon = c.borc[i] > 0 ? 'B' : 'A', k = c.hesap[i] + '|' + yon + '|' + x[1];
      const y = m.get(k);
      if (y) { if (!y.f.has(c.fisIdx[i])) { y.f.add(c.fisIdx[i]); y.l.push(i); } } else m.set(k, { f: new Set([c.fisIdx[i]]), l: [i], no: x[1] });
    }
    if (!m.size) return { atla: 'Açıklamalarda e-fatura numarası bulunamadı.' };
    const l = [...m.values()].filter(y => y.f.size > 1);
    if (!l.length) return { temiz: `${sayi(m.size)} belge numarası tarandı, iki fişe girilmiş belge yok.` };
    const t = topla(l, y => Math.abs(c.net(y.l[1])));
    return { sev: 3, baslik: `${l.length} belge iki ayrı fişe girilmiş`, tutar: t, yorum: `Aynı fatura numarası aynı hesapta birden fazla fişte geçiyor. İlki ${l[0].no}.`, oneri: 'Fişleri karşılaştırıp mükerrer olanı silin; KDV indirimi de iki kez alınmış olabilir.', dayanak: 'KDVK md. 29, 34',
      tablo: { bas: ['Belge no', 'Hesap', 'Fişler', 'Tutar'], sag: [3], satir: l.slice(0, 40).map(y => [y.no, kisaAd(c.H[c.hesap[y.l[0]]].ad), y.l.map(i => c.v.fis[i]).join(', '), kurus(Math.abs(c.net(y.l[0])))]) }, kanit: l.flatMap(y => y.l) };
  });

  kural(G.kal, 'Aynı gün, aynı hesaba, aynı tutar', c => {
    const m = new Map(), alt = Math.max(100000, c.onem / 40);
    for (let i = 0; i < c.n; i++) {
      const a = c.ana[i];
      if (c.ozel[i] || !(a === 320 || a === 329 || a === 331 || a === 689 || (a >= 700 && a < 800))) continue;
      const t = Math.abs(c.net(i));
      if (t < alt) continue;
      const k = c.hesap[i] + '|' + c.T[i] + '|' + c.net(i);
      (m.get(k) || m.set(k, []).get(k)).push(i);
    }
    const l = [...m.values()].filter(x => x.length > 1);
    if (!l.length) return null;
    l.sort((a, b) => Math.abs(c.net(b[0])) * (b.length - 1) - Math.abs(c.net(a[0])) * (a.length - 1));
    const t = topla(l, x => Math.abs(c.net(x[0])) * (x.length - 1));
    return { sev: 1, baslik: `${l.length} yerde aynı gün aynı tutar tekrar ediyor`, tutar: t, yorum: `Çift kayıt olabilir, bölünmüş ödeme ya da ayrı faturalar da olabilir. En büyüğü ${tarih(c.T[l[0][0]])}, ${kisaAd(c.H[c.hesap[l[0][0]]].ad)}: ${l[0].length} kez ${tl(Math.abs(c.net(l[0][0])))}.`, oneri: 'Dekont ve belge numaralarına bakarak gerçekten ayrı işlem olduklarını doğrulayın.',
      tablo: { bas: ['Tarih', 'Hesap', 'Tekrar', 'Tutar'], sag: [2, 3], satir: l.slice(0, 40).map(x => [tarih(c.T[x[0]]), kisaAd(c.H[c.hesap[x[0]]].ad), x.length + ' kez', kurus(Math.abs(c.net(x[0])))]) }, kanit: l.flat() };
  });

  kural(G.kal, 'Satış belgelerinde numara atlaması var mı', c => {
    const m = new Map(), r = /\b([A-Z0-9]{3})(20\d{2})(\d{9})\b/;
    for (let i = 0; i < c.n; i++) {
      if (c.ana[i] !== 600 && c.ana[i] !== 601) continue;
      const x = r.exec(c.v.acik[i]);
      if (!x) continue;
      const k = x[1] + x[2], y = m.get(k) || m.set(k, new Set()).get(k);
      y.add(+x[3]);
    }
    if (!m.size) return { atla: 'Satış açıklamalarında belge numarası yok.' };
    const l = [];
    let top = 0;
    for (const [k, s] of m) { top += s.size; if (s.size < 20) continue; const a = [...s].sort((x, y) => x - y); let t = 0; const ar = []; for (let i = 1; i < a.length; i++) if (a[i] - a[i - 1] > 1) { t += a[i] - a[i - 1] - 1; ar.push([a[i - 1] + 1, a[i] - 1]); } if (t) l.push({ k, t, ar, n: a.length }); }
    if (!l.length) return { temiz: `${sayi(top)} satış belgesinin ${m.size} serisi sırayla kontrol edildi, atlanan numara yok.` };
    const t = topla(l, y => y.t);
    return { sev: t > 50 ? 3 : 2, baslik: `Satış belgelerinde ${sayi(t)} numara eksik`, tutar: Math.round(t * c.satis / top), yorum: `${listele(l.map(y => y.k))} serisinde arada kaydı olmayan belgeler var. Kayda alınmamış satış ya da iptal edilmiş belge olabilir. Ortalama belge tutarına göre karşılığı ${tl(Math.round(t * c.satis / top))} dolayında.`, oneri: 'Eksik numaraları GİB portalındaki belge listesiyle karşılaştırın.', dayanak: 'VUK md. 219, 227',
      tablo: { bas: ['Seri', 'Kayıtlı', 'Eksik', 'İlk eksik aralık'], sag: [1, 2], satir: l.map(y => [y.k, sayi(y.n), sayi(y.t), y.ar[0].join(' – ')]) }, kanit: [] };
  });

  kural(G.kal, 'Satış kaydı olmayan gün var mı', c => {
    if (c.profil && c.profil.tip !== 'perakende') {
      const sn = c.profil.alan.satis;
      if (!sn || c.satis <= 0) return { atla: 'Bu firmada satış her gün kesilmiyor.' };
      const gn = []; c.gunSatis.forEach((x, d) => { if (x > 0) gn.push(d); });
      let mx = 0; for (let k = 1; k < gn.length; k++) mx = Math.max(mx, gn[k] - gn[k - 1]);
      const b = c.son - sn;
      if (gn.length < 10 || b <= Math.max(12, mx * 1.3)) return { atla: 'Bu firmada satış her gün kesilmiyor.' };
      return { sev: 2, baslik: `Satış faturaları ${tarih(sn)} tarihinde kalmış`, tutar: Math.round(c.satis / (sn - c.ilk + 1) * b), yorum: `Defter ${tarih(c.son)} gününe kadar sürüyor ama son satış ${tarih(sn)} tarihli. Bu firmada iki satış arasında en çok ${mx} gün geçmiş, şimdi ${b} gün olmuş. Son kısım henüz işlenmemiş ya da dönem kesilmemiş olabilir.`, oneri: 'e-Fatura portalından sonraki tarihli satışları kontrol edip deftere işleyin.', dayanak: 'VUK md. 219, 231/5', kanit: [] };
    }
    const g = c.gunSatis, dolu = [...g].filter(x => x > 0).length;
    if (dolu < g.length * 0.75 || dolu < 40) return { atla: 'Bu işletmede satış her gün kaydedilmiyor.' };
    const bos = []; for (let d = 0; d < g.length; d++) if (g[d] <= 0) bos.push(d);
    if (!bos.length) return null;
    let kuy = 0;
    while (kuy < bos.length && bos[bos.length - 1 - kuy] === g.length - 1 - kuy) kuy++;
    const ara = bos.slice(0, bos.length - kuy), son30 = [...g].slice(0, g.length - kuy).slice(-28).filter(x => x > 0), md = medyan(son30);
    let tah = 0;
    const kb = c.ilk + g.length - kuy;
    if (kuy) for (const x of c.H) if (x.ana === '108' || /\bPOS\b/.test(x.fad)) for (const i of c.satirlar(x.i)) if (c.T[i] >= kb && c.alacak[i] && [...c.karsi(i)].includes(102)) tah += c.alacak[i];
    return { sev: kuy >= 3 || ara.length > 5 ? 3 : 1, baslik: kuy ? `Son ${kuy} günün satışı kaydedilmemiş` + (ara.length ? `, arada ${ara.length} boş gün daha var` : '') : `${ara.length} günün satışı kaydedilmemiş`, tutar: Math.round(bos.length * md),
      yorum: (kuy ? `Son satış kaydı ${tarih(kb - 1)} tarihli, defter ${tarih(c.son)} gününe kadar sürüyor.` + (tah ? ` Aynı günlerde bankaya POS’tan ${tl(tah)} girmiş, yani satış devam etmiş.` : '') : `Boş günler: ${listele(ara.map(d => tarih(c.ilk + d)), 6)}.`) + ` Son haftalarda sıradan bir günün satışı ${tl(md)} dolayında.`,
      oneri: 'Eksik günlerin Z raporu ve e-arşiv belgelerini aktarın. Bu günler girilmeden dönemin kârı ve KDV’si doğru çıkmaz.', dayanak: 'VUK md. 219', kanit: [] };
  });

  kural(G.kal, 'Alışılmadık hesap eşleşmesi', c => {
    const im = new Map(), fi = new Array(c.F.length);
    for (let f = 0; f < c.F.length; f++) {
      const k = c.F[f];
      if (k.acilis || k.kapanis || k.yansitma) continue;
      const b = new Set(), a = new Set();
      for (const i of c.fisSatir(f)) (c.net(i) >= 0 ? b : a).add(c.ana[i]);
      for (const x of b) for (const y of a) { if (x === y) continue; const s = x * 1000 + y; im.set(s, (im.get(s) || 0) + 1); }
      fi[f] = [b, a];
    }
    const olagan = new Set(['770', '760', '740', '730', '689', '653', '780', '659', '320', '329', '331', '335', '336', '360', '361', '368', '309', '300', '303', '159', '195', '196']);
    const l = [];
    for (let f = 0; f < c.F.length; f++) {
      if (!fi[f] || c.F[f].borc < c.onem / 2) continue;
      const [b, a] = fi[f];
      if (b.size > 1 && a.size > 1) continue;
      const pay = new Map();
      for (const i of c.fisSatir(f)) pay.set(c.ana[i], (pay.get(c.ana[i]) || 0) + Math.abs(c.net(i)));
      let en = 1e9, ex = 0, et = 0;
      for (const x of b) for (const y of a) { if (x === y) continue; const s = x * 1000 + y, n = im.get(s) || 1e9, t = Math.min(pay.get(x), pay.get(y)); if (t >= c.onem / 2 && (n < en || (n === en && t > et))) { en = n; ex = s; et = t; } }
      if (en > 2) continue;
      const x = Math.floor(ex / 1000), y = ex % 1000, bas = z => z >= 100 && z < 110, dv = z => z >= 250 && z < 270;
      if ((dv(x) && y === 320) || (dv(x) && dv(y)) || (bas(x) && bas(y)) || (y === 102 && olagan.has(String(x))) || (x === 102 && [120, 320, 331, 300, 340].includes(y)) || x === 370 || y === 370 || x === 371 || y === 371 || x === 590 || y === 570 || x === 193 || (x >= 150 && x < 158 && y === 320) || (x >= 700 && y >= 150 && y < 158) || y === 257 || y === 268 || (x === 320 && y === 159) || (x === 340 && y === 120) || (x === 159 && y === 320) || (x >= 170 && x < 180) || y >= 700 || (x >= 620 && x < 690 && y < 160) || x === 295 || y === 295 || (x === 102 && y === 600) || x === 690 || y === 690) continue;
      l.push({ f, en, x, y, t: et });
    }
    if (!l.length) return null;
    const u = sirala(l, z => z.t);
    return { sev: 2, baslik: `${u.length} büyük kayıt bu defterin alışkanlığına uymuyor`, tutar: topla(u, z => z.t),
      yorum: `Program ${sayi(c.F.length)} fişte hangi hesabın hangisiyle çalıştığını öğrendi. Bu kayıtların hesap eşleşmesi ${c.dn.butun} en fazla iki kez görülmüş. En büyüğü ${tarih(c.F[u[0].f].tarih)}: ${u[0].x} borç, ${u[0].y} alacak, ${tl(u[0].t)}.`,
      oneri: 'Her birinin dayanak belgesini görün. Doğruysa “Açıklaması var” olarak işaretleyip notunu yazın; rapora öyle geçer.',
      tablo: { bas: ['Fiş', 'Tarih', 'Borç hesabı', 'Alacak hesabı', 'Tutar'], sag: [4], satir: u.slice(0, 30).map(z => [c.F[z.f].no, tarih(c.F[z.f].tarih), z.x + ' ' + (ANA_AD[z.x] || ''), z.y + ' ' + (ANA_AD[z.y] || ''), kurus(z.t)]) }, kanit: u.slice(0, 40).flatMap(z => [...c.fisSatir(z.f)]) };
  });

  kural(G.kal, 'Hesabın olağan tutarının çok üzerinde kayıt', c => {
    const l = [];
    for (const x of c.H) {
      const a = +x.ana;
      if (a === 102 || a === 108 || a === 100 || a === 600 || a === 391 || a === 191 || a === 190 || a === 371 || a === 193) continue;
      for (const yon of [0, 1]) {
        const s = [...c.satirlar(x.i)].filter(i => !c.ozel[i] && (yon ? c.alacak[i] > 0 : c.borc[i] > 0) && !(yon && a >= 150 && a < 158) && !(a === 740 || a === 710 ? [...c.karsi(i)].some(k => k >= 150 && k < 158) : false));
        if (s.length < 15) continue;
        const lg = s.map(i => Math.log(yon ? c.alacak[i] : c.borc[i])), md = medyan(lg), mad = Math.max(0.25, medyan(lg.map(z => Math.abs(z - md))) * 1.4826);
        s.forEach((i, j) => { const z = (lg[j] - md) / mad, t = Math.exp(lg[j]); if (z > 3.5 && t > c.onem / 2 && Math.exp(lg[j] - md) >= 5) l.push({ i, z, kat: Math.exp(lg[j] - md), t, x }); });
      }
    }
    const ad3 = i => katla(sade(c.v.acik[i])).replace(/[^A-Z ]/g, ' ').replace(/\s+/g, ' ').trim().split(' ').slice(0, 2).join(' ');
    for (let j = l.length - 1; j >= 0; j--) if (l.some((y, q) => q !== j && y.x === l[j].x && c.ay[y.i] !== c.ay[l[j].i] && Math.abs(y.t - l[j].t) <= l[j].t * 0.03 && ad3(y.i) === ad3(l[j].i))) l[j].duz = 1;
    for (let j = l.length - 1; j >= 0; j--) if (l[j].duz) l.splice(j, 1);
    if (!l.length) return null;
    const tek = new Map();
    for (const y of l) { const f = c.fisIdx[y.i], o = tek.get(f); if (!o || y.kat > o.kat) tek.set(f, y); }
    const u = sirala([...tek.values()], y => y.t);
    return { sev: 2, baslik: `${u.length} kayıt, hesabının olağan tutarının çok üzerinde`, tutar: topla(u, y => y.t),
      yorum: `Her hesabın kendi geçmişine göre ölçüldü. ${kisaAd(u[0].x.ad)} hesabında ${tarih(c.T[u[0].i])} tarihli ${tl(u[0].t)}, o hesabın olağan kaydının ${sayi(Math.round(u[0].kat))} katı.`,
      oneri: 'Fazladan sıfır, yanlış hesap ya da tek seferlik gerçek işlem mi ayırın.',
      tablo: { bas: ['Tarih', 'Hesap', 'Tutar', 'Olağanın katı', 'Açıklama'], sag: [2, 3], satir: u.slice(0, 30).map(y => [tarih(c.T[y.i]), y.x.kod.slice(0, 3) + ' ' + kisaAd(y.x.ad), kurus(y.t), sayi(Math.round(y.kat)) + ' kat', kisaAd(sade(c.v.acik[y.i]))]) }, kanit: u.map(y => y.i) };
  });

  kural(G.kal, 'Rakam dağılımı doğal mı (Benford)', c => {
    const s = new Float64Array(10);
    let n = 0;
    for (let i = 0; i < c.n; i++) { const a = c.ana[i]; if (c.ozel[i] || !(a === 320 || a === 150 || a === 153 || (a >= 700 && a < 800))) continue; const t = Math.abs(c.net(i)); if (t < 1000) continue; s[+String(t)[0]]++; n++; }
    if (n < 500) return { atla: 'Güvenilir sonuç için en az 500 alış ve gider kaydı gerekiyor.' };
    let mad = 0;
    const r = [];
    for (let d = 1; d <= 9; d++) { const b = Math.log10(1 + 1 / d), o = s[d] / n; mad += Math.abs(o - b) / 9; r.push([String(d), yuzde(b), yuzde(o), sayi(s[d])]); }
    if (mad < 0.015) return { temiz: `${sayi(n)} alış ve gider kaydının ilk rakamları doğal dağılıma uyuyor (sapma ${(mad * 100).toFixed(2).replace('.', ',')} puan).` };
    const en = r.map((x, i) => [i + 1, s[i + 1] / n - Math.log10(1 + 1 / (i + 1))]).sort((a, b) => b[1] - a[1])[0];
    return { sev: 1, baslik: 'Alış ve gider tutarlarının dağılımı doğal görünmüyor', tutar: 0, yorum: `Gerçek ticari tutarların ilk rakamı belli bir dağılıma uyar. Burada ${en[0]} ile başlayan tutarlar beklenenden ${(en[1] * 100).toFixed(1).replace('.', ',')} puan fazla. Sabit fiyatlı alımlarda da görülür, tek başına bir şey kanıtlamaz.`, oneri: 'Bu rakamla başlayan büyük kayıtlara örnekleme ile bakın.', tablo: { bas: ['İlk rakam', 'Beklenen', 'Defterde', 'Kayıt'], sag: [1, 2, 3], satir: r }, kanit: [] };
  });

  kural(G.son, 'Dönem sonu kapanış işleri bitmiş mi', c => {
    if (!c.donemSonu) return { atla: 'Defter yıl sonuna gelmemiş.' };
    const y = [];
    const ac7 = c.H.filter(x => +x.ana >= 700 && +x.ana < 800 && Math.abs(x.bakiye) > 100), t7 = topla(ac7, x => x.bakiye);
    const sonM = c.maliyetGun[c.maliyetGun.length - 1];
    if (Math.abs(t7) > 100) y.push(['Maliyet hesaplarını yansıt ve kapat', `7’li hesaplarda ${tl(t7)} bekliyor`]);
    if (sonM && c.son - sonM > 35) y.push(['Son çeyreğin maliyet fişini kes', `Son maliyet kaydı ${tarih(sonM)}`]);
    if (!c.H.some(x => x.ana === '690')) y.push(['Gelir tablosunu 690 hesaba devret', 'Gelir ve gider hesapları açık']);
    if (!c.sahis && (!c.H.some(x => x.ana === '691') || !c.F.some(k => k.kapanis))) y.push(['Vergi karşılığını ayır (691 / 370)', 'Kayıt yok']);
    const b = topla(c.H.filter(x => x.ana === '193'), x => x.bakiye);
    if (b > 100 && !c.sahis) y.push(['Peşin ödenen vergiyi 371 hesaba al', tl(b)]);
    const bekle = c.H.filter(x => ['197', '198', '397', '398', '399', '258'].includes(x.ana) && Math.abs(x.bakiye) > 100);
    if (bekle.length) y.push(['Geçici hesapları sonuçlandır', bekle.map(x => x.kod + ' ' + tl(Math.abs(x.bakiye))).join(', ')]);
    y.push(['Kasa, stok ve demirbaş sayım tutanaklarını hazırla', 'Her yıl sonu zorunlu']);
    if (y.length < 2) return null;
    return { sev: 2, baslik: `Yıl sonu kapanışı için ${y.length} iş kalmış`, tutar: Math.abs(t7), yorum: 'Defter yıl sonuna gelmiş ama kapanış kayıtları tamamlanmamış. Aşağıdaki liste bu defterin durumuna göre çıkarıldı.', oneri: 'Listeyi sırayla kapatın, sonra defteri yeniden yükleyip kontrol edin.', dayanak: 'VUK md. 174, 185, 186', tablo: { bas: ['Yapılacak', 'Defterdeki durum'], satir: y }, kanit: [] };
  });

  const odemeMi = a => (a >= 100 && a < 110) || a === 309;
  const alisMi = a => a === 191 || (a >= 150 && a < 160) || (a >= 250 && a < 270) || (a >= 700 && a < 800) || a === 180 || a === 689;
  const alisFisi = (c, f) => { let al = false, kdv = false, pa = false; for (const j of c.fisSatir(f)) { const a = c.ana[j]; if (a === 191) kdv = true; if (alisMi(a) && c.borc[j] > 0) al = true; if (odemeMi(a)) pa = true; } return al && (kdv || !pa); };
  const faturalar = (c, x) => [...c.satirlar(x.i)].filter(i => c.alacak[i] > 0 && !c.ozel[i] && alisFisi(c, c.fisIdx[i]));
  const hesapli = s => /HESAP|HESAB|\bHS\b/.test(katla(s)) ? kisaAd(s) : kisaAd(s) + ' hesabı';
  const uzunAd = s => { const x = s.replace(/\s+/g, ' ').trim(); return x.length > 72 ? x.slice(0, 70).replace(/\s+\S*$/, '') + '…' : x; };

  kural(G.cari, 'Aynı satıcıya iki kez ödeme yapılmış mı', c => {
    const l = [], soz = [], alt = Math.max(500000, c.onem / 40), iadeler = new Set();
    for (const x of c.H) {
      if (!['320', '329'].includes(x.ana)) continue;
      const od = new Map(), ft = new Map(), ia = new Map();
      for (const i of c.satirlar(x.i)) {
        const para = c.ozel[i] ? false : [...c.karsi(i)].some(odemeMi);
        if (c.alacak[i] > 0) { if (para && !alisFisi(c, c.fisIdx[i])) (ia.get(c.alacak[i]) || ia.set(c.alacak[i], []).get(c.alacak[i])).push(i); else ft.set(c.alacak[i], (ft.get(c.alacak[i]) || 0) + 1); }
        if (c.borc[i] >= alt && c.borc[i] % 10000 !== 0 && para) (od.get(c.borc[i]) || od.set(c.borc[i], []).get(c.borc[i])).push(i);
      }
      for (const [t, d] of od) {
        if ((ft.get(t) || 0) >= d.length) continue;
        let en = [];
        for (let a = 0; a < d.length;) { let b = a; while (b + 1 < d.length && c.T[d[b + 1]] - c.T[d[b]] <= 15) b++; if (b - a + 1 > en.length) en = d.slice(a, b + 1); a = b + 1; }
        if (en.length < 2) continue;
        const s2 = en[en.length - 1], g = (ia.get(t) || []).find(i => c.T[i] >= c.T[en[0]] && c.T[i] - c.T[s2] <= 60);
        if (g !== undefined) iadeler.add(g);
        let kal = 0; for (const i of c.satirlar(x.i)) if (c.T[i] <= c.T[s2]) kal += c.alacak[i] - c.borc[i];
        l.push({ x, t, i: en, g, kal });
      }
    }
    for (let i = 0; i < c.n; i++) {
      const a = c.ana[i];
      if (iadeler.has(i) || (a !== 320 && a !== 329 && a !== 335 && a !== 120 && a !== 159)) continue;
      if (!/m[üu]kerrer|sehven|yanl[ıi][şs]|hatal[ıi]/i.test(c.v.acik[i])) continue;
      if (/MUKERRER (ODEME|HAVALE|EFT)|SEHVEN|(YANLIS|HATALI) (ODEME|HAVALE|EFT|GONDER|TRANSFER)/.test(katla(c.v.acik[i])) && Math.abs(c.net(i)) >= 100000) soz.push(i);
    }
    if (!l.length && !soz.length) return null;
    const acik = l.filter(y => y.g === undefined).sort((a, b) => a.kal - b.kal), kap = l.filter(y => y.g !== undefined), faz = acik.filter(y => y.kal < -100), top = y => y.t * (y.i.length - 1), t = topla(acik, top) + topla(soz, i => Math.abs(c.net(i))), y = acik[0];
    return { sev: topla(faz, top) + topla(soz, i => Math.abs(c.net(i))) > c.onem / 10 ? 2 : 1,
      baslik: acik.length ? `${acik.length} satıcıya aynı tutar arka arkaya ödenmiş` + (kap.length ? `, ${kap.length} çift ödeme de iade alınmış` : '') : soz.length ? `${soz.length} harekette mükerrer ya da yanlış ödeme yazıyor` : `${kap.length} çift ödeme yapılmış, iadesi alınmış`, tutar: t || topla(kap, y => y.t),
      yorum: ((y ? `${kisaAd(y.x.ad)} hesabına ${c.T[y.i[y.i.length - 1]] - c.T[y.i[0]]} gün içinde ${y.i.length} kez ${kurus(y.t)} TL ödenmiş, bu tutarda o kadar fatura yok. ` + (y.kal < -100 ? `Son ödemeden sonra satıcı firmaya ${tl(-y.kal)} borçlu kalmış; fazla ödeme olasılığı yüksek. ` : `Son ödemeden sonra satıcıya hâlâ ${tl(y.kal)} borç göründüğü için bu, birikmiş borcun eşit parçalarla ödenmesi de olabilir. `) : '') + (kap.length ? `${kisaAd(kap[0].x.ad)} hesabına iki kez ödenen ${kurus(kap[0].t)} TL ${tarih(c.T[kap[0].g])} tarihinde iade edilmiş. ` : '') + (soz.length ? `Açıklamasında mükerrer ya da yanlış ödeme yazan ${soz.length} hareket ${acik.length || kap.length ? 'daha ' : ''}var.` : '')).trim(),
      oneri: 'Dekontları ve satıcının hesap ekstresini yan yana koyun. Fazla ödeme varsa iadesini isteyin. Ödeme onayını tek kişiye bağlamak tekrarını önler.',
      tablo: { bas: ['Tarih', 'Hesap', 'Tutar', 'Durum', 'Açıklama'], sag: [2], satir: [...[...acik, ...kap].flatMap(y => [...y.i.map((i, n) => [i, (n + 1) + '. ödeme']), ...(y.g !== undefined ? [[y.g, 'İade']] : [])]), ...soz.map(i => [i, 'Kontrol edin'])].slice(0, 40).map(([i, d]) => [tarih(c.T[i]), kisaAd(c.H[c.hesap[i]].ad), kurus(Math.abs(c.net(i))), d, uzunAd(sade(c.v.acik[i]))]) }, kanit: [...l.flatMap(y => y.g !== undefined ? [...y.i, y.g] : y.i), ...soz] };
  });

  kural(G.cari, 'Aynı satıcıdan art arda büyük fatura gelmiş mi', c => {
    const l = [];
    for (const x of c.H) {
      if (!['320', '329'].includes(x.ana)) continue;
      const hep = faturalar(c, x), f = hep.filter(i => c.alacak[i] >= c.onem / 2);
      let en = null;
      for (let a = 0; a < f.length; a++) { let b = a; while (b + 1 < f.length && c.T[f[b + 1]] - c.T[f[a]] <= 7) b++; if (b - a >= 2) { const g = f.slice(a, b + 1), t = topla(g, i => c.alacak[i]); if (!en || t > en.t) en = { x, g, t }; } }
      if (en && en.t >= c.onem * 3 && en.t >= topla(hep, i => c.alacak[i]) * 0.4) l.push(en);
    }
    if (!l.length) return null;
    l.sort((a, b) => b.t - a.t);
    const y = l[0], gun = c.T[y.g[y.g.length - 1]] - c.T[y.g[0]] + 1;
    return { sev: 2, baslik: `${l.length} satıcıdan bir hafta içinde art arda büyük fatura gelmiş`, tutar: topla(l, z => z.t),
      yorum: `${kisaAd(y.x.ad)} ${gun} gün içinde ${y.g.length} faturayla ${tl(y.t)} kesmiş (${tarih(c.T[y.g[0]])} – ${tarih(c.T[y.g[y.g.length - 1]])}). Tek bir alım parçalara bölünmüş ya da toplu fatura düzenlenmiş olabilir. Bu bir usulsüzlük tespiti değildir.`,
      oneri: 'Sipariş, irsaliye ve teslim tarihlerini faturalarla eşleştirin. Mal gerçekten geldiyse nerede kullanıldığını gösteren kısa bir not hazırlayıp dosyaya koyun.', dayanak: 'VUK md. 3, 230, 231',
      tablo: { bas: ['Satıcı', 'Fatura', 'İlk tarih', 'Son tarih', 'Toplam'], sag: [1, 4], satir: l.map(z => [kisaAd(z.x.ad), String(z.g.length), tarih(c.T[z.g[0]]), tarih(c.T[z.g[z.g.length - 1]]), kurus(z.t)]) }, kanit: l.flatMap(z => z.g) };
  });

  const SEKTOR = {
    yeme: ['Kafe, restoran, otel', /GIDA|KAHVE|KAFE|CAFE|COFFEE|\bSUT\b|\bET\b|SEBZE|MEYVE|FIRIN|PASTA|UNLU MAM|ICECEK|MESRUBAT|\bCAY\b|AMBALAJ|PAKET|KAGIT|DONDURMA|MUTFAK|MARKET|TARIM|BAKE|OTELCILIK/],
    ticaret: ['Mağaza, market, toptan ticaret', /GIDA|TEKSTIL|GIYIM|AMBALAJ|DAGITIM|TOPTAN|PAZARLAMA|ITHALAT|IHRACAT|ELEKTRONIK|KOZMETIK|KAGIT|KIRTASIYE|OYUNCAK|AYAKKABI|\bSUT\b|\bET\b|SEBZE|MEYVE|FIRIN|ICECEK|MESRUBAT|\bCAY\b|KAHVE|TARIM|KIMYA|PLASTIK|METAL|MOBILYA|FABRIKA|URETIM|IMALAT|KUMAS|IPLIK|DOKUMA|SERAMIK|HIRDAVAT|OTOMOTIV|LASTIK|TEMIZLIK|DETERJAN|ECZA|MEDIKAL/, /TEKSTIL|GIYIM|KOZMETIK|OYUNCAK|AYAKKABI|KUYUM/],
    insaat: ['İnşaat, tadilat, mimarlık', /INSAAT|\bYAPI\b|HAFRIYAT|BETON|DEMIR|CELIK|HIRDAVAT|MIMAR|MUHENDIS|ASFALT|SERAMIK|\bBOYA|CIMENTO|NALBUR|ORMAN|KERESTE|MERMER|ALUMINYUM|KALIP|TASERON|\bVINC\b|ISKELE|TESISAT|HARITA|ZEMIN|DOGRAMA|\bCAM\b|ASANSOR|MADEN|KUM\b|AGREGA|IZOLASYON/, /INSAAT|\bYAPI\b|HAFRIYAT|BETON|HIRDAVAT|MIMAR|ASFALT|SERAMIK|\bBOYA|CIMENTO|NALBUR|ORMAN|KERESTE|MERMER|ALUMINYUM/],
    imalat: ['Üretim, imalat', /\bMETAL\b|MAKINE|MAKINA|PLASTIK|CELIK|DEMIR|KIMYA|ENDUSTRI|TEKSTIL|HIRDAVAT|KALIP|DOKUM|KERESTE|ORMAN|AMBALAJ/, /\bMETAL\b|MAKINA|PLASTIK|KALIP|DOKUM/],
    nakliye: ['Nakliyat, taşımacılık', /NAKLIYAT|LOJISTIK|TASIMA|AKARYAKIT|PETROL|LASTIK|\bOTO\b|OTOMOTIV|KARGO|DENIZCILIK|LIMAN|SERVIS/, /LOJISTIK|TASIMACILIK|PETROL|LASTIK|OTOMOTIV|DENIZCILIK/],
    hizmet: ['Ofis, danışmanlık, yazılım', /YAZILIM|BILISIM|DANISMAN|AJANS|REKLAM|EGITIM|KIRTASIYE|BILGISAYAR|TEKNOLOJI/, /DANISMAN|EGITIM/]
  };
  const GENEL_TEDARIK = /ELEKTRIK DAGITIM|ELEKTRIK PERAKENDE|\bSU VE KANAL|ISKI|DOGALGAZ|TELEKOM|TURKCELL|VODAFONE|TTNET|ILETISIM|SIGORTA|BANKA|FAKTORING|GAYRIMENKUL|EMLAK|MUSAVIR|SMMM|YMM|AVUKAT|HUKUK|GUVENLIK|TEMIZLIK|YAZILIM|BILISIM|BELEDIYE|NOTER|KARGO|PETROL|AKARYAKIT/;

  kural(G.cari, 'Büyük alımlar firmanın işine uyuyor mu', c => {
    const sk = SEKTOR[c.sektor];
    if (!sk) return { atla: 'Firmanın işi defterden anlaşılamadı; Özet sayfasından seçilince çalışır.' };
    const l = [];
    for (const x of c.H) {
      if (!['320', '329'].includes(x.ana) || sk[1].test(x.fad) || GENEL_TEDARIK.test(x.fad)) continue;
      const baska = Object.entries(SEKTOR).filter(([k, v]) => k !== c.sektor && (v[2] || v[1]).test(x.fad)).map(([, v]) => v[0]);
      if (!baska.length) continue;
      const f = faturalar(c, x), t = topla(f, i => c.alacak[i]);
      if (t < c.onem) continue;
      const kar = f.flatMap(i => [...c.fisSatir(c.fisIdx[i])]).filter(j => c.borc[j] && c.ana[j] !== 191), dv = kar.filter(j => c.ana[j] >= 250 && c.ana[j] < 260);
      if (dv.length && dv.length === kar.length && !dv.some(j => Object.values(SEKTOR).some(v => (v[2] || v[1]).test(c.H[c.hesap[j]].fad)) || /DEMIRBAS|TESIS|MAKINE|MALZEME|DIGER/.test(c.H[c.hesap[j]].fad))) continue;
      l.push({ x, f, t, baska });
    }
    if (!l.length) return null;
    l.sort((a, b) => b.t - a.t);
    const t = topla(l, y => y.t);
    return { sev: 2, baslik: `${l.length} satıcının işi firmanın faaliyet konusundan farklı görünüyor`, tutar: t,
      yorum: `Firmanın işi “${sk[0]}” ${c.ayar.sektor ? 'seçildi' : 'olarak tanındı'}. ${kisaAd(l[0].x.ad)} unvanı ise “${l[0].baska[0]}” alanını çağrıştırıyor, yıl içindeki faturası ${tl(l[0].t)}. ${l[0].baska[0] === SEKTOR.insaat[0] ? 'Tadilat ya da yatırım yapıldıysa bu alımlar olağandır. ' : ''}Yalnızca unvana bakılarak çıkarıldı.`,
      oneri: 'Alınan malın ya da hizmetin firmanın işinde nerede kullanıldığını sorun. Karşılığı gösterilemeyen alım gider ve KDV indirimi açısından tartışmalı olur.', dayanak: 'GVK md. 40/1, KDVK md. 30/d',
      tablo: { bas: ['Satıcı', 'Unvanın çağrıştırdığı alan', 'Fatura', 'Toplam'], sag: [2, 3], satir: l.slice(0, 25).map(y => [kisaAd(y.x.ad), y.baska[0], String(y.f.length), kurus(y.t)]) }, kanit: l.flatMap(y => y.f).slice(0, 80) };
  });

  kural(G.cari, 'Satıcının fatura numaraları peş peşe mi', c => {
    const l = [], r = /\b([A-Z0-9]{3})(20\d{2})(\d{9})\b/;
    let bak = 0;
    for (const x of c.H) {
      if (!['320', '329'].includes(x.ana) || GENEL_TEDARIK.test(x.fad)) continue;
      const m = new Map();
      for (const i of faturalar(c, x)) { const z = r.exec(c.v.acik[i]); if (z) (m.get(z[1] + z[2]) || m.set(z[1] + z[2], []).get(z[1] + z[2])).push([+z[3], i]); }
      for (const [seri, a] of m) {
        const n = new Set(a.map(z => z[0]));
        if (n.size < 4) continue;
        bak++;
        const ns = [...n], ar = Math.max(...ns) - Math.min(...ns) + 1, gun = Math.max(...a.map(z => c.T[z[1]])) - Math.min(...a.map(z => c.T[z[1]])), t = topla(a, z => c.alacak[z[1]]);
        if (ar / n.size <= 1.6 && gun >= 21 && t >= c.onem / 2) l.push({ x, seri, a, n: n.size, ar, gun, t });
      }
    }
    if (!bak) return { atla: 'En az 4 e-faturası olan satıcı bulunamadı.' };
    if (!l.length) return { temiz: `${bak} satıcının fatura sırası incelendi, yalnız bu firmaya kesiyor görünen yok.` };
    l.sort((a, b) => b.t - a.t);
    return { sev: 2, baslik: `${l.length} satıcı neredeyse yalnız bu firmaya fatura kesmiş görünüyor`, tutar: topla(l, y => y.t),
      yorum: `${kisaAd(l[0].x.ad)} ${l[0].gun} günde ${l[0].n} fatura kesmiş, fatura numaraları arasında ${l[0].ar - l[0].n ? 'yalnızca ' + (l[0].ar - l[0].n) + ' boşluk var' : 'hiç boşluk yok'}. Yani bu sürede başka müşteriye çok az belge düzenlemiş olabilir. Küçük işletmede olağandır, vergi idaresinin sorduğu işaretlerdendir.`,
      oneri: c.sektor === 'insaat' ? 'Taşeronsa sigortalı çalışanlarını ve SGK borcu olmadığını gösteren yazıyı isteyin; ödenmeyen primden asıl işveren de sorumludur.' : 'Satıcının vergi levhasını ve faaliyetini sürdürdüğünü kontrol edin, mal teslimini gösteren belgeleri saklayın.', dayanak: 'VUK md. 3, md. 134',
      tablo: { bas: ['Satıcı', 'Seri', 'Fatura', 'Numara aralığı', 'Gün', 'Toplam'], sag: [2, 3, 4, 5], satir: l.map(y => [kisaAd(y.x.ad), y.seri, String(y.n), String(y.ar), String(y.gun), kurus(y.t)]) }, kanit: l.flatMap(y => y.a.map(z => z[1])).slice(0, 80) };
  });

  kural(G.cari, 'Aynı firma için iki ayrı hesap açılmış mı', c => {
    const m = new Map();
    for (const x of c.H) { if (!['120', '159', '320', '329', '331', '336'].includes(x.ana) || !x.adet) continue; const k = sahis(x); if (k.replace(/ /g, '').length < 7) continue; const s = x.ana + '|' + k; (m.get(s) || m.set(s, []).get(s)).push(x); }
    const l = [...m.values()].filter(g => g.length > 1);
    if (!l.length) return null;
    const t = topla(l, g => topla(g, x => Math.max(x.borc, x.alacak)));
    return { sev: 1, baslik: `${l.length} firma için birden fazla cari hesap açılmış`, tutar: t,
      yorum: `${kisaAd(l[0][0].ad)} için ${listele(l[0].map(x => x.kod), 4)} hesapları kullanılıyor. Fatura birine, ödeme diğerine yazılırsa iki hesap da yanlış bakiye gösterir.`,
      oneri: 'Vergi numaraları aynıysa hesapları birleştirin, kullanılmayanı kapatın.',
      tablo: { bas: ['Hesap', 'Borç', 'Alacak', 'Bakiye'], sag: [1, 2, 3], satir: l.flat().slice(0, 40).map(x => [x.kod + ' ' + kisaAd(x.ad), kurus(x.borc), kurus(x.alacak), kurus(Math.abs(x.bakiye)) + (Math.abs(x.bakiye) < 100 ? '' : x.bakiye > 0 ? ' B' : ' A')]) }, kanit: [] };
  });

  kural(G.kal, 'Açıklama ile hesap uyuşuyor mu', c => {
    const KL = [[/FATURA OD|FATURA BEDEL/, new Set([131, 331, 335, 195, 196, 231, 431]), 'fatura ödemesi'], [/MAAS OD|UCRET OD|\bMAASI?\b/, new Set([320, 120, 331, 131, 159]), 'maaş ödemesi'], [/KIRA OD|KIRA BEDEL|\bKIRASI\b/, new Set([331, 131, 335, 196]), 'kira ödemesi']], l = [];
    for (let i = 0; i < c.n; i++) {
      const a = c.ana[i];
      if (a < 120 || a > 431 || !c.borc[i] || c.ozel[i] || c.borc[i] < 100000 || (a !== 331 && a !== 131 && a !== 335 && a !== 195 && a !== 196 && a !== 320 && a !== 120 && a !== 159 && a !== 231 && a !== 431)) continue;
      if (!/fatura|maa[şs]|[üu]cret|k[iİ]ra/i.test(c.v.acik[i])) continue;
      if (![...c.karsi(i)].some(odemeMi)) continue;
      if ([...c.fisSatir(c.fisIdx[i])].some(j => c.hesap[j] === c.hesap[i] && c.alacak[j] === c.borc[i])) continue;
      const k = katla(c.v.acik[i]);
      for (const [r, h, ad] of KL) if (h.has(a) && r.test(k)) { l.push({ i, ad }); break; }
    }
    const t = topla(l, y => c.borc[y.i]);
    if (!l.length || t < c.onem / 2) return null;
    const u = sirala(l, y => c.borc[y.i]), y = u[0];
    return { sev: t > c.onem * 2 ? 3 : 2, baslik: `${tl(t)} ödemenin açıklaması ile yazıldığı hesap uyuşmuyor`, tutar: t,
      yorum: `${l.length} ödeme var. En büyüğü ${tarih(c.T[y.i])}, ${tl(c.borc[y.i])}: banka açıklamasında “${y.ad}” yazıyor ama kayıt ${c.ana[y.i]} ${ANA_AD[c.ana[y.i]] || ''} hesabında (${kisaAd(c.H[c.hesap[y.i]].ad)}). Ya açıklama yanlış yazılmış ya da ödeme yanlış hesaba kaydedilmiş.`,
      oneri: 'Karşılığında fatura olanları satıcı hesabına alın. Faturası olmayan ödeme ortağın çektiği paradır, ortak hesabında kalmalı ve faizi hesaplanmalıdır. Banka açıklamalarını gerçeğe uygun yazdırın.', dayanak: 'VUK md. 215, 219, KVK md. 13',
      tablo: { bas: ['Tarih', 'Fiş', 'Hesap', 'Açıklama', 'Tutar'], sag: [4], satir: u.slice(0, 30).map(z => [tarih(c.T[z.i]), c.v.fis[z.i], c.ana[z.i] + ' ' + kisaAd(c.H[c.hesap[z.i]].ad), uzunAd(sade(c.v.acik[z.i])), kurus(c.borc[z.i])]) }, kanit: u.map(z => z.i) };
  });

  kural(G.ort, 'Ortaklarla aynı soyadı taşıyanlarla işlem var mı', c => {
    const KURUM = /\b(ANONIM|LIMITED|LTD|STI|SIRKET|TICARET|SANAYI|HOLDING|A S|AS)\b/, or = new Map(), tam = new Set();
    for (const x of c.H) if (['500', '501', '331', '131'].includes(x.ana)) { const k = x.fad.replace(/\(.*?\)/g, ' ').replace(/[^A-Z ]/g, ' ').replace(/\s+/g, ' ').trim(); if (KURUM.test(k)) continue; const p = k.split(' '); if (p.length < 2 || p.length > 4 || p[p.length - 1].length < 4 || /HESAP|SERMAYE|ORTAK|BORC|DIGER/.test(k)) continue; tam.add(k); or.set(p[p.length - 1], k); }
    if (!or.size) return { atla: 'Gerçek kişi ortak bulunamadı.' };
    const m = new Map(), ozgun = (s, ad) => { const w = s.split(/[^\p{L}]+/u).filter(Boolean), [a, b] = [ad.split(' ')[0], ad.split(' ').pop()]; for (let q = 0; q + 1 < w.length; q++) if (katla(w[q]) === a && katla(w[q + 1]) === b) return w[q] + ' ' + w[q + 1]; return ad; }, ek = (ad, i, t, h) => { const y = m.get(ad) || m.set(ad, { ad: ozgun(c.v.acik[i] + ' ' + c.H[c.hesap[i]].ad, ad), t: 0, l: [], h: new Set() }).get(ad); y.t += t; y.l.push(i); y.h.add(h); };
    const soy = [...or.keys()].join('|'), r = new RegExp(`([A-Z]{3,}) (${soy})\\b`, 'g'), hz = new RegExp(soy);
    for (const x of c.H) {
      const a = +x.ana;
      if (a === 500 || a === 501 || a === 331 || a === 131 || a >= 600 || a < 120) continue;
      const k = x.fad.replace(/[^A-Z ]/g, ' ').replace(/\s+/g, ' ').trim(), p = k.split(' ');
      if (!KURUM.test(k) && p.length >= 2 && p.length <= 4 && or.has(p[p.length - 1]) && !tam.has(k) && ![...tam].some(z => z.split(' ')[0] === p[0])) { const s = [...c.satirlar(x.i)].filter(i => !c.acilis[i]); for (const i of s) ek(k, i, Math.abs(c.net(i)), a); continue; }
      if (a !== 335 && a !== 195 && a !== 196 && a !== 320 && a !== 689) continue;
      for (const i of c.satirlar(x.i)) {
        if (c.ozel[i]) continue;
        const s = katla(c.v.acik[i]);
        if (!hz.test(s)) continue;
        r.lastIndex = 0;
        let z; while ((z = r.exec(s))) if (![...tam].some(q => q.split(' ').includes(z[1]))) { ek(z[1] + ' ' + z[2], i, Math.abs(c.net(i)), a); break; }
      }
    }
    const l = [...m.values()].filter(y => y.t >= 1000000).sort((a, b) => b.t - a.t);
    if (!l.length) return null;
    return { sev: 1, baslik: `Ortaklarla aynı soyadı taşıyan ${l.length} kişiyle işlem var`, tutar: topla(l, y => y.t),
      yorum: `${l.slice(0, 3).map(y => `${y.ad}: ${tl(y.t)} (${[...y.h].map(a => a + ' ' + (ANA_AD[a] || '')).join(', ')})`).join('; ')}. Soyadı benzerliği akrabalık anlamına gelmez, yalnızca sorulması gereken bir noktadır.`,
      oneri: 'Ortağın eşi, çocuğu ya da kardeşiyse işlem ilişkili kişi işlemidir. Ücret ödeniyorsa gerçekten çalıştığını gösteren bordro ve SGK kaydına bakın.', dayanak: c.sahis ? 'GVK md. 41/2' : 'KVK md. 13/2, GVK md. 41',
      tablo: { bas: ['Kişi', 'Hareket', 'Toplam', 'Hesap'], sag: [1, 2], satir: l.slice(0, 20).map(y => [y.ad, String(y.l.length), kurus(y.t), [...y.h].join(', ')]) }, kanit: l.flatMap(y => y.l).slice(0, 80) };
  });

  kural(G.gid, 'Personele bordrodan fazla ödeme yapılmış mı', c => {
    const h = c.H.filter(x => x.ana === '335');
    if (!h.length) return { atla: 'Personele borçlar hesabı yok.' };
    const g = c.gunluk(h.map(x => x.i)), l = [], sinir = Math.max(1000000, c.onem / 20);
    c.aylar.forEach((a, m) => { if (a.son > c.son) return; const b = g[a.son - c.ilk]; if (b > sinir) l.push({ m, b }); });
    if (!l.length) return null;
    const e = l.reduce((a, b) => b.b > a.b ? b : a);
    return { sev: e.b > c.onem ? 2 : 1, baslik: `${l.length} ay sonunda personele bordrodan fazla ödeme görünüyor`, tutar: e.b,
      yorum: `Ay sonunda 335 hesap borç bakiyesi vermemelidir. ${c.aylar[e.m].ad} sonunda ödenen maaşlar tahakkuk eden net ücretten ${tl(e.b)} fazla. Avans, eksik bordro ya da bordro dışı ödeme olabilir.`,
      oneri: 'Banka maaş listesini bordrodaki net ücretlerle kişi kişi karşılaştırın. Avans ise 196 hesaba alın. Bordro dışı ödeme varsa SGK ve gelir vergisi yönünden ek bildirge riski doğar.', dayanak: '5510 sayılı Kanun md. 80, 102, GVK md. 61',
      tablo: { bas: ['Ay sonu', 'Fazla ödeme'], sag: [1], satir: l.map(y => [c.aylar[y.m].ad, kurus(y.b)]) }, kanit: sirala(h.flatMap(x => [...c.satirlar(x.i)]).filter(i => c.borc[i] > 0 && c.ay[i] === e.m), i => c.borc[i]).slice(0, 40) };
  });

  kural(G.ver, 'Maaş gideri ile SGK borcu tutuyor mu', c => {
    const u = new Float64Array(c.ayN), p = new Float64Array(c.ayN);
    for (let i = 0; i < c.n; i++) { if (c.ozel[i]) continue; const a = c.ana[i]; if (giderHesabi(a) && /UCRET|MAAS/.test(c.H[c.hesap[i]].fad) && !/HUZUR|SGK|SGDP|ISVEREN/.test(c.H[c.hesap[i]].fad)) u[c.ay[i]] += c.borc[i]; else if (a === 361) p[c.ay[i]] += c.alacak[i]; }
    const l = c.aylar.map((_, m) => m).filter(m => u[m] > 100000);
    if (l.length < 4) return { atla: 'Karşılaştırma için en az 4 aylık bordro kaydı gerekiyor.' };
    const md = medyan(l.map(m => p[m] / u[m])), f = l.filter(m => Math.abs(p[m] / u[m] - md) > Math.max(0.12, md * 0.35));
    if (!f.length && md >= 0.2) return { temiz: `${l.length} ayda SGK borcunun ücret giderine oranı incelendi, olağan oran ${yuzde(md)}; belirgin sapma yok.` };
    return { sev: 2, baslik: f.length ? `${listele(f.map(m => c.aylar[m].ad), 4)} ayında SGK borcu maaş gideriyle tutmuyor` : 'SGK borcu maaş giderine göre düşük', tutar: Math.round(topla(f.length ? f : l, m => Math.abs(p[m] - u[m] * Math.max(md, 0.2)))),
      yorum: `SGK primi ücretin belli bir oranıdır ve aydan aya az değişir. Bu defterde olağan oran ${yuzde(md)}.` + (f.length ? ` ${c.aylar[f[0]].ad} ayında ${yuzde(p[f[0]] / u[f[0]])}.` : ' Teşviklerle bile düşük görünüyor.'),
      oneri: 'Bordro icmalini SGK tahakkuk fişiyle karşılaştırın. Eksik gün, unutulan çalışan, teşvik ya da yanlış ay kaydı olabilir.', dayanak: '5510 sayılı Kanun md. 80-82, 86',
      tablo: { bas: ['Ay', 'Ücret gideri', 'SGK borcu', 'Oran'], sag: [1, 2, 3], satir: l.map(m => [c.aylar[m].ad, kurus(u[m]), kurus(p[m]), yuzde(p[m] / u[m])]) }, kanit: [] };
  });

  kural(G.nak, 'Nakit ödeme parçalara bölünmüş mü', c => {
    if (!c.H.some(x => x.ana === '100')) return { atla: 'Defterde kasa hesabı yok.' };
    const had = c.ayar.nakitHaddi * 100, m = new Map();
    for (const h of c.hesapListe(x => x.ana === '100')) for (const i of c.satirlar(h)) {
      if (c.ozel[i] || Math.abs(c.net(i)) > had) continue;
      const k = c.fisSatir(c.fisIdx[i]);
      if (k.length > 6) continue;
      for (const j of k) { const a = c.ana[j]; if (a !== 320 && a !== 120 && a !== 329 && a !== 159 && a !== 340) continue; const s = c.hesap[j] + '|' + (c.net(i) > 0 ? 'T' : 'O'); (m.get(s) || m.set(s, []).get(s)).push(i); break; }
    }
    const l = [];
    for (const [s, a] of m) { a.sort((x, y) => c.T[x] - c.T[y]); for (let b = 0; b < a.length;) { let e = b, t = Math.abs(c.net(a[b])); while (e + 1 < a.length && c.T[a[e + 1]] - c.T[a[b]] <= 3) t += Math.abs(c.net(a[++e])); if (e > b && t > had) { l.push({ h: +s.split('|')[0], a: a.slice(b, e + 1), t }); b = e + 1; } else b++; } }
    if (!l.length) return null;
    l.sort((x, y) => y.t - x.t);
    return { sev: 3, baslik: `${l.length} yerde nakit işlem sınırın altında kalacak şekilde bölünmüş görünüyor`, tutar: topla(l, y => y.t),
      yorum: `${kisaAd(c.H[l[0].h].ad)} ile ${tarih(c.T[l[0].a[0]])} tarihinden başlayarak 4 gün içinde ${l[0].a.length} nakit hareket yapılmış, toplamı ${tl(l[0].t)}. Tek tek ${tl(had)} altında ama aynı işin parçasıysa toplam tutar dikkate alınır.`,
      oneri: 'Hareketlerin aynı faturaya ait olup olmadığına bakın. Aynıysa ödemenin bankadan yapılması gerekirdi; bundan sonrakileri bankaya yönlendirin.', dayanak: 'VUK mük. md. 257, 459 Sıra No.lu Tebliğ',
      tablo: { bas: ['Hesap', 'İlk tarih', 'Hareket', 'Toplam'], sag: [2, 3], satir: l.slice(0, 30).map(y => [kisaAd(c.H[y.h].ad), tarih(c.T[y.a[0]]), String(y.a.length), kurus(y.t)]) }, kanit: l.flatMap(y => y.a) };
  });

  kural(G.nak, 'Kredi ya da kart ödemesi gecikmiş mi', c => {
    const l = [];
    for (let i = 0; i < c.n; i++) { const a = c.ana[i]; if (!(a === 780 || a === 660 || a === 653 || a === 659 || a === 689 || a === 303 || a === 300 || a === 770) || !c.borc[i] || c.ozel[i] || !/gec[iİ]k|temerr/i.test(c.v.acik[i])) continue; if (/GECIKMELI|GECIKME (FAIZ|BEDEL)|TEMERRUT/.test(katla(c.v.acik[i]))) l.push(i); }
    if (!l.length) return null;
    const fz = l.filter(i => c.ana[i] >= 600), t = topla(fz, i => c.borc[i]);
    return { sev: 1, baslik: `${l.length} kayıtta gecikmiş kredi ya da kart ödemesi görünüyor`, tutar: t || topla(l, i => c.borc[i]),
      yorum: (t ? `Gecikme için ödenen faiz ${kurus(t)} TL. ` : '') + 'Tutar küçük olsa da gecikme bankadaki kredi notunu düşürür, yeni kredi ve POS oranlarını etkiler.',
      oneri: 'Kart ve kredi taksitlerine otomatik ödeme talimatı verin.', kanit: l };
  });

  kural(G.kal, 'Günlük satışta sıçrama ya da düşüş var mı', c => {
    if (c.profil && c.profil.tip !== 'perakende') return { atla: 'Günlük satış yapılan firmalar için geçerli.' };
    const g = c.gunSatis, dolu = []; for (let d = 0; d < g.length; d++) if (g[d] > 0) dolu.push(d);
    if (dolu.length < 60 || dolu.length < g.length * 0.6) return { atla: 'Günlük satış sayısı yetersiz.' };
    const l = [], r = [];
    for (const d of dolu) { const k = []; for (let w = -28; w <= 28; w += 7) if (w && g[d + w] > 0) k.push(g[d + w]); if (k.length < 4) continue; const m = medyan(k); r.push({ d, m, o: g[d] / m, f: g[d] - m, z: Math.abs(Math.log(g[d] / m)) }); }
    if (r.length < 40) return { atla: 'Günlük satış sayısı yetersiz.' };
    const es = Math.max(Math.log(2.2), 1.4826 * 3 * medyan(r.map(y => y.z)));
    for (const y of r) if (y.z > es && Math.abs(y.f) >= c.onem / 10) l.push(y);
    if (!l.length) return { temiz: `${sayi(dolu.length)} günün satışı, önceki ve sonraki haftaların aynı günüyle karşılaştırıldı; belirgin sıçrama yok.` };
    l.sort((a, b) => Math.abs(b.f) - Math.abs(a.f));
    const y = l[0], GA = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'], w = d => GA[(tarihNesne(c.ilk + d).getUTCDay() + 6) % 7];
    return { sev: 1, baslik: `${l.length} günün satışı olağan düzeyin çok dışında`, tutar: Math.round(Math.abs(y.f)),
      yorum: `Her gün, yakın haftaların aynı günüyle karşılaştırıldı. ${tarih(c.ilk + y.d)} ${w(y.d)} satışı ${tl(g[y.d])}, benzer günlerde olağan satış ${tl(y.m)}. Tatil, etkinlik ya da kötü hava olabilir; iki günün satışı tek güne yazılmış da olabilir. Yukarıdaki tutar bu günün farkıdır.`,
      oneri: 'Bu günlerin Z raporlarını kontrol edin. Bir gün çok yüksek, yanındaki gün çok düşükse satış yanlış güne kaydedilmiştir.', dayanak: 'VUK md. 219',
      tablo: { bas: ['Gün', 'Satış', 'Olağan', 'Fark'], sag: [1, 2, 3], satir: l.slice(0, 30).map(z => [tarih(c.ilk + z.d) + ' ' + w(z.d), kurus(g[z.d]), kurus(Math.round(z.m)), kurus(Math.round(z.f))]) }, kanit: [] };
  });

  kural(G.kal, 'Satış iadeleri yüksek mi', c => {
    let b = 0, i6 = 0;
    for (const x of c.H) { const a = +x.ana; if (a >= 600 && a <= 602) b += x.alacak; if (a === 610 || a === 612) for (const i of c.satirlar(x.i)) if (!c.F[c.fisIdx[i]].kapanis) i6 += c.borc[i]; }
    if (!i6) return c.H.some(x => +x.ana >= 600 && +x.ana <= 602) ? { temiz: 'Satıştan iade hesabında kayıt yok.' } : { atla: 'Satış hesabı yok.' };
    const o = i6 / b;
    if (o < 0.05 || i6 < c.onem / 2) return null;
    return { sev: o > 0.12 ? 2 : 1, baslik: `Satışların ${yuzde(o)} kadarı iade edilmiş`, tutar: i6, yorum: `${c.dn.ic} ${tl(b)} satışa karşılık ${tl(i6)} iade ve indirim var.`, oneri: 'İade nedenlerini ürün ve müşteri bazında ayırın. İade faturası olmayan kayıtta KDV düzeltmesi yapılamaz.', dayanak: 'KDVK md. 35', kanit: sirala(c.H.filter(x => x.ana === '610' || x.ana === '612').flatMap(x => [...c.satirlar(x.i)]), i => c.borc[i]).slice(0, 60) };
  });

  kural(G.ver, 'Serbest meslek ve kira ödemesinde stopaj kesilmiş mi', c => {
    const sm = [], ki = [], had = 500000;
    let bak = 0;
    for (let i = 0; i < c.n; i++) {
      const a = c.ana[i];
      if (!(giderHesabi(a) || a === 689 || a === 632) || !c.borc[i] || c.ozel[i] || c.borc[i] < had) continue;
      const f = c.H[c.hesap[i]].fad, mk = /makbuz|\bsmm\b/i.test(c.v.acik[i]) && /SERBEST MESLEK|MAKBUZ|\bSMM\b/.test(katla(c.v.acik[i])), kr = /\bKIRA/.test(f) && !/ARAC|OTO|TASIT|CIHAZ|POS/.test(f);
      if (!mk && !kr) continue;
      const k = [...c.fisSatir(c.fisIdx[i])].map(j => c.ana[j]);
      if (k.includes(381) || k.length > 40) continue;
      bak++;
      if (k.includes(360) || (kr && !mk && k.includes(191))) continue;
      (mk ? sm : ki).push(i);
    }
    const l = [...sm, ...ki];
    if (!l.length) return bak ? { temiz: `${bak} serbest meslek ve kira kaydının hepsinde stopaj ya da KDV’li fatura var.` } : { atla: 'Serbest meslek makbuzu ya da kira kaydı görülmedi.' };
    const t = topla(l, i => c.borc[i]);
    return { sev: t > c.onem ? 3 : 2, baslik: `${tl(t)} serbest meslek ve kira ödemesinde stopaj görünmüyor`, tutar: Math.round(t * 0.2),
      yorum: (sm.length ? `${sm.length} serbest meslek makbuzunda` : '') + (sm.length && ki.length ? ' ve ' : '') + (ki.length ? `${ki.length} kira kaydında` : '') + ` ne stopaj ne de KDV’li fatura var. %20 üzerinden kesilmesi gerekebilecek vergi ${tl(Math.round(t * 0.2))}.`,
      oneri: 'Kiraya veren şahıssa, makbuz kesen avukat ya da müşavir gerçek kişiyse stopaj kesilip muhtasar beyannameyle ödenir. Karşı taraf şirketse stopaj olmaz, faturası olmalıdır.', dayanak: 'GVK md. 94/2 ve 94/5',
      tablo: { bas: ['Tarih', 'Fiş', 'Hesap', 'Açıklama', 'Tutar'], sag: [4], satir: sirala(l, i => c.borc[i]).slice(0, 30).map(i => [tarih(c.T[i]), c.v.fis[i], kisaAd(c.H[c.hesap[i]].ad), uzunAd(sade(c.v.acik[i])), kurus(c.borc[i])]) }, kanit: l };
  });

  kural(G.ver, 'KDV’siz alış faturası var mı', c => {
    const l = [];
    let bak = 0;
    for (const x of c.H) if (x.ana === '320' && !/SIGORTA|NOTER|BELEDIYE|BANKA|\bPTT\b/.test(x.fad)) for (const i of c.satirlar(x.i)) {
      if (!c.alacak[i] || c.ozel[i] || /s[iİ]gorta|pol[iİ][çc]e|kasko|noter/i.test(c.v.acik[i])) continue;
      const k = [...c.fisSatir(c.fisIdx[i])];
      if (k.length > 12 || k.some(j => odemeMi(c.ana[j])) || !k.some(j => { const a = c.ana[j]; return c.borc[j] && ((a >= 150 && a < 158) || (a >= 250 && a < 270) || giderHesabi(a)); })) continue;
      bak++;
      if (!k.some(j => c.ana[j] === 191 || c.ana[j] === 360) && c.alacak[i] >= Math.max(1000000, c.onem / 20)) l.push(i);
    }
    if (!bak) return { atla: 'Alış faturası bulunamadı.' };
    if (!l.length) return { temiz: `${sayi(bak)} alış faturası incelendi, KDV’siz büyük alış yok.` };
    const t = topla(l, i => c.alacak[i]), u = sirala(l, i => c.alacak[i]);
    return { sev: t > c.onem ? 2 : 1, baslik: `${l.length} alış KDV’siz kaydedilmiş`, tutar: t,
      yorum: `Toplamı ${tl(t)}. En büyüğü ${kisaAd(c.H[c.hesap[u[0]]].ad)}, ${tl(c.alacak[u[0]])}. İstisna, vergi mükellefi olmayan kişiden alım ya da KDV’si maliyete yazılmış fatura olabilir.`,
      oneri: 'Faturada KDV varsa 191 hesaba ayırın, indirim hakkı kaybolmasın. Şahıstan alımsa gider pusulası düzenlenmiş mi ve stopajı kesilmiş mi bakın.', dayanak: 'KDVK md. 29, VUK md. 234, GVK md. 94/13',
      tablo: { bas: ['Tarih', 'Fiş', 'Satıcı', 'Tutar'], sag: [3], satir: u.slice(0, 30).map(i => [tarih(c.T[i]), c.v.fis[i], kisaAd(c.H[c.hesap[i]].ad), kurus(c.alacak[i])]) }, kanit: u };
  });

  kural(G.ver, 'Devreden KDV aylarca büyüyor mu', c => {
    const h = c.hesapListe(x => x.ana === '190');
    if (!h.length) return { atla: 'Devreden KDV hesabı yok.' };
    const g = c.gunluk(h), s = c.aylar.map(a => g[Math.min(c.son, a.son) - c.ilk]);
    let en = [], cur = [];
    for (let m = 0; m < s.length; m++) { if (s[m] > 1000 && m && s[m] > s[m - 1]) cur.push(m); else cur = []; if (cur.length > en.length) en = [...cur]; }
    const art = en.length ? s[en[en.length - 1]] - (s[en[0] - 1] || 0) : 0;
    if (en.length < 5 || art < c.onem / 2) return null;
    return { sev: 2, baslik: `Devreden KDV ${en.length} ay üst üste büyümüş`, tutar: s[en[en.length - 1]],
      yorum: `${c.aylar[en[0]].ad} ayından ${c.aylar[en[en.length - 1]].ad} ayına kadar her ay artarak ${tl(s[en[en.length - 1]])} olmuş. Yatırım ya da düşük oranlı satış yoksa alışların satıştan sürekli fazla olması sorgulanır.`,
      oneri: 'Stokla karşılaştırın: mal stokta duruyorsa devreden KDV de doğaldır. Stok yoksa eksik satış ya da fazla alış kaydı aranmalıdır.', dayanak: 'KDVK md. 29/2',
      tablo: { bas: ['Ay sonu', 'Devreden KDV'], sag: [1], satir: s.map((x, m) => [c.aylar[m].ad, kurus(x)]) }, kanit: [] };
  });

  kural(G.gid, 'Araç giderlerinin %30’u matraha eklenmiş mi', c => {
    if (c.sektor === 'nakliye') return { atla: 'Taşımacılık yapan firmanın ticari araçlarında gider kısıtlaması uygulanmaz.' };
    const tas = c.H.filter(x => x.ana === '254' && x.bakiye > 0);
    if (tas.length && tas.every(x => /KAMYON|KAMYONET|CEKICI|DORSE|\bTIR\b|OTOBUS|MINIBUS|TRAKTOR|FORKLIFT|IS MAKINE/.test(x.fad) && !/BINEK/.test(x.fad))) return { atla: 'Kayıtlı taşıtlar ticari araç; gider kısıtlaması binek otomobiller içindir.' };
    const r = /AKARYAKIT|BENZIN|MOTORIN|\bHGS\b|\bOGS\b|OTOPARK|OTO (KIRA|YIKAMA|LASTIK|BAKIM)|ARAC (KIRA|BAKIM|YAKIT)|TASIT|PETROL OFISI|\bOPET\b|\bSHELL\b/, l = [];
    let kk = 0;
    for (const x of c.H) {
      const a = +x.ana, kkeg = /KANUNEN KABUL|KKEG/.test(x.fad);
      if (!giderHesabi(a) && a !== 689) continue;
      const hs = r.test(x.fad);
      for (const i of c.satirlar(x.i)) { if (!c.borc[i] || c.ozel[i]) continue; if (!hs && !(c.v.acik[i].length > 4 && r.test(katla(c.v.acik[i])))) continue; if (kkeg || a === 689) kk += c.borc[i]; else l.push(i); }
    }
    const t = topla(l, i => c.borc[i]);
    if (t < 1000000) return l.length ? null : { atla: 'Araç gideri görülmedi.' };
    const ol = t * 0.3;
    if (kk >= ol * 0.7) return { temiz: `Araç giderlerinin karşılığında ${tl(kk)} KKEG ayrılmış.` };
    return { sev: ol > c.onem / 2 ? 2 : 1, baslik: `${tl(t)} araç giderinin %30’u KKEG ayrılmamış olabilir`, tutar: Math.round(ol),
      yorum: `Binek otomobil giderlerinin en çok %70’i indirilebilir. ${l.length} araç gideri kaydına karşılık KKEG hesabında ${kk ? 'yalnızca ' + tl(kk) + ' var' : 'kayıt yok'}. Binek araçsa ${tl(Math.round(ol))} matraha eklenmelidir.`,
      oneri: 'Kamyonet, kamyon gibi ticari araçların giderini ayırın, kısıtlama onlara uygulanmaz. Faaliyeti araç kiralama ya da taşımacılık olan firmada da uygulanmaz.', dayanak: 'GVK md. 40/5, KVK md. 6',
      kanit: sirala(l, i => c.borc[i]).slice(0, 60) };
  });

  kural(G.ver, 'Finansman gider kısıtlaması gerekiyor mu', c => {
    let yk = 0, oz = 0;
    const donemKar = topla(c.H.filter(x => +x.ana >= 600 && +x.ana < 800), x => -x.bakiye);
    for (const x of c.H) { const a = +x.ana, d = DUZENLEYICI.has(x.ana); if (a >= 300 && a < 500) { if (x.bakiye <= 0 || d) yk -= x.bakiye; } else if (a >= 500 && a < 600) oz -= x.bakiye; else if (a >= 100 && a < 300 && x.bakiye < 0 && !d && a >= 110) yk -= x.bakiye; }
    oz += donemKar;
    const h = c.H.filter(x => (+x.ana === 780 || +x.ana === 660 || +x.ana === 661 || +x.ana === 656));
    const y780 = topla(h.filter(x => x.ana === '780'), x => x.borc), fg = Math.max(y780, topla(h.filter(x => x.ana !== '780'), x => x.borc));
    if (!fg) return { atla: 'Finansman gideri yok.' };
    if (yk <= oz || yk <= 0) return { temiz: `Yabancı kaynak ${tl(yk)}, özkaynak ${tl(oz)}. Yabancı kaynak özkaynağı aşmadığı için kısıtlama gerekmiyor.` + (c.maliyetGun.length && c.son - c.maliyetGun[c.maliyetGun.length - 1] > 35 ? ' Son dönemin maliyeti yazılınca yeniden bakılmalı.' : '') };
    const as = Math.min(1, (yk - Math.max(0, oz)) / yk), kk = Math.round(fg * as * 0.1);
    if (kk < 100000) return { temiz: `Yabancı kaynak özkaynağı aşıyor ama kısıtlanacak tutar ${tl(kk)}, önemsiz.` };
    return { sev: 2, baslik: `Finansman giderinin ${tl(kk)} kadarı matraha eklenebilir`, tutar: kk,
      yorum: `Yabancı kaynak ${tl(yk)}, özkaynak ${tl(oz)}. Yabancı kaynağın özkaynağı aşan kısmına düşen finansman giderinin %10’u KKEG sayılır. Yıllık finansman gideri ${tl(fg)}, aşan kısmın payı ${yuzde(as)}.`,
      oneri: 'Yatırımın maliyetine eklenen faizler ve banka masrafları kapsam dışıdır, onları ayırarak kesin tutarı hesaplayın. Dönem sonu bilançosuyla yeniden kontrol edin.', dayanak: 'KVK md. 11/1-i, 3490 sayılı Cumhurbaşkanı Kararı', kanit: sirala(h.flatMap(x => [...c.satirlar(x.i)]).filter(i => !c.ozel[i]), i => c.borc[i]).slice(0, 30) };
  });

  kural(G.son, 'Peşin ödenen sigorta ve abonelikler aylara bölünmüş mü', c => {
    const l = [];
    let bak = 0;
    for (const x of c.H) {
      const a = +x.ana;
      if (!giderHesabi(a) || /SGK|SGDP|ISSIZLIK|SOSYAL GUV|UCRET/.test(x.fad)) continue;
      const hs = /SIGORTA|POLICE|ABONELIK|LISANS/.test(x.fad);
      for (const i of c.satirlar(x.i)) { if (!c.borc[i] || c.ozel[i]) continue; if (!hs && !/s[iİ]gorta|pol[iİ][çc]e|y[ıi]ll[ıi]k|abonel[iİ]k|l[iİ]sans/i.test(c.v.acik[i])) continue; if (/SGK|SOSYAL GUV|YILLIK IZIN/.test(katla(c.v.acik[i]))) continue; bak++; if (c.borc[i] >= Math.max(1000000, c.onem / 10) && c.ay[i] > 0) l.push(i); }
    }
    if (!l.length) return bak ? { temiz: `${bak} sigorta ve abonelik kaydı incelendi, aylara bölünmesi gerekecek büyüklükte olan yok.` } : { atla: 'Sigorta ya da yıllık abonelik kaydı görülmedi.' };
    const t = topla(l, i => c.borc[i]), ert = topla(l, i => { const a = c.aylar[c.ay[i]].ay; return c.borc[i] * a / 12; });
    return { sev: ert > c.onem ? 2 : 1, baslik: `${tl(t)} sigorta ve yıllık ödeme tek seferde gider yazılmış`, tutar: Math.round(ert),
      yorum: `${l.length} kayıt var. Bir yıllık poliçe ya da abonelikse gelecek yıla düşen kısım bu yılın gideri olamaz. Hepsi 12 aylıksa sonraki yıla kalması gereken tutar ${tl(ert)} dolayında.`,
      oneri: 'Poliçelerin başlangıç ve bitiş tarihine bakın, gelecek yıla düşen kısmı 180 hesaba alın.', dayanak: 'VUK md. 283, 287', kanit: l };
  });

  kural(G.son, 'Dövizli hesaplar değerlenmiş mi', c => {
    const h = c.H.filter(x => +x.ana >= 100 && +x.ana < 500 && /\b(USD|EUR|EURO|AVRO|GBP|DOLAR|STERLIN|DOVIZ)\b/.test(x.fad) && Math.abs(x.bakiye) >= 1000000);
    if (!h.length) return { atla: 'Adında döviz geçen, bakiyesi olan hesap yok.' };
    const son = c.donemSonu ? c.son - 15 : c.son - 40, kf = c.H.some(x => ['646', '656', '780', '660'].includes(x.ana) && [...c.satirlar(x.i)].some(i => c.T[i] >= son && (x.ana === '646' || x.ana === '656' || /KUR|DEGERLEME/.test(katla(c.v.acik[i])))));
    if (kf) return { temiz: `${h.length} dövizli hesap var, dönem sonunda kur farkı kaydı görülüyor.` };
    const t = topla(h, x => Math.abs(x.bakiye));
    return { sev: 2, baslik: `${h.length} dövizli hesapta dönem sonu kur değerlemesi görünmüyor`, tutar: t,
      yorum: `Bu hesapların defter bakiyesi ${tl(t)}, ama son günlerde 646 ya da 656 hesaplarda kur farkı kaydı yok. Döviz alacağı ve borcu dönem sonunda resmi kurla yeniden hesaplanır.`,
      oneri: 'Hesapların döviz tutarını bulun, dönem sonu kuruyla çarpın, farkı 646 ya da 656 hesaba yazın.', dayanak: 'VUK md. 280',
      tablo: { bas: ['Hesap', 'Defter bakiyesi', 'Yön', 'Son hareket'], sag: [1], satir: h.map(x => [x.kod + ' ' + kisaAd(x.ad), kurus(Math.abs(x.bakiye)), x.bakiye > 0 ? 'Borç' : 'Alacak', tarih(x.son)]) }, kanit: [] };
  });

  kural(G.gid, 'Olması beklenen giderler defterde var mı', c => {
    const p = c.profil;
    if (!p || c.son - c.ilk < 80 || p.ciro < c.onem * 20) return { atla: 'En az üç aylık ve satışı olan bir defter gerekiyor.' };
    const gid = c.H.filter(x => { const a = +x.ana; return x.borc > 0 && (giderHesabi(a) || (a >= 630 && a <= 689) || a === 180 || a === 280); }), cari = c.H.filter(x => (x.ana === '320' || x.ana === '329' || x.ana === '381') && x.adet);
    const SAT = /ELEKTRIK (PERAKENDE|DAGITIM|SATIS|TEDARIK|TOPTAN|ENERJI)|ENERJI (PERAKENDE|SATIS|DAGITIM|TEDARIK|TOPTAN|TICARET|A ?S)|\bEDAS\b|\bEPSAS\b|ENERJISA|\bAYDEM\b|\bGEDIZ (EL|PER)|\bSEPAS\b|\bCK (BOGAZ|AKDENIZ|CAMLI|ENERJI)|DOGAL ?GAZ|\bIGDAS\b|BASKENTGAZ|\b(ISKI|ASKI|IZSU|BUSKI|KOSKI|MESKI|GASKI|ASAT|SASKI|ISU)\b|SU VE KANAL/;
    const ara = (ad, sat, on, ac) => {
      if (gid.some(x => ad.test(x.fad)) || (sat && cari.some(x => sat.test(x.fad)))) return true;
      for (let i = 0; i < c.n; i++) { const a = c.ana[i]; if (!(giderHesabi(a) || a === 320 || a === 329 || a === 191 || a === 689 || a === 632 || a === 381 || a === 150) || c.acilis[i]) continue; const t = c.v.acik[i]; if (on.test(t) && ac.test(katla(t))) return true; }
      return false;
    };
    const l = [], sk = SEKTOR[c.sektor], isyeri = p.tip === 'perakende' || ['yeme', 'imalat', 'ticaret'].includes(c.sektor), ayS = Math.round((c.son - c.ilk) / 30.4), ek = (ad, ne, ol, s) => l.push({ ad, ne, ol, s });
    if (!ara(/ELEKTRIK(?!LI| MALZ|.{0,3}TESIS)|ENERJI|DOGAL ?GAZ|\bSU (GID|VE|FAT|BED|TUK)|^SU\b|ISINMA/, SAT, /elektr|enerj|gaz|sk[iİ]\b|\bsu\b|eda[şs]|epsa[şs]|sepa[şs]/i, new RegExp(SAT.source + '|ELEKTRIK (FATURA|TUKETIM|BEDEL|GIDER)|\\bSU (FATURA|TUKETIM|BEDEL|GIDER)')))
      ek('Elektrik, su ve doğalgaz', c.sektor === 'yeme' ? 'Mutfağı ve soğutucusu olan bir iş yeri bunlarsız çalışmaz' : c.sektor === 'imalat' ? 'Üretim yapan bir yerde her ay fatura beklenir' : 'İş yeri kullanan her firmada beklenir', isyeri ? 'Fatura mal sahibinin ya da AVM’nin üzerine kesiliyor, yansıtılmamış olabilir' : 'Kiraya dahil olabilir', isyeri ? 2 : 1);
    if (!ara(/\bKIRA/, null, /k[iİ]ra/i, /\bKIRA/) && !c.H.some(x => x.ana === '252' && x.bakiye > 0) && c.sektor !== 'nakliye')
      ek('Kira', 'Kendi binası görünmüyor (252 hesap yok)', 'İş yeri ortağa aitse emsal kira ve stopaj konusu doğar', isyeri ? 2 : 1);
    if (!c.H.some(x => (x.ana === '335' || x.ana === '361') && x.adet > 1) && !(p.kat.personel && topla([...p.kat.personel], x => x) > 0) && p.ciro > c.onem * 60)
      ek('Personel ve SGK', `${tl(p.ciro)} ciro çalışansız görünüyor`, 'Çalışan başka firmada kayıtlı olabilir ya da bordro işlenmemiştir', 2);
    if (p.pay.pos > 0.15 && !(p.kat.komisyon && topla([...p.kat.komisyon], x => x) > 0))
      ek('POS komisyonu', `Satışın ${yuzde(p.pay.pos, 0)} kadarı kartla`, 'Banka komisyonu keserek yatırır; satış net tutardan yazılmış olabilir', 2);
    if (!ara(/MUSAVIR|MUHASEB|DENETIM|\bSMMM\b|\bYMM\b/, /MUSAVIR|MUHASEB|\bSMMM\b|\bYMM\b/, /m[üu][şs]av|muhaseb|smmm|ymm/i, /MUSAVIR|MUHASEB|\bSMMM\b|\bYMM\b/))
      ek('Mali müşavirlik ücreti', 'Defter tutan her firmada beklenir', 'Makbuz ya da fatura kesilmemiş olabilir', 1);
    if (c.sektor === 'nakliye' && !(p.kat.yakit && topla([...p.kat.yakit], x => x) > 0)) ek('Akaryakıt', 'Taşımacılık yapan firmanın ana gideri', 'Taşeron araç kullanılıyor olabilir', 2);
    if (!l.length) return { temiz: 'Elektrik, kira, personel, müşavirlik gibi her firmada beklenen giderlerin kaydı var.' };
    const b = l.filter(x => x.s === 2), h = b.length ? b : l;
    return { sev: b.length ? 2 : 1, baslik: `${listele(h.map((x, i) => i ? x.ad.charAt(0).toLocaleLowerCase('tr') + x.ad.slice(1) : x.ad), 4)} gideri defterde yok`.replace('POS komisyonu gideri', 'POS komisyonu').replace('ücreti gideri', 'ücreti'), tutar: 0,
      yorum: `${sk && c.sektor === 'yeme' ? 'Yemek ve içecek satan bir işletmede' : sk && c.sektor === 'imalat' ? 'Üretim yapan bir firmada' : 'Bu büyüklükte bir firmada'} ${ayS} ay boyunca ${h.length > 1 ? 'bu giderlerin' : 'bu giderin'} hiç görünmemesi olağan değil. ${h[0].ol}. Yazılmayan gider hem kârı hem indirilecek KDV’yi yanlış gösterir.`,
      oneri: 'Aboneliklerin ve sözleşmelerin kimin adına olduğunu sorun. Firma adınaysa faturaları isteyin, mal sahibi adınaysa yansıtma faturası gerekir.', dayanak: 'VUK md. 227, KDVK md. 29',
      tablo: { bas: ['Beklenen gider', 'Neden bekleniyor', 'Ne olmuş olabilir'], satir: l.map(x => [x.ad, x.ne, x.ol]) }, kanit: [] };
  });

  kural(G.gid, 'Satış büyürken bordro yerinde mi saymış', c => {
    const p = c.profil, per = p && p.kat.personel;
    if (!per || !['yeme', 'imalat', 'insaat', 'hizmet', 'nakliye', 'ticaret'].includes(c.sektor)) return { atla: 'Bordro kaydı ya da firmanın işi belli değil.' };
    const sg = c.ilk + (() => { let d = c.gunSatis.length - 1; while (d > 0 && c.gunSatis[d] <= 0) d--; return d; })(), ay = c.aylar.map((_, m) => m).filter(m => c.aylar[m].son <= sg + 3 && per[m] > 0 && c.satisAy[m] > 0);
    if (ay.length < 7) return { atla: 'Karşılaştırma için en az 7 tam ay gerekiyor.' };
    const or = (f, l) => topla(l, m => f[m]) / l.length, b = ay.slice(0, 3);
    let en = null;
    for (let k = 3; k + 3 <= ay.length; k++) { const l = ay.slice(k, k + 3), t = or(c.satisAy, l); if (!en || t > en.t) en = { l, t }; }
    const g1 = en.t / or(c.satisAy, b) - 1, g2 = or(per, en.l) / or(per, b) - 1;
    if (g1 < 0.5 || g2 > g1 * 0.3) return { temiz: 'Personel gideri satışla birlikte hareket etmiş ya da satışta büyük bir sıçrama yok.' };
    const ad = l => c.aylar[l[0]].ad + ' – ' + c.aylar[l[l.length - 1]].ad;
    return { sev: g1 >= 0.8 && ['yeme', 'imalat', 'insaat'].includes(c.sektor) ? 2 : 1, baslik: `Satış ${yuzde(g1, 0)} artarken personel gideri ${g2 > 0.01 ? yuzde(g2, 0) + ' artmış' : 'artmamış'}`, tutar: Math.round(or(per, en.l)),
      yorum: `${ad(b)} döneminde ayda ortalama ${tl(or(c.satisAy, b))} satış ve ${tl(or(per, b))} personel gideri var. ${ad(en.l)} döneminde satış ${tl(en.t)} olmuş, personel gideri ${tl(or(per, en.l))}. Aynı ekip bu yükü kaldırmış olabilir; ek çalışan, yevmiyeli ya da başka firmadan gelen personel varsa kaydı aranmalı.`,
      oneri: 'Yoğun aylarda kimlerin çalıştığını sorun. Sigortasız çalışan çıkarsa idari para cezası ve geriye dönük prim doğar; dışarıdan hizmet alındıysa faturası olmalı.', dayanak: '5510 sayılı Kanun md. 86, 102',
      tablo: { bas: ['Ay', 'Net satış', 'Personel gideri', 'Satışa oranı'], sag: [1, 2, 3], satir: ay.map(m => [c.aylar[m].ad, kurus(c.satisAy[m]), kurus(per[m]), yuzde(per[m] / c.satisAy[m])]) }, kanit: [] };
  });

  const yasTablo = l => l.slice(0, 20).map(x => [kisaAd(x.ad), kurus(x.t), ...x.y.map(y => y ? kurus(y) : '')]);

  kural(G.cari, 'Müşteri alacakları zamanında tahsil ediliyor mu', c => {
    const a = c.profil && c.profil.alacak;
    if (!a || !a.l.length || a.t < c.onem / 2) return { atla: 'Açık müşteri alacağı yok ya da önemsiz.' };
    if (c.son - c.ilk < 100) return { atla: 'Yaşlandırma için en az 100 günlük defter gerekiyor.' };
    const e = a.g[3];
    if (e < c.onem / 2) return { temiz: `${tl(a.t)} açık alacağın ${tl(a.g[0])} kadarı son 30 güne ait, 90 günü geçen önemli bir tutar yok.` };
    const l = a.l.filter(x => x.y[3] > 0).sort((x, y) => y.y[3] - x.y[3]);
    return { sev: e > c.onem * 2 || e > a.t * 0.4 ? 2 : 1, baslik: `${tl(e)} müşteri alacağı 90 günü geçmiş`, tutar: e,
      yorum: `Açık alacak toplamı ${tl(a.t)}, bunun ${yuzde(e / a.t, 0)} kadarı 90 günden eski. En büyüğü ${kisaAd(l[0].ad)}, ${tl(l[0].y[3])}` + (l[0].y[3] > e * 0.5 ? (l[0].y[3] > e * 0.985 ? '; gecikmenin tamamı bu müşteride.' : `; gecikmenin ${yuzde(l[0].y[3] / e, 0)} kadarı tek başına bu müşteride.`) : '.'),
      oneri: 'Bu müşterilerle mutabakat yapıp ödeme tarihi alın. Dava ya da icraya konu olan alacak için şüpheli alacak karşılığı ayrılabilir; karşılık, alacağın şüpheli hale geldiği yıl ayrılmalıdır.', dayanak: 'VUK md. 323',
      tablo: { bas: ['Müşteri', 'Toplam', '0–30 gün', '31–60', '61–90', '90 günden eski'], sag: [1, 2, 3, 4, 5], satir: yasTablo(l) }, kanit: l.slice(0, 8).flatMap(x => [...c.satirlar(x.i)].filter(i => c.alacak[i] > 0).slice(-2)) };
  });

  kural(G.cari, 'Satıcı borçları gecikiyor mu', c => {
    const a = c.profil && c.profil.borc;
    if (!a || !a.l.length || a.t < c.onem / 2) return { atla: 'Açık satıcı borcu yok ya da önemsiz.' };
    if (c.son - c.ilk < 100) return { atla: 'Yaşlandırma için en az 100 günlük defter gerekiyor.' };
    const e = a.g[3];
    if (e < c.onem) return { temiz: `${tl(a.t)} satıcı borcunun ${tl(a.g[0] + a.g[1])} kadarı son 60 güne ait, uzun süre geciken önemli borç yok.` };
    const l = a.l.filter(x => x.y[3] > 0).sort((x, y) => y.y[3] - x.y[3]);
    return { sev: e > c.onem * 4 ? 2 : 1, baslik: `Satıcılara ${tl(e)} borç 90 günü geçmiş`, tutar: e,
      yorum: `Satıcılara toplam borç ${tl(a.t)}. 90 günü geçen kısmın en büyüğü ${kisaAd(l[0].ad)}, ${tl(l[0].y[3])}. Borç gerçekten duruyorsa vade farkı ve sevkiyatın durması riski vardır; ödenmiş ama işlenmemişse cari hesap yanlıştır.`,
      oneri: 'En eski borçlardan başlayarak satıcıların ekstresini isteyin. Gerçekten ödenmeyecek borç varsa gelir yazılması gerekir.', dayanak: 'TTK md. 1530, VUK md. 324',
      tablo: { bas: ['Satıcı', 'Toplam', '0–30 gün', '31–60', '61–90', '90 günden eski'], sag: [1, 2, 3, 4, 5], satir: yasTablo(l) }, kanit: l.slice(0, 8).flatMap(x => [...c.satirlar(x.i)].filter(i => c.borc[i] > 0).slice(-2)) };
  });

  kural(G.cari, 'Satış tek müşteriye mi bağlı', c => {
    const p = c.profil;
    if (!p || p.tip === 'perakende' || p.pay.cari < 0.4 || !p.musteri.l.length) return { atla: 'Satış belirli müşterilere cari hesapla yapılmıyor.' };
    const l = p.musteri.l, e = l[0], u5 = topla(l.slice(0, 5), x => x.pay);
    if (e.pay < 0.35 || c.sektor === 'insaat') return { temiz: `${p.musteri.n} müşteriye satış var, en büyüğünün payı ${yuzde(e.pay, 0)}.` };
    const ac = p.alacak.l.find(x => x.i === e.i);
    return { sev: ac && ac.t > c.onem * 3 ? 2 : 1, baslik: `Satışın ${yuzde(e.pay, 0)} kadarı tek müşteriye: ${kisaAd(e.ad)}`, tutar: e.t,
      yorum: (p.musteri.n > 5 ? `${p.musteri.n} müşterinin ilk beşi satışın ${yuzde(u5, 0)} kadarını oluşturuyor.` : `Satış yapılan toplam ${p.musteri.n} müşteri var.`) + (ac ? ` ${kisaAd(e.ad)} şu anda ${tl(ac.t)} borçlu` + (ac.y[2] + ac.y[3] > ac.t * 0.2 ? `, bunun ${tl(ac.y[2] + ac.y[3])} kadarı 60 günü geçmiş.` : '.') : '') + ' Bu müşteri ödemeyi keserse ya da başka firmaya geçerse firmanın nakdi doğrudan etkilenir.',
      oneri: 'Bu müşteri için yazılı sözleşme, teminat ya da alacak sigortası düşünülebilir. Yeni müşteri hedefi koymak da patronla konuşulacak bir konudur.',
      tablo: { bas: ['Müşteri', 'Satış (KDV dahil)', 'Pay'], sag: [1, 2], satir: l.slice(0, 8).map(x => [kisaAd(x.ad), kurus(x.t), yuzde(x.pay)]) }, kanit: [] };
  });

  kural(G.nak, 'Kullanılan kredinin faizi yazılmış mı', c => {
    const k = c.profil && c.profil.kredi;
    if (!k || k.ort < c.onem) return { atla: 'Defterde önemli bir banka kredisi yok.' };
    const yil = (c.son - c.ilk + 1) / 365, o = k.faiz / k.ort / yil;
    if (o >= 0.1) return { temiz: `Ortalama ${tl(k.ort)} kredi için ${tl(k.faiz)} finansman gideri yazılmış.` };
    return { sev: 2, baslik: k.faiz ? `${tl(k.ort)} kredi için yalnızca ${tl(k.faiz)} faiz yazılmış` : 'Banka kredisi var, faiz gideri yazılmamış', tutar: Math.round(k.ort),
      yorum: `${c.dn.ic} ortalama ${tl(k.ort)} kredi kullanılmış, finansman gideri hesabında ${k.faiz ? tl(k.faiz) : 'kayıt'} ${k.faiz ? 'var' : 'yok'}. Faiz, taksit ödemesinin içinde anaparadan düşülmüş ya da hiç işlenmemiş olabilir.`,
      oneri: 'Bankadan ödeme planını alın, her taksitin anapara ve faizini ayırın. Dönem sonuna kadar işleyen faizi de tahakkuk ettirin.', dayanak: 'VUK md. 281, 285', kanit: [] };
  });

  kural(G.gid, 'Bir gider satıştan hızlı mı artmış', c => {
    const p = c.profil;
    if (!p) return { atla: 'Gider dağılımı çıkarılamadı.' };
    const ciro = m => c.satisAy[m] > 0 ? c.satisAy[m] : 0, ay = c.aylar.map((_, m) => m).filter(m => c.aylar[m].son <= Math.max(p.alan.satis, 0) + 5 && c.ayBitti(m));
    if (ay.length < 7) return { atla: 'Karşılaştırma için en az 7 tam ay gerekiyor.' };
    const oranli = ay.filter(m => ciro(m) > 0).length === ay.length, l = [];
    for (const [k, v] of Object.entries(p.kat)) {
      if (['diger', 'vergi', 'amortisman', 'huzur', 'faiz', 'sigorta', 'bakim', 'komisyon'].includes(k)) continue;
      const ilkA = ay.findIndex(m => v[m] > 0), ayT = ay;
      if (ilkA < 0) continue;
      const ay2 = ayT.slice(ilkA), d = ay2.filter(m => v[m] > 0);
      if (ay2.length < 6 || d.length < ay2.length * 0.75) continue;
      const deg = m => v[m], or = m => oranli ? v[m] / ciro(m) : 1, md = medyan(d.map(deg)), mo = medyan(d.map(or));
      let kay = null, iyi = Infinity, qi = 0;
      const sse = l => { const o = topla(l, m => v[m]) / l.length; return topla(l, m => (v[m] - o) ** 2); };
      for (let q = 3; q <= ay2.length - 2; q++) { const h = sse(ay2.slice(0, q)) + sse(ay2.slice(q)); if (h < iyi) { iyi = h; qi = q; } }
      {
        const a = ay2.slice(0, qi).filter(m => v[m] > 0), b = ay2.slice(qi);
        if (a.length >= 3) {
          const a1 = medyan(a.map(deg)), b1 = medyan(b.map(deg)), a2 = medyan(a.map(or)), b2 = medyan(b.map(or)), f = topla(b, m => v[m] - (oranli ? a2 * ciro(m) : a1));
          const dz = b.map(m => v[m]).filter(x => x > 0);
          if (b1 > a1 * 1.25 && (!oranli || b2 > a2 * 1.25) && f > c.onem / 2 && (b.length > 2 || Math.max(...dz) < Math.min(...dz) * 1.5)) { const tp = b.reduce((p, m) => v[m] > v[p] ? m : p); kay = { t: 'k', q: b[0], a1, b1, a2, b2, f, tp: v[tp] > b1 * 1.6 ? tp : -1 }; }
        }
      }
      const tek = d.filter(m => v[m] > md * 1.35 && or(m) > mo * 1.35 && v[m] - (oranli ? mo * ciro(m) : md) > c.onem / 3);
      if (kay) l.push({ k, ...kay }); else if (tek.length === 1 || tek.length === 2) { const m = sirala(tek, z => v[z])[0]; l.push({ k, t: 't', m, a1: md, b1: v[m], a2: mo, b2: or(m), f: v[m] - (oranli ? mo * ciro(m) : md) }); }
    }
    if (!l.length) return { temiz: 'Düzenli giderlerin hiçbiri satıştan belirgin biçimde kopmamış.' };
    l.sort((x, y) => y.f - x.f);
    const y = l[0], ad = k => Profil.KATAD[k], ag = k => /gider|kira/i.test(ad(k)) ? ad(k) : ad(k) + ' gideri', enB = z => { const u = [...p.hk].filter(([, k]) => k === z.k).flatMap(([h]) => [...c.satirlar(h)]).filter(i => !c.ozel[i] && c.borc[i] && c.ay[i] === z.m).sort((a, b) => c.borc[b] - c.borc[a])[0]; return u !== undefined && c.borc[u] > z.f * 0.6 ? ` O ayın en büyük kaydı ${tarih(c.T[u])} tarihli ${tl(c.borc[u])} (${kisaAd(sade(c.v.acik[u]))}).` : ''; }, yz = (z, tam) => (tam ? ag(z.k) + ' ' : '') + (z.t === 'k' ? `${c.aylar[z.q].ad} ayına kadar ayda ortalama ${tl(z.a1)} iken sonrasında ${tl(z.b1)} olmuş` + (oranli ? `; satışa oranı ${yuzde(z.a2)} iken ${yuzde(z.b2)}.` : '.') + (z.tp >= 0 ? ` En yüksek ay ${c.aylar[z.tp].ad}, ${tl(p.kat[z.k][z.tp])}.` : '') : `${c.aylar[z.m].ad} ayında ${tl(z.b1)}, diğer aylarda ortalama ${tl(z.a1)}` + (oranli ? `; satışa oranı o ay ${yuzde(z.b2)}, normalde ${yuzde(z.a2)}.` : '.') + enB(z)), prs = l.every(z => z.k === 'personel');
    return { sev: topla(l, z => z.f) > c.onem * 2 ? 2 : 1, baslik: l.length === 1 ? (y.t === 'k' ? `${ag(y.k)} ${c.aylar[y.q].ad} ayından bu yana ${oranli ? 'satıştan hızlı ' : ''}artmış` : `${ag(y.k)} ${c.aylar[y.m].ad} ayında olağanın çok üzerinde`) : `${l.length} gider kalemi ${oranli ? 'satıştan hızlı ' : ''}artmış: ${listele(l.map((z, i) => i ? ad(z.k).toLocaleLowerCase('tr') : ad(z.k)), 3)}`, tutar: Math.round(topla(l, z => z.f)),
      yorum: yz(y, l.length > 1) + (l[1] ? ' ' + yz(l[1], 1) : '') + ` Eski düzey sürseydi toplam gider ${tl(topla(l, z => z.f))} daha az olurdu.`,
      oneri: prs ? 'Artışın zamdan mı, yeni çalışanlardan mı, fazla mesaiden mi geldiğini bordrolardan ayırın; iş hacmi aynı oranda artmadıysa nedeni sorulmalı.' : 'Artış fiyattan mı, tüketimden mi, yoksa başka döneme ya da başka firmaya ait bir faturadan mı geliyor bakın. O ayların faturalarını yan yana koymak çoğu zaman cevabı verir.',
      tablo: { bas: ['Ay', ...l.slice(0, 4).map(z => ad(z.k)), ...(oranli ? ['Net satış'] : [])], sag: l.slice(0, 4).map((_, i) => i + 1).concat(oranli ? [Math.min(4, l.length) + 1] : []), satir: ay.map(m => [c.aylar[m].ad, ...l.slice(0, 4).map(z => kurus(p.kat[z.k][m])), ...(oranli ? [kurus(ciro(m))] : [])]) },
      kanit: sirala([...p.hk].filter(([, k]) => k === y.k).flatMap(([h]) => [...c.satirlar(h)]).filter(i => !c.ozel[i] && c.borc[i] && (y.t === 'k' ? c.ay[i] >= y.q : c.ay[i] === y.m)), i => c.borc[i]).slice(0, 30) };
  });

  kural(G.ver, 'Hakedişlerden stopaj kaydedilmiş mi', c => {
    const p = c.profil;
    if (!p || p.hak < c.onem) return { atla: 'Yıllara yayılan iş hakedişi yok.' };
    const o = p.hakS / p.hak;
    if (o >= 0.0085) return { temiz: `${tl(p.hak)} hakedişin ${yuzde(o)} kadarı stopaj olarak kaydedilmiş.` };
    return { sev: 2, baslik: `${tl(p.hak)} hakedişte stopaj kaydı ${p.hakS ? 'eksik' : 'yok'}`, tutar: Math.round(p.hak * 0.05),
      yorum: `Yıllara yayılan inşaat ve onarım işinde işveren hakedişten kesinti yapar; genel oran %5, raylı sistem ve gemi gibi bazı işlerde %1. Defterde bu kesinti ${p.hakS ? `yalnızca ${tl(p.hakS)}` : 'hiç görünmüyor'}.`,
      oneri: 'Hakediş faturalarında stopaj satırı var mı bakın. Kesildiyse 295 hesaba alın ki iş bitince vergiden düşülebilsin; iş aynı yıl içinde bittiyse kesinti gerekmez.', dayanak: 'GVK md. 42, 94/3, KVK md. 15', kanit: [] };
  });

  function tablolar(c) {
    const anaT = new Map();
    for (const x of c.H) { const a = anaT.get(x.ana) || { kod: x.ana, ad: ANA_AD[x.ana] || '', borc: 0, alacak: 0, bakiye: 0, adet: 0, alt: [] }; a.borc += x.borc; a.alacak += x.alacak; a.bakiye += x.bakiye; a.adet += x.adet; a.alt.push({ i: x.i, kod: x.kod, ad: x.ad, borc: x.borc, alacak: x.alacak, bakiye: x.bakiye, adet: x.adet, son: tarih(x.son) }); anaT.set(x.ana, a); }
    const mizan = [...anaT.values()].sort((a, b) => a.kod.localeCompare(b.kod));
    for (const a of mizan) { a.alt.sort((x, y) => x.kod.localeCompare(y.kod, 'tr')); if (!a.ad) a.ad = a.alt[0].ad; }
    const kapaliN = i => c.F[c.fisIdx[i]].kapanis;
    const ay6 = new Map();
    for (let i = 0; i < c.n; i++) { const a = c.ana[i]; if (a < 600 || a >= 690 || kapaliN(i)) continue; const m = ay6.get(a) || ay6.set(a, new Float64Array(c.ayN)).get(a); m[c.ay[i]] += c.alacak[i] - c.borc[i]; }
    const cey = []; { let k = 0; while (k < c.ayN) { const q = Math.floor(c.aylar[k].ay / 3), s = k; while (k < c.ayN && Math.floor(c.aylar[k].ay / 3) === q && c.aylar[k].yil === c.aylar[s].yil) k++; cey.push({ ad: c.aylar[s].kisa + '–' + c.aylar[k - 1].kisa, bas: s, son: k - 1 }); } }
    const grup = (f) => { const r = new Float64Array(c.ayN); for (const [a, m] of ay6) if (f(a)) for (let k = 0; k < c.ayN; k++) r[k] += m[k]; return r; };
    const GT = [['Brüt satışlar', a => a >= 600 && a <= 602], ['Satış indirimleri', a => a >= 610 && a <= 612], ['Net satışlar', a => a >= 600 && a <= 612, 1], ['Satışların maliyeti', a => a >= 620 && a <= 623], ['Brüt kâr', a => a >= 600 && a <= 623, 1], ['Pazarlama ve satış giderleri', a => a === 631], ['Genel yönetim ve Ar-Ge giderleri', a => a === 632 || a === 630], ['Faaliyet kârı', a => a >= 600 && a <= 632, 1], ['Diğer faaliyet gelirleri', a => a >= 640 && a <= 649], ['Komisyon ve diğer faaliyet giderleri', a => a >= 650 && a <= 659], ['Finansman giderleri', a => a === 660 || a === 661], ['Olağandışı gelirler', a => a >= 670 && a <= 679], ['Olağandışı giderler ve KKEG', a => a >= 680 && a <= 689], ['Dönem kârı (vergi öncesi)', a => a >= 600 && a <= 689, 1]];
    const gelir = GT.map(([ad, f, kalin]) => { const m = grup(f); return { ad, kalin: !!kalin, deger: [...cey.map(q => { let t = 0; for (let k = q.bas; k <= q.son; k++) t += m[k]; return t; }), topla([...m], x => x)] }; }).filter(x => x.kalin || x.deger.some(y => Math.abs(y) > 0));
    const bekleyen = topla(c.H.filter(x => +x.ana >= 700 && +x.ana < 800), x => x.bakiye);

    let don = 0, kv = 0, dur = 0, uv = 0, oz = 0, stok = 0, hazir = 0;
    for (const x of c.H) {
      const a = +x.ana, d = DUZENLEYICI.has(x.ana), b = x.bakiye;
      if (a < 200) { if (b >= 0 || d || a < 110) don += b; else kv += -b; if (a >= 150 && a < 160) stok += b; if (a < 120) hazir += b; }
      else if (a < 300) dur += b;
      else if (a < 400) { if (b <= 0 || d) kv += -b; else don += b; }
      else if (a < 500) { if (b <= 0 || d) uv += -b; else dur += b; }
      else if (a < 600) oz += -b;
      else if (a < 800) oz += -b;
    }
    const bilanco = { donen: don, duran: dur, kvyk: kv, uvyk: uv, oz, stok, hazir };
    const oran = [];
    if (kv > 0) { oran.push(['Cari oran', don / kv, 'Kısa vadeli borcun karşısındaki dönen varlık. 1,5 – 2 rahat kabul edilir.']); oran.push(['Asit-test oranı', (don - stok) / kv, 'Stoklar satılmadan borç ödeme gücü. 1 civarı beklenir.']); oran.push(['Nakit oranı', hazir / kv, `Kasa${c.H.some(x => x.ana === '101' && x.bakiye > 100) ? ', banka ve eldeki çeklerin' : ' ve bankanın'} kısa vadeli borca oranı. 0,2 altı sıkışıklık işareti.`]); }
    if (don + dur > 0) oran.push(['Borç / varlık', (kv + uv) / (don + dur), 'Varlıkların ne kadarı borçla alınmış. 0,5 altı güvenli sayılır.']);
    const ds = donemler(c);
    if (ds.length) { const s = topla(ds, x => x.satis), m = topla(ds, x => x.maliyet); oran.push(['Brüt kâr marjı', (s - m) / s, ds[0].ad.split(' – ')[0] + ' – ' + c.aylar[ds[ds.length - 1].son].ad + ' arası, maliyeti kapatılan dönem.', 1]); }

    const alim = new Float64Array(c.ayN), gider = new Float64Array(c.ayN), pers = new Float64Array(c.ayN), kom = new Float64Array(c.ayN);
    for (let i = 0; i < c.n; i++) {
      const a = c.ana[i];
      if (c.ozel[i]) continue;
      if (a >= 150 && a <= 157) { if (c.borc[i]) alim[c.ay[i]] += c.borc[i]; }
      else if (giderHesabi(a)) { const f = c.H[c.hesap[i]].fad; if (/UCRET|SGK|SGDP|ISSIZLIK|HUZUR|MAAS|KIDEM/.test(f)) pers[c.ay[i]] += c.borc[i]; else if (!/ILK MADDE|MALZEME GIDER/.test(f)) gider[c.ay[i]] += c.borc[i]; }
      else if (a === 653) kom[c.ay[i]] += c.borc[i] - c.alacak[i];
    }
    const aylik = c.aylar.map((a, m) => ({ ad: a.ad, kisa: a.kisa, satis: c.satisAy[m], alim: alim[m], personel: pers[m], gider: gider[m], komisyon: kom[m] }));

    const kdv = [];
    if (c.H.some(x => x.ana === '391')) {
      const od = c.H.filter(x => x.ana === '360' && /ODENECEK KDV$|^ODENECEK KDV|0015|^OD KDV$/.test(x.fad.replace(/\./g, '')) && !/SORUMLU|KDV ?2|TEVKIFAT/.test(x.fad));
      for (let m = 0; m < c.ayN; m++) {
        let h = 0, i1 = 0, dv = 0, o = 0;
        for (const x of c.H) if (x.ana === '391') for (const i of c.satirlar(x.i)) if (c.ay[i] === m && c.alacak[i] && !c.acilis[i]) h += c.alacak[i];
        for (const x of c.H) if (x.ana === '191') for (const i of c.satirlar(x.i)) if (c.ay[i] === m && c.borc[i] && !c.acilis[i]) i1 += c.borc[i];
        const g = c.gunluk(c.hesapListe(x => x.ana === '190')); dv = g[Math.min(c.son, c.aylar[m].son) - c.ilk] || 0;
        for (const x of od) for (const i of c.satirlar(x.i)) if (c.ay[i] === m && c.alacak[i] && !c.acilis[i] && !(c.alacak[i] < 200000 && c.alacak[i] < h * 0.02)) o += c.alacak[i];
        kdv.push({ ad: c.aylar[m].ad, matrah: c.satisAy[m], hesaplanan: h, indirilecek: i1, devreden: dv, odenecek: o });
      }
    }
    const saticilar = sirala(c.H.filter(x => x.ana === '320'), x => x.alacak - Math.max(0, -x.devir)).slice(0, 15).map(x => ({ i: x.i, ad: x.ad, alim: x.alacak - Math.max(0, -x.devir), odeme: x.borc, bakiye: x.bakiye })).filter(x => x.alim > 0);
    const hg = [0, 0, 0, 0, 0, 0, 0], hn = [0, 0, 0, 0, 0, 0, 0];
    for (let d = 0; d < c.gunSatis.length; d++) if (c.gunSatis[d] > 0) { const w = (tarihNesne(c.ilk + d).getUTCDay() + 6) % 7; hg[w] += c.gunSatis[d]; hn[w]++; }
    let yuz = null;
    if (ds.length) {
      const sm = ds[ds.length - 1].son, k = new Map(), ek = (a, t) => k.set(a, (k.get(a) || 0) + t), DG = 'Diğer işletme gideri';
      const kalemAd = h => { const q = c.profil && c.profil.hk.get(h); return !q || q === 'diger' || q === 'vergi' ? DG : q === 'taseron' ? ({ hizmet: 'Dışarıdan alınan hizmet', insaat: 'Taşeron', imalat: 'Fason işçilik' })[c.sektor] || 'Taşeron ve fason' : Profil.KATAD[q]; };
      const toparla = (l, net) => { const b = l.filter(x => x[0] !== DG && (x[1] < 0 || x[1] >= net * 0.008 || /olağandışı|gelirler|Faiz/.test(x[0]))), d = topla(l.filter(x => !b.includes(x)), x => x[1]); return [...b, ...(Math.abs(d) > net * 0.0005 ? [[DG, d]] : [])].filter(x => Math.abs(x[1]) > net * 0.0005).sort((p, q) => q[1] - p[1]); };
      let net = 0, kar = 0, yedi = 0, alti = 0;
      for (let i = 0; i < c.n; i++) {
        const a = c.ana[i];
        if (c.ay[i] > sm || c.acilis[i] || kapaliN(i)) continue;
        const x = c.borc[i] - c.alacak[i];
        if (a >= 600 && a <= 612) net -= x;
        if (a >= 600 && a < 690) kar -= x;
        if (a >= 620 && a <= 632) alti += x;
        if (a >= 640 && a <= 649) ek('Diğer gelirler (+)', x);
        if (a >= 650 && a <= 659) ek('Kart ve POS komisyonu', x);
        if (a === 660 || a === 661) ek('Faiz ve banka masrafı', x);
        if (a >= 670 && a < 690) ek('Kabul edilmeyen ve olağandışı', x);
        if (giderHesabi(a) && a !== 780 && a !== 797 && !c.F[c.fisIdx[i]].yansitma) {
          ek(kalemAd(c.hesap[i]), x); yedi += x;
        }
      }
      if (net > 0 && Math.abs(alti - yedi) < net * 0.02) {
        if (Math.abs(alti - yedi) > 100) ek('Diğer işletme gideri', alti - yedi);
        yuz = { ad: c.aylar[ds[0].bas].ad + ' – ' + c.aylar[sm].ad, net, kar, kalem: toparla([...k], net) };
      } else if (net > 0) {
        const top6 = (f) => { let t = 0; for (let i = 0; i < c.n; i++) if (f(c.ana[i]) && c.ay[i] <= sm && !kapaliN(i)) t += c.borc[i] - c.alacak[i]; return t; };
        const yonetim = t63 => {
          const m = new Map(), var7 = c.H.some(x => ['750', '760', '770'].includes(x.ana) && x.borc > 0);
          let t = 0;
          for (let i = 0; i < c.n; i++) { const a = c.ana[i]; if (c.ay[i] > sm || c.acilis[i] || kapaliN(i) || c.F[c.fisIdx[i]].yansitma || !(var7 ? a === 750 || a === 760 || a === 770 : a >= 630 && a <= 632)) continue; const x = c.borc[i] - c.alacak[i], g = kalemAd(c.hesap[i]); m.set(g, (m.get(g) || 0) + x); t += x; }
          if (Math.abs(t - t63) > net * 0.02 || m.size < 2) return [['Pazarlama ve yönetim', t63]];
          m.set(DG, (m.get(DG) || 0) + t63 - t);
          return [...m];
        };
        yuz = { ad: c.aylar[ds[0].bas].ad + ' – ' + c.aylar[sm].ad, net, kar, kalem: toparla([['Satılan malın maliyeti', top6(a => a >= 620 && a <= 623)], ...yonetim(top6(a => a >= 630 && a <= 632)), ['Kart ve POS komisyonu', top6(a => a >= 650 && a <= 659)], ['Faiz ve banka masrafı', top6(a => a === 660 || a === 661)], ['Kabul edilmeyen ve olağandışı', top6(a => a >= 670 && a < 690)], ['Diğer gelirler (+)', top6(a => a >= 640 && a <= 649)]], net) };
      }
    }
    return { yuz, mizan, gelir, ceyrek: cey.map(q => q.ad), bekleyen, bilanco, oran, aylik, kdv, saticilar, hafta: hg.map((x, i) => hn[i] ? x / hn[i] : 0), donemler: ds };
  }

  function olgular(c, t, bulgular) {
    const NK = new Set([100, 102, 103, 108]), nakit = new Map();
    const gr = a => a === 101 || a === 120 || a === 121 || a === 340 || a === 391 || (a >= 600 && a <= 612) ? 'satis' : a === 320 || a === 321 || a === 329 || a === 159 || (a >= 150 && a < 158) ? 'satici' : a === 335 || a === 196 || a === 195 || a === 361 ? 'personel' : a === 360 || a === 368 || a === 369 || a === 193 || a === 190 || a === 370 || a === 371 ? 'vergi' : a === 331 || a === 131 || a === 231 || a === 431 || a === 500 || a === 501 ? 'ortak' : a === 653 ? 'komisyon' : (a >= 300 && a < 320) || a === 400 || a === 401 || a === 660 || a === 661 || a === 780 ? 'kredi' : a >= 250 && a < 270 ? 'yatirim' : (a >= 700 && a < 800) || a === 689 || a === 191 || a === 632 || a === 631 ? 'gider' : 'diger';
    const ortGun = new Float64Array(c.son - c.ilk + 1), ortKisi = new Map();
    let bas = 0, son = 0, enOrt = null;
    for (let i = 0; i < c.n; i++) if (NK.has(c.ana[i])) { son += c.net(i); if (c.acilis[i]) bas += c.net(i); }
    for (let f = 0; f < c.F.length; f++) {
      if (c.F[f].acilis || c.F[f].kapanis) continue;
      const l = c.fisSatir(f);
      if (!l.some(i => NK.has(c.ana[i]))) continue;
      for (const i of l) {
        if (NK.has(c.ana[i])) continue;
        const k = gr(c.ana[i]), n = c.net(i);
        nakit.set(k, (nakit.get(k) || 0) - n);
        if (k === 'ortak') {
          ortGun[c.T[i] - c.ilk] += n;
          const h = c.H[c.hesap[i]], y = ortKisi.get(h.i) || ortKisi.set(h.i, { ad: h.ad, ana: +h.ana, cikan: 0, giren: 0, bakiye: h.bakiye, en: 0, enT: 0 }).get(h.i);
          if (n > 0) y.cikan += n; else y.giren -= n;
          if (n > y.en) { y.en = n; y.enT = c.T[i]; }
          if (n > 0 && (!enOrt || n > enOrt.t)) enOrt = { t: n, g: c.T[i], ad: h.ad };
        }
      }
    }
    const ortAy = new Float64Array(c.ayN);
    ortGun.forEach((x, d) => { const g = tarihNesne(c.ilk + d); ortAy[(g.getUTCFullYear() - c.aylar[0].yil) * 12 + g.getUTCMonth() - c.aylar[0].ay] += x; });
    const top = topla([...ortAy], x => x);
    let pen = null;
    if (top > 0) for (let u = 2; u <= Math.min(6, c.ayN - 1) && !pen; u++) { let en = null; for (let m = 0; m + u <= c.ayN; m++) { const x = topla([...ortAy.slice(m, m + u)], z => z); if (!en || x > en.t) en = { bas: c.aylar[m].ad, son: c.aylar[m + u - 1].ad, n: u, t: x }; } if (en.t >= top * 0.7) pen = en; }

    const bul = x => bulgular.find(b => b.kural.includes(x)), gunu = s => Oku.tarihCoz(s), vb = bul('Vadesi geçmiş vergi');
    let vade = 0, vadeSonra = 0;
    if (vb && vb.tablo) { vade = Math.min(...vb.tablo.satir.map(r => gunu(r[2])).filter(x => x > 0)); if (vade < 1e9) for (let d = Math.max(0, vade - c.ilk); d < ortGun.length; d++) vadeSonra += ortGun[d]; }

    const IZ = { K16: 'Parası ödenip', K19: 'Az faturayla', K23: 'Ortak aynı zamanda', K35: 'büyük bakım ve demirbaş', K45: 'olağan tutarının', K48: 'iki kez ödeme', K49: 'art arda büyük', K50: 'firmanın işine', K51: 'peş peşe mi', K62: 'KDV’siz alış', K14: 'Firmalara borç', K71: 'Satıcı borçları gecikiyor' }, firmalar = [];
    const izB = Object.entries(IZ).map(([k, a]) => [k, bul(a)]).filter(x => x[1]);
    for (const x of c.H) {
      if ((x.ana !== '320' && x.ana !== '329') || !x.adet) continue;
      const ad = kisaAd(x.ad), iz = izB.filter(([, b]) => (b.tablo && b.tablo.satir.some(r => r.some(h => typeof h === 'string' && h.includes(ad)))) || b.kanitH.has(x.i)).map(y => y[0]);
      if (!iz.length) continue;
      const f = faturalar(c, x), n = f.length, tt = topla(f, i => c.alacak[i]), hs = new Map();
      if (!n && !iz.includes('K16') && !iz.includes('K14')) continue;
      for (const i of f) for (const j of c.fisSatir(c.fisIdx[i])) if (c.borc[j] && c.ana[j] !== 191 && c.ana[j] !== c.ana[i]) hs.set(c.hesap[j], (hs.get(c.hesap[j]) || 0) + c.borc[j]);
      const ode = [...c.satirlar(x.i)].filter(i => c.borc[i] > 0 && !c.ozel[i] && [...c.karsi(i)].some(odemeMi)), t0 = n ? Math.min(...f.map(i => c.T[i])) : 0, h1 = [...hs].sort((a, b) => b[1] - a[1])[0], eb = sirala(f, i => c.alacak[i])[0], once = n && x.devir === 0 ? ode.filter(i => c.T[i] < t0) : [];
      firmalar.push({ ad: x.ad, kod: x.kod, iz, n, t: tt, ilk: n ? t0 : 0, son: n ? Math.max(...f.map(i => c.T[i])) : 0, odenen: topla(ode, i => c.borc[i]), bakiye: x.bakiye, enB: eb === undefined ? 0 : c.alacak[eb], enBT: eb === undefined ? 0 : c.T[eb], hesap: h1 ? c.H[h1[0]].ana + ' ' + (ANA_AD[c.H[h1[0]].ana] || '') : '', hesapAd: h1 ? c.H[h1[0]].ad : '', once: topla(once, i => c.borc[i]), onceT: once.length ? c.T[once[0]] : 0 });
    }
    firmalar.sort((a, b) => b.iz.length - a.iz.length || b.t - a.t);

    const ol = [], ekle = (g, x, w) => { if (g) ol.push({ g, x, w }); };
    if (c.satis > 0) {
      let e = 0; c.gunSatis.forEach((x, d) => { if (x > c.gunSatis[e]) e = d; });
      if (c.gunSatis.filter(x => x > 0).length > 60) ekle(c.ilk + e, ['gunTepe', c.gunSatis[e]], 3);
    }
    if (enOrt && enOrt.t >= c.onem) ekle(enOrt.g, ['ortak', enOrt.t, enOrt.ad], 6);
    let bf = -1, bk = -1;
    for (const x of c.H) {
      const a = +x.ana;
      if (a === 320 || a === 329) { for (const i of faturalar(c, x)) if (bf < 0 || c.alacak[i] > c.alacak[bf]) bf = i; }
      else if (a === 300 || a === 303 || a === 400) for (const i of c.satirlar(x.i)) if (c.alacak[i] && !c.ozel[i] && (bk < 0 || c.alacak[i] > c.alacak[bk]) && [...c.karsi(i)].some(z => z === 102)) bk = i;
    }
    if (bf >= 0 && c.alacak[bf] >= c.onem) ekle(c.T[bf], ['fatura', c.alacak[bf], c.H[c.hesap[bf]].ad], 5);
    if (bk >= 0 && c.alacak[bk] >= c.onem) ekle(c.T[bk], ['kredi', c.alacak[bk], c.H[c.hesap[bk]].ad], 6);
    let b;
    if ((b = bul('Sermaye borcu gerçekten')) && b.sev === 3) ekle(c.T[b.kanitI[0]], ['sermaye', b.tutar], 6);
    if ((b = bul('Nakit satış kaydı'))) ekle(Math.max(...b.kanitI.map(i => c.T[i])), ['nakitSon'], 7);
    if ((b = bul('Satış kaydı olmayan gün')) && /^Son /.test(b.baslik)) { let d = c.gunSatis.length - 1; while (d > 0 && c.gunSatis[d] <= 0) d--; ekle(c.ilk + d, ['satisSon'], 7); }
    if (c.maliyetGun.length && c.son - c.maliyetGun[c.maliyetGun.length - 1] > 35) ekle(c.maliyetGun[c.maliyetGun.length - 1], ['maliyetSon'], 7);
    if (vade && vade < 1e9) ekle(vade, ['vade', vb.tutar, vb.tablo.satir.find(r => gunu(r[2]) === vade)[0].replace(/^\d+\s*/, '')], 7);
    for (const x of c.H) if (x.ana === '600' && x.adet > 20) { const s = c.satirlar(x.i), i0 = c.T[s[0]], i1 = c.T[s[s.length - 1]]; if (x.alacak < c.satis * 0.03) continue; if (i0 - c.ilk > 45) ekle(i0, ['kanalBas', x.alacak, x.ad], 4); if (c.son - i1 > 60) ekle(i1, ['kanalSon', x.alacak, x.ad], 4); }
    const secili = sirala(ol, y => y.w).slice(0, 9).sort((x, y) => x.g - y.g).map(y => ({ tarih: tarih(y.g), x: y.x }));

    let sg = c.gunSatis.length - 1; while (sg > 0 && c.gunSatis[sg] <= 0) sg--;
    const dolu = c.satisAy.map((x, m) => ({ m, x })).filter(y => y.x > 0 && c.aylar[y.m].son <= c.ilk + sg + 3), sa = {};
    if (dolu.length >= 4) {
      const e = dolu.reduce((p, q) => q.x > p.x ? q : p), z = dolu.reduce((p, q) => q.x < p.x ? q : p), h = dolu.length >> 1, i1 = topla(dolu.slice(0, h), y => y.x) / h, i2 = topla(dolu.slice(h), y => y.x) / (dolu.length - h);
      let kir = null;
      for (let q = 1; q < dolu.length; q++) { const r = dolu[q].x / dolu[q - 1].x - 1; if (!kir || Math.abs(r) > Math.abs(kir.r)) kir = { r, a: c.aylar[dolu[q - 1].m].ad, b: c.aylar[dolu[q].m].ad, t: dolu[q].x }; }
      const s3 = dolu.slice(-3), dus = s3.length === 3 && s3[0].x > s3[1].x && s3[1].x > s3[2].x;
      Object.assign(sa, { enAy: c.aylar[e.m].ad, enT: e.x, azAy: c.aylar[z.m].ad, azT: z.x, ilkYari: i1, ikinciYari: i2, kir, dus: dus ? [c.aylar[s3[0].m].ad, c.aylar[s3[2].m].ad, s3[2].x / s3[0].x - 1] : null, son: c.aylar[dolu[dolu.length - 1].m].ad });
    }
    const pr = c.profil, kul = { yatirim: 0, stok: 0, alacak: 0, borc: 0 };
    for (const x of c.H) {
      const a = +x.ana;
      if (a >= 250 && a < 270 && a !== 257 && a !== 268) { for (const i of c.satirlar(x.i)) if (!c.ozel[i] && c.borc[i] && ![...c.karsi(i)].every(z => z >= 250 && z < 270)) kul.yatirim += c.borc[i]; }
      else if (a >= 150 && a < 158) kul.stok += x.bakiye - x.devir;
      else if (a === 120 || a === 121 || a === 101) kul.alacak += x.bakiye - x.devir;
      else if (a === 320 || a === 321) kul.borc -= x.bakiye - x.devir;
    }
    const cey = []; { let k = 0; while (k < c.ayN) { const q = Math.floor(c.aylar[k].ay / 3), s = k; while (k < c.ayN && Math.floor(c.aylar[k].ay / 3) === q && c.aylar[k].yil === c.aylar[s].yil) k++; cey.push({ ad: c.aylar[s].kisa + (k - 1 > s ? '–' + c.aylar[k - 1].kisa : ''), bas: s, son: k - 1 }); } }
    const proje = c.H.filter(x => (x.ana === '170' || x.ana === '350') && x.adet).map(x => ({ ana: +x.ana, ad: x.ad, devir: Math.abs(x.devir), donem: x.ana === '170' ? x.borc - Math.max(0, x.devir) : x.alacak - Math.max(0, -x.devir), t: Math.abs(x.bakiye) }));
    const ps = pr && { k: pr.k, sec: c.ayar.sektor || '', ad: SEKTOR[c.sektor] ? SEKTOR[c.sektor][0] : '', guven: pr.guven, neden: pr.neden, tip: pr.tip, sahis: pr.sahis, pay: pr.pay, ciro: pr.ciro, hak: pr.hak, yaygin: pr.yaygin, m621: pr.m621, kat: Object.fromEntries(Object.entries(pr.kat).map(([k, m]) => [k, [...m]])), belge: pr.belge, satG: pr.satG, ortB: pr.ortB, musteri: pr.musteri, alacak: { t: pr.alacak.t, g: pr.alacak.g, l: pr.alacak.l.slice(0, 5) }, borc: { t: pr.borc.t, g: pr.borc.g }, tahsil: pr.tahsil, odeme: pr.odeme, kredi: pr.kredi, alanMax: pr.alanMax, alan: Object.fromEntries(Object.entries(pr.alan).map(([k, g]) => [k, g ? tarih(g) : ''])) };
    const hf = t.hafta, hg = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
    if (hf.filter(x => x > 0).length === 7) { const e = hf.indexOf(Math.max(...hf)), z = hf.indexOf(Math.min(...hf)); sa.gun = [hg[e], hf[e], hg[z], hf[z]]; }
    return {
      tamYil: c.tamYil, ayN: c.ayN, ilkG: c.ilk, sonG: c.son, cey, tamAy: dolu.map(y => y.m), kul, proje, prof: ps, sektor: c.sektor, sahis: c.sahis, yil: c.yil, kurumlar: c.oran, adatKdv: c.ayar.adatKdv, onem: c.onem, bosluk: c.son - (c.maliyetGun[c.maliyetGun.length - 1] || c.son), yilSonu: c.donemSonu, sonGun: tarih(c.son),
      nakit: { bas, son, k: Object.fromEntries(nakit) }, ortak: { net: top, pen, kisi: [...ortKisi.values()].filter(y => y.ana !== 500 && y.ana !== 501).sort((a, b) => (b.cikan - b.giren) - (a.cikan - a.giren)).map(y => ({ ...y, enT: y.enT ? tarih(y.enT) : '' })), ay: [...ortAy], vadeSonra: Math.round(vadeSonra), vade: vade && vade < 1e9 ? tarih(vade) : '' },
      firmalar: firmalar.slice(0, 12).map(y => ({ ...y, ilk: y.ilk ? tarih(y.ilk) : '', son: y.son ? tarih(y.son) : '', enBT: y.enBT ? tarih(y.enBT) : '', onceT: y.onceT ? tarih(y.onceT) : '' })), olay: secili, satis: sa
    };
  }

  function firmaBul(v) {
    let ad = '', vkn = '', donem = '';
    for (const s of v.ust) {
      const t = s.join(' ');
      const m = t.match(/(\d{2}[./]\d{2}[./]\d{4})\s*[-–]\s*(\d{2}[./]\d{2}[./]\d{4})/);
      if (m) { if (!donem) donem = m[1].replace(/\//g, '.') + ' – ' + m[2].replace(/\//g, '.'); continue; }
      const k = t.match(/(?:VERG[İI]|VKN|TCKN|T\.?C\.?)[^\d]{0,30}(\d{10,11})/i);
      if (k) { vkn = k[1]; continue; }
      if (/^(MUAV[İI]N|SAYFA|TAR[İI]H|D[ÖO]NEM|RAPOR|HESAP)/i.test(t)) { const f = t.match(/F[İI]RMA|[ÜU]NVAN/i); if (!f) continue; }
      const u = t.replace(/^(F[İI]RMA|[ÜU]NVAN[I]?|M[ÜU]KELLEF|[ŞS][İI]RKET)\s*(ADI|[ÜU]NVANI)?\s*:?\s*/i, '');
      if (!ad && u.length > 4 && /[A-Za-zÇĞİÖŞÜ]{3}/.test(u)) ad = u;
    }
    return { ad, vkn, donem };
  }

  function ozetYaz(c, t, b, firma) {
    const p = [], k3 = b.filter(x => x.sev === 3), top = c.satisAy;
    const denge = Math.abs(c.tB - c.tA) <= 1;
    p.push(`${sayi(c.n)} satır, ${sayi(c.F.length)} fiş ve ${sayi(c.H.length)} hesap incelendi. ` + (denge ? 'Defter dengeli' : 'Defter dengesiz') + (c.v.kontrol.size && !c.v.okunamayanSayi ? `; okunan tutarlar dosyadaki ${sayi(c.v.kontrol.size)} hesap toplamıyla kuruşu kuruşuna aynı.` : '.'));
    if (c.satis > 0) {
      const dolu = top.map((x, m) => [x, m]).filter(x => x[0] > 0), y = dolu.reduce((a, d) => d[0] > a[0] ? d : a), son = t.gelir.find(x => x.ad.startsWith('Dönem kârı'));
      const kapali = t.donemler.length ? t.donemler[t.donemler.length - 1].son : -1;
      let kar = 0;
      if (kapali >= 0) for (let i = 0; i < c.n; i++) { const a = c.ana[i]; if (a >= 600 && a < 690 && c.ay[i] <= kapali && !c.F[c.fisIdx[i]].kapanis) kar += c.alacak[i] - c.borc[i]; }
      p.push(`Net satış ${tl(c.satis)}. En güçlü ay ${c.aylar[y[1]].ad} (${tl(y[0])}).` + (kapali >= 0 ? ` Maliyeti kapatılan ${c.aylar[0].ad} – ${c.aylar[kapali].ad} arasında vergi öncesi ${kar >= 0 ? 'kâr' : 'zarar'} ${tl(Math.abs(kar))}.` : '') + (kapali >= 0 && kapali < c.ayN - 1 ? ` Sonraki aylarda ${tl(topla(top.slice(kapali + 1), x => x))} satış var ama maliyeti henüz yazılmamış; bu yüzden yıllık kâr bugünkü haliyle okunmamalı.` : ''));
    }
    if (k3.length) p.push(`${b.length} bulgunun ${k3.length} tanesi öncelikli. ` + `Önce bakılması gerekenler: ${k3.slice(0, 3).map(x => x.baslik.charAt(0).toLocaleLowerCase('tr-TR') + x.baslik.slice(1)).join('; ')}.`);
    else if (b.length) p.push(`${b.length} bulgu var, öncelikli olan yok.`);
    else p.push('Kontrollerin hiçbirinde bulgu çıkmadı.');
    return p;
  }

  function calistir(v, ayar) {
    const c = hazirla(v, ayar), bulgular = [], kontroller = [], firma = firmaBul(v);
    c.profil = typeof Profil === 'undefined' ? null : Profil.cikar(c, firma);
    c.sektor = c.ayar.sektor || (c.profil ? c.profil.k : '');
    c.sahis = !!(c.profil && c.profil.sahis);
    c.oran = c.sahis ? 15 : c.ayar.kurumlar;
    for (const k of KURALLAR) {
      let r, hata = '';
      try { r = k.calis(c); } catch (e) { hata = String(e && e.message || e); }
      if (hata) { kontroller.push({ id: k.id, grup: k.grup, ad: k.ad, sonuc: 'hata', not: 'Bu kontrol çalışırken durdu: ' + hata }); continue; }
      if (!r) kontroller.push({ id: k.id, grup: k.grup, ad: k.ad, sonuc: 'temiz', not: '' });
      else if (r.atla) kontroller.push({ id: k.id, grup: k.grup, ad: k.ad, sonuc: 'atlandi', not: r.atla });
      else if (r.temiz) kontroller.push({ id: k.id, grup: k.grup, ad: k.ad, sonuc: 'temiz', not: r.temiz });
      else {
        const kn = [...new Set(r.kanit || [])];
        bulgular.push({ id: k.id, grup: k.grup, kural: k.ad, sev: r.sev, baslik: r.baslik, tutar: Math.round(r.tutar || 0), yorum: r.yorum, oneri: r.oneri, dayanak: r.dayanak || '', not: r.not || '', tablo: r.tablo || null, seri: r.seri || null, kanitI: kn, kanitH: new Set(k.id === 'K45' || k.id === 'K35' ? kn.flatMap(i => [...c.fisSatir(c.fisIdx[i])].map(j => c.hesap[j])) : []), kanitSayi: kn.length, kanit: kn.slice(0, 200).map(i => satirVer(c, i)) });
        kontroller.push({ id: k.id, grup: k.grup, ad: k.ad, sonuc: 'bulgu', not: r.baslik });
      }
    }
    bulgular.sort((a, b) => b.sev - a.sev || b.tutar - a.tutar);
    const sr = Object.values(G);
    kontroller.sort((a, b) => sr.indexOf(a.grup) - sr.indexOf(b.grup) || (a.id < b.id ? -1 : 1));
    const t = tablolar(c);
    const ozet = {
      firma, ilk: tarih(c.ilk), son: tarih(c.son), satir: c.n, fis: c.F.length, hesap: c.H.length, borc: c.tB, alacak: c.tA, kontrolHesap: v.kontrol.size, okunamayan: v.okunamayanSayi,
      onemlilik: c.onem, satis: c.satis, aylar: c.aylar.map(a => a.ad), paragraflar: ozetYaz(c, t, bulgular, firma)
    };
    let olgu = null;
    try { olgu = olgular(c, t, bulgular); } catch (e) { olgu = { hata: String(e && e.stack || e) }; }
    for (const b of bulgular) { delete b.kanitI; delete b.kanitH; }
    return { c, sonuc: { ozet, bulgular, kontroller, tablolar: t, olgu } };
  }

  const satirVer = (c, i) => ({ satir: c.v.satirNo[i], tarih: tarih(c.T[i]), fis: c.v.fis[i], kod: c.H[c.hesap[i]].kod, ad: c.H[c.hesap[i]].ad, acik: c.v.acik[i], borc: c.borc[i], alacak: c.alacak[i] });

  return { calistir, satirVer, tarih, tl, kurus, sayi, yuzde, AY, ANA_AD, katla, topla, sirala, kisaAd, medyan, KURALLAR, SEKTOR, tarihNesne, VARSAYILAN };
})();
if (typeof globalThis !== 'undefined') globalThis.Analiz = Analiz;
