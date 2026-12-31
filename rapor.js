const Rapor = (() => {
  const MAVI = '#1d49d6', SARI = '#ffd21f', INK = '#10173a', GRI = '#5b6280', ACIK = '#eef1fb', CIZGI = '#d5daea';
  const SEV = ['', 'Bilgi', 'Önemli', 'Öncelikli'], SEVR = ['', '#5b6280', '#a86a00', '#c22a1f'];
  const { tl, kurus, sayi, yuzde } = Analiz;
  const bul = (s, x) => s.bulgular.find(b => b.kural.includes(x));
  const kisa = (x, n) => x.length > n ? x.slice(0, n - 1).trim() + '…' : x;
  const mt = x => tl(x).replace(/ TL$/, '');

  function belgeler(s, haric = new Set()) {
    const l = [], ek = (x, k) => { if (!haric.has(k.id)) l.push(x); };
    let b;
    const fk = x => x.replace('…', '').split(' ').slice(0, 3).join(' ').replace(/\s+(VE|-)$/, '');
    if ((b = bul(s, 'faturası gelmeyen satıcı'))) ek('Parası ödenip faturası gelmeyen alımların faturaları: ' + b.tablo.satir.slice(0, 6).map(r => `${fk(r[0])} (${r[3].replace(/,\d\d$/, '')} TL)`).join(', '), b);
    if ((b = bul(s, 'Belgesiz gider tahakkuku'))) { if (/Kira için/.test(b.yorum)) ek('Kira sözleşmesi ve yıl içindeki kira faturaları ya da makbuzları', b); if (/Amortisman/.test(b.yorum)) ek('Demirbaş ve tadilat faturalarının listesi', b); if (!/Kira için|Amortisman/.test(b.yorum)) ek('Tahakkuk olarak yazılan giderlerin faturaları', b); }
    if ((b = bul(s, 'Sermaye borcu gerçekten')) && b.sev === 3) ek('Sermaye ödemesinin banka dekontu', b);
    if ((b = bul(s, 'Vadesi geçmiş vergi'))) ek('Ödediyseniz vergi ve SGK ödeme dekontları', b);
    if ((b = bul(s, 'Satış kaydı olmayan gün'))) ek(/^Son/.test(b.baslik) ? `Son günlerin satış ve Z raporları (${b.yorum.match(/\d{2}\.\d{2}\.\d{4}/)?.[0] || ''} sonrası)` : 'Satışı görünmeyen günlerin Z raporları', b);
    if ((b = bul(s, 'POS satışları bankaya'))) ek('Bütün bankaların POS ekstreleri, varsa yemek kartı ekstreleri', b);
    if ((b = bul(s, 'Nakit satış kaydı'))) ek('Nakit ve kart ayrımını gösteren aylık Z raporları', b);
    if ((b = bul(s, 'Az faturayla yüksek alım'))) ek('Şu firmaların irsaliye ve teslim belgeleri: ' + b.tablo.satir.slice(0, 5).map(r => fk(r[0])).join(', '), b);
    if ((b = bul(s, 'büyük bakım ve demirbaş'))) ek('Yüksek tutarlı bakım ve tadilat faturalarının içeriği', b);
    if ((b = bul(s, 'Yurt dışı dijital'))) ek('Facebook, Google gibi yurt dışı reklam ve abonelik faturaları', b);
    if ((b = bul(s, 'Kasada bekleyen'))) ek('İmzalı kasa sayım tutanağı', b);
    if ((b = bul(s, 'Stok, malzeme'))) ek('Dönem sonu stok sayım listesi', b);
    return l;
  }

  function mesaj(s, k) {
    const l = belgeler(s, k.gizli);
    return l.length ? `Merhaba\n${s.ozet.son} tarihine kadar olan defterinizi inceledim. Kapanış için şunlara ihtiyacım var\n\n${l.map((x, i) => (i + 1) + ') ' + x).join('\n')}\n\nElinizde olanları gönderirseniz ben de eksikleri tamamlarım. Kolay gelsin${k.musavir ? '\n' + k.musavir : ''}` : '';
  }

  const SADE = [
    ['Ortaklar şirkete borçlu', b => 'Ortaklar yıl içinde şirketten para çekmiş ve bu kadarını geri koymamış. Vergi açısından bu, şirketin ortaklara verdiği borç sayılır; faizi hesaplanıp fatura kesilmesi gerekir.'],
    ['Vadesi geçmiş vergi', b => 'Bu borçlara gecikme zammı işler. Ödediyseniz dekontlarını gönderin, ödemediyseniz ödeme planını birlikte yapalım.'],
    ['Belgesiz gider tahakkuku', b => 'Gider olarak yazılmış ama faturası ya da sözleşmesi görünmüyor.' + (/vergi etkisi ([\d.]+ TL)/.test(b.yorum) ? ` Belgesi tamamlanmazsa ${/vergi etkisi ([\d.]+ TL)/.exec(b.yorum)[1]} dolayında vergi çıkabilir.` : '')],
    ['Sermaye borcu gerçekten', b => 'Sermaye borcu kayıtta kapanmış ama bankaya para girişi görünmüyor. Dekontu varsa gönderin, yoksa tutarın şirket hesabına yatırılması gerekir.'],
    ['POS satışları bankaya', b => 'Kartla yapılan satışların bir kısmı bankaya geçmemiş görünüyor. Banka kesintisi, yemek kartı ya da yanlış kayıt olabilir. Banka ekstreleriyle netleşir.'],
    ['Nakit satış kaydı', b => 'Bu tarihten sonra kasaya hiç nakit satış yazılmamış. Müşterilerden nakit alınıyorsa bu satışların ayrıca kaydedilmesi gerekir.'],
    ['faturası gelmeyen satıcı', b => 'Parası ödenmiş, faturası gelmemiş alımlar var. Fatura gelmezse bu ödemeler gider yazılamaz.'],
    ['Satış kaydı olmayan gün', b => 'Bu günlerin satışları henüz muhasebeye ulaşmamış. Satış ve Z raporlarını gönderirseniz tamamlanır.'],
    ['Yurt dışı dijital', b => `Facebook gibi yurt dışındaki firmalara verilen reklamın KDV’sini şirketin kendisi beyan eder. Bazı aylarda yapılmamış, ${tl(b.tutar)} için düzeltme gerekebilir.`],
    ['Kasa eksiye', b => 'Kayıtlara göre kasada olmayan para harcanmış. Bir tahsilat ya da ortağın koyduğu para yazılmamış olabilir.'],
    ['Nakit sınırını aşan', b => 'Bu büyüklükteki ödemelerin bankadan yapılması zorunlu. Elden ödeme her iki tarafa da ceza getirebilir.'],
    ['Aynı belge iki kez', b => 'Aynı fatura iki kez kaydedilmiş görünüyor. Fazla gider ve KDV yazılmış olabilir.'],
    ['Alışlarda KDV', b => 'Bazı faturalarda KDV olması gerekenden yüksek indirilmiş. Faturalar yeniden kontrol edilecek.'],
    ['Stok eksiye', b => 'Kayıtlara göre stokta olmayan mal kullanılmış. Gelmemiş bir alış faturası olabilir.'],
    ['Özkaynak yasal', b => 'Şirketin zararı sermayesini yiyecek düzeye gelmiş. Kanun bu durumda ortakların karar almasını ister.'],
    ['Her fiş kendi', b => 'Muhasebe kaydında bir tutar yanlış girilmiş. Müşaviriniz düzeltecek.'],
    ['Defterin borç ve alacak', b => 'Muhasebe kayıtlarında kapanmayan bir fark var. Müşaviriniz düzeltecek.']
  ];
  const sadece = b => SADE.find(x => b.kural.includes(x[0]))?.[1](b) || b.yorum.split(/(?<=\.)\s+(?=[A-ZÇĞİÖŞÜ])/).slice(0, 2).join(' ');

  function kur(s, k) {
    const o = s.ozet, t = s.tablolar, firma = k.firma || o.firma.ad || 'Unvan belirtilmemiş', B = [], son = t.donemler[t.donemler.length - 1];
    const l = s.bulgular.filter(b => !k.gizli.has(b.id)), n3 = l.filter(b => b.sev === 3).length, donem = o.firma.donem || o.ilk + ' – ' + o.son;
    const rakam = [['Net satış', mt(o.satis) + ' TL', o.ilk + ' – ' + o.son]];
    if (t.yuz) rakam.push([t.yuz.kar >= 0 ? 'Vergi öncesi kâr' : 'Vergi öncesi zarar', mt(Math.abs(t.yuz.kar)) + ' TL', t.yuz.ad]);
    rakam.push(['Öncelikli konu', String(n3), `toplam ${l.length} bulgu`]);
    const yuz = () => { if (!t.yuz) return; const y = t.yuz; B.push({ t: 'cubuk', bas: `100 TL’lik satıştan geriye ${(y.kar / y.net * 100).toLocaleString('tr-TR', { maximumFractionDigits: 1 })} TL kalıyor`, alt: `${y.ad} dönemi, KDV hariç, vergi öncesi. Defterdeki kayıtlara göre.`, l: [...y.kalem.filter(x => x[1] > 0).map(x => [x[0], x[1] / y.net * 100]), [y.kar >= 0 ? 'Kalan' : 'Zarar', y.kar / y.net * 100, 1]] }); };

    if (k.tur === 'patron') {
      B.push({ t: 'bant', ust: 'Şirket durum özeti', x: firma, alt: donem });
      B.push({ t: 'p', x: 'Bu özet, şirketinizin muhasebe kayıtlarının check-up’ı gibidir. Dönem boyunca yapılan kayıtların tamamı tarandı, dikkat isteyen noktalar sade dille yazıldı. Aşağıdaki başlıklar, müşavirinizle konuşmanız gereken konulardır.' });
      B.push({ t: 'rakam', l: rakam });
      B.push({ t: 'h2', x: 'Bilmeniz gerekenler' });
      for (const b of l.filter(b => b.sev === 3).slice(0, 8)) B.push({ t: 'madde', x: b.baslik, alt: sadece(b), sev: b.sev });
      if (!n3) B.push({ t: 'p', x: 'Hemen ilgilenilmesi gereken bir konu bulunmadı.' });
      yuz();
      if (o.satis > 0) B.push({ t: 'grafik', bas: 'Aylık net satış', boy: 200, l: t.aylik.map(a => [a.kisa, a.satis]) });
      const bl = belgeler(s, k.gizli);
      if (bl.length) B.push({ t: 'h2', x: 'Sizden beklediğimiz belgeler' }, { t: 'liste', sik: 1, l: bl });
      B.push({ t: 'kucuk', x: 'Bu özet, muavin defterdeki kayıtlardan hazırlanmıştır. Bulgular kontrol edilmesi gereken noktalardır, kesinleşmiş bir hata ya da ceza anlamına gelmez.' });
      B.push({ t: 'imza', musavir: k.musavir, unvan: k.unvan, tarih: k.tarih });
      return { baslik: 'Şirket durum özeti', firma, donem, B, k };
    }

    B.push({ t: 'kapak', x: 'Muavin defter inceleme raporu', firma, donem, k, vkn: o.firma.vkn });
    B.push({ t: 'h1', x: 'Yönetici özeti' });
    B.push({ t: 'rakam', l: rakam });
    for (const p of o.paragraflar) B.push({ t: 'p', x: p });
    if (o.satis > 0) B.push({ t: 'grafik', bas: 'Aylık net satış', l: t.aylik.map(a => [a.kisa, a.satis]) });
    yuz();
    B.push({ t: 'h1', x: 'Bulgu listesi', sayfa: 1 });
    B.push({ t: 'p', x: `${s.kontroller.length} kontrol çalıştırıldı, ${l.length} bulgu raporlandı. Tutar sütunu ilgili kayıtların büyüklüğüdür; hata tutarı ya da ceza değildir ve bulgular arasında çakışabilir.` });
    B.push({ t: 'tablo', bas: ['No', 'Öncelik', 'Bulgu', 'İlgili tutar', 'Durum'], sag: [3], gen: [5, 12, 56, 13, 14], renk: 1, sik: 1, satir: l.map((b, i) => [String(i + 1), SEV[b.sev], b.baslik, b.tutar ? mt(b.tutar) : '–', { duzelt: 'Düzeltilecek', aciklama: 'Açıklaması var' }[k.karar[b.id]?.d] || 'Açık']) });
    B.push({ t: 'h1', x: 'Bulguların ayrıntısı', sayfa: 1 });
    l.map((b, i) => ({ b, no: i + 1 })).forEach(({ b, no }) => { B.push({ t: 'bulgu', no, b, karar: k.karar[b.id], kanit: k.kanit }); });
    if (k.mali) {
      B.push({ t: 'h1', x: 'Mali tablolar', sayfa: 1 }, { t: 'h2', x: 'Gelir tablosu' }, { t: 'tablo', bas: ['', ...t.ceyrek, 'Toplam'], sag: [...t.ceyrek.map((_, i) => i + 1), t.ceyrek.length + 1], satir: t.gelir.map(x => [x.ad, ...x.deger.map(mt)]), kalin: t.gelir.map((x, i) => x.kalin ? i : -1).filter(i => i >= 0), gen: [34, ...t.ceyrek.map(() => 66 / (t.ceyrek.length + 1)), 66 / (t.ceyrek.length + 1)] });
      if (son && son.son < o.aylar.length - 1) B.push({ t: 'kucuk', x: `Son maliyet kaydı ${o.aylar[son.son]} ayına ait. Sonraki ayların maliyeti yazılmadığı için son dönemin ve yılın kârı olduğundan yüksek görünür. Maliyet hesaplarında bekleyen tutar ${tl(t.bekleyen)}.` });
      const y = t.bilanco;
      B.push({ t: 'h2', x: 'Bilanço özeti' }, { t: 'tablo', bas: ['Varlıklar', 'TL', 'Kaynaklar', 'TL'], sag: [1, 3], gen: [28, 22, 28, 22], kalin: [3], satir: [['Dönen varlıklar', mt(y.donen), 'Kısa vadeli borçlar', mt(y.kvyk)], ['Duran varlıklar', mt(y.duran), 'Uzun vadeli borçlar', mt(y.uvyk)], ['', '', 'Özkaynak ve dönem sonucu', mt(y.oz)], ['Toplam', mt(y.donen + y.duran), 'Toplam', mt(y.kvyk + y.uvyk + y.oz)]] }, { t: 'kucuk', x: 'Ters bakiyeli cari hesaplar karşı tarafa alınarak hesaplandı; kapanmamış gelir, gider ve maliyet hesapları dönem sonucuna eklendi.' });
      if (t.oran.length) B.push({ t: 'tablo', bas: ['Gösterge', 'Değer', 'Nasıl okunur'], sag: [1], gen: [24, 14, 62], satir: t.oran.map(x => [x[0], x[3] ? yuzde(x[1]) : x[1].toLocaleString('tr-TR', { maximumFractionDigits: 2 }), x[2]]) });
      B.push({ t: 'h2', x: 'Aylık görünüm' }, { t: 'tablo', bas: ['Ay', 'Net satış', 'Stok alımı', 'Personel', 'İşletme gideri', 'Komisyon'], sag: [1, 2, 3, 4, 5], satir: t.aylik.map(a => [a.ad, mt(a.satis), mt(a.alim), mt(a.personel), mt(a.gider), mt(a.komisyon)]) });
      if (t.kdv.length) B.push({ t: 'h2', x: 'KDV görünümü' }, { t: 'tablo', bas: ['Ay', 'Net satış', 'Hesaplanan', 'İndirilecek', 'Devreden', 'Ödenecek'], sag: [1, 2, 3, 4, 5], satir: t.kdv.map(a => [a.ad, mt(a.matrah), mt(a.hesaplanan), mt(a.indirilecek), mt(a.devreden), mt(a.odenecek)]) }, { t: 'kucuk', x: 'Deftere göredir. Beyannamelerle karşılaştırınız.' });
      if (t.saticilar.length) B.push({ t: 'h2', x: 'En çok alım yapılan satıcılar' }, { t: 'tablo', bas: ['Satıcı', 'Fatura toplamı', 'Ödeme', 'Bakiye'], sag: [1, 2, 3], gen: [46, 18, 18, 18], satir: t.saticilar.slice(0, 12).map(x => [kisa(x.ad, 52), mt(x.alim), mt(x.odeme), mt(Math.abs(x.bakiye)) + (Math.abs(x.bakiye) < 100 ? '' : x.bakiye > 0 ? ' B' : ' A')]) });
    }
    if (k.mizan) B.push({ t: 'h1', x: 'Mizan', sayfa: 1 }, { t: 'tablo', bas: ['Hesap', 'Borç', 'Alacak', 'Borç bakiyesi', 'Alacak bakiyesi'], sag: [1, 2, 3, 4], gen: [32, 17, 17, 17, 17], kalin: [t.mizan.length], satir: [...t.mizan.map(a => [a.kod + ' ' + kisa(a.ad, 34), kurus(a.borc), kurus(a.alacak), a.bakiye > 0 ? kurus(a.bakiye) : '', a.bakiye < 0 ? kurus(-a.bakiye) : '']), ['Toplam', kurus(o.borc), kurus(o.alacak), kurus(t.mizan.reduce((x, a) => x + Math.max(0, a.bakiye), 0)), kurus(t.mizan.reduce((x, a) => x + Math.max(0, -a.bakiye), 0))]] });
    if (k.kontrol) B.push({ t: 'h1', x: 'Yapılan kontroller', sayfa: 1 }, { t: 'tablo', bas: ['Alan', 'Kontrol', 'Sonuç', 'Not'], gen: [18, 32, 13, 37], satir: s.kontroller.map(x => [x.grup, x.ad, { temiz: 'Temiz', bulgu: 'Bulgu var', atlandi: 'Uygulanmadı', hata: 'Çalışmadı' }[x.sonuc], x.not || (x.sonuc === 'temiz' ? 'Sorun görülmedi.' : '')]) });
    B.push({ t: 'h1', x: 'Yöntem ve sınırlar', sayfa: 1 });
    B.push({ t: 'liste', l: [
      `İnceleme ${sayi(o.satir)} satırın tamamı üzerinde yapıldı, örnekleme kullanılmadı.` + (o.kontrolHesap ? ` Okunan tutarlar dosyadaki ${sayi(o.kontrolHesap)} hesap toplamıyla karşılaştırıldı.` : ''),
      `Önemlilik sınırı ${tl(o.onemlilik)} alındı. Bu tutarın altındaki bazı farklar bilgi olarak gösterildi ya da hiç gösterilmedi.`,
      'Yalnızca muavin defter incelendi. Fatura, dekont, beyanname, sayım ve sözleşmeler görülmedi.',
      'Bulgular kontrol edilmesi gereken noktaları gösterir; hata, usulsüzlük ya da ceza tespiti değildir. Son değerlendirme meslek mensubuna aittir.',
      'Vergi hadleri ve faiz oranları programdaki ayarlardan alınmıştır, kullanmadan önce güncelliğini kontrol ediniz.'
    ] });
    B.push({ t: 'imza', musavir: k.musavir, unvan: k.unvan, tarih: k.tarih });
    return { baslik: 'Muavin defter inceleme raporu', firma, donem, B, k };
  }

  function grafikCiz(l, en = 1040, boy = 250) {
    const c = document.createElement('canvas'), o = 2;
    c.width = en * o; c.height = boy * o;
    const x = c.getContext('2d');
    x.scale(o, o); x.fillStyle = '#fff'; x.fillRect(0, 0, en, boy);
    const m = Math.max(...l.map(a => a[1]), 1), w = en / l.length, h = boy - 62, F = '"Red Hat Text", Roboto, Arial, sans-serif';
    x.textAlign = 'center';
    l.forEach(([ad, v], i) => {
      const b = Math.max(0, v / m * h), bx = i * w + w * 0.2, bw = w * 0.6, r = Math.min(6, b);
      x.fillStyle = v === m ? SARI : MAVI;
      x.beginPath(); x.moveTo(bx, h + 30); x.lineTo(bx, h + 30 - b + r); x.quadraticCurveTo(bx, h + 30 - b, bx + r, h + 30 - b); x.lineTo(bx + bw - r, h + 30 - b); x.quadraticCurveTo(bx + bw, h + 30 - b, bx + bw, h + 30 - b + r); x.lineTo(bx + bw, h + 30); x.fill();
      x.fillStyle = INK; x.font = '600 17px ' + F; x.fillText((v / 1e8).toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }), bx + bw / 2, h + 22 - b);
      x.fillStyle = GRI; x.font = '16px ' + F; x.fillText(ad, bx + bw / 2, boy - 8);
    });
    x.strokeStyle = CIZGI; x.beginPath(); x.moveTo(0, h + 30.5); x.lineTo(en, h + 30.5); x.stroke();
    return { url: c.toDataURL('image/png'), en, boy };
  }

  const genis = (b) => { if (b.gen) { const t = b.gen.reduce((x, y) => x + y, 0); return b.gen.map(x => x / t * 100); } const n = b.bas.length; if (!b.sag) return b.bas.map(() => 100 / n); const u = b.bas.map((h, i) => { const m = Math.max(h.length, ...b.satir.slice(0, 60).map(r => (r[i] || '').length)); return Math.min(46, Math.max(9, m)); }), t = u.reduce((x, y) => x + y, 0); return u.map(x => x / t * 100); };
  const kanitT = b => ({ bas: ['Excel satırı', 'Tarih', 'Fiş', 'Hesap', 'Açıklama', 'Borç', 'Alacak'], sag: [5, 6], gen: [8, 10, 7, 14, 35, 13, 13], satir: b.kanit.slice(0, 10).map(x => [String(x.satir), x.tarih, x.fis, x.kod, kisa(x.acik.replace(/^(?:[\d./]+\s*-\s*)+/, ''), 70), x.borc ? kurus(x.borc) : '', x.alacak ? kurus(x.alacak) : '']) });
  const durumM = k => k?.d === 'duzelt' ? 'Düzeltilecek' : k?.d === 'aciklama' ? 'Açıklaması var' : '';

  async function pdf(r) {
    const tablo = (b, kucuk) => {
      const w = genis(b), kal = new Set([...(b.kalin || []), ...b.satir.map((r, i) => r[0] === 'Toplam' ? i : -1)]), sag = new Set(b.sag || []), fs = kucuk ? 7 : 8;
      return { margin: [0, 4, 0, 10], fontSize: fs, table: { headerRows: 1, keepWithHeaderRows: 1, dontBreakRows: true, widths: w.map(x => x + '%'), body: [b.bas.map((h, i) => ({ text: h, bold: true, color: '#fff', fillColor: MAVI, alignment: sag.has(i) ? 'right' : 'left' })), ...b.satir.map((s, j) => s.map((v, i) => ({ text: v ?? '', bold: kal.has(j) || (b.renk && i === 1), alignment: sag.has(i) ? 'right' : 'left', color: b.renk && i === 1 ? SEVR[SEV.indexOf(v)] : INK, fillColor: kal.has(j) ? ACIK : undefined, noWrap: sag.has(i) && String(v).length < 20 })))] }, layout: { hLineWidth: (i, n) => i === 0 || i === n.table.body.length ? 0 : 0.5, vLineWidth: () => 0, hLineColor: () => CIZGI, paddingTop: () => b.sik ? 2.6 : 3.5, paddingBottom: () => b.sik ? 2.6 : 3.5, paddingLeft: () => 4, paddingRight: () => 4 } };
    };
    const W = 499, icerik = [];
    for (const b of r.B) {
      if (b.t === 'kapak') icerik.push({ pageBreak: 'after', layout: { hLineWidth: () => 0, vLineWidth: () => 0, paddingLeft: () => 0, paddingRight: () => 0, paddingTop: () => 0, paddingBottom: () => 0 }, table: { widths: ['*'], heights: [580, 110], body: [[{ margin: [0, 96, 0, 0], stack: [{ text: b.x, fontSize: 38, bold: true, color: '#fff', lineHeight: 1.05, margin: [0, 0, 90, 26] }, { text: b.firma, fontSize: 17, bold: true, color: SARI, margin: [0, 0, 60, 6] }, { text: b.donem, fontSize: 12, color: '#fff' }, ...(b.vkn ? [{ text: 'Vergi no ' + b.vkn, fontSize: 11, color: '#dfe6ff', margin: [0, 4, 0, 0] }] : [])] }], [{ margin: [0, 34, 0, 0], stack: [{ text: b.k.musavir || ' ', fontSize: 14, bold: true, color: INK }, { text: b.k.unvan || ' ', fontSize: 11, color: INK, margin: [0, 3, 0, 0] }, { text: b.k.tarih, fontSize: 11, color: INK, margin: [0, 3, 0, 0] }] }]] } });
      else if (b.t === 'bant') icerik.push({ margin: [0, 0, 0, 14], table: { widths: ['*'], body: [[{ fillColor: MAVI, margin: [16, 16, 16, 16], stack: [{ text: b.ust, color: SARI, bold: true, fontSize: 11 }, { text: b.x, color: '#fff', bold: true, fontSize: 20, margin: [0, 4, 0, 4] }, { text: b.alt, color: '#fff', fontSize: 10 }] }]] }, layout: 'noBorders' });
      else if (b.t === 'h1') icerik.push({ text: b.x, fontSize: 20, bold: true, color: INK, margin: [0, b.sayfa ? 0 : 14, 0, 8], pageBreak: b.sayfa ? 'before' : undefined, headlineLevel: 1 });
      else if (b.t === 'h2') icerik.push({ text: b.x, fontSize: 13, bold: true, color: INK, margin: [0, 12, 0, 4], headlineLevel: 2 });
      else if (b.t === 'p') icerik.push({ text: b.x, margin: [0, 0, 0, 7] });
      else if (b.t === 'kucuk') icerik.push({ text: b.x, fontSize: 8.5, color: GRI, margin: [0, 0, 0, 7] });
      else if (b.t === 'rakam') icerik.push({ margin: [0, 2, 0, 12], table: { widths: b.l.map(() => '*'), body: [b.l.map(x => ({ stack: [{ text: x[0], fontSize: 9, color: GRI }, { text: x[1], fontSize: x[1].length > 14 ? 15 : 18, bold: true, color: MAVI, margin: [0, 2, 0, 1] }, { text: x[2], fontSize: 8, color: GRI }], fillColor: ACIK, margin: [8, 8, 8, 8] }))] }, layout: { hLineWidth: () => 0, vLineWidth: i => i ? 6 : 0, vLineColor: () => '#fff' } });
      else if (b.t === 'grafik') { const g = grafikCiz(b.l, 1040, b.boy); icerik.push({ unbreakable: true, margin: [0, 8, 0, 8], stack: [{ text: b.bas, fontSize: 13, bold: true, margin: [0, 0, 0, 4] }, { image: g.url, width: W, margin: [0, 0, 0, 2] }, { text: 'Milyon TL, KDV hariç', fontSize: 8, color: GRI }] }); }
      else if (b.t === 'cubuk') { const m = Math.max(...b.l.map(x => Math.abs(x[1]))); icerik.push({ margin: [0, 8, 0, 8], unbreakable: true, stack: [{ text: b.bas, fontSize: 13, bold: true, margin: [0, 0, 0, 3] }, { text: b.alt, fontSize: 8.5, color: GRI, margin: [0, 0, 0, 6] }, ...b.l.map(x => ({ columns: [{ text: x[0], width: 150, fontSize: 9, bold: !!x[2] }, { width: 260, canvas: [{ type: 'rect', x: 0, y: 1, w: Math.max(1, Math.abs(x[1]) / m * 255), h: 9, r: 1.5, color: x[2] ? '#e0a800' : MAVI }] }, { text: x[1].toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' TL', fontSize: 9, bold: !!x[2], alignment: 'right', width: '*' }], margin: [0, 1, 0, 1] }))] }); }
      else if (b.t === 'tablo') icerik.push(tablo(b));
      else if (b.t === 'liste') icerik.push({ ol: b.l, fontSize: b.sik ? 9 : 10, margin: [0, 2, 0, b.sik ? 6 : 10] });
      else if (b.t === 'madde') icerik.push({ margin: [0, 2, 0, 7], unbreakable: true, columns: [{ width: 12, canvas: [{ type: 'rect', x: 0, y: 3, w: 6, h: 6, color: SEVR[b.sev] }] }, { width: '*', stack: [{ text: b.x, bold: true, fontSize: 10.5 }, { text: b.alt, fontSize: 9.5, color: GRI, margin: [0, 2, 0, 0] }] }] });
      else if (b.t === 'bulgu') {
        const x = b.b, d = durumM(b.karar);
        icerik.push({ margin: [0, 8, 0, 0], unbreakable: true, stack: [{ canvas: [{ type: 'line', x1: 0, y1: 0, x2: W, y2: 0, lineWidth: 1, lineColor: INK }], margin: [0, 0, 0, 6] }, { columns: [{ text: b.no + '.', width: 22, bold: true, fontSize: 12.5 }, { text: x.baslik, bold: true, fontSize: 12.5, width: '*' }] }, { margin: [22, 3, 0, 5], fontSize: 8.5, text: [{ text: SEV[x.sev], bold: true, color: SEVR[x.sev] }, { text: '   ' + x.grup, color: GRI }, ...(x.dayanak ? [{ text: '   ' + x.dayanak, color: GRI }] : [])] }, { text: x.yorum, margin: [22, 0, 0, 5] }, { margin: [22, 0, 0, 4], text: [{ text: 'Ne yapılmalı: ', bold: true }, x.oneri] }] });
        if (d || b.karar?.n) icerik.push({ margin: [22, 2, 0, 4], text: [{ text: (d || 'Not') + ': ', bold: true, color: MAVI }, b.karar.n || ''] });
        if (x.tablo) icerik.push({ margin: [22, 0, 0, 0], stack: [tablo({ ...x.tablo, satir: x.tablo.satir.slice(0, 14) }, 1), ...(x.tablo.satir.length > 14 ? [{ text: `${x.tablo.satir.length - 14} satır daha programda görülebilir.`, fontSize: 8, color: GRI, margin: [0, -6, 0, 6] }] : [])] });
        if (b.kanit && x.kanit.length) icerik.push({ margin: [22, 0, 0, 2], text: x.kanitSayi > 10 ? `İlgili ${sayi(x.kanitSayi)} satırdan ilk 10 tanesi` : 'İlgili satırlar', fontSize: 8.5, bold: true, headlineLevel: 3 }, { margin: [22, 0, 0, 0], stack: [tablo(kanitT(x), 1)] });
        if (x.not) icerik.push({ margin: [22, -4, 0, 6], text: x.not, fontSize: 8, color: GRI });
      }
      else if (b.t === 'imza') icerik.push({ margin: [0, 6, 0, 0], unbreakable: true, columns: [{ width: '*', text: '' }, { width: 210, stack: [{ text: b.tarih, fontSize: 9, color: GRI }, { text: b.musavir || ' ', bold: true, margin: [0, 3, 0, 0] }, { text: b.unvan || ' ', fontSize: 9 }, { canvas: [{ type: 'line', x1: 0, y1: 28, x2: 200, y2: 28, lineWidth: 0.7, lineColor: INK }] }, { text: 'Kaşe ve imza', fontSize: 8, color: GRI, margin: [0, 3, 0, 0] }] }] });
    }
    const kapakli = r.B[0].t === 'kapak';
    const dd = {
      pageSize: 'A4', pageMargins: [48, 50, 48, 52], content: icerik, defaultStyle: { fontSize: 10, lineHeight: 1.22, color: INK }, info: { title: r.baslik + ' - ' + r.firma, author: r.k.musavir || '' }, language: 'tr',
      background: p => kapakli && p === 1 ? { canvas: [{ type: 'rect', x: 0, y: 0, w: 595.28, h: 630, color: MAVI }, { type: 'rect', x: 0, y: 630, w: 595.28, h: 211, color: SARI }] } : null,
      footer: (p, n) => kapakli && p === 1 ? null : { margin: [48, 16, 48, 0], fontSize: 8, color: GRI, columns: [{ text: kisa(r.firma, 70), width: '*' }, { text: `${p} / ${n}`, width: 50, alignment: 'right' }] },
      pageBreakBefore: (n, q) => { const s = typeof q === 'object' && !Array.isArray(q) ? q.getFollowingNodesOnPage() : q; return (n.headlineLevel === 2 || n.headlineLevel === 3) && s.length === 0; }
    };
    const d = pdfMake.createPdf(dd);
    const b = d.getBlob.length ? await new Promise(z => d.getBlob(z)) : await d.getBlob();
    return b;
  }

  async function word(r) {
    const D = docx, F = 'Calibri', R = (t, o = {}) => new D.TextRun({ text: t, font: F, color: (o.renk || INK).slice(1), size: (o.b || 10.5) * 2, bold: o.kalin }), P = (c, o = {}) => new D.Paragraph({ children: Array.isArray(c) ? c : [R(c, o)], spacing: { before: (o.ust || 0) * 20, after: (o.alt ?? 6) * 20, line: 264 }, alignment: o.sag ? D.AlignmentType.RIGHT : undefined, indent: o.ic ? { left: o.ic * 20 } : undefined, keepNext: o.tut, heading: o.h, pageBreakBefore: o.sayfa });
    const yok = { style: D.BorderStyle.NONE, size: 0, color: 'FFFFFF' }, ince = { style: D.BorderStyle.SINGLE, size: 4, color: CIZGI.slice(1) }, GEN = 9980;
    const hucre = (c, g, o = {}) => new D.TableCell({ children: c, width: { size: Math.round(g), type: D.WidthType.DXA }, shading: o.zemin ? { fill: o.zemin.slice(1), type: D.ShadingType.CLEAR, color: 'auto' } : undefined, margins: { top: o.p ?? 50, bottom: o.p ?? 50, left: o.py ?? 80, right: o.py ?? 80 }, verticalAlign: o.dikey, borders: o.cizgi ? { top: yok, left: yok, right: yok, bottom: ince } : { top: yok, left: yok, right: yok, bottom: yok } });
    const tablo = (b, kucuk) => {
      const w = genis(b).map(x => x / 100 * GEN), sag = new Set(b.sag || []), kal = new Set([...(b.kalin || []), ...b.satir.map((r, i) => r[0] === 'Toplam' ? i : -1)]), s = kucuk ? 8 : 9;
      return [new D.Table({ width: { size: GEN, type: D.WidthType.DXA }, columnWidths: w.map(Math.round), layout: D.TableLayoutType.FIXED, rows: [new D.TableRow({ tableHeader: true, cantSplit: true, children: b.bas.map((h, i) => hucre([P(h, { b: s, kalin: true, renk: '#ffffff', alt: 0, sag: sag.has(i) })], w[i], { zemin: MAVI })) }), ...b.satir.map((r2, j) => new D.TableRow({ cantSplit: true, children: r2.map((v, i) => hucre([P(v ?? '', { b: s, alt: 0, sag: sag.has(i), kalin: kal.has(j) || (b.renk && i === 1), renk: b.renk && i === 1 ? SEVR[SEV.indexOf(v)] : INK })], w[i], { cizgi: 1, zemin: kal.has(j) ? ACIK : undefined })) }))] }), P('', { alt: 4, b: 4 })];
    };
    const kutu = (hucreler, w) => new D.Table({ width: { size: GEN, type: D.WidthType.DXA }, columnWidths: w.map(Math.round), layout: D.TableLayoutType.FIXED, rows: [new D.TableRow({ children: hucreler })] });
    const liste = [], cocuk = [];
    let ln = 0;
    for (const b of r.B) {
      if (b.t === 'kapak') cocuk.push(kutu([hucre([P('', { ust: 90 }), P(b.x, { b: 34, kalin: true, renk: '#ffffff', alt: 22 }), P(b.firma, { b: 17, kalin: true, renk: SARI, alt: 6 }), P(b.donem, { b: 12, renk: '#ffffff' }), ...(b.vkn ? [P('Vergi no ' + b.vkn, { b: 11, renk: '#ffffff' })] : []), P('', { alt: 375 })], GEN, { zemin: MAVI, py: 500 })], [GEN]), kutu([hucre([P('', { alt: 6 }), P(b.k.musavir || '', { b: 14, kalin: true, alt: 3 }), P(b.k.unvan || '', { b: 11, alt: 3 }), P(b.k.tarih, { b: 11 }), P('', { alt: 40 })], GEN, { zemin: SARI, py: 500 })], [GEN]));
      else if (b.t === 'bant') cocuk.push(kutu([hucre([P('', { alt: 2, b: 4 }), P(b.ust, { b: 11, kalin: true, renk: SARI, alt: 4 }), P(b.x, { b: 19, kalin: true, renk: '#ffffff', alt: 4 }), P(b.alt, { b: 10, renk: '#ffffff', alt: 8 })], GEN, { zemin: MAVI, py: 300 })], [GEN]), P('', { alt: 4 }));
      else if (b.t === 'h1') cocuk.push(P(b.x, { b: 20, kalin: true, ust: b.sayfa ? 0 : 14, alt: 8, h: D.HeadingLevel.HEADING_1, sayfa: !!b.sayfa || (b.x === 'Yönetici özeti'), tut: true }));
      else if (b.t === 'h2') cocuk.push(P(b.x, { b: 13, kalin: true, ust: 12, alt: 4, h: D.HeadingLevel.HEADING_2, tut: true }));
      else if (b.t === 'p') cocuk.push(P(b.x));
      else if (b.t === 'kucuk') cocuk.push(P(b.x, { b: 9, renk: GRI }));
      else if (b.t === 'rakam') { const w = GEN / b.l.length; cocuk.push(kutu(b.l.map(x => hucre([P(x[0], { b: 9, renk: GRI, alt: 2 }), P(x[1], { b: 16, kalin: true, renk: MAVI, alt: 2 }), P(x[2], { b: 8.5, renk: GRI, alt: 0 })], w, { zemin: ACIK, p: 140, py: 160 })), b.l.map(() => w)), P('', { alt: 4 })); }
      else if (b.t === 'grafik') { const g = grafikCiz(b.l, 1040, b.boy); cocuk.push(P(b.bas, { b: 13, kalin: true, ust: 10, alt: 4, h: D.HeadingLevel.HEADING_2, tut: true }), new D.Paragraph({ children: [new D.ImageRun({ type: 'png', data: Uint8Array.from(atob(g.url.split(',')[1]), h => h.charCodeAt(0)), transformation: { width: 660, height: Math.round(660 * g.boy / g.en) }, altText: { name: 'Aylık net satış', title: 'Aylık net satış', description: b.l.map(x => x[0] + ' ' + tl(x[1])).join(', ') } })] }), P('Milyon TL, KDV hariç', { b: 8.5, renk: GRI })); }
      else if (b.t === 'cubuk') { const m = Math.max(...b.l.map(x => Math.abs(x[1]))), a = GEN * 0.3, c = GEN * 0.56, e = GEN * 0.14; cocuk.push(P(b.bas, { b: 13, kalin: true, ust: 10, alt: 2, h: D.HeadingLevel.HEADING_2, tut: true }), P(b.alt, { b: 9, renk: GRI, tut: true })); for (const x of b.l) { const d = Math.max(60, Math.abs(x[1]) / m * c); cocuk.push(kutu([hucre([P(x[0], { b: 9.5, alt: 0, kalin: !!x[2], tut: !x[2] })], a, { p: 24 }), hucre([P('', { b: 5, alt: 0 })], d, { zemin: x[2] ? '#e0a800' : MAVI, p: 0 }), hucre([P('', { b: 5, alt: 0 })], Math.max(20, c - d), { p: 0 }), hucre([P(x[1].toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' TL', { b: 9.5, alt: 0, sag: 1, kalin: !!x[2] })], e, { p: 24 })], [a, d, Math.max(20, c - d), e]), new D.Paragraph({ children: [], spacing: { after: 0, line: 60, lineRule: D.LineRuleType.EXACT } })); } cocuk.push(P('', { alt: 2 })); }
      else if (b.t === 'tablo') cocuk.push(...tablo(b));
      else if (b.t === 'liste') { const ref = 'l' + ln++; liste.push({ reference: ref, levels: [{ level: 0, format: D.LevelFormat.DECIMAL, text: '%1.', alignment: D.AlignmentType.LEFT, style: { paragraph: { indent: { left: 420, hanging: 420 } }, run: { font: F, size: 21 } } }] }); for (const x of b.l) cocuk.push(new D.Paragraph({ children: [R(x)], numbering: { reference: ref, level: 0 }, spacing: { after: 80 } })); }
      else if (b.t === 'madde') cocuk.push(P([R('■  ', { renk: SEVR[b.sev], b: 9 }), R(b.x, { kalin: true, b: 11 })], { alt: 2, tut: true }), P(b.alt, { ic: 13, b: 10, renk: GRI, alt: 7 }));
      else if (b.t === 'bulgu') {
        const x = b.b, d = durumM(b.karar);
        cocuk.push(new D.Paragraph({ children: [R(b.no + '. ' + x.baslik, { kalin: true, b: 13 })], heading: D.HeadingLevel.HEADING_3, keepNext: true, spacing: { before: 280, after: 60 }, border: { top: { style: D.BorderStyle.SINGLE, size: 8, color: INK.slice(1), space: 6 } } }), P([R(SEV[x.sev], { kalin: true, renk: SEVR[x.sev], b: 9 }), R('   ' + x.grup + (x.dayanak ? '   ' + x.dayanak : ''), { renk: GRI, b: 9 })], { alt: 5, tut: true }), P(x.yorum), P([R('Ne yapılmalı: ', { kalin: true }), R(x.oneri)]));
        if (d || b.karar?.n) cocuk.push(P([R((d || 'Not') + ': ', { kalin: true, renk: MAVI }), R(b.karar.n || '')]));
        if (x.tablo) { cocuk.push(...tablo({ ...x.tablo, satir: x.tablo.satir.slice(0, 14) }, 1)); if (x.tablo.satir.length > 14) cocuk.push(P(`${x.tablo.satir.length - 14} satır daha programda görülebilir.`, { b: 8.5, renk: GRI })); }
        if (b.kanit && x.kanit.length) cocuk.push(P(x.kanitSayi > 10 ? `İlgili ${sayi(x.kanitSayi)} satırdan ilk 10 tanesi` : 'İlgili satırlar', { b: 9, kalin: true, alt: 3, tut: true }), ...tablo(kanitT(x), 1));
        if (x.not) cocuk.push(P(x.not, { b: 8.5, renk: GRI }));
      }
      else if (b.t === 'imza') cocuk.push(P(b.tarih, { ust: 12, b: 9.5, renk: GRI, sag: 1, tut: true }), P(b.musavir || '', { kalin: true, sag: 1, alt: 2, tut: true }), P(b.unvan || '', { sag: 1, alt: 34, tut: true }), P('Kaşe ve imza', { b: 9, renk: GRI, sag: 1 }));
    }
    const doc = new D.Document({
      creator: r.k.musavir || 'Eksiksiz Röntgen', title: r.baslik + ' - ' + r.firma, numbering: { config: liste }, styles: { default: { document: { run: { font: F, size: 21 }, language: { value: 'tr-TR' } } } },
      sections: [{ properties: { titlePage: r.B[0].t === 'kapak', page: { size: { width: 11906, height: 16838 }, margin: { top: 960, bottom: 960, left: 963, right: 963 } } }, footers: { default: new D.Footer({ children: [new D.Paragraph({ tabStops: [{ type: D.TabStopType.RIGHT, position: GEN }], children: [R(kisa(r.firma, 80) + '\t', { b: 8.5, renk: GRI }), new D.TextRun({ font: F, size: 17, color: GRI.slice(1), children: [D.PageNumber.CURRENT, ' / ', D.PageNumber.TOTAL_PAGES] })] })] }), first: new D.Footer({ children: [new D.Paragraph('')] }) }, children: cocuk }]
    });
    return D.Packer.toBlob(doc);
  }

  function csv(s, k) {
    const q = x => '"' + String(x ?? '').replace(/"/g, '""') + '"', l = [['Bulgu no', 'Öncelik', 'Bulgu', 'Excel satırı', 'Tarih', 'Fiş', 'Hesap kodu', 'Hesap adı', 'Açıklama', 'Borç', 'Alacak'].map(q).join(';')];
    s.bulgular.filter(b => !k.gizli.has(b.id)).forEach((b, i) => b.kanit.forEach(x => l.push([i + 1, SEV[b.sev], b.baslik, x.satir, x.tarih, x.fis, x.kod, x.ad, /^[=+\-@]/.test(x.acik) ? "'" + x.acik : x.acik, kurus(x.borc), kurus(x.alacak)].map(q).join(';'))));
    return new Blob(['\ufeff' + l.join('\r\n')], { type: 'text/csv' });
  }
  return { kur, pdf, word, csv, belgeler, mesaj, SEV };
})();
if (typeof globalThis !== 'undefined') globalThis.Rapor = Rapor;
