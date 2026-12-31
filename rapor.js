const Rapor = (() => {
  const MAVI = '#1d49d6', SARI = '#ffd21f', INK = '#10173a', GRI = '#5b6280', ACIK = '#eef1fb', CIZGI = '#d5daea';
  const SEV = ['', 'Bilgi', 'Önemli', 'Öncelikli'], SEVR = ['', '#5b6280', '#a86a00', '#c22a1f'];
  const { tl, kurus, sayi, yuzde } = Analiz;
  const bul = (s, x) => s.bulgular.find(b => b.kural.includes(x));
  const kisa = (x, n) => x.length > n ? x.slice(0, n - 1).trim() + '…' : x;
  const tckn = x => { const d = [...x].map(Number), t = d[0] + d[2] + d[4] + d[6] + d[8], c = d[1] + d[3] + d[5] + d[7]; return (((t * 7 - c) % 10) + 10) % 10 === d[9] && d.slice(0, 10).reduce((p, q) => p + q, 0) % 10 === d[10]; };
  const gizle = x => String(x ?? '').replace(/(?<!\d)[1-9]\d{10}(?!\d)/g, m => tckn(m) ? m.slice(0, 3) + '******' + m.slice(-2) : m);
  const mt = x => tl(x).replace(/ TL$/, '');

  function belgeler(s, haric = new Set()) {
    const l = [], ek = (x, k) => { if (!haric.has(k.id)) l.push(x); };
    let b;
    const fk = x => Anlati.insan(x, 3);
    if ((b = bul(s, 'faturası gelmeyen satıcı'))) ek('Parası ödenip faturası gelmeyen alımların faturaları: ' + b.tablo.satir.slice(0, 6).map(r => `${fk(r[0])} (${r[3].replace(/,\d\d$/, '')} TL)`).join(', '), b);
    if ((b = bul(s, 'Belgesiz gider tahakkuku'))) { if (/Kira için/.test(b.hy || b.yorum)) ek('Kira sözleşmesi ve yıl içindeki kira faturaları ya da makbuzları', b); if (/Amortisman/.test(b.hy || b.yorum)) ek('Demirbaş ve tadilat faturalarının listesi', b); if (!/Kira için|Amortisman/.test(b.hy || b.yorum)) ek('Tahakkuk olarak yazılan giderlerin faturaları', b); }
    if ((b = bul(s, 'Sermaye borcu gerçekten')) && b.sev === 3) ek('Sermaye ödemesinin banka dekontu', b);
    if ((b = bul(s, 'Vadesi geçmiş vergi'))) ek(`Ödediyseniz ${/vergi ve SGK/.test(b.bh || b.baslik) ? 'vergi ve SGK' : /SGK/.test(b.bh || b.baslik) ? 'SGK' : 'vergi'} ödeme dekontları`, b);
    if ((b = bul(s, 'Satış kaydı olmayan gün'))) ek(/^Son/.test(b.baslik) ? `Son günlerin satış ve Z raporları (${(b.hy || b.yorum).match(/\d{2}\.\d{2}\.\d{4}/)?.[0] || ''} sonrası)` : 'Satışı görünmeyen günlerin Z raporları', b);
    if ((b = bul(s, 'POS satışları bankaya'))) ek('Bütün bankaların POS ekstreleri, varsa yemek kartı ekstreleri', b);
    if ((b = bul(s, 'Nakit satış kaydı'))) ek('Nakit ve kart ayrımını gösteren aylık Z raporları', b);
    if ((b = bul(s, 'Az faturayla yüksek alım'))) ek('Şu firmaların irsaliye ve teslim belgeleri: ' + b.tablo.satir.slice(0, 5).map(r => fk(r[0])).join(', '), b);
    if ((b = bul(s, 'büyük bakım ve demirbaş'))) ek('Yüksek tutarlı bakım ve tadilat faturalarının içeriği', b);
    if ((b = bul(s, 'Açıklama ile hesap'))) ek('Ortağa ya da personele “fatura ödemesi” açıklamasıyla gönderilen paraların faturaları', b);
    if ((b = bul(s, 'iki kez ödeme')) && /arka arkaya/.test(b.baslik)) ek('Aynı tutarın arka arkaya ödendiği satıcıların hesap ekstreleri', b);
    if ((b = bul(s, 'Yurt dışı dijital'))) { const n = /^(.{3,60}?) için (?:şirket kartından|bankadan|kasadan)/.exec(b.hy || b.yorum); ek('Yurt dışı reklam ve abonelik faturaları' + (n ? ': ' + n[1] : ''), b); }
    if ((b = bul(s, 'Kasada bekleyen'))) ek('İmzalı kasa sayım tutanağı', b);
    if ((b = bul(s, 'Stok, malzeme'))) ek('Dönem sonu stok sayım listesi', b);
    if ((b = bul(s, 'Olması beklenen giderler'))) { const g = (b.bh || b.baslik).replace(/ (gideri|ücreti|giderleri)? ?defterde yok$/, ''); if (!/müşavirlik/i.test(g) || / ve |, /.test(g)) ek(`Defterde görünmeyen giderlerin faturaları: ${g.replace(/,? ?(ve )?mali müşavirlik/i, '').toLocaleLowerCase('tr').replace('sgk', 'SGK')}`, b); }
    if ((b = bul(s, 'Bir gider satıştan hızlı'))) { const g = /^(.+?) (\S+) ay(ından|ında)/.exec(b.baslik); if (g && !/^Personel/.test(g[1])) { const n = g[1].replace(/ gideri$/, '').toLocaleLowerCase('tr'); ek(g[3] === 'ında' ? `${g[2]} ayının ${n} faturaları` : `${g[2]} ayından sonraki ${n} faturaları`, b); } }
    if ((b = bul(s, 'Kullanılan kredinin'))) ek('Banka kredisinin ödeme planı', b);
    if ((b = bul(s, 'Müşteri alacakları zamanında'))) ek('Geciken alacaklar için müşteriyle yapılan yazışma ve sözleşmeler: ' + b.tablo.satir.slice(0, 3).map(r => fk(r[0])).join(', '), b);
    if ((b = bul(s, 'Satış tek müşteriye')) && b.sev > 1) ek('En büyük müşteriyle yapılan sözleşme: ' + fk(b.tablo.satir[0][0]), b);
    if ((b = bul(s, 'Satıcının fatura numaraları')) && s.olgu && s.olgu.sektor === 'insaat') ek('Taşeronun “SGK borcu yoktur” yazısı: ' + b.tablo.satir.slice(0, 3).map(r => fk(r[0])).join(', '), b);
    if ((b = bul(s, 'Hakedişlerden stopaj'))) ek('Hakediş raporları ve kesintileri gösteren icmaller', b);
    if ((b = bul(s, 'Satış büyürken bordro'))) ek('Yoğun aylarda çalışanların listesi, dışarıdan gelenler varsa faturaları', b);
    if ((b = bul(s, 'Dövizli hesaplar'))) ek('Dövizli hesapların dönem sonu bakiyesini gösteren banka ekstresi', b);
    if ((b = bul(s, 'Peşin ödenen sigorta'))) ek('Yıllık sigorta poliçeleri ve abonelik sözleşmeleri', b);
    return l;
  }

  function mesaj(s, k) {
    const l = belgeler(s, k.gizli);
    return l.length ? `Merhaba\n${s.ozet.son} tarihine kadar olan defterinizi inceledim. Kapanış için şunlara ihtiyacım var\n\n${l.map((x, i) => (i + 1) + ') ' + x).join('\n')}\n\nElinizde olanları gönderirseniz ben de eksikleri tamamlarım. Kolay gelsin${k.musavir ? '\n' + k.musavir : ''}` : '';
  }

  const SADE = [
    ['Ortaklar şirkete borçlu', b => 'Ortaklar yıl içinde şirketten para çekmiş ve bu kadarını geri koymamış. Vergi açısından bu, şirketin ortaklara verdiği borç sayılır; faizi hesaplanıp fatura kesilmesi gerekir.'],
    ['Vadesi geçmiş vergi', b => 'Bu borçlara gecikme zammı işler. Ödediyseniz dekontlarını gönderin, ödemediyseniz ödeme planını birlikte yapalım.'],
    ['Belgesiz gider tahakkuku', b => 'Gider olarak yazılmış ama faturası ya da sözleşmesi görünmüyor.' + (/vergi etkisi ([\d.]+ TL)/.test(b.hy || b.yorum) ? ` Belgesi tamamlanmazsa ${/vergi etkisi ([\d.]+ TL)/.exec(b.hy || b.yorum)[1]} dolayında vergi çıkabilir.` : '')],
    ['Sermaye borcu gerçekten', b => 'Sermaye borcu kayıtta kapanmış ama bankaya para girişi görünmüyor. Dekontu varsa gönderin, yoksa tutarın şirket hesabına yatırılması gerekir.'],
    ['POS satışları bankaya', b => 'Kartla yapılan satışların bir kısmı bankaya geçmemiş görünüyor. Banka kesintisi, yemek kartı ya da yanlış kayıt olabilir. Banka ekstreleriyle netleşir.'],
    ['Nakit satış kaydı', b => 'Bu tarihten sonra kasaya hiç nakit satış yazılmamış. Müşterilerden nakit alınıyorsa bu satışların ayrıca kaydedilmesi gerekir.'],
    ['faturası gelmeyen satıcı', b => 'Parası ödenmiş, faturası gelmemiş alımlar var. Fatura gelmezse bu ödemeler gider yazılamaz.'],
    ['Satış kaydı olmayan gün', b => 'Bu günlerin satışları henüz muhasebeye ulaşmamış. Satış ve Z raporlarını gönderirseniz tamamlanır.'],
    ['Yurt dışı dijital', b => `Facebook gibi yurt dışındaki firmalara verilen reklamın KDV’sini şirketin kendisi beyan eder. Bazı aylarda yapılmamış, ${tl(b.tutar)} için düzeltme gerekebilir.`],
    ['Açıklama ile hesap', b => 'Bankada “fatura ödemesi” gibi bir açıklamayla gönderilen paralar başka bir hesaba yazılmış. Bu ödemelerin faturası varsa gönderin. Yoksa ortağın çektiği para sayılır.'],
    ['Nakit ödeme parçalara', b => 'Aynı kişiyle kısa sürede yapılan nakit işlemler toplamda yasal sınırı aşıyor. Bundan sonra bu ödemeleri bankadan yapın.'],
    ['Serbest meslek ve kira', b => 'Kira ya da serbest meslek ödemelerinde kesilmesi gereken vergi görünmüyor. Kira sözleşmesini ve makbuzları gönderin.'],
    ['Kasa eksiye', b => 'Kayıtlara göre kasada olmayan para harcanmış. Bir tahsilat ya da kasaya koyduğunuz para yazılmamış olabilir.'],
    ['Nakit sınırını aşan', b => 'Bu büyüklükteki ödemelerin bankadan yapılması zorunlu. Elden ödeme her iki tarafa da ceza getirebilir.'],
    ['Aynı belge iki kez', b => 'Aynı fatura iki kez kaydedilmiş görünüyor. Fazla gider ve KDV yazılmış olabilir.'],
    ['Alışlarda KDV', b => 'Bazı faturalarda KDV olması gerekenden yüksek indirilmiş. Faturalar yeniden kontrol edilecek.'],
    ['Stok eksiye', b => 'Kayıtlara göre stokta olmayan mal kullanılmış. Gelmemiş bir alış faturası olabilir.'],
    ['Özkaynak yasal', b => 'Şirketin zararı sermayesini yiyecek düzeye gelmiş. Kanun bu durumda ortakların karar almasını ister.'],
    ['Her fiş kendi', b => 'Muhasebe kaydında bir tutar yanlış girilmiş. Müşaviriniz düzeltecek.'],
    ['Eldeki para kısa vadeli', b => 'Kasa ve bankadaki para, yakında ödenecek borçlara yetmiyor. Hangi borcun önce ödeneceğini birlikte sıralayalım.'],
    ['Kâr marjı dönemden', b => 'Satıştan maliyet çıkınca kalan pay dönemden döneme değişmiş.' + ((/ (Farkın en büyük kaynağı[^.]*\.)/.exec(b.hy || b.yorum) || [])[1] ? ' ' + / (Farkın en büyük kaynağı[^.]*\.)/.exec(b.hy || b.yorum)[1] : ' Alış fiyatı, iskonto ya da eksik yazılmış bir gider neden olabilir.')],
    ['Kullanılan kredinin faizi', b => 'Kredi kullanılmış ama faizi gider olarak ayrılmamış. Bankadan ödeme planını gönderirseniz düzeltilir.'],
    ['Defterin borç ve alacak', b => 'Muhasebe kayıtlarında kapanmayan bir fark var. Müşaviriniz düzeltecek.']
  ];
  const sadece = b => SADE.find(x => b.kural.includes(x[0]))?.[1](b) || b.yorum.split(/(?<=\.)\s+(?=[A-ZÇĞİÖŞÜ])/).slice(0, 2).join(' ');

  const TABLOLU = { K02: 8, K03: 8, K05: 6, K12: 12, K15: 8, K16: 8, K20: 8, K24: 6, K26: 6, K27: 14, K30: 12, K40: 8, K42: 6, K44: 7, K45: 6, K47: 10, K53: 6, K57: 6, K68: 5, K69: 12, K70: 8, K71: 8, K72: 6, K74: 12 };
  const cumleler = x => x.split(/(?<=[.?!])\s+(?=[A-ZÇĞİÖŞÜ“0-9])/);

  const dayanakTopla = l => {
    const m = new Map();
    for (const x of l) { let k = ''; for (const p of x.split(/[;,]\s*/)) { const q = /^(.*?)\s*\bmd\.\s*(.+)$/.exec(p); if (q) { k = q[1] || k; if (!m.has(k)) m.set(k, new Set()); q[2].split(/\s+ve\s+/).forEach(y => m.get(k).add(y)); } else if (k && /^\d+(?:[-\/]\S+)?(?:\s+ve\s+\d\S*)*$/.test(p)) p.split(/\s+ve\s+/).forEach(y => m.get(k).add(y)); else { k = p; if (!m.has(k)) m.set(k, new Set()); } } }
    return [...m].map(([k, v]) => k + (v.size ? ' md. ' + [...v].sort((a, b) => parseInt(a) - parseInt(b) || a.localeCompare(b, 'tr')).join(', ') : '')).join('; ');
  };
  const ADLI = /^(Satıcı|Müşteri|Ortak|Kişi|Hesap|Borç|Kaydedildiği hesap|Borç hesabı|Alacak hesabı|Ana hesap)$/;

  function kur(s, k) {
    const o = s.ozet, t = s.tablolar, firma = k.firma || o.firma.ad || 'Unvan belirtilmemiş', B = [], son = t.donemler[t.donemler.length - 1], a = Anlati.yaz(s, k), P = s.olgu && s.olgu.prof;
    const l = s.bulgular.filter(b => !k.gizli.has(b.id)), n3 = l.filter(b => b.sev === 3).length, donem = o.firma.donem || o.ilk + ' – ' + o.son, ek = (...x) => B.push(...x), Tam = s.olgu && s.olgu.tamYil;
    const rakam = [P && P.hak > P.ciro * 0.5 ? ['Hakediş', mt(P.hak) + ' TL', o.ilk + ' – ' + o.son] : ['Net satış', mt(o.satis) + ' TL', o.ilk + ' – ' + o.son]];
    if (t.yuz) rakam.push([t.yuz.kar >= 0 ? 'Vergi öncesi kâr' : 'Vergi öncesi zarar', mt(Math.abs(t.yuz.kar)) + ' TL', t.yuz.ad]);
    const eld = s.olgu && s.olgu.nakit ? s.olgu.nakit.son : t.bilanco.hazir;
    rakam.push(['Kasa ve bankalar', mt(eld) + ' TL', o.son + ' bakiyesi']);
    const yuz = () => { if (!t.yuz || t.yuz.net <= 0) return; const y = t.yuz; ek({ t: 'cubuk', bas: y.kar >= 0 ? `100 TL’lik satıştan geriye ${(y.kar / y.net * 100).toLocaleString('tr-TR', { maximumFractionDigits: 1 })} TL kalıyor` : `100 TL’lik satışa karşılık ${(-y.kar / y.net * 100 + 100).toLocaleString('tr-TR', { maximumFractionDigits: 1 })} TL harcanıyor`, alt: `${y.ad} dönemi, KDV hariç, vergi öncesi. Defterdeki kayıtlara göre.`, l: [...y.kalem.filter(x => x[1] > 0).map(x => [x[0], x[1] / y.net * 100]), [y.kar >= 0 ? 'Kalan' : 'Zarar', y.kar / y.net * 100, 1]] }); };
    const akis = () => { if (a && a.akis.length > 1) ek({ t: 'cubuk', bas: 'Şirkete giren her 100 TL nereye gitti', alt: `${o.ilk} – ${o.son}, kasa ve banka hareketlerine göre.` + (a.fark > 0 ? ' Kalan kısım kasa ve bankada duruyor.' : ' Çıkan para girenden fazla; aradaki fark eldeki paradan karşılanmış.'), l: a.akis }); };

    if (k.tur === 'patron') {
      ek({ t: 'bant', ust: 'Şirket durum özeti', x: firma, alt: donem });
      if (a) { ek({ t: 'mans', x: a.mansetP }); for (const p of a.giris.slice(1).map(p => p.replace(/^(Firmanın geliri|Gelir) 600 satış hesabında değil, 350 hakediş hesabında birikiyor: /, 'İnşaat işinde gelir, iş bitene kadar ayrı izlenir: ')).filter(p => !/^(Sıraya|Nereden|İlk hafta)/.test(p)).slice(0, 2)) ek({ t: 'p', x: p }); const gz = a.gozlem.filter(x => !/^Aylık|finansman gideri|^Proje/.test(x)).slice(0, 1); for (const p of gz) ek({ t: 'p', x: p }); } else ek({ t: 'p', x: o.paragraflar[1] || o.paragraflar[0] });
      ek({ t: 'rakam', l: rakam });
      const on = l.filter(b => b.sev === 3), ek2 = l.filter(b => b.sev === 2 && !(b.id === 'K68' && /^Mali müşavirlik/.test(b.baslik)) && ['K68', 'K69', 'K70', 'K72', 'K74', 'K73', 'K13', 'K26'].includes(b.id)), sec = [...on.slice(0, on.length > 5 ? 6 : 5), ...ek2].slice(0, 6);
      if (sec.length) { ek({ t: 'h2', x: 'Bilmeniz gerekenler' }); for (const b of sec) ek({ t: 'madde', x: b.baslik, alt: sadece(b), sev: b.sev }); } else ek({ t: 'p', x: 'Hemen ilgilenilmesi gereken bir konu bulunmadı.' });
      akis();
      if (a) { const q = a.sorular.filter(x => !/Muhasebe/.test(x[0])).flatMap(x => x[1]).filter(x => !/müşavirlik ücreti/.test(x)).slice(0, 5); if (q.length) ek({ t: 'h2', x: 'Size soracaklarımız' }, { t: 'liste', sik: 1, l: q }); }
      const bl = belgeler(s, k.gizli).slice(0, 7);
      if (bl.length) ek({ t: 'h2', x: 'Sizden beklediğimiz belgeler' }, { t: 'liste', sik: 1, l: bl });
      ek({ t: 'kucuk', x: 'Bu özet, muavin defterdeki kayıtlardan hazırlanmıştır. Yazılanlar kontrol edilmesi gereken noktalardır, kesinleşmiş bir hata ya da ceza anlamına gelmez.' });
      ek({ t: 'imza', musavir: k.musavir, unvan: k.unvan, tarih: k.tarih });
      return { baslik: 'Şirket durum özeti', firma, donem, B, k };
    }

    ek({ t: 'kapak', x: 'Muavin defter inceleme raporu', firma, donem, k, vkn: o.firma.vkn });
    const no = Object.fromEntries(l.map((b, i) => [b.id, i + 1]));
    if (!a) {
      ek({ t: 'h1', x: 'Özet' }, { t: 'rakam', l: rakam }, ...o.paragraflar.map(x => ({ t: 'p', x })), { t: 'h1', x: 'Bulgular', sayfa: 1 });
      l.forEach(b => ek({ t: 'bk', no: no[b.id], x: b.baslik, sev: b.sev }, { t: 'p', x: b.yorum }, { t: 'yap', x: b.oneri }));
    } else {
      const z = a.z, notu = b => { const q = k.karar[b.id]; if (q && (q.d === 'duzelt' || q.d === 'aciklama' || q.n)) ek({ t: 'not', d: durumM(q) || 'Not', x: q.n || '' }); };
      const metin = b => { let c = cumleler(b.yorum); if (b.id === 'K20' && a.bolumler.some(x => x.c === 'ortak' && x.p.length)) c = c.slice(1); if (b.id === 'K27' && a.bolumler.some(x => x.c === 'vergi' && /O günden|Aynı tarihten/.test(x.p[0] || ''))) c = c.filter(x => !/^Aynı tarihte ortaklar/.test(x)); if (b.id === 'K59') c = c.filter(x => !/^Yukarıdaki/.test(x)); if (b.id === 'K47') c = c.map(x => x.replace('Aşağıdaki liste bu defterin durumuna göre çıkarıldı.', 'Bu defterde kalan işler:')); return c.join(' ').trim(); };
      const coz = x => Math.round(parseFloat(x.replace(/\./g, '').replace(',', '.')) * 100) || 0;
      const aylikG = b => {
        if (b.id === 'K12' && b.tablo.satir.length > 3) { ek({ t: 'grafik', boy: 190, bas: 'Ay sonlarında bankaya geçmemiş POS tutarı', l: b.tablo.satir.map(r => [r[0].slice(0, 3), Math.max(0, coz(r[1]))]) }); return true; }
        if (b.id === 'K30') {
          const r = b.tablo.satir.filter(x => coz(x[3]) > 0);
          if (r.length > 6) ek({ t: 'grafik', boy: 190, bas: 'KDV’si hesaplanmayan ödemeler, ay ay', l: r.map(x => [x[0].slice(0, 3), coz(x[2])]) });
          else if (r.length > 1) ek({ t: 'tablo', bas: ['Ay', 'KDV’si hesaplanmayan ödeme', 'Eksik KDV'], sag: [1, 2], kucuk: 1, satir: r.map(x => [x[0], x[2], x[3]]) });
          return true;
        }
        const m = b.id === 'K74' && b.tablo.bas.length <= 3 && /^(.+?) (\S+) ay/.exec(b.baslik);
        if (!m) return false;
        const r = b.tablo.satir, q = r.findIndex(x => x[0].startsWith(m[2]));
        ek({ t: 'grafik', boy: 190, bas: m[1] + ', ay ay', l: r.map(x => [x[0].slice(0, 3), coz(x[1])]), vur: q < 0 ? undefined : /bu yana/.test(b.baslik) ? r.map((_, i) => i).filter(i => i >= q) : [q] });
        return true;
      };
      const tab = b => { if (b.tablo && aylikG(b)) return; const n = TABLOLU[b.id]; if (!n || !b.tablo || b.tablo.satir.filter(x => x[0] !== 'Toplam').length < 2) return; const r = b.tablo.satir, tp = r.length > n && r[r.length - 1][0] === 'Toplam' ? 1 : 0; ek({ t: 'tablo', ...b.tablo, kucuk: 1, satir: [...r.slice(0, n - tp), ...(tp ? [r[r.length - 1]] : [])].map(q => q.map((y, i) => ADLI.test(b.tablo.bas[i]) ? Anlati.okunur(gizle(y)) : gizle(y))) }); if (r.length > n) ek({ t: 'kucuk', x: `${r.length - n} satır daha var, tamamı programda.` }); };

      ek({ t: 'h1', x: a.manset });
      ek({ t: 'p', x: a.giris[0], buyuk: 1 });
      ek({ t: 'rakam', l: [...rakam, ['Öncelikli konu', String(n3), `toplam ${l.length} bulgu`]] });
      for (const p of a.giris.slice(1)) ek({ t: 'p', x: p });

      ek({ t: 'h1', x: z('h1', 'Rakamların anlattığı', Tam ? 'Firma ve yılı' : 'Firma ve dönemi', 'Defterden görünen firma') });
      for (const p of a.portre) ek({ t: 'p', x: p });
      if (o.satis > 0) ek({ t: 'grafik', bas: 'Aylık net satış', l: t.aylik.map(x => [x.kisa, x.satis]) });
      for (const p of a.gozlem) ek({ t: 'p', x: p });
      if (a.gosterge) ek({ t: 'tablo', ...a.gosterge, gen: [32, ...a.gosterge.sag.map(() => 68 / a.gosterge.sag.length)] });
      if (a.projeT) ek({ t: 'tablo', ...a.projeT });
      if (a.alanY) ek({ t: 'kucuk', x: a.alanY });

      if (a.olay.length) ek({ t: 'h1', x: Tam ? 'Yılın dönüm noktaları' : 'Dönemin dönüm noktaları' }, { t: 'zaman', l: a.olay });
      if (a.para2.length) { ek({ t: 'h1', x: z('h2', 'Para nereye gitti', 'Paranın yolu') }); for (const p of a.para2) ek({ t: 'p', x: p }); akis(); }

      let ilk = 1;
      for (const g of a.bolumler) {
        ek({ t: 'h1', x: g.bas });
        if (ilk) { ek({ t: 'kucuk', x: 'Bölümler bu defterde en çok ağırlık taşıyan konudan başlar. Sarı çizginin yanındaki satırlar yapılması önerilen işlerdir.' }); ilk = 0; }
        for (const p of g.p) ek({ t: 'p', x: p });
        if (g.grafik) ek({ t: 'grafik', ...g.grafik, boy: 200 });
        const ort18 = b => b.id === 'K18' && a.B.K70 && b.tablo.satir.every(r => /^12/.test(r[0]) && a.B.K70.tablo.satir.some(q => Anlati.insan(q[0], 3) === Anlati.insan(r[0].replace(/^\S+\s/, ''), 3)));
        const ana = g.l.filter(b => b.sev > 1 && !ort18(b) && !(a.dosyaIz.has(b.id) && g.c === 'satici')).sort((x, y) => (x.id === 'K47') - (y.id === 'K47') || y.sev - x.sev || y.tutar - x.tutar), kat = g.l.filter(b => b.sev > 1 && a.dosyaIz.has(b.id) && g.c === 'satici'), kck = g.l.filter(b => b.sev === 1);
        if (g.dosya && g.dosya.length) {
          for (const d of g.dosya) ek({ t: 'dosya', ad: d.ad, x: d.x });
          const kal = new Map();
          for (const b of kat) for (const r of b.tablo.satir) { const ad = Anlati.insan(r[0], 4); if (a.dosyaAd.has(Anlati.insan(r[0], 3)) || kal.has(ad)) continue; const tu = b.id === 'K19' ? r[2] : r[r.length - 1]; kal.set(ad, tu); }
          if (kal.size) ek({ t: 'p', x: `Aynı ölçütlere takılan diğer firmalar: ${[...kal].slice(0, 6).map(([x, y]) => `${x} (${y.replace(/,\d\d$/, '')} TL)`).join(', ')}.` });
          if (kat.length) ek({ t: 'yap', x: z('ds', 'Her biri için sipariş ya da sözleşme, irsaliye, teslim tutanağı, dekont ve malın nerede kullanıldığı tek dosyada toplansın.', 'Bu firmalar için irsaliye, teslim belgesi, dekont ve kullanım yerini gösteren kısa bir not hazırlayın.') });
          kat.forEach(notu);
        }
        for (const b of ana) {
          const m = metin(b);
          if (b.sev === 3) ek({ t: 'bk', no: no[b.id], x: b.baslik, sev: 3 }, { t: 'p', x: m }); else ek({ t: 'ri', no: no[b.id], b: b.baslik, x: m });
          tab(b);
          ek({ t: 'yap', x: b.oneri });
          if (b.not && b.sev === 3) ek({ t: 'kucuk', x: b.not });
          notu(b);
        }
        if (g.yuz) yuz();
        if (kck.length) { if (ana.length || g.p.length) ek({ t: 'h2', x: z('k' + g.c, 'Kısa notlar', 'Daha küçük konular') }); for (const b of kck) { ek({ t: 'mini', no: no[b.id], b: b.baslik, x: metin(b) }); notu(b); } }
const dy = dayanakTopla(g.l.filter(b => b.sev > 1 && b.dayanak).map(b => b.dayanak));
        if (dy) { const x = 'Dayanak: ' + dy, sn = B[B.length - 1]; if (sn.t === 'yap' || sn.t === 'mini') sn.son = x; else ek({ t: 'dayanak', x }); }
      }

      const yT = a.yuk.reduce((x, y) => x + y[2] + y[3], 0), kvT = a.yuk.reduce((x, y) => x + y[2], 0), kdT = a.yuk.reduce((x, y) => x + y[3], 0);
      if (a.yuk.length > 1 && yT > s.olgu.onem / 2) ek({ t: 'h1', x: z('h3', 'Belgeler tamamlanmazsa ne olur', 'Düzeltilmezse çıkabilecek vergi') }, { t: 'p', x: 'Aşağıdaki tablo en ağır ihtimali gösterir: hiçbir belge gelmez, hiçbir kayıt düzeltilmezse doğabilecek vergi. Belgesi tamamlanan her satır listeden düşer. Ceza ve gecikme faizi dahil değildir.' }, { t: 'tablo', bas: ['Konu', 'Tutar', ...(kvT ? [`${a.vergiAd} (%${a.oran})`] : []), ...(kdT ? ['KDV'] : [])], sag: [1, 2, 3], gen: kvT && kdT ? [43, 19, 21, 17] : [52, 24, 24], satir: [...a.yuk.map(x => [x[0], mt(x[1]), ...(kvT ? [x[2] ? mt(x[2]) : '–'] : []), ...(kdT ? [x[3] ? mt(x[3]) : '–'] : [])]), ['Toplam', '', ...(kvT ? [mt(kvT)] : []), ...(kdT ? [mt(kdT)] : [])]] }, ...(a.yukNot ? [{ t: 'kucuk', x: a.yukNot }] : []));
      if (a.sorular.length) { ek({ t: 'h1', x: z('h4', 'Sorulacak sorular', 'Cevabı beklenen sorular') }, { t: 'p', x: 'Bu sorular bu defterdeki kayıtlardan çıktı. Cevapları alındıkça yukarıdaki konuların çoğu kendiliğinden kapanır.' }); for (const [ad, q] of a.sorular) ek({ t: 'h2', x: ad }, { t: 'liste', l: q }); }
      if (a.takvim.length) { ek({ t: 'h1', x: z('h5', 'İş sırası', 'Hangi iş ne zaman yapılmalı') }); for (const g of a.takvim) ek({ t: 'h2', x: g.ne }, { t: 'tablo', bas: ['Yapılacak iş', 'Neden'], gen: [52, 48], satir: g.l.map(x => [x.x, x.n]) }); ek({ t: 'kucuk', x: 'Tarihler genel vergi takvimine göredir; hafta sonu ve uzatmalar için Gelir İdaresi’nin takvimine bakılmalıdır.' }); }
      const im = { t: 'imza', musavir: k.musavir, unvan: k.unvan, tarih: k.tarih };
      if (a.iyi.length) ek({ t: 'h1', x: z('h6', 'Yerinde olanlar', 'Sorun görülmeyen yerler') }, { t: 'nokta', l: a.iyi, imza: im }); else ek(im);
    }

    ek({ t: 'h1', x: 'Ek: Bulgu listesi', sayfa: 1 });
    ek({ t: 'p', x: `${s.kontroller.length} kontrol çalıştırıldı, ${l.length} bulgu raporlandı. Tutar sütunu ilgili kayıtların büyüklüğüdür; hata tutarı ya da ceza değildir ve bulgular arasında çakışabilir.` });
    ek({ t: 'tablo', bas: ['No', 'Öncelik', 'Bulgu', 'İlgili tutar', 'Durum'], sag: [3], gen: [5, 12, 56, 13, 14], renk: 1, sik: 1, satir: l.map((b, i) => [String(i + 1), SEV[b.sev], b.baslik, b.tutar ? mt(b.tutar) : '–', { duzelt: 'Düzeltilecek', aciklama: 'Açıklaması var' }[k.karar[b.id]?.d] || 'Açık']) });
    if (k.kanit) {
      const kl = l.filter(b => b.sev > 1 && b.kanit.length);
      if (kl.length) { ek({ t: 'h1', x: 'Ek: Kanıt satırları' }, { t: 'p', x: 'Öncelikli ve önemli bulguların dayandığı satırlardan örnekler. Soldaki numara Excel dosyasındaki satırdır. Tam liste programdan CSV olarak alınabilir.' }); for (const b of kl) ek({ t: 'h3', x: `${no[b.id]}. ${b.baslik}` + (b.kanitSayi > 6 ? ` (${sayi(b.kanitSayi)} satırdan 6 tanesi)` : '') }, { t: 'tablo', ...kanitT(b), kucuk: 1, sik: 1 }); }
    }
    if (k.mali) {
      ek({ t: 'h1', x: 'Ek: Mali tablolar', sayfa: 1 }, { t: 'h2', x: 'Gelir tablosu' }, { t: 'tablo', bas: ['', ...t.ceyrek, 'Toplam'], sag: [...t.ceyrek.map((_, i) => i + 1), t.ceyrek.length + 1], satir: t.gelir.map(x => [x.ad, ...x.deger.map(mt)]), kalin: t.gelir.map((x, i) => x.kalin ? i : -1).filter(i => i >= 0), gen: [34, ...t.ceyrek.map(() => 66 / (t.ceyrek.length + 1)), 66 / (t.ceyrek.length + 1)] });
      if (son && son.son < o.aylar.length - 1) ek({ t: 'kucuk', x: `Son maliyet kaydı ${o.aylar[son.son]} ayına ait. Sonraki ayların maliyeti yazılmadığı için son dönemin ve ${Tam ? 'yılın' : 'dönemin'} kârı olduğundan yüksek görünür. Maliyet hesaplarında bekleyen tutar ${tl(t.bekleyen)}.` });
      const y = t.bilanco;
      ek({ t: 'h2', x: 'Bilanço özeti' }, { t: 'tablo', bas: ['Varlıklar', 'TL', 'Kaynaklar', 'TL'], sag: [1, 3], gen: [28, 22, 28, 22], kalin: [3], satir: [['Dönen varlıklar', mt(y.donen), 'Kısa vadeli borçlar', mt(y.kvyk)], ['Duran varlıklar', mt(y.duran), 'Uzun vadeli borçlar', mt(y.uvyk)], ['', '', 'Özkaynak ve dönem sonucu', mt(y.oz)], ['Toplam', mt(y.donen + y.duran), 'Toplam', mt(y.kvyk + y.uvyk + y.oz)]] }, { t: 'kucuk', x: 'Ters bakiyeli cari hesaplar karşı tarafa alınarak hesaplandı; kapanmamış gelir, gider ve maliyet hesapları dönem sonucuna eklendi.' });
      if (t.oran.length) ek({ t: 'tablo', bas: ['Gösterge', 'Değer', 'Nasıl okunur'], sag: [1], gen: [24, 14, 62], satir: t.oran.map(x => [x[0], x[3] ? yuzde(x[1]) : x[1].toLocaleString('tr-TR', { maximumFractionDigits: 2 }), x[2]]) });
      if (o.satis > 0) ek({ t: 'h2', x: 'Aylık görünüm' }, { t: 'tablo', bas: ['Ay', 'Net satış', 'Stok alımı', 'Personel', 'İşletme gideri', 'Komisyon'], sag: [1, 2, 3, 4, 5], satir: t.aylik.map(x => [x.ad, mt(x.satis), mt(x.alim), mt(x.personel), mt(x.gider), mt(x.komisyon)]) });
      if (t.kdv.length) ek({ t: 'h2', x: 'KDV görünümü' }, { t: 'tablo', bas: ['Ay', 'Net satış', 'Hesaplanan', 'İndirilecek', 'Devreden', 'Ödenecek'], sag: [1, 2, 3, 4, 5], satir: t.kdv.map(x => [x.ad, mt(x.matrah), mt(x.hesaplanan), mt(x.indirilecek), mt(x.devreden), mt(x.odenecek)]) }, { t: 'kucuk', x: 'Deftere göredir. Beyannamelerle karşılaştırınız.' });
      if (t.saticilar.length) ek({ t: 'h2', x: 'En çok alım yapılan satıcılar' }, { t: 'tablo', bas: ['Satıcı', 'Fatura toplamı', 'Ödeme', 'Bakiye'], sag: [1, 2, 3], gen: [46, 18, 18, 18], satir: t.saticilar.slice(0, 12).map(x => [kisa(x.ad, 52), mt(x.alim), mt(x.odeme), mt(Math.abs(x.bakiye)) + (Math.abs(x.bakiye) < 100 ? '' : x.bakiye > 0 ? ' B' : ' A')]) });
    }
    if (k.mizan) ek({ t: 'h1', x: 'Ek: Mizan' }, { t: 'tablo', bas: ['Hesap', 'Borç', 'Alacak', 'Borç bakiyesi', 'Alacak bakiyesi'], sag: [1, 2, 3, 4], gen: [32, 17, 17, 17, 17], kalin: [t.mizan.length], satir: [...t.mizan.map(x => [x.kod + ' ' + kisa(x.ad, 34), kurus(x.borc), kurus(x.alacak), x.bakiye > 0 ? kurus(x.bakiye) : '', x.bakiye < 0 ? kurus(-x.bakiye) : '']), ['Toplam', kurus(o.borc), kurus(o.alacak), kurus(t.mizan.reduce((x, y) => x + Math.max(0, y.bakiye), 0)), kurus(t.mizan.reduce((x, y) => x + Math.max(0, -y.bakiye), 0))]] });
    if (k.kontrol) ek({ t: 'h1', x: 'Ek: Yapılan kontroller' }, { t: 'tablo', bas: ['Alan', 'Kontrol', 'Sonuç', 'Not'], gen: [18, 32, 13, 37], satir: s.kontroller.map(x => [x.grup, x.ad, { temiz: 'Temiz', bulgu: 'Bulgu var', atlandi: 'Uygulanmadı', hata: 'Çalışmadı' }[x.sonuc], x.sonuc === 'bulgu' ? s.bulgular.find(b => b.id === x.id)?.baslik || x.not : x.not || (x.sonuc === 'temiz' ? 'Sorun görülmedi.' : '')]) });
    ek({ t: 'h1', x: 'Ek: Yöntem ve sınırlar' });
    ek({ t: 'liste', l: [
      `İnceleme ${sayi(o.satir)} satırın tamamı üzerinde yapıldı, örnekleme kullanılmadı.` + (o.kontrolHesap ? ` Okunan tutarlar dosyadaki ${sayi(o.kontrolHesap)} hesap toplamıyla karşılaştırıldı.` : ''),
      `Önemlilik sınırı ${tl(o.onemlilik)} alındı. Bu tutarın altındaki bazı farklar bilgi olarak gösterildi ya da hiç gösterilmedi.`,
      ...(P && P.ad ? [`Yorumlar firmanın işi “${P.sec ? Analiz.SEKTOR[P.sec][0] : P.ad}” kabul edilerek yazıldı${P.sec ? '' : '; bu bilgi defterdeki kayıtlardan çıkarıldı'}.`] : []),
      'Yalnızca muavin defter incelendi. Fatura, dekont, beyanname, sayım ve sözleşmeler görülmedi.',
      'Bulgular kontrol edilmesi gereken noktaları gösterir; hata, usulsüzlük ya da ceza tespiti değildir. Son değerlendirme meslek mensubuna aittir.',
      'Vergi hadleri ve faiz oranları programdaki ayarlardan alınmıştır, kullanmadan önce güncelliğini kontrol ediniz.'
    ] });
    if (!a) ek({ t: 'imza', musavir: k.musavir, unvan: k.unvan, tarih: k.tarih });
    return { baslik: 'Muavin defter inceleme raporu', firma, donem, B, k };
  }

  const birim = l => { const m = Math.max(...l.map(a => Math.abs(a[1])), 1); return m < 2e8 ? { ad: 'Bin TL', yaz: v => Math.round(v / 1e5).toLocaleString('tr-TR') } : { ad: 'Milyon TL', yaz: v => (v / 1e8).toLocaleString('tr-TR', { minimumFractionDigits: m < 1e10 ? 1 : 0, maximumFractionDigits: m < 1e10 ? 1 : 0 }) }; };
  const grafikAlt = b => birim(b.l).ad + (/net satış/i.test(b.bas) ? ', KDV hariç' : '');

  function grafikCiz(l, en = 1040, boy = 250, vur) {
    const c = document.createElement('canvas'), o = 2;
    c.width = en * o; c.height = boy * o;
    const x = c.getContext('2d');
    x.scale(o, o); x.fillStyle = '#fff'; x.fillRect(0, 0, en, boy);
    const m = Math.max(...l.map(a => a[1]), 1), br = birim(l), w = en / l.length, h = boy - 62, F = '"Red Hat Text", Roboto, Arial, sans-serif';
    x.textAlign = 'center';
    l.forEach(([ad, v], i) => {
      const b = Math.max(0, v / m * h), bx = i * w + w * 0.2, bw = w * 0.6, r = Math.min(6, b);
      x.fillStyle = (vur ? vur.includes(i) : v === m) ? SARI : MAVI;
      x.beginPath(); x.moveTo(bx, h + 30); x.lineTo(bx, h + 30 - b + r); x.quadraticCurveTo(bx, h + 30 - b, bx + r, h + 30 - b); x.lineTo(bx + bw - r, h + 30 - b); x.quadraticCurveTo(bx + bw, h + 30 - b, bx + bw, h + 30 - b + r); x.lineTo(bx + bw, h + 30); x.fill();
      x.fillStyle = INK; x.font = '600 17px ' + F; x.fillText(br.yaz(v), bx + bw / 2, h + 22 - b);
      x.fillStyle = GRI; x.font = '16px ' + F; x.fillText(ad, bx + bw / 2, boy - 8);
    });
    x.strokeStyle = CIZGI; x.beginPath(); x.moveTo(0, h + 30.5); x.lineTo(en, h + 30.5); x.stroke();
    return { url: c.toDataURL('image/png'), en, boy };
  }

  const genis = b => {
    if (b.gen) { const t = b.gen.reduce((x, y) => x + y, 0); return b.gen.map(x => x / t * 100); }
    const n = b.bas.length;
    if (!b.sag) return b.bas.map(() => 100 / n);
    const uz = b.bas.map((h, i) => Math.max(h.length, ...b.satir.slice(0, 60).map(r => String(r[i] || '').length))), sabit = b.bas.map((h, i) => b.sag.includes(i) || b.satir.every(r => !r[i] || /^\d{2}\.\d{2}\.\d{4}$/.test(r[i]) || r[0] === 'Toplam') || (h === 'Fiş' && uz[i] <= 8)), gr = uz.map((u, i) => sabit[i] ? Math.max(9, (u * 4.7 + 10) / 4.99) : Math.min(46, Math.max(9, u)));
    const s = gr.reduce((x, y, i) => x + (sabit[i] ? y : 0), 0), e = gr.reduce((x, y, i) => x + (sabit[i] ? 0 : y), 0), kal = 100 - s;
    return e > 0 && kal > 20 ? gr.map((x, i) => sabit[i] ? x : x / e * kal) : gr.map(x => x / (s + e) * 100);
  };
  const kanitT = b => ({ bas: ['Satır', 'Tarih', 'Fiş', 'Hesap', 'Açıklama', 'Borç', 'Alacak'], sag: [5, 6], gen: [8, 10, 7, 14, 35, 13, 13], satir: b.kanit.slice(0, 6).map(x => [String(x.satir), x.tarih, x.fis, x.kod, kisa(gizle(x.acik).replace(/^(?:[\d./]+\s*-\s*)+/, ''), 70), x.borc ? kurus(x.borc) : '', x.alacak ? kurus(x.alacak) : '']) });
  const durumM = k => k?.d === 'duzelt' ? 'Düzeltilecek' : k?.d === 'aciklama' ? 'Açıklaması var' : '';

  async function pdf(r) {
    const tablo = (b, kucuk) => {
      const w = genis(b), kal = new Set([...(b.kalin || []), ...b.satir.map((r, i) => r[0] === 'Toplam' ? i : -1)]), sag = new Set(b.sag || []), fs = b.sik ? 7.5 : kucuk ? 8 : 8.5, kutu = x => b.satir.length <= 10 && !b.sik ? { unbreakable: true, stack: [x] } : x;
      return kutu({ margin: [0, 4, 0, 10], fontSize: fs, table: { headerRows: 1, keepWithHeaderRows: 3, dontBreakRows: true, widths: w.map(x => x + '%'), body: [b.bas.map((h, i) => ({ text: h, bold: true, color: '#fff', fillColor: MAVI, alignment: sag.has(i) ? 'right' : 'left' })), ...b.satir.map((s, j) => s.map((v, i) => ({ text: v ?? '', bold: kal.has(j) || (b.renk && i === 1), alignment: sag.has(i) ? 'right' : 'left', color: b.renk && i === 1 ? SEVR[SEV.indexOf(v)] : INK, fillColor: kal.has(j) ? ACIK : undefined, noWrap: sag.has(i) && String(v).length < 20 })))] }, layout: { hLineWidth: (i, n) => i === 0 || i === n.table.body.length ? 0 : 0.5, vLineWidth: () => 0, hLineColor: () => CIZGI, paddingTop: () => b.sik ? 2.6 : 3.5, paddingBottom: () => b.sik ? 2.6 : 3.5, paddingLeft: () => 4, paddingRight: () => 4 } });
    };
    const imzaP = b => ({ margin: [0, 6, 0, 0], unbreakable: true, columns: [{ width: '*', text: '' }, { width: 210, stack: [{ text: b.tarih, fontSize: 9, color: GRI }, { text: b.musavir || ' ', bold: true, margin: [0, 3, 0, 0] }, { text: b.unvan || ' ', fontSize: 9 }, { canvas: [{ type: 'line', x1: 0, y1: 28, x2: 200, y2: 28, lineWidth: 0.7, lineColor: INK }] }, { text: 'Kaşe ve imza', fontSize: 8, color: GRI, margin: [0, 3, 0, 0] }] }] });
    const W = 499, icerik = [];
    const birlestir = () => { const t = icerik.pop(), p = icerik.pop(); icerik.push({ unbreakable: true, stack: [p, t] }); };
    for (const b of r.B) {
      if (b.t === 'kapak') icerik.push({ pageBreak: 'after', layout: { hLineWidth: () => 0, vLineWidth: () => 0, paddingLeft: () => 0, paddingRight: () => 0, paddingTop: () => 0, paddingBottom: () => 0 }, table: { widths: ['*'], heights: [580, 110], body: [[{ margin: [0, 96, 0, 0], stack: [{ text: b.x, fontSize: 38, bold: true, color: '#fff', lineHeight: 1.05, margin: [0, 0, 90, 26] }, { text: b.firma, fontSize: 17, bold: true, color: SARI, margin: [0, 0, 60, 6] }, { text: b.donem, fontSize: 12, color: '#fff' }, ...(b.vkn ? [{ text: 'Vergi no ' + b.vkn, fontSize: 11, color: '#dfe6ff', margin: [0, 4, 0, 0] }] : [])] }], [{ margin: [0, 34, 0, 0], stack: [{ text: b.k.musavir || ' ', fontSize: 14, bold: true, color: INK }, { text: b.k.unvan || ' ', fontSize: 11, color: INK, margin: [0, 3, 0, 0] }, { text: b.k.tarih, fontSize: 11, color: INK, margin: [0, 3, 0, 0] }] }]] } });
      else if (b.t === 'bant') icerik.push({ margin: [0, 0, 0, 14], table: { widths: ['*'], body: [[{ fillColor: MAVI, margin: [16, 16, 16, 16], stack: [{ text: b.ust, color: SARI, bold: true, fontSize: 11 }, { text: b.x, color: '#fff', bold: true, fontSize: 20, margin: [0, 4, 0, 4] }, { text: b.alt, color: '#fff', fontSize: 10 }] }]] }, layout: 'noBorders' });
      else if (b.t === 'h1') icerik.push({ text: b.x, fontSize: 20, bold: true, color: INK, margin: [0, b.sayfa ? 0 : 14, 0, 8], pageBreak: b.sayfa ? 'before' : undefined, headlineLevel: 1 });
      else if (b.t === 'h2') icerik.push({ text: b.x, fontSize: 13, bold: true, color: INK, margin: [0, 12, 0, 4], headlineLevel: 2 });
      else if (b.t === 'h3') icerik.push({ text: b.x, fontSize: 9.5, bold: true, color: INK, margin: [0, 8, 0, 2], headlineLevel: 3 });
      else if (b.t === 'mans') icerik.push({ text: b.x, fontSize: 16, bold: true, color: INK, margin: [0, 0, 0, 6] });
      else if (b.t === 'p') icerik.push({ text: b.x, margin: [0, 0, 0, 7], ...(b.buyuk ? { fontSize: 11.5, lineHeight: 1.28 } : {}) });
      else if (b.t === 'bk') icerik.push({ margin: [0, 10, 0, 3], columnGap: 10, columns: [{ width: '*', text: b.x, bold: true, fontSize: 12, color: INK }, { width: 46, text: 'Bulgu ' + b.no, fontSize: 8, color: GRI, alignment: 'right', margin: [0, 3, 0, 0] }], headlineLevel: 3 });
      else if (b.t === 'ri') icerik.push({ margin: [0, 9, 0, 5], text: [{ text: b.b + '. ', bold: true }, { text: 'Bulgu\u00a0' + b.no + '  ', fontSize: 8, color: GRI }, b.x] });
      else if (b.t === 'mini') icerik.push({ margin: [0, 0, 0, 6], unbreakable: true, stack: [{ fontSize: 9.5, text: [{ text: b.b + '. ', bold: true }, { text: 'Bulgu\u00a0' + b.no + '  ', fontSize: 7.5, color: GRI }, b.x] }, ...(b.son ? [{ text: b.son, fontSize: 8, color: GRI, margin: [0, 7, 0, 0] }] : [])] });
      else if (b.t === 'dosya') icerik.push({ margin: [0, 2, 0, 7], unbreakable: true, text: [{ text: b.ad + '. ', bold: true, color: MAVI }, b.x] });
      else if (b.t === 'yap') icerik.push({ margin: [0, 1, 0, 9], unbreakable: true, stack: [{ layout: { hLineWidth: () => 0, vLineWidth: () => 0, paddingLeft: i => i ? 9 : 0, paddingRight: () => 0, paddingTop: () => 1, paddingBottom: () => 1 }, table: { widths: [2.5, '*'], body: [[{ text: '', fillColor: SARI }, { text: b.x, fontSize: 9.5 }]] } }, ...(b.son ? [{ text: b.son, fontSize: 8, color: GRI, margin: [0, 9, 0, 0] }] : [])] });
      else if (b.t === 'not') icerik.push({ margin: [0, -3, 0, 9], text: [{ text: b.d + (b.x ? ': ' : ''), bold: true, color: MAVI }, b.x] });
      else if (b.t === 'dayanak') icerik.push({ margin: [0, 6, 0, 4], text: b.x, fontSize: 8, color: GRI });
      else if (b.t === 'nokta') icerik.push({ unbreakable: true, stack: [{ ul: b.l, margin: [0, 2, 0, 10], markerColor: MAVI }, ...(b.imza ? [imzaP(b.imza)] : [])] });
      else if (b.t === 'zaman') icerik.push({ margin: [0, 2, 0, 8], layout: { hLineWidth: () => 0, vLineWidth: i => i === 1 ? 1.5 : 0, vLineColor: () => MAVI, paddingLeft: i => i ? 12 : 0, paddingRight: () => 10, paddingTop: () => 4, paddingBottom: () => 4 }, table: { widths: [62, '*'], dontBreakRows: true, body: b.l.map(x => [{ text: x[0], bold: true, alignment: 'right' }, { text: x[1] }]) } });
      else if (b.t === 'kucuk') icerik.push({ text: b.x, fontSize: 8.5, color: GRI, margin: [0, 0, 0, 7] });
      else if (b.t === 'rakam') icerik.push({ margin: [0, 2, 0, 12], table: { widths: b.l.map(() => '*'), body: [b.l.map(x => ({ stack: [{ text: x[0], fontSize: 9, color: GRI }, { text: x[1], fontSize: b.l.length > 3 ? (x[1].length > 13 ? 12.5 : 14) : x[1].length > 14 ? 15 : 18, bold: true, color: MAVI, margin: [0, 2, 0, 1] }, { text: x[2], fontSize: 8, color: GRI }], fillColor: ACIK, margin: [8, 8, 8, 8] }))] }, layout: { hLineWidth: () => 0, vLineWidth: i => i ? 6 : 0, vLineColor: () => '#fff' } });
      else if (b.t === 'grafik') { const g = grafikCiz(b.l, 1040, b.boy, b.vur); icerik.push({ unbreakable: true, margin: [0, 8, 0, 8], stack: [{ text: b.bas, fontSize: 13, bold: true, margin: [0, 0, 0, 4] }, { image: g.url, width: W, margin: [0, 0, 0, 2] }, { text: grafikAlt(b), fontSize: 8, color: GRI }] }); }
      else if (b.t === 'cubuk') { const m = Math.max(...b.l.map(x => Math.abs(x[1]))); icerik.push({ margin: [0, 8, 0, 8], unbreakable: true, stack: [{ text: b.bas, fontSize: 13, bold: true, margin: [0, 0, 0, 3] }, { text: b.alt, fontSize: 8.5, color: GRI, margin: [0, 0, 0, 6] }, ...b.l.map(x => ({ columns: [{ text: x[0], width: 150, fontSize: 9, bold: !!x[2] }, { width: 260, canvas: [{ type: 'rect', x: 0, y: 1, w: Math.max(1, Math.abs(x[1]) / m * 255), h: 9, r: 1.5, color: x[2] ? '#e0a800' : MAVI }] }, { text: x[1].toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' TL', fontSize: 9, bold: !!x[2], alignment: 'right', width: '*' }], margin: [0, 1, 0, 1] }))] }); }
      else if (b.t === 'tablo') { icerik.push(tablo(b, b.kucuk)); const on = r.B[r.B.indexOf(b) - 1]; if (on && b.satir.length <= 12 && /:$/.test(on.x || '')) birlestir(); }
      else if (b.t === 'liste') icerik.push({ ol: b.l, fontSize: b.sik ? 9 : 10, margin: [0, 2, 0, b.sik ? 6 : 10] });
      else if (b.t === 'madde') icerik.push({ margin: [0, 2, 0, 7], unbreakable: true, columns: [{ width: 12, canvas: [{ type: 'rect', x: 0, y: 3, w: 6, h: 6, color: SEVR[b.sev] }] }, { width: '*', stack: [{ text: b.x, bold: true, fontSize: 10.5 }, { text: b.alt, fontSize: 9.5, color: GRI, margin: [0, 2, 0, 0] }] }] });
      else if (b.t === 'imza') icerik.push(imzaP(b));
    }
    const kapakli = r.B[0].t === 'kapak';
    const dd = {
      pageSize: 'A4', pageMargins: [48, 50, 48, 52], content: icerik, defaultStyle: { fontSize: 10, lineHeight: 1.22, color: INK }, info: { title: r.baslik + ' - ' + r.firma, author: r.k.musavir || '' }, language: 'tr',
      background: p => kapakli && p === 1 ? { canvas: [{ type: 'rect', x: 0, y: 0, w: 595.28, h: 630, color: MAVI }, { type: 'rect', x: 0, y: 630, w: 595.28, h: 211, color: SARI }] } : null,
      footer: (p, n) => kapakli && p === 1 ? null : { margin: [48, 16, 48, 0], fontSize: 8, color: GRI, columns: [{ text: kisa(r.firma, 70), width: '*' }, { text: `${p} / ${n}`, width: 50, alignment: 'right' }] },
      pageBreakBefore: (n, q) => { const s = typeof q === 'object' && !Array.isArray(q) ? q.getFollowingNodesOnPage() : q; return n.headlineLevel && !n.pageBreak && (s.length === 0 || (n.headlineLevel === 1 && s.length < 2 && !!(typeof q === 'object' && !Array.isArray(q) && q.getFollowingNodesOnPage && q.getNodesOnNextPage && q.getNodesOnNextPage().length))); }
    };
    const d = pdfMake.createPdf(dd);
    const b = d.getBlob.length ? await new Promise(z => d.getBlob(z)) : await d.getBlob();
    return b;
  }

  async function word(r) {
    const D = docx, F = 'Calibri', R = (t, o = {}) => new D.TextRun({ text: t, font: F, color: (o.renk || INK).slice(1), size: (o.b || 10.5) * 2, bold: o.kalin }), P = (c, o = {}) => new D.Paragraph({ children: Array.isArray(c) ? c : [R(c, o)], spacing: { before: (o.ust || 0) * 20, after: (o.alt ?? 6) * 20, line: o.h ? 252 : 264, lineRule: D.LineRuleType.AUTO }, alignment: o.sag ? D.AlignmentType.RIGHT : undefined, indent: o.ic ? { left: o.ic * 20 } : undefined, keepNext: o.tut, heading: o.h, pageBreakBefore: o.sayfa });
    const yok = { style: D.BorderStyle.NONE, size: 0, color: 'FFFFFF' }, ince = { style: D.BorderStyle.SINGLE, size: 4, color: CIZGI.slice(1) }, GEN = 9980;
    const hucre = (c, g, o = {}) => new D.TableCell({ children: c, width: { size: Math.round(g), type: D.WidthType.DXA }, shading: o.zemin ? { fill: o.zemin.slice(1), type: D.ShadingType.CLEAR, color: 'auto' } : undefined, margins: { top: o.p ?? 50, bottom: o.p ?? 50, left: o.py ?? 80, right: o.py ?? 80 }, verticalAlign: o.dikey, borders: o.cizgi ? { top: yok, left: yok, right: yok, bottom: ince } : { top: yok, left: yok, right: yok, bottom: yok } });
    const tablo = (b, kucuk) => {
      const w = genis(b).map(x => x / 100 * GEN), sag = new Set(b.sag || []), kal = new Set([...(b.kalin || []), ...b.satir.map((r, i) => r[0] === 'Toplam' ? i : -1)]), s = b.sik ? 8 : kucuk ? 8.5 : 9, az = b.satir.length <= 10 && !b.sik, bag = j => az ? j < b.satir.length - 1 : j < 2;
      return [new D.Table({ width: { size: GEN, type: D.WidthType.DXA }, columnWidths: w.map(Math.round), layout: D.TableLayoutType.FIXED, rows: [new D.TableRow({ tableHeader: true, cantSplit: true, children: b.bas.map((h, i) => hucre([P(h, { b: s, kalin: true, renk: '#ffffff', alt: 0, sag: sag.has(i), tut: true })], w[i], { zemin: MAVI })) }), ...b.satir.map((r2, j) => new D.TableRow({ cantSplit: true, children: r2.map((v, i) => hucre([P(v ?? '', { b: s, alt: 0, sag: sag.has(i), tut: bag(j), kalin: kal.has(j) || (b.renk && i === 1), renk: b.renk && i === 1 ? SEVR[SEV.indexOf(v)] : INK })], w[i], { cizgi: 1, zemin: kal.has(j) ? ACIK : undefined })) }))] }), P('', { alt: 4, b: 4 })];
    };
    const kutu = (hucreler, w) => new D.Table({ width: { size: GEN, type: D.WidthType.DXA }, columnWidths: w.map(Math.round), layout: D.TableLayoutType.FIXED, rows: [new D.TableRow({ children: hucreler })] });
    const imzaW = b => [P(b.tarih, { ust: 12, b: 9.5, renk: GRI, sag: 1, tut: true }), P(b.musavir || '', { kalin: true, sag: 1, alt: 2, tut: true }), P(b.unvan || '', { sag: 1, alt: 34, tut: true }), P('Kaşe ve imza', { b: 9, renk: GRI, sag: 1 })];
    const liste = [], cocuk = [];
    let ln = 0, ilkH1 = r.B[0].t === 'kapak';
    for (const b of r.B) {
      if (b.t === 'kapak') cocuk.push(new D.Table({ width: { size: GEN, type: D.WidthType.DXA }, columnWidths: [GEN], layout: D.TableLayoutType.FIXED, rows: [
        new D.TableRow({ cantSplit: true, height: { value: 10800, rule: D.HeightRule.EXACT }, children: [hucre([P('', { ust: 90 }), P(b.x, { b: 34, kalin: true, renk: '#ffffff', alt: 22 }), P(b.firma, { b: 17, kalin: true, renk: SARI, alt: 6 }), P(b.donem, { b: 12, renk: '#ffffff' }), ...(b.vkn ? [P('Vergi no ' + b.vkn, { b: 11, renk: '#ffffff' })] : [])], GEN, { zemin: MAVI, py: 500 })] }),
        new D.TableRow({ cantSplit: true, height: { value: 2700, rule: D.HeightRule.EXACT }, children: [hucre([P('', { alt: 6 }), P(b.k.musavir || '', { b: 14, kalin: true, alt: 3 }), P(b.k.unvan || '', { b: 11, alt: 3 }), P(b.k.tarih, { b: 11 })], GEN, { zemin: SARI, py: 500 })] })] }));
      else if (b.t === 'bant') cocuk.push(kutu([hucre([P('', { alt: 2, b: 4 }), P(b.ust, { b: 11, kalin: true, renk: SARI, alt: 4 }), P(b.x, { b: 19, kalin: true, renk: '#ffffff', alt: 4 }), P(b.alt, { b: 10, renk: '#ffffff', alt: 8 })], GEN, { zemin: MAVI, py: 300 })], [GEN]), P('', { alt: 4 }));
      else if (b.t === 'h1') cocuk.push(P(b.x, { b: 20, kalin: true, ust: b.sayfa ? 0 : 20, alt: 8, h: D.HeadingLevel.HEADING_1, sayfa: !!b.sayfa || ilkH1, tut: true })), ilkH1 = false;
      else if (b.t === 'h2') cocuk.push(P(b.x, { b: 13, kalin: true, ust: 14, alt: 4, h: D.HeadingLevel.HEADING_2, tut: true }));
      else if (b.t === 'h3') cocuk.push(P(b.x, { b: 10, kalin: true, ust: 8, alt: 3, tut: true }));
      else if (b.t === 'mans') cocuk.push(P(b.x, { b: 16, kalin: true, alt: 6, tut: true }));
      else if (b.t === 'p') cocuk.push(P(b.x, b.buyuk ? { b: 12 } : {}));
      else if (b.t === 'bk') cocuk.push(new D.Paragraph({ children: [R(b.x, { kalin: true, b: 12.5 }), R('   Bulgu ' + b.no, { b: 8, renk: GRI })], heading: D.HeadingLevel.HEADING_3, keepNext: true, spacing: { before: 220, after: 60 } }));
      else if (b.t === 'ri') cocuk.push(P([R(b.b + '. ', { kalin: true }), R('Bulgu\u00a0' + b.no + '  ', { b: 8, renk: GRI }), R(b.x)], { ust: 8, alt: 5, tut: /:$/.test(b.x) }));
      else if (b.t === 'mini') { cocuk.push(P([R(b.b + '. ', { kalin: true, b: 10 }), R('Bulgu\u00a0' + b.no + '  ', { b: 8, renk: GRI }), R(b.x, { b: 10 })], { alt: 5, tut: !!b.son })); if (b.son) cocuk.push(P(b.son, { b: 8.5, renk: GRI, ust: 4 })); }
      else if (b.t === 'dosya') cocuk.push(P([R(b.ad + '. ', { kalin: true, renk: MAVI }), R(b.x)], { alt: 6 }));
      else if (b.t === 'yap') { cocuk.push(new D.Paragraph({ keepNext: !!b.son, children: [R(b.x, { b: 10 })], indent: { left: 160 }, spacing: { before: 40, after: 160, line: 264, lineRule: D.LineRuleType.AUTO }, border: { left: { style: D.BorderStyle.SINGLE, size: 20, color: SARI.slice(1), space: 8 } } })); if (b.son) cocuk.push(P(b.son, { b: 8.5, renk: GRI, ust: 2 })); }
      else if (b.t === 'not') cocuk.push(P([R(b.d + (b.x ? ': ' : ''), { kalin: true, renk: MAVI }), R(b.x)]));
      else if (b.t === 'dayanak') cocuk.push(P(b.x, { b: 8.5, renk: GRI, ust: 5 }));
      else if (b.t === 'nokta') { for (const x of b.l) cocuk.push(new D.Paragraph({ children: [R(x)], bullet: { level: 0 }, spacing: { after: 60 }, keepNext: !!b.imza })); if (b.imza) cocuk.push(...imzaW(b.imza)); }
      else if (b.t === 'zaman') { cocuk.push(new D.Table({ width: { size: GEN, type: D.WidthType.DXA }, columnWidths: [1500, GEN - 1500], layout: D.TableLayoutType.FIXED, rows: b.l.map(x => new D.TableRow({ cantSplit: true, children: [new D.TableCell({ width: { size: 1500, type: D.WidthType.DXA }, margins: { top: 60, bottom: 60, right: 140 }, borders: { top: yok, left: yok, bottom: yok, right: { style: D.BorderStyle.SINGLE, size: 12, color: MAVI.slice(1) } }, children: [P(x[0], { kalin: true, sag: 1, alt: 0 })] }), new D.TableCell({ width: { size: GEN - 1500, type: D.WidthType.DXA }, margins: { top: 60, bottom: 60, left: 180 }, borders: { top: yok, left: yok, bottom: yok, right: yok }, children: [P(x[1], { alt: 0 })] })] })) }), P('', { alt: 4, b: 4 })); }
      else if (b.t === 'kucuk') cocuk.push(P(b.x, { b: 9, renk: GRI }));
      else if (b.t === 'rakam') { const w = GEN / b.l.length; cocuk.push(kutu(b.l.map(x => hucre([P(x[0], { b: 9, renk: GRI, alt: 2 }), P(x[1], { b: b.l.length > 3 ? 13 : 16, kalin: true, renk: MAVI, alt: 2 }), P(x[2], { b: 8.5, renk: GRI, alt: 0 })], w, { zemin: ACIK, p: 140, py: 160 })), b.l.map(() => w)), P('', { alt: 4 })); }
      else if (b.t === 'grafik') { const g = grafikCiz(b.l, 1040, b.boy, b.vur); cocuk.push(P(b.bas, { b: 13, kalin: true, ust: 10, alt: 4, h: D.HeadingLevel.HEADING_2, tut: true }), new D.Paragraph({ children: [new D.ImageRun({ type: 'png', data: Uint8Array.from(atob(g.url.split(',')[1]), h => h.charCodeAt(0)), transformation: { width: 660, height: Math.round(660 * g.boy / g.en) }, altText: { name: b.bas, title: b.bas, description: b.l.map(x => x[0] + ' ' + tl(x[1])).join(', ') } })], keepNext: true }), P(grafikAlt(b), { b: 8.5, renk: GRI })); }
      else if (b.t === 'cubuk') { const m = Math.max(...b.l.map(x => Math.abs(x[1]))), a = GEN * 0.3, c = GEN * 0.56, e = GEN * 0.14; cocuk.push(P(b.bas, { b: 13, kalin: true, ust: 10, alt: 2, h: D.HeadingLevel.HEADING_2, tut: true }), P(b.alt, { b: 9, renk: GRI, tut: true })); for (const [j, x] of b.l.entries()) { const d = Math.max(60, Math.abs(x[1]) / m * c), tu = j < b.l.length - 1; cocuk.push(kutu([hucre([P(x[0], { b: 9.5, alt: 0, kalin: !!x[2], tut: tu })], a, { p: 24 }), hucre([P('', { b: 5, alt: 0, tut: tu })], d, { zemin: x[2] ? '#e0a800' : MAVI, p: 0 }), hucre([P('', { b: 5, alt: 0 })], Math.max(20, c - d), { p: 0 }), hucre([P(x[1].toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' TL', { b: 9.5, alt: 0, sag: 1, kalin: !!x[2] })], e, { p: 24 })], [a, d, Math.max(20, c - d), e]), new D.Paragraph({ children: [], keepNext: tu, spacing: { after: 0, line: 60, lineRule: D.LineRuleType.EXACT } })); } cocuk.push(P('', { alt: 2 })); }
      else if (b.t === 'tablo') cocuk.push(...tablo(b, b.kucuk));
      else if (b.t === 'liste') { const ref = 'l' + ln++; liste.push({ reference: ref, levels: [{ level: 0, format: D.LevelFormat.DECIMAL, text: '%1.', alignment: D.AlignmentType.LEFT, style: { paragraph: { indent: { left: 420, hanging: 420 } }, run: { font: F, size: 21 } } }] }); for (const x of b.l) cocuk.push(new D.Paragraph({ children: [R(x)], numbering: { reference: ref, level: 0 }, spacing: { after: 80 } })); }
      else if (b.t === 'madde') cocuk.push(P([R('■  ', { renk: SEVR[b.sev], b: 9 }), R(b.x, { kalin: true, b: 11 })], { alt: 2, tut: true }), P(b.alt, { ic: 13, b: 10, renk: GRI, alt: 7 }));
      else if (b.t === 'imza') cocuk.push(...imzaW(b));
    }
    const doc = new D.Document({
      creator: r.k.musavir || 'Eksiksiz Röntgen', title: r.baslik + ' - ' + r.firma, numbering: { config: liste }, styles: { default: { document: { run: { font: F, size: 21 }, language: { value: 'tr-TR' } } } },
      sections: [{ properties: { titlePage: r.B[0].t === 'kapak', page: { size: { width: 11906, height: 16838 }, margin: { top: 960, bottom: 960, left: 963, right: 963 } } }, footers: { default: new D.Footer({ children: [new D.Paragraph({ tabStops: [{ type: D.TabStopType.RIGHT, position: GEN }], children: [R(kisa(r.firma, 80) + '\t', { b: 8.5, renk: GRI }), new D.TextRun({ font: F, size: 17, color: GRI.slice(1), children: [D.PageNumber.CURRENT, ' / ', D.PageNumber.TOTAL_PAGES] })] })] }), first: new D.Footer({ children: [new D.Paragraph('')] }) }, children: cocuk }]
    });
    return D.Packer.toBlob(doc);
  }

  function csv(s, k) {
    const q = x => '"' + String(x ?? '').replace(/"/g, '""') + '"', l = [['Bulgu no', 'Öncelik', 'Bulgu', 'Excel satırı', 'Tarih', 'Fiş', 'Hesap kodu', 'Hesap adı', 'Açıklama', 'Borç', 'Alacak'].map(q).join(';')];
    s.bulgular.filter(b => !k.gizli.has(b.id)).forEach((b, i) => b.kanit.forEach(x => l.push([i + 1, SEV[b.sev], b.baslik, x.satir, x.tarih, x.fis, x.kod, x.ad, /^[=+\-@]/.test(x.acik) ? "'" + gizle(x.acik) : gizle(x.acik), kurus(x.borc), kurus(x.alacak)].map(q).join(';'))));
    return new Blob(['\ufeff' + l.join('\r\n')], { type: 'text/csv' });
  }
  return { grafikAlt, birim, kur, pdf, word, csv, belgeler, mesaj, SEV };
})();
if (typeof globalThis !== 'undefined') globalThis.Rapor = Rapor;
