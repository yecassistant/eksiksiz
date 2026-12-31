const Sor = (() => {
  const { tarih, tl, kurus, sayi, yuzde, AY, ANA_AD, katla, topla, sirala, kisaAd } = Analiz;
  const DUR = new Set('NE KADAR KAC TANE VAR MI MU NEDIR NASIL HANGI HANGISI KIM KIME KIMDEN BANA GOSTER LISTELE SOYLE VE ILE ICIN BIR BU SU O DE DA EN COK FAZLA AZ BUYUK YUKSEK DUSUK TOPLAM TL LIRA YIL AY AYI AYINDA AYININ GUN OLAN OLDU OLMUS ETTI ETMIS YAPTI YAPILAN KESTI KESMIS VERDI ALDI ALDIK ALMIS ODEDIK ODENDI ODENEN HESAP HESABI HESABINDA FIRMA FIRMASI ADLI NEREDE NEDEN NICIN HAKKINDA BILGI SON ILK HER TUM BUTUN SATIR KAYIT KAYITLARI HAREKET HAREKETLERI FATURA FATURASI BIZE BIZIM SIRKET DEFTER DEFTERDE MISIN BUL GETIR DURUMU DURUM GORE KALAN BAKIYE BAKIYESI BAKIYELERI ARASI ARASINDA ARASINDAKI KADARKI OLARAK SIMDI BUGUN DAHA DEGIL'.split(' '));
  const ORNEKLER = ['Hangi hatalar acil?', 'Ağustos satışı ne kadar?', 'En çok kimden mal aldık?', 'Ortakların borcu ne kadar?', 'Ödenmemiş vergiler', '100.000 TL üstü ödemeler', 'En yüksek giderler', 'Eylül kârı'];

  function donem(q, c) {
    let m = [];
    AY.forEach((a, i) => { const k = katla(a); if (new RegExp('\\b' + k + '(?![A-Z]*LIK)').test(q)) m.push(i); });
    if (m.length === 2 && /ARASI|ILE|[-–]/.test(q)) { const [a, b] = m; m = []; for (let i = a; i <= b; i++) m.push(i); }
    const cq = /(\d|ILK|SON|BIRINCI|IKINCI|UCUNCU|DORDUNCU)\.?\s*(CEYREK|DONEM)/.exec(q);
    if (cq && !m.length) { const k = { ILK: 0, BIRINCI: 0, IKINCI: 1, UCUNCU: 2, DORDUNCU: 3, SON: 3 }[cq[1]] ?? +cq[1] - 1; if (k >= 0 && k < 4) m = [k * 3, k * 3 + 1, k * 3 + 2]; }
    const idx = c.aylar.map((a, i) => m.includes(a.ay) ? i : -1).filter(i => i >= 0);
    return m.length ? { idx, ad: idx.length === 1 ? c.aylar[idx[0]].ad : idx.length ? c.aylar[idx[0]].ad + ' – ' + c.aylar[idx[idx.length - 1]].ad : '', bos: !idx.length } : { idx: c.aylar.map((_, i) => i), ad: c.yil ? c.yil + ' yılı' : 'Dönem', tum: true };
  }
  const satirT = (c, l, n = 60) => ({ bas: ['Tarih', 'Fiş', 'Hesap', 'Açıklama', 'Borç', 'Alacak'], sag: [4, 5], fis: 1, satir: l.slice(0, n).map(i => [tarih(c.T[i]), c.v.fis[i], c.H[c.hesap[i]].kod, c.v.acik[i], c.borc[i] ? kurus(c.borc[i]) : '', c.alacak[i] ? kurus(c.alacak[i]) : '']) });
  const bakiyeT = l => ({ bas: ['Hesap', 'Borç', 'Alacak', 'Bakiye'], sag: [1, 2, 3], satir: l.map(x => [x.kod + ' ' + kisaAd(x.ad), kurus(x.borc), kurus(x.alacak), kurus(Math.abs(x.bakiye)) + (Math.abs(x.bakiye) < 1 ? '' : x.bakiye > 0 ? ' B' : ' A')]) });

  function hesapOzet(c, l, d) {
    if (l.length === 1) {
      const x = l[0], s = [...c.satirlar(x.i)].filter(i => d.tum || d.idx.includes(c.ay[i])), b = topla(s, i => c.borc[i]), a = topla(s, i => c.alacak[i]);
      return { baslik: x.kod + ' ' + x.ad, metin: `${d.ad} içinde ${sayi(s.length)} hareket var: ${tl(b)} borç, ${tl(a)} alacak. ` + (Math.abs(x.bakiye) < 100 ? 'Hesap kapalı.' : `Dönem sonu bakiyesi ${tl(Math.abs(x.bakiye))} ${x.bakiye > 0 ? 'borç' : 'alacak'}.`), tablo: satirT(c, s.slice().reverse(), 40), alt: 'Son hareketler' };
    }
    const u = sirala(l, x => Math.max(x.borc, x.alacak));
    return { baslik: `${l.length} hesap eşleşti`, metin: `Toplam ${tl(topla(l, x => x.borc))} borç, ${tl(topla(l, x => x.alacak))} alacak. En hareketlisi ${kisaAd(u[0].ad)}.`, tablo: bakiyeT(u.slice(0, 40)) };
  }

  function sor(soru, c, sonuc) {
    const q = ' ' + katla(soru).replace(/[?!;"'’]/g, ' ').replace(/\s+/g, ' ') + ' ', d = donem(q, c), t = sonuc.tablolar, bul = id => sonuc.bulgular.find(b => b.kural.includes(id));
    if (!q.trim()) return { baslik: 'Bir şey yazın', metin: 'Örneğin bir firma adı, hesap kodu, fiş numarası ya da ay.', oneri: ORNEKLER };
    if (d.bos) return { baslik: 'O dönem defterde yok', metin: `Defter ${tarih(c.ilk)} ile ${tarih(c.son)} arasını kapsıyor.` };
    const kapsam = i => d.tum || d.idx.includes(c.ay[i]);
    let m;

    if ((m = /\bFIS\s*(?:NO|NUMARASI)?\s*:?\s*(\d+)/.exec(q) || /(\d+)\s*(?:NOLU|NO|NUMARALI)?\s*(?:LU\s*)?FIS/.exec(q))) {
      const f = c.F.findIndex(k => k.no === m[1] || (/^\d+$/.test(k.no) && +k.no === +m[1]));
      if (f < 0) return { baslik: `${m[1]} numaralı fiş yok`, metin: `Defterde ${sayi(c.F.length)} fiş var, bu numara geçmiyor.` };
      const k = c.F[f];
      return { baslik: `${k.no} numaralı fiş`, metin: `${tarih(k.tarih)} tarihli, ${k.n} satır, ${kurus(k.borc)} TL. ` + (Math.abs(k.borc - k.alacak) > 1 ? `Fiş dengesiz: alacak toplamı ${kurus(k.alacak)} TL.` : 'Borç ve alacak eşit.'), tablo: satirT(c, [...c.fisSatir(f)]) };
    }
    if ((m = /\b([A-Z0-9]{3}20\d{11})\b/.exec(q))) {
      const l = []; for (let i = 0; i < c.n; i++) if (c.v.acik[i].includes(m[1])) l.push(i);
      return l.length ? { baslik: m[1], metin: `Bu belge ${new Set(l.map(i => c.fisIdx[i])).size} fişte geçiyor.`, tablo: satirT(c, l) } : { baslik: 'Belge bulunamadı', metin: `${m[1]} numarası hiçbir açıklamada yok.` };
    }
    const kelime = q.trim().split(/[^A-Z0-9.]+/).filter(k => k.length > 2 && !DUR.has(k) && !AY.some(a => k.startsWith(katla(a))));
    const ANAHTAR = /^(SATIS|CIRO|HASILAT|KAR$|KARI|KARLI|ZARAR|KASA|NAKIT|BANKA|POS|KDV|VERGI|SGK|PRIM|ORTAK|FAIZ|ADAT|PERSONEL|MAAS|UCRET|BORDRO|STOK|SATICI|TEDARIK|GIDER|MASRAF|HARCAMA|ALICI|MUSTERI|MIZAN|DENGE|HATA|RISK|SORUN|BULGU|ACIL|ONCELIK|YANLIS|MAL$|MALI|MALZEME|ODEME|TAHSIL|USTU|UZERI|BIN|MILYON|CEYREK|DONEM|BORC|ALACAK|ALIM|ODENMEMIS)/;
    const adlar = kelime.filter(k => !ANAHTAR.test(k) && !/^[\d.]+$/.test(k));
    let esik = 0;
    if ((m = /(\d[\d.,]*)\s*(BIN|MILYON)?\s*(?:TL|LIRA|LIRANIN)?\s*(?:NIN|DEN|DAN)?\s*(USTU|UZERI|FAZLA|BUYUK)/.exec(q))) esik = Oku.tutarCoz(m[1]) * (m[2] === 'BIN' ? 1000 : m[2] === 'MILYON' ? 1e6 : 1);
    const adEsles = () => {
      if (!adlar.length) return [];
      const puan = x => { const w = x.fad.split(/[^A-Z0-9]+/); let p = 0; for (const a of adlar) { let k = a; for (;;) { if (w.some(z => z.startsWith(k))) { p++; break; } if (k.length <= 5 || a.length - k.length >= 5) break; k = k.slice(0, -1); } } return p; };
      const l = c.H.map(x => [x, puan(x)]).filter(x => x[1]), en = Math.max(0, ...l.map(x => x[1]));
      return en >= Math.ceil(adlar.length / 2) ? l.filter(x => x[1] === en).map(x => x[0]).filter(x => !(+x.ana >= 700 && +x.ana % 10 === 1)) : [];
    };
    if (esik > 0) {
      const l = [], ad = new Set(adEsles().map(x => x.i)), yalniz = /ODEME|ODEN/.test(q);
      for (let i = 0; i < c.n; i++) { if (!kapsam(i) || c.acilis[i] || Math.abs(c.net(i)) <= esik) continue; if (ad.size && !ad.has(c.hesap[i])) continue; if (yalniz && !(c.ana[i] >= 300 && c.ana[i] < 400 && c.borc[i] > 0 && [...c.karsi(i)].some(a => a >= 100 && a < 110))) continue; l.push(i); }
      const u = sirala(l, i => Math.abs(c.net(i)));
      return { baslik: `${tl(esik)} üzerinde ${sayi(l.length)} ${yalniz ? 'ödeme' : 'satır'}`, metin: l.length ? `${d.ad} için, büyükten küçüğe. Toplam ${tl(topla(l, i => Math.abs(c.net(i))))}.` : `${d.ad} içinde bu tutarın üzerinde kayıt yok.`, tablo: l.length ? satirT(c, u) : null };
    }
    if ((m = /(?:^|\s)(\d{3}(?:\.[0-9A-Z.]+)?)(?=\s|$)/.exec(q))) {
      const l = c.H.filter(x => katla(x.kod).startsWith(m[1].replace(/\.$/, '')));
      if (l.length) return hesapOzet(c, l, d);
    }
    if (/HATA|RISK|SORUN|BULGU|ACIL|ONCELIK|YANLIS|NE YAP/.test(q)) {
      const l = sonuc.bulgular.filter(b => /ACIL|ONCELIK/.test(q) ? b.sev === 3 : true);
      return { baslik: `${l.length} bulgu`, metin: l.length ? `Önce şuna bakın: ${l[0].baslik}. ${l[0].oneri}` : 'Bu kapsamda bulgu yok.', tablo: { bas: ['Öncelik', 'Bulgu', 'Tutar'], sag: [2], satir: l.map(b => [['', 'Bilgi', 'Önemli', 'Öncelikli'][b.sev], b.baslik, b.tutar ? tl(b.tutar) : '']) } };
    }
    const es = adEsles();
    if (es.length && es.length <= 60) return hesapOzet(c, es, d);

    if (/SATIS|CIRO|HASILAT/.test(q)) {
      const s = topla(d.idx, i => c.satisAy[i]);
      if (/GUN/.test(q)) { const g = [...c.gunSatis].map((x, k) => [x, k]).filter(x => x[0] > 0 && d.idx.includes(c.ay[0] !== undefined ? (() => { const z = Analiz.tarihNesne(c.ilk + x[1]); return (z.getUTCFullYear() - c.aylar[0].yil) * 12 + z.getUTCMonth() - c.aylar[0].ay; })() : 0)); const u = sirala(g, x => /DUSUK|EN AZ/.test(q) ? -x[0] : x[0]); return { baslik: u.length ? `${tarih(c.ilk + u[0][1])}: ${tl(u[0][0])}` : 'Satış yok', metin: `${d.ad} içinde ${/DUSUK|EN AZ/.test(q) ? 'en düşük' : 'en yüksek'} satış yapılan günler.`, tablo: { bas: ['Gün', 'KDV hariç satış'], sag: [1], satir: u.slice(0, 15).map(x => [tarih(c.ilk + x[1]), kurus(x[0])]) } }; }
      const y = d.idx.length > 1 ? d.idx.reduce((a, b) => c.satisAy[b] > c.satisAy[a] ? b : a) : -1, o = d.idx.length === 1 && d.idx[0] > 0 ? c.satisAy[d.idx[0] - 1] : 0;
      return { baslik: `${d.ad} net satışı ${tl(s)}`, metin: y >= 0 ? `Aylık ortalama ${tl(s / d.idx.length)}. En yüksek ay ${c.aylar[y].ad}, ${tl(c.satisAy[y])}.` : o > 0 ? `Bir önceki aya göre ${yuzde(Math.abs(s / o - 1))} ${s >= o ? 'arttı' : 'azaldı'}.` : 'KDV hariç tutardır.', tablo: { bas: ['Ay', 'Net satış'], sag: [1], satir: d.idx.map(i => [c.aylar[i].ad, kurus(c.satisAy[i])]) } };
    }
    if (/\bKAR\b|KARI|KARLI|ZARAR|MARJ/.test(q)) {
      let k = 0; for (let i = 0; i < c.n; i++) if (c.ana[i] >= 600 && c.ana[i] < 690 && kapsam(i) && !c.F[c.fisIdx[i]].kapanis) k += c.alacak[i] - c.borc[i];
      const son = t.donemler.length ? t.donemler[t.donemler.length - 1].son : -1, eksik = d.idx.some(i => i > son) || d.idx.length % 3 !== 0;
      return { baslik: `${d.ad} vergi öncesi ${k >= 0 ? 'kâr' : 'zarar'} ${tl(Math.abs(k))}`, metin: eksik ? `Dikkat: maliyet ${t.donemler.length ? 'çeyrek sonlarında toplu yazılıyor, son maliyet kaydı ' + c.aylar[son].ad + ' ayında. Tek bir ayın ya da maliyeti yazılmamış dönemin kârı bu yüzden yanıltır.' : 'hiç yazılmamış; bu rakam gerçek kâr değildir.'}` : 'Dönemin maliyeti yazılmış, rakam defterdeki haliyle doğrudur.', tablo: { bas: ['Kalem', ...t.ceyrek, 'Toplam'], sag: t.ceyrek.map((_, i) => i + 1).concat(t.ceyrek.length + 1), satir: t.gelir.map(g => [g.ad, ...g.deger.map(kurus)]) } };
    }
    if (/ORTAK|ADAT|FAIZ/.test(q)) { const b = bul('Ortaklar şirkete borçlu'); if (b) return { baslik: b.baslik, metin: b.yorum, tablo: b.tablo }; const l = c.H.filter(x => x.ana === '131' || x.ana === '331'); return l.length ? hesapOzet(c, l, d) : { baslik: 'Ortak hesabı yok', metin: 'Defterde 131 ve 331 hesapları kullanılmamış.' }; }
    if (/VERGI|SGK|PRIM/.test(q)) { const b = bul('Vadesi geçmiş vergi'); const l = c.H.filter(x => ['360', '361', '368'].includes(x.ana) && x.bakiye < -100); return b ? { baslik: b.baslik, metin: b.yorum, tablo: b.tablo } : { baslik: l.length ? `${tl(-topla(l, x => x.bakiye))} vergi ve SGK borcu var` : 'Ödenmemiş vergi ve SGK borcu görünmüyor', metin: l.length ? 'Vadesi geçmiş olan yok.' : 'Tahakkukların hepsi kapanmış.', tablo: l.length ? bakiyeT(l) : null }; }
    if (/KDV/.test(q)) return { baslik: `${d.ad} hesaplanan KDV ${tl(topla(d.idx, i => t.kdv[i]?.hesaplanan || 0))}`, metin: `İndirilecek KDV ${tl(topla(d.idx, i => t.kdv[i]?.indirilecek || 0))}.`, tablo: { bas: ['Ay', 'Net satış', 'Hesaplanan', 'İndirilecek', 'Devreden', 'Ödenecek'], sag: [1, 2, 3, 4, 5], satir: d.idx.filter(i => t.kdv[i]).map(i => { const k = t.kdv[i]; return [k.ad, kurus(k.matrah), kurus(k.hesaplanan), kurus(k.indirilecek), kurus(k.devreden), kurus(k.odenecek)]; }) } };
    if (/\bPOS\b/.test(q)) { const b = bul('POS satışları'); if (b) return { baslik: b.baslik, metin: b.yorum, tablo: b.tablo }; return hesapOzet(c, c.H.filter(x => x.ana === '108'), d); }
    if (/KASA|NAKIT/.test(q)) { const l = c.H.filter(x => x.ana === '100'); return l.length ? { ...hesapOzet(c, l, d) } : { baslik: 'Kasa hesabı yok', metin: 'Defterde 100 hesabı kullanılmamış.' }; }
    if (/BANKA/.test(q)) { const l = c.H.filter(x => x.ana === '102'); return { baslik: `Bankalarda ${tl(topla(l, x => x.bakiye))}`, metin: `${l.length} banka hesabının ${tarih(c.son)} tarihli defter bakiyesi. Ekstreyle karşılaştırın.`, tablo: bakiyeT(sirala(l, x => x.bakiye)) }; }
    if (/PERSONEL|MAAS|UCRET|BORDRO/.test(q)) { const p = d.idx.map(i => t.aylik[i].personel); return { baslik: `${d.ad} personel maliyeti ${tl(topla(p, x => x))}`, metin: 'Ücret, SGK işveren payı, işsizlik ve huzur hakkı giderlerinin toplamı.', tablo: { bas: ['Ay', 'Personel maliyeti'], sag: [1], satir: d.idx.map((i, k) => [c.aylar[i].ad, kurus(p[k])]) } }; }
    if (/STOK/.test(q)) { const l = c.H.filter(x => +x.ana >= 150 && +x.ana <= 157); return l.length ? { baslik: `Stok bakiyesi ${tl(topla(l, x => x.bakiye))}`, metin: 'Defter bakiyesidir; sayımla doğrulanmalı.', tablo: bakiyeT(l) } : { baslik: 'Stok hesabı yok', metin: 'Defterde 150–157 hesapları kullanılmamış.' }; }
    if (/SATICI|TEDARIK|ALIM|\bMAL\b|MALZEME|ALICI|MUSTERI/.test(q)) {
      const mus = /ALICI|MUSTERI/.test(q), l = c.H.filter(x => x.ana === (mus ? '120' : '320')).map(x => ({ x, t: topla([...c.satirlar(x.i)].filter(i => kapsam(i) && !c.acilis[i]), i => mus ? c.borc[i] : c.alacak[i]) })).filter(y => y.t > 0), u = sirala(l, y => y.t);
      return u.length ? { baslik: `En çok ${mus ? 'satış yapılan' : 'alım yapılan'}: ${kisaAd(u[0].x.ad)}`, metin: `${d.ad} içinde ${tl(u[0].t)}, toplamın ${yuzde(u[0].t / topla(u, y => y.t))} kadarı. ${u.length} ${mus ? 'müşteri' : 'satıcı'} var.`, tablo: { bas: [mus ? 'Müşteri' : 'Satıcı', mus ? 'Satış' : 'Fatura toplamı', 'Bakiye'], sag: [1, 2], satir: u.slice(0, 25).map(y => [kisaAd(y.x.ad), kurus(y.t), kurus(Math.abs(y.x.bakiye)) + (y.x.bakiye > 0 ? ' B' : ' A')]) } } : { baslik: 'Kayıt yok', metin: `${d.ad} içinde bu türde kayıt bulunamadı.` };
    }
    if (/GIDER|MASRAF|HARCAMA/.test(q)) {
      const l = c.H.filter(x => (+x.ana >= 700 && +x.ana % 10 === 0) || [653, 659, 689].includes(+x.ana)).map(x => ({ x, t: topla([...c.satirlar(x.i)].filter(i => kapsam(i) && !c.ozel[i]), i => c.borc[i]) })).filter(y => y.t > 0), u = sirala(l, y => y.t), s = topla(u, y => y.t);
      return u.length ? { baslik: `${d.ad} gideri ${tl(s)}`, metin: `En büyük kalem ${kisaAd(u[0].x.ad)}, toplamın ${yuzde(u[0].t / s)} kadarı.`, tablo: { bas: ['Gider', 'Tutar', 'Pay'], sag: [1, 2], satir: u.slice(0, 25).map(y => [y.x.kod + ' ' + kisaAd(y.x.ad), kurus(y.t), yuzde(y.t / s)]) } } : { baslik: 'Gider yok', metin: `${d.ad} içinde gider kaydı bulunamadı.` };
    }
    if (/MIZAN|DENGE/.test(q)) return { baslik: Math.abs(c.tB - c.tA) <= 1 ? 'Defter dengeli' : 'Defter dengesiz', metin: `Toplam borç ${kurus(c.tB)}, toplam alacak ${kurus(c.tA)}.`, tablo: { bas: ['Hesap', 'Borç', 'Alacak', 'Bakiye'], sag: [1, 2, 3], satir: t.mizan.map(a => [a.kod + ' ' + a.ad, kurus(a.borc), kurus(a.alacak), kurus(Math.abs(a.bakiye)) + (Math.abs(a.bakiye) < 1 ? '' : a.bakiye > 0 ? ' B' : ' A')]) } };

    if (adlar.length) {
      const l = [];
      for (let i = 0; i < c.n && l.length < 5000; i++) { if (!kapsam(i)) continue; const s = katla(c.v.acik[i]); if (adlar.every(a => { let k = a; while (k.length > 5 && !s.includes(k)) k = k.slice(0, -1); return s.includes(k); })) l.push(i); }
      if (l.length) return { baslik: `Açıklamalarda ${sayi(l.length)} satırda geçiyor`, metin: `Borç ${tl(topla(l, i => c.borc[i]))}, alacak ${tl(topla(l, i => c.alacak[i]))}.`, tablo: satirT(c, sirala(l, i => Math.abs(c.net(i)))) };
    }
    return { baslik: 'Bunu anlayamadım', metin: 'Firma adı, hesap kodu, fiş numarası, tutar ya da ay yazarak sorabilirsiniz.', oneri: ORNEKLER };
  }
  return { sor, ORNEKLER };
})();
if (typeof globalThis !== 'undefined') globalThis.Sor = Sor;
