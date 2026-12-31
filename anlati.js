const Anlati = (() => {
  const { tl, sayi, yuzde, katla } = Analiz;
  const topla = (l, f) => l.reduce((t, x) => t + f(x), 0);
  const kes = x => { const s = x.toLocaleString('tr-TR', { maximumFractionDigits: 2 }); return s; };
  const para = k => { const n = Math.abs(k) / 100, e = k < 0 ? '-' : ''; return n >= 9.995e6 ? e + (n / 1e6).toLocaleString('tr-TR', { maximumFractionDigits: 1 }) + ' milyon TL' : n >= 999500 ? e + kes(n / 1e6) + ' milyon TL' : n >= 9999.5 ? e + Math.round(n / 1000).toLocaleString('tr-TR') + ' bin TL' : tl(k); };
  const EK = /^(SAN|SANAYI|VE|TIC|TICARET|LTD|STI|LIMITED|ANONIM|SIRKETI|SIRKET|AS|A|S|ITHALAT|IHRACAT|ITH|IHR)+$/;
  const KIS = /^\(?(USD|EUR|GBP|KDV|SGK|SGDP|POS|HGS|OGS|KKEG|SMMM|YMM|PTT|AVM|TL|BSMV|ÖTV|MTV)\)?$/;
  const ASCII = { SANAYI: 'SANAYİ', PLASTIK: 'PLASTİK', LASTIK: 'LASTİK', KIMYA: 'KİMYA', TICARET: 'TİCARET', LOJISTIK: 'LOJİSTİK', FABRIKA: 'FABRİKA', NAKLIYAT: 'NAKLİYAT', INSAAT: 'İNŞAAT', ILETISIM: 'İLETİŞİM', BILISIM: 'BİLİŞİM', ITHALAT: 'İTHALAT', IHRACAT: 'İHRACAT', TURIZM: 'TURİZM', MIMARLIK: 'MİMARLIK', HIZMETLERI: 'HİZMETLERİ', MAKINA: 'MAKİNA', MAKINE: 'MAKİNE', TEKNOLOJILERI: 'TEKNOLOJİLERİ', DANISMANLIK: 'DANIŞMANLIK', MUHENDISLIK: 'MÜHENDİSLİK', URUNLERI: 'ÜRÜNLERİ' };
  const nokta = w => {
    if (!/I/.test(w) || /İ/.test(w)) return w;
    if (ASCII[w]) return ASCII[w];
    return w.replace(/I/g, (_, i) => { if (w[i + 1] === 'E') return 'İ'; const g = /[AEIOÖUÜ](?=[^AEIOÖUÜ]*$)/.exec(w.slice(0, i)), v = g ? g[0] : (/[AEOÖUÜ]/.exec(w.slice(i + 1)) || ['A'])[0]; return /[EÖÜ]/.test(v) ? 'İ' : 'I'; });
  };
  const sozluk = ad => String(ad).split(/\s+/).map(w => KIS.test(w.toUpperCase()) || /^\(?KDV2/.test(w) ? w.toUpperCase() : nokta(w).toLocaleLowerCase('tr')).join(' ');
  const sozcuk = w => {
    if (/^(\p{Lu}\.)+\p{Lu}?\.?$/u.test(w)) return w;
    if (/[WXQ]/i.test(w) && w === w.toUpperCase()) return w.charAt(0) + w.slice(1).toLowerCase();
    if (/\d/.test(w) || KIS.test(w) || (w.length <= 3 && !/[AEIİOÖUÜaeıioöuü]/.test(w))) return w;
    const k = w.toUpperCase() !== w && w.toLocaleUpperCase('tr') !== w;
    if (k) return /^[A-ZÇĞİÖŞÜ]{2,}[a-zçğıöşü]{3,}$/.test(w) ? w.charAt(0) + w.slice(1).toLocaleLowerCase('tr') : w;
    if (katla(w) === 'VE' || katla(w) === 'ILE') return w.toLocaleLowerCase('tr');
    const q = nokta(w);
    return q.charAt(0) + q.slice(1).toLocaleLowerCase('tr');
  };
  const insan = (ad, n = 5) => {
    let w = String(ad).replace(/…/g, '').replace(/\(.*?\)/g, ' ').replace(/\s+-\s+.*$/, '').split(/\s+/).filter(Boolean);
    while (w.length > 1 && EK.test(katla(w[w.length - 1]).replace(/[^A-Z]/g, ''))) w.pop();
    w = w.slice(0, n);
    while (w.length > 1 && /^(VE|ILE|-)$/.test(katla(w[w.length - 1]))) w.pop();
    return w.map(sozcuk).join(' ');
  };
  const KISAL = { LTD: 'Ltd', STI: 'Şti', TIC: 'Tic', SAN: 'San', INC: 'Inc', CO: 'Co' };
  const okunur = x => String(x).split(/(\s+)/).map(w => { const m = /^([^\p{L}\d]*)(.*?)([^\p{L}\d]*)$/u.exec(w); return m[2] ? m[1] + (KISAL[katla(m[2])] || sozcuk(m[2])) + m[3] : w; }).join('').replace(/\s+(ve|ile)…$/, '…');
  const listele = a => a.length < 2 ? a[0] || '' : a.slice(0, -1).join(', ') + ' ve ' + a[a.length - 1];
  const bagla = a => a.length > 1 && a.some(x => / ve /.test(x)) ? a.slice(0, -1).join(', ') + ' ile ' + a[a.length - 1] : listele(a);
  const buyuk = s => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1);
  const kucuk = s => /^(\S |[A-ZÇĞİÖŞÜ]{2,})/.test(s) ? s : s.charAt(0).toLocaleLowerCase('tr') + s.slice(1);
  const kurusCoz = s => { const m = /(-?[\d.]+(?:,\d+)?)/.exec(s || ''); return m ? Math.round(parseFloat(m[1].replace(/\./g, '').replace(',', '.')) * 100) : 0; };
  const gunNo = s => Oku.tarihCoz(s);
  const AYL = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  const gunAy = s => { const m = /(\d{2})\.(\d{2})\.(\d{4})/.exec(s); return m ? +m[1] + ' ' + AYL[+m[2] - 1] : s; };
  const secici = tohum => {
    const h = s => { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } x ^= x >>> 15; x = Math.imul(x, 2246822507); return (x ^ x >>> 13) >>> 0; };
    return (k, ...a) => a[h(tohum + '|' + k) % a.length];
  };

  const ES = {
    'Ortaklar yıl içinde şirketten koyduklarından fazla para çekmiş.': ['Yıl boyunca ortaklara çıkan para, ortakların şirkete koyduğundan fazla.', 'Ortak hesaplarında çekilen para yatırılanı aşmış.'],
    'Defterde ortaklara kesilmiş bir faiz geliri kaydı bulunamadı.': ['Bu faiz için kesilmiş bir fatura ya da gelir kaydı görünmüyor.', 'Faiz bugüne kadar defterde gelir olarak yer almamış.'],
    'Borç bakiyelerini 131 hesaba alın.': ['İlk adım bakiyeleri 131 hesaba aktarmak.', 'Önce 331’de duran borç bakiyelerini 131’e virmanlayın.'],
    'Huzur hakkı ya da kâr payıyla kapatma seçeneğini vergi yüküyle birlikte değerlendirin.': ['Borcun huzur hakkı ya da kâr payıyla kapatılması düşünülüyorsa stopajını da hesaba katın.', 'Nakit iade edilmeyecekse huzur hakkı ve kâr payı yollarını vergisiyle birlikte karşılaştırın.'],
    'Önce İnteraktif Vergi Dairesi ve SGK borç dökümüyle karşılaştırın; ödeme yapılıp kaydı unutulmuş olabilir.': ['Vergi dairesi ve SGK borç dökümünü alın; ödenmiş olup deftere girmemiş kalemler çıkabilir.', 'Bu listeyi İnteraktif Vergi Dairesi ve SGK ekranındaki borçla karşılaştırarak başlayın, ödeme kaydı unutulmuş olabilir.'],
    'Gerçekten ödenmediyse gecikme zammını hesaplayın ve tecil ya da taksit başvurusunu değerlendirin.': ['Borç duruyorsa gecikme zammı her ay büyür; taksitlendirme başvurusu için beklemeyin.', 'Açık kalan kısım için gecikme zammını çıkarın, gerekiyorsa taksit isteyin.'],
    'Dayanağı olmayan tutarı beyannamede KKEG olarak dikkate alın.': ['Belgesi bulunamayan kısım beyannamede matraha eklenmelidir.', 'Belge çıkmazsa bu tutar kanunen kabul edilmeyen gider sayılır.'],
    'Yani sermaye fiilen ödenmemiş, ortağın şirkete borcuna çevrilmiş görünüyor.': ['Bu haliyle sermaye ödenmiş olmuyor, yalnızca borcun yeri değişiyor.', 'Kayıt, sermaye borcunu ortağın cari borcuna taşımış; şirkete para girmemiş.'],
    'Ya açıklama yanlış yazılmış ya da ödeme yanlış hesaba kaydedilmiş.': ['Banka ile defter iki farklı şey söylüyor; hangisinin doğru olduğu sorulmalı.', 'Açıklama mı yanlış, hesap mı yanlış, ikisinden biri düzeltilmeli.'],
    'Banka açıklamalarını gerçeğe uygun yazdırın.': ['Bundan sonraki transferlerde açıklama, işlemin ne olduğunu yazmalı.', 'Ödemeyi yapan kişiye, açıklamaya gerçek nedeni yazması hatırlatılmalı.'],
    'Kart satışları bankaya genelde birkaç günde geçer.': ['Kartla yapılan satışın bankaya geçmesi normalde birkaç gün sürer.', 'POS’ta para birkaç günden fazla beklemez.'],
    'Banka POS ekstrelerini ay ay satışla eşleştirin.': ['Her ayın POS ekstresini o ayın kart satışıyla yan yana koyun.', 'Farkın hangi ayda başladığını bulmak için ekstreleri ay ay karşılaştırın.'],
    'Bloke ve komisyon farklarını ayrıca kontrol edin.': ['Banka blokesi ve komisyon kesintisi farkın bir kısmını açıklayabilir.', 'Komisyon ve bloke tutarlarını ayrı bir satırda gösterin.'],
    'Yazarkasa Z raporlarındaki nakit ve kart ayrımını kontrol edin.': ['Z raporlarında nakit ve kart ayrı yazar; aylık toplamlarını defterle karşılaştırın.', 'Cevap Z raporlarında: nakit satırı doluysa kayıt düzeltilmeli.'],
    'Eksik faturayı isteyin ya da ödemeyi geri alın.': ['Karşı taraftan ya faturayı ya parayı isteyin.', 'Bu firmaları arayıp faturanın kesilip kesilmediğini öğrenin; kesilmediyse para iade edilmeli.'],
    'Avanssa 159 hesaba virmanlayın.': ['Henüz teslim edilmemiş bir siparişse avans hesabına (159) alınmalı.', 'Sipariş avansıysa yeri 159 hesaptır.'],
    'Eksik günlerin Z raporu ve e-arşiv belgelerini aktarın.': ['Eksik günlerin Z raporlarını isteyip deftere işleyin.', 'Bu günlerin satış belgeleri aktarılmayı bekliyor.'],
    'Aralık satışları tamamlanmadan yıl sonu kârı ve KDV doğru çıkmaz.': ['Bu günler girilmeden dönemin kârı da KDV’si de eksik kalır.', 'Kapanış rakamlarına bakmadan önce bu boşluk doldurulmalı.'],
    'Kıymet bazında amortisman tablosunu hazırlayın (alış tarihi, faydalı ömür, yöntem).': ['Her kıymet için alış tarihi, ömür ve yöntemi gösteren bir amortisman tablosu gerekiyor.', 'Hesabın dayanağı olacak kıymet listesini alış tarihi ve ömrüyle birlikte çıkarın.'],
    'Az sayıda, yüksek tutarlı fatura kesen satıcılar vergi idaresinin risk taramasında ilk sorulanlardandır.': ['Vergi incelemesinde önce bu tür az ama yüksek faturalar sorulur.', 'Az faturayla büyük tutar kesen satıcılar incelemede öne çıkar.'],
    'Bu bir usulsüzlük tespiti değildir.': ['Burada bir usulsüzlük iddiası yok, yalnızca dosyası hazır olmalı.', 'Bu, alımların sorunlu olduğu anlamına gelmez.'],
    'Ödemeleri vade sırasına koyun, vergi ve SGK borcunu öne alın.': ['Önce vergi ve SGK, sonra vadesi yakın satıcılar gelecek şekilde bir ödeme sırası yapın.', 'Nakit planında ilk sıra gecikme zammı işleyen borçların olmalı.'],
    'Ortaklardan alacak varsa tahsilatı bu açığı kapatmanın en hızlı yoludur.': ['Açığı kapatmanın kısa yolu ortaklardaki alacağı geri istemek.', 'Ortakların şirkete borcu varsa ilk kaynak odur.'],
    'Her hesabın kendi geçmişine göre ölçüldü.': ['Ölçü, her hesabın kendi alışılmış tutarı.', 'Karşılaştırma başka firmayla değil, hesabın kendi geçmişiyle yapıldı.'],
    'Fazladan sıfır, yanlış hesap ya da tek seferlik gerçek işlem mi ayırın.': ['Belgesine bakın: gerçek bir alım mı, fazladan bir sıfır mı, yanlış hesap mı?', 'Üç ihtimal var: tek seferlik gerçek işlem, yanlış hesap ya da hatalı tutar.'],
    'Karşı tarafa mutabakat gönderin.': ['Bu firmalara mutabakat yazısı gönderin.', 'Yıl kapanmadan mutabakat isteyin.'],
    'Faturaların içeriğine bakın.': ['Faturanın üzerinde ne yazdığı belirleyici.', 'Önce faturada tarif edilen işe bakın.'],
    'Faturası gelmemiş mi, başka hesaba mı yazılmış, yoksa kayıt mı unutulmuş bakın.': ['Faturası gelmemiş ya da başka hesaba yazılmış olabilir.', 'Boş ayların faturalarını isteyin; başka hesaba yazılmış da olabilir.'],
    'Aylarca dokunulmayan nakit, paranın aslında kasada olmadığını düşündürür.': ['Bu kadar uzun süre hiç hareket görmeyen para, büyük olasılıkla kasada değildir.', 'Kasadaki para gerçekten duruyor olsa arada bir hareket beklenirdi.'],
    'Kasayı sayıp tutanağa bağlayın.': ['Kasa sayılıp tutanak tutulmalı.', 'Fiili sayım yapın ve imzalı tutanağını saklayın.'],
    'Bankalardan güncel oran teklifi alın, taksitli ve ertesi gün ödemeli işlemlerin payına bakın.': ['Çalışılan bankalardan yeni oran isteyin; taksitli ve ertesi gün ödemeli işlemler oranı yükseltiyor olabilir.', 'Oranı yükselten taksitli satış ya da ertesi gün ödeme olabilir; bankalardan yeni teklif alın.'],
    'Gerçek alacak ve borcu görmek için bakiyeleri mutabakat yaparak birleştirin.': ['Aynı kişinin hesapları birleştirilmeden gerçek borç görünmez.', 'Bakiyeleri karşılıklı mahsup edip tek hesaba indirin.'],
    'Fiyatın piyasaya uygun olduğunu gösteren karşılaştırmayı dosyalayın ve kurumlar vergisi beyannamesindeki ilişkili kişi formuna ekleyin.': ['Fiyatın piyasa düzeyinde olduğunu gösteren bir karşılaştırma dosyada dursun; işlem beyannamedeki ilişkili kişi formuna da yazılmalı.', 'Kurumlar vergisi beyannamesindeki ilişkili kişi formunda yer almalı, fiyatın emsale uygunluğu da belgelenmeli.'],
    'Borç hareketlerini 136 ya da 336 hesaba ayırın.': ['Borç olarak gidip gelen para satıcı hesabından çıkarılıp 136 ya da 336’da izlenmeli.', 'Ticari borçla karışmaması için bu hareketleri 136 / 336 hesaplara taşıyın.'],
    'Mal ya da hizmet karşılığı olmayan bu tutarlar finansmandır, ticari borçla karışınca satıcı bakiyesi yanıltır.': ['Bunlar mal bedeli değil, borç. Satıcı hesabında durdukça bakiye gerçeği göstermez.', 'Karşılığında mal ya da hizmet olmadığı için ticari borç sayılmaz.'],
    'Her birinin dayanak belgesini görün.': ['Bu fişlerin belgeleri tek tek açılmalı.', 'Dayanak belgesini görmeden geçmeyin.'],
    'Sipariş, irsaliye ve teslim tarihlerini faturalarla eşleştirin.': ['Faturaların yanına irsaliye ve teslim belgesini koyun.', 'Malın hangi gün geldiğini irsaliyeden doğrulayın.'],
    'Kart harcamalarından gelen market, manav ve hırdavat ödemelerinin faturası bulunursa bir kısmı gidere ya da maliyete alınabilir.': ['Şirket kartıyla yapılan küçük alışverişlerin faturası bulunursa bu tutar azalır.', 'Fişle geçilmiş market ve hırdavat alışverişleri için fatura bulunabilirse bir kısmı kurtarılabilir.'],
    'Bu hesaplar yılın çoğunda her ay çalışmış, bazı aylarda boş kalmış.': ['Yıl boyunca her ay kayıt gören bu hesaplarda bazı aylar boş.', 'Düzenli çalışan bu hesaplar kimi aylarda atlanmış.'],
    'Çift kayıt olabilir, bölünmüş ödeme ya da ayrı faturalar da olabilir.': ['Çoğu ayrı işlem olabilir, yine de çift kayıt ihtimali elenmeli.', 'Bölünmüş ödeme de olabilir, aynı işlemin iki kez yazılması da.'],
    'Defter yıl sonuna gelmiş ama kapanış kayıtları tamamlanmamış.': ['Takvim yılı bitti, kapanış kayıtları henüz yapılmadı.', 'Kapanış fişleri kesilmeden defter bitmiş sayılmaz.'],
    'Taahhüt edilen sermayenin bir kısmı hâlâ ödenmemiş.': ['Ortaklar söz verdikleri sermayenin tamamını yatırmamış.']
  };

  function cesitle(s) {
    const c = secici(s.ozet.firma.ad + s.ozet.ilk + s.ozet.satir);
    for (const b of s.bulgular) {
      b.hy = b.yorum;
      const d = (x, k) => { for (const [a, l] of Object.entries(ES)) if (x.includes(a)) x = x.replace(a, c(k + a, a, ...l)); return x; };
      const ad = x => x.replace(/(?<![\p{L}\d“.])[A-ZÇĞİÖŞÜ][A-ZÇĞİÖŞÜ0-9&.\-]*(?: (?:[A-ZÇĞİÖŞÜ][A-ZÇĞİÖŞÜ0-9&.\-]*|-|[0-9]+ (?=[A-ZÇĞİÖŞÜ]{2})))+(?:…|(?![\p{L}\d’]))/gu, m => { const n = /\.$/.test(m) && !/(\bA\.Ş|ŞTİ|LTD|TİC|SAN)\.$/.test(m) ? '.' : '', w = m.split(' '); return w.every(q => q.length < 4 || KIS.test(q.replace(/\.$/, ''))) ? m : insan(m, 6) + n; }).replace(/(?<![\p{L}\d“.’])[A-ZÇĞİÖŞÜ]{5,}(?![\p{L}\d’])/gu, m => KIS.test(m) ? m : sozcuk(m));
      const boz = x => x.replace(/(?<![\p{L}])([A-ZÇĞİÖŞÜ]{2})([a-zçğıöşü]{3,})(?![\p{L}])/gu, (_, p, q) => p.charAt(0) + p.charAt(1).toLocaleLowerCase('tr') + q);
      b.yorum = boz(ad(d(b.yorum, 'y'))); b.oneri = d(b.oneri, 'o'); b.bh = b.baslik; b.baslik = ad(b.baslik);
    }
    return s;
  }

  const KONU = { K20: 'ortak', K21: 'ortak', K22: 'ortak', K23: 'ortak', K53: 'ortak', K54: 'ortak', K14: 'ortak', K17: 'ortak', K27: 'vergi', K28: 'vergi', K29: 'vergi', K30: 'vergi', K31: 'vergi', K32: 'vergi', K36: 'vergi', K37: 'vergi', K56: 'vergi', K61: 'vergi', K62: 'vergi', K63: 'vergi', K64: 'vergi', K65: 'vergi', K75: 'vergi', K24: 'kar', K25: 'kar', K26: 'kar', K33: 'kar', K34: 'kar', K35: 'kar', K39: 'kar', K47: 'kar', K66: 'kar', K67: 'kar', K68: 'kar', K74: 'kar', K55: 'personel', K69: 'personel', K07: 'para', K08: 'para', K09: 'para', K10: 'para', K11: 'para', K12: 'para', K13: 'para', K38: 'para', K42: 'para', K43: 'para', K57: 'para', K58: 'para', K59: 'para', K60: 'para', K73: 'para', K70: 'musteri', K72: 'musteri', K15: 'satici', K16: 'satici', K18: 'satici', K19: 'satici', K48: 'satici', K49: 'satici', K50: 'satici', K51: 'satici', K52: 'satici', K71: 'satici', K01: 'kayit', K02: 'kayit', K03: 'kayit', K04: 'kayit', K05: 'kayit', K06: 'kayit', K40: 'kayit', K41: 'kayit', K44: 'kayit', K45: 'kayit', K46: 'kayit' };

  const EYLEM = {
    K01: b => ['simdi', 'Dökümü bütün hesapları kapsayacak şekilde yeniden alın', 'Borç ve alacak toplamı tutmuyor'],
    K02: b => ['simdi', 'Dengesiz fişleri düzeltin', b.baslik],
    K27: b => { const a = /vergi ve SGK/.test(b.baslik) ? 'Vergi dairesi ve SGK' : /SGK/.test(b.baslik) ? 'SGK' : 'Vergi dairesi'; return ['simdi', `${a} borç dökümünü alın, ödenmeyenler için ödeme ya da taksit planı yapın`, `${tl(b.tutar)} açık görünüyor, gecikme zammı işler`]; },
    K43: b => ['simdi', /faturaları/.test(b.baslik) ? 'Sonraki tarihli satış faturalarını deftere işleyin' : 'Eksik günlerin Z raporlarını deftere işleyin', b.baslik],
    K10: b => ['simdi', 'Z raporlarından aylık nakit ve kart toplamlarını çıkarın', `${b.baslik}; eksik olabilecek nakit satış ${para(b.tutar)}`],
    K12: b => ['simdi', 'POS ekstrelerini ay ay satışla karşılaştırın', `Bankaya geçmemiş ${tl(b.tutar)} var`],
    K53: b => ['simdi', 'Açıklaması ile hesabı uyuşmayan ödemelerin belgesini isteyin', `Toplam ${tl(b.tutar)}`],
    K21: b => b.sev < 3 ? ['kapanis', 'Kalan sermaye borcunun ödeme takvimini belirleyin', b.baslik] : ['simdi', 'Sermaye için banka dekontunu bulun, yoksa parayı şirket hesabına yatırtın', `${tl(b.tutar)} para girmeden kapatılmış`],
    K16: b => ['simdi', 'Parası ödenip faturası gelmeyen firmaları arayın', `${tl(b.tutar)} için fatura yok`],
    K07: b => ['simdi', 'Kasanın eksiye düştüğü günlerde yazılmamış tahsilatı bulun', b.baslik],
    K09: b => ['simdi', 'Sınırı aşan nakit işlemleri bankaya taşıyın', b.baslik],
    K57: b => ['simdi', 'Bölünmüş görünen nakit ödemelerin aynı işe ait olup olmadığına bakın', b.baslik],
    K40: b => ['simdi', 'Çift kaydedilen belgelerden birini iptal edin', b.baslik],
    K70: b => ['simdi', 'Geciken müşterilerle mutabakat yapıp ödeme tarihi alın', b.baslik],
    K14: b => ['simdi', 'Firmalar arası borç için sözleşme yapın, hareketleri ayrı hesapta izleyin', `${para(b.tutar)} gidip gelmiş`],
    K20: b => ['faiz', 'Ortaklar için faiz faturasını kesin, bakiyeleri 131 hesaba alın', b.baslik],
    K30: b => ['beyan', 'Eksik ayların 2 No.lu KDV beyannamesini düzeltin', `${tl(b.tutar)} KDV hesaplanmamış`],
    K61: b => ['beyan', 'Stopajı kesilmeyen kira ve makbuzları muhtasara ekleyin', b.baslik],
    K75: b => ['beyan', 'Hakediş faturalarındaki stopajı 295 hesaba alın', b.baslik],
    K28: b => ['beyan', 'Satışlarda uygulanan KDV oranını düzeltin', b.baslik],
    K29: b => ['beyan', 'KDV’si fazla indirilen alışları düzeltin', b.baslik],
    K62: b => ['beyan', 'KDV’siz yazılmış alışların faturasına bakın', b.baslik],
    K33: b => ['beyan', 'Faturasız tahakkukların belgesini toplayın', `${tl(b.tutar)} gider belgesiz duruyor`],
    K68: b => ['beyan', 'Defterde görünmeyen giderlerin faturasını isteyin', b.baslik],
    K73: b => ['beyan', 'Bankadan ödeme planını alıp kredi faizini gider yazın', b.baslik],
    K35: b => ['beyan', 'Büyük bakım faturalarını okuyun, ilave ve yenileme ise aktife alın', `Toplam ${tl(b.tutar)}`],
    K36: b => ['beyan', 'Kabul edilmeyen giderleri matraha ekleyin', `Toplam ${tl(b.tutar)}`],
    K37: b => ['beyan', 'Ceza, bağış ve şahsi poliçeleri 689 hesaba alın', `Toplam ${tl(b.tutar)}`],
    K64: b => ['beyan', 'Araç giderlerinin kabul edilmeyen kısmını ayırın', `Yaklaşık ${tl(b.tutar)}`],
    K65: b => ['beyan', 'Finansman gider kısıtlamasını hesaplayın', `Yaklaşık ${tl(b.tutar)}`],
    K32: b => ['beyan', /kaydı yok/.test(b.baslik) ? 'Geçmiş dönemlerin geçici vergi tahakkukunu bulup deftere işleyin' : 'Geçici vergiyi beyannameyle karşılaştırın', b.baslik],
    K31: b => ['beyan', 'Ay sonu KDV tahakkuk fişini kesin', b.baslik],
    K25: b => ['kapanis', 'Stok sayımını yapın, maliyet fişini sayıma göre kesin', `Defterde ${para(b.tutar)} stok var`],
    K24: b => ['kapanis', 'Stokta eksiye düşen günlerin alış faturasını bulun', b.baslik],
    K34: b => ['kapanis', 'Amortisman tablosunu hazırlayıp kaydı 257 ve 268 hesaplara alın', b.baslik],
    K08: b => ['kapanis', 'Kasayı sayıp tutanak tutun', b.baslik],
    K17: b => ['kapanis', 'Aynı kişinin hesaplarını mahsup edip birleştirin', b.baslik],
    K18: b => ['kapanis', 'Hareketsiz cari hesaplara mutabakat gönderin', b.baslik],
    K71: b => ['kapanis', 'Eski satıcı borçlarını ekstreyle karşılaştırın', b.baslik],
    K39: b => /bordrosu/.test(b.baslik) ? ['kapanis', b.baslik.split(' ')[0] + ' bordrosunu ve SGK tahakkukunu işleyin', b.baslik] : ['kapanis', 'Atlanan ayların gider faturalarını isteyin', b.baslik],
    K66: b => ['kapanis', 'Gelecek yıla düşen sigorta ve abonelikleri 180 hesaba alın', b.baslik],
    K67: b => ['kapanis', 'Dövizli hesapları dönem sonu kuruyla değerleyin', b.baslik],
    K47: b => ['kapanis', 'Kapanış listesindeki kalan işleri bitirin', b.baslik],
    K74: b => ['simdi', /^Personel/.test(b.baslik) ? 'Personel giderindeki artışın nedenini bordrolardan çıkarın' : 'Artan giderin faturalarını yan yana koyup nedenini bulun', b.baslik],
    K26: b => ['kapanis', 'Marjı düşen dönemin alış, satış ve gider kayıtlarını öteki dönemle karşılaştırın', b.baslik],
    K45: b => ['simdi', 'Olağan dışı büyük kayıtların belgesini açın', b.baslik],
    K72: b => ['kapanis', 'En büyük müşteriyle sözleşme ve teminat konusunu konuşun', b.baslik],
    K19: b => ['beyan', 'Az faturayla yapılan büyük alımların dosyasını hazırlayın', b.baslik],
    K51: (b, f) => f.sektor === 'insaat' ? ['simdi', 'Taşerondan “SGK borcu yoktur” yazısı isteyin', b.baslik] : null,
    K55: b => ['kapanis', 'Maaş ödemelerini bordroyla kişi kişi karşılaştırın', b.baslik],
    K69: b => ['kapanis', 'Yoğun aylardaki çalışan listesini SGK kaydıyla karşılaştırın', b.baslik]
  };

  function yaz(s, k) {
    const o = s.ozet, t = s.tablolar, f = s.olgu, l = s.bulgular.filter(b => !k.gizli.has(b.id)), B = Object.fromEntries(l.map(b => [b.id, b])), no = Object.fromEntries(l.map((b, i) => [b.id, i + 1]));
    if (!f || f.hata || !f.prof) return null;
    const z = secici(o.firma.ad + o.ilk + o.satir), tohumS = o.satir % 5, P = f.prof, sk = f.sektor, nk = f.nakit.k, g = x => nk[x] || 0, fAd = String(k.firma || o.firma.ad || 'Bu firma').split(/\s+-\s+/).sort((a, b) => /MARKET|KAFE|CAFE|LOKANTA|ECZANE|INSAAT|NAKLIYAT|TICARET|MAGAZA|ATOLYE/.test(katla(b)) - /MARKET|KAFE|CAFE|LOKANTA|ECZANE|INSAAT|NAKLIYAT|TICARET|MAGAZA|ATOLYE/.test(katla(a)))[0], firma = insan(fAd, 3), n3 = l.filter(b => b.sev === 3), ort = f.ortak, ayl = t.aylik, y = t.yuz;
    const Y = f.tamYil ? { ic: 'yıl içinde', Ic: 'Yıl içinde', boyu: 'yıl boyunca', Boyu: 'Yıl boyunca', nin: 'yılın', Nin: 'Yılın', ad: 'yıl', t: 'yıl toplamı' } : { ic: 'dönem içinde', Ic: 'Dönem içinde', boyu: 'dönem boyunca', Boyu: 'Dönem boyunca', nin: 'dönemin', Nin: 'Dönemin', ad: 'dönem', t: 'dönem toplamı' };
    const top = m => m ? topla([...m], x => x) : 0, dil = (m, bas, son) => { let r = 0; if (m) for (let q = bas; q <= son; q++) r += m[q] || 0; return r; }, kt = q => top(P.kat[q]), per = P.tip === 'perakende', ayAd = o.aylar, son = t.donemler.length ? t.donemler[t.donemler.length - 1].son : -1;
    const ara = a => a.length > 1 ? a[0] + ' – ' + a[a.length - 1] : a[0] || '', eksikAy = son >= 0 && son < o.aylar.length - 1 ? o.aylar.slice(son + 1) : [], giren = topla(Object.values(nk), x => Math.max(0, x)), kat1 = x => x.toLocaleString('tr-TR', { maximumFractionDigits: 1 });
    const ortC = -g('ortak'), vergiO = -g('vergi'), ortVar = !f.sahis && ortC >= f.onem && !!B.K20, butun = !B.K01 && !B.K02 && !B.K03, sahibi = f.sahis ? 'işletme sahibine' : 'ortaklara';

    const brc = B.K27 ? /vergi ve SGK/.test(B.K27.baslik) ? 'vergi ve SGK' : /SGK/.test(B.K27.baslik) ? 'SGK' : 'vergi' : 'vergi ve SGK', brcT = B.K27 ? B.K27.tutar : 0;
    const konu = b => b.id === 'K18' && b.tablo && b.tablo.satir.filter(r => /^12/.test(r[0])).length > b.tablo.satir.length / 2 ? 'musteri' : KONU[b.id] || 'kayit', V = q => B[q] && B[q].sev > 1 ? B[q] : null;
    const puan = {};
    for (const b of l) { const c = konu(b); puan[c] = (puan[c] || 0) + [0, 0.4, 2, 6][b.sev] + (b.sev === 3 ? Math.min(4, b.tutar / f.onem / 8) : b.sev === 2 ? Math.min(1, b.tutar / f.onem / 20) : 0); }
    if (puan.kayit && !l.some(b => b.sev === 3 && konu(b) === 'kayit')) puan.kayit = Math.min(puan.kayit, 0.3);
    const sira = Object.keys(puan).sort((a, b) => puan[b] - puan[a]);
    const k74 = B.K74 && /^(.+?) (\S+) ayında olağanın/.exec(B.K74.baslik), k74ad = k74 ? kucuk(k74[1]) : '';
    const KISA = {
      ortak: B.K20 ? 'şirketten ortaklara giden para' : 'ortaklarla ve ilişkili firmalarla yapılan işlemler',
      vergi: B.K27 && (B.K27.sev === 3 || !B.K30) ? `ödenmeden biriken ${brc} borcu` : B.K30 ? 'yurt dışı hizmetlerde hesaplanmayan KDV' : B.K32 && l.filter(b => konu(b) === 'vergi').length === 1 ? 'defterde görünmeyen geçici vergi' : 'vergi tarafında düzeltilmesi gereken kayıtlar',
      kar: V('K33') ? 'belgesi görünmeyen giderler' : V('K24') ? 'eksiye düşen stok' : V('K26') ? 'dönemden döneme oynayan kâr marjı' : V('K74') ? (k74 ? `${k74[2]} ayında sıçrayan ${k74ad}` : 'satıştan hızlı artan giderler') : V('K68') ? 'defterde görünmeyen giderler' : 'kapanışta tamamlanacak kayıtlar',
      para: B.K12 || B.K10 ? 'satış ile bankaya giren para arasındaki fark' : B.K07 ? 'eksiye düşen kasa' : B.K09 ? 'sınırı aşan nakit işlemler' : B.K73 ? 'faizi yazılmamış kredi' : B.K13 ? 'eldeki paranın borçları karşılamaması' : B.K43 ? 'eksik satış kayıtları' : 'kasa ve banka tarafındaki açık noktalar',
      musteri: B.K70 ? 'tahsil edilemeyen alacaklar' : B.K72 ? 'satışın tek müşteriye bağlı olması' : 'hareketsiz müşteri hesapları', personel: B.K69 ? 'satış ile bordro arasındaki kopukluk' : 'personel ödemeleri', satici: B.K16 && B.K16.sev > 1 ? 'faturası ya da dosyası eksik alımlar' : B.K71 ? 'geciken satıcı borçları' : 'dosyası hazır olması gereken alımlar', kayit: 'tek tek bakılması gereken kayıtlar'
    };

    const MAN = [['ortak', B.K20 && ortVar, 'para ortaklarda'], ['vergi', B.K27 && B.K27.sev === 3, brc === 'SGK' ? 'SGK primleri bekliyor' : 'vergi bekliyor'], ['kar', V('K33'), 'giderlerin belgesi eksik'], ['para', B.K07, 'kasa eksiye düşmüş'], ['para', B.K10 || B.K12, 'satışla banka tutmuyor'], ['kar', V('K24'), 'stok eksiye düşmüş'], ['musteri', B.K70 && B.K70.tutar > f.onem, 'alacaklar gecikiyor'], ['personel', V('K69'), 'satış büyümüş, bordro büyümemiş'], ['kar', V('K74'), k74 ? `${k74[2]} ayında ${k74ad} sıçramış` : 'giderler satıştan hızlı artıyor'], ['kar', V('K26'), 'kâr marjı daralıyor'], ['kar', V('K68'), 'bazı giderler hiç yazılmamış'], ['musteri', B.K72, 'satış tek müşteriye bağlı'], ['vergi', B.K30, 'yurt dışı hizmetlerin KDV’si eksik'], ['para', B.K73, 'kredinin faizi yazılmamış'], ['satici', B.K16 && B.K16.sev > 1, 'faturalar eksik'], ['satici', B.K71, 'satıcı borçları gecikiyor'], ['para', B.K43, 'satış kaydı eksik'], ['vergi', B.K32, 'geçici vergi kaydı yok']].filter(x => x[1]);
    const man = []; const mS = sira.filter(c => MAN.some(x => x[0] === c)), vI = mS.indexOf('vergi'); if (vI > 1 && B.K27 && B.K27.sev === 3) mS.splice(1, 0, ...mS.splice(vI, 1)); for (const c of mS.slice(0, 2)) man.push(MAN.find(x => x[0] === c)[2]);
    const PM = { 'para ortaklarda': 'ortakların şirkete borcu büyümüş', 'vergi bekliyor': 'ödenmemiş vergi görünüyor', 'SGK primleri bekliyor': 'ödenmemiş SGK primi görünüyor', 'giderlerin belgesi eksik': 'bazı giderlerin belgesi eksik', 'kasa eksiye düşmüş': 'kasa kayıtları tutmuyor', 'satışla banka tutmuyor': 'satış kaydı ile bankaya giren para tutmuyor', 'stok eksiye düşmüş': 'stok kayıtları tutmuyor', 'yurt dışı hizmetlerin KDV’si eksik': 'yurt dışı hizmetlerin vergisi eksik', 'faturalar eksik': 'bazı alımların faturası eksik', 'satış kaydı eksik': 'bazı günlerin satışı muhasebeye ulaşmamış', 'kredinin faizi yazılmamış': '', 'geçici vergi kaydı yok': '' };
    const manP = mS.map(c => MAN.find(x => x[0] === c)[2]).map(x => x in PM ? PM[x] : x).filter(Boolean).slice(0, 2), mansetP = !butun ? 'Kayıtlarda düzeltilecek farklar var' : manP.length ? buyuk(manP.join(', ')) : 'Bekleyen önemli bir sorun görünmüyor';
    const manset = !butun ? 'Defterin toplamları tutmuyor' : man.length ? buyuk(man.join(', ')) : 'Defter düzgün, kapanışa yakın';

    const giris = [];
    {
      const agir = sira.filter(c => l.some(b => konu(b) === c && b.sev === 3)), ust = (agir.length ? agir : sira.filter(c => c !== 'kayit' && l.some(b => konu(b) === c && b.sev === 2))).slice(0, 3).map(c => KISA[c]), say = ['', '', 'iki', 'üç'][ust.length];
      const a = z('g1', `${firma} defterinin ${o.ilk} – ${o.son} arasındaki ${sayi(o.satir)} satırı baştan sona okundu.`, `Bu rapor, ${firma} defterindeki ${sayi(o.satir)} satırın tamamı okunarak yazıldı.`, `${firma} için ${o.ilk} – ${o.son} dönemindeki ${sayi(o.satir)} satır tek tek incelendi.`);
      const d = butun ? z('g2', 'Kayıt tekniği sağlam: fişler dengeli' + (o.kontrolHesap ? ', hesap toplamları Excel dosyasıyla kuruşu kuruşuna aynı.' : '.'), 'Defter teknik olarak tutuyor, her fişin borcu alacağına eşit' + (o.kontrolHesap ? ' ve toplamlar dosyayla birebir aynı.' : '.')) : 'Defterin kendi içinde tutmayan toplamları var; aşağıdaki sonuçlar okunurken bu akılda tutulmalı.';
      const e = !ust.length ? (l.length ? 'Bekletilmemesi gereken bir sorun görülmedi, kalanlar kapanışta toparlanabilir.' : 'Kontrollerin hiçbirinde soru işareti çıkmadı.') : agir.length ? (ust.length > 1 ? z('g3', `Konuşulması gereken, kayıtların anlattığı ${say} konu: ${bagla(ust)}.`, `Asıl mesele rakamların toplamı değil, ne anlattığı. Öne çıkanlar ${bagla(ust)}.`, `Buna karşılık ${say} konu bekletilmemeli: ${bagla(ust)}.`) : `Bekletilmemesi gereken konu ${ust[0]}.`) : z('g4', `Acele gerektiren bir sorun çıkmadı. Zaman ayrılması gereken ${ust.length > 1 ? 'başlıklar' : 'başlık'}: ${bagla(ust)}.`, `Tabloda alarm verecek bir şey yok; yine de konuşulmaya değer ${ust.length > 1 ? say + ' nokta var' : 'bir nokta var'}: ${bagla(ust)}.`);
      giris.push([a, d, e].join(' '));
    }
    const yol = [['satici', 'satıcılara'], ['personel', 'personele ve SGK’ya'], ['ortak', sahibi], ['vergi', 'vergiye'], ['kredi', 'kredi ve kart borçlarına'], ['yatirim', 'yatırıma'], ['gider', 'diğer giderlere']].map(([a, b]) => [a, b, -g(a)]).filter(x => x[2] > giren * 0.015).sort((a, b) => b[2] - a[2]);
    if (giren > 0 && g('satis') > 0 && yol.length > 1) {
      const p = [`${P.hak > P.ciro * 0.5 ? 'İşverenlerden, avanslar dahil,' : z('y1', `${Y.Ic} satıştan`, 'Müşterilerden', 'Satışlardan')} ${para(g('satis'))} toplanmış.` + (g('kredi') > f.onem ? ` Bankadan net ${para(g('kredi'))} kredi girmiş.` : '') + (g('ortak') > f.onem ? ` ${f.sahis ? 'İşletme sahibi' : 'Ortaklar'} net ${para(g('ortak'))} koymuş.` : ''), `Bu paradan ${(a => a.some(x => / ve /.test(x)) ? a.join(', ') : listele(a))(yol.slice(0, 4).map(x => `${x[1]} ${x[0] === 'ortak' ? 'net ' : ''}${para(x[2])}`))} çıkmış.`];
      if (ortVar && vergiO > 0 && ortC > vergiO * 1.5) p.push(z('y2', `Ortaklara giden para, ödenen verginin ${kat1(ortC / vergiO)} katı.`, `Yani ortaklar, vergi dairesine ödenenin ${kat1(ortC / vergiO)} katı kadar para almış.`));
      if (B.K27 && B.K27.tutar > f.onem / 2) p.push(`Aynı dönemde ${para(B.K27.tutar)} ${brc} borcu ${z('y3', 'açık kalmış', 'ödenmeden birikmiş', 'kapanmamış')}.`);
      giris.push(p.join(' '));
    } else if (P.hak > 0) giris.push(`Firmanın geliri 600 satış hesabında değil, 350 hakediş hesabında birikiyor: ${Y.ic} ${para(P.hak)} hakediş düzenlenmiş, projelere ${para(P.yaygin)} maliyet yazılmış. İş bitip teslim edilene kadar kâr ya da zarar kesinleşmez.`);
    if (P.hak > 0 && g('satis') > 0) giris.push(`Gelir 600 satış hesabında değil, 350 hakediş hesabında birikiyor: ${Y.ic} ${para(P.hak)} hakediş düzenlenmiş, projelere ${para(P.yaygin)} maliyet yazılmış. İş bitip teslim edilene kadar kâr ya da zarar kesinleşmez.`);
    let bel = 0;
    if (B.K33 && y) { const sg = son >= 0 ? son : 99, ayi = q => o.aylar.indexOf(AYL[+q.split('.')[1] - 1]); bel = topla(B.K33.kanit.filter(q => /^(381|481|379|479)/.test(q.kod) && q.alacak && ayi(q.tarih) <= sg), q => q.alacak); }
    if (y) {
      const p = [`Defterin ${y.ad} için gösterdiği vergi öncesi ${y.kar >= 0 ? 'kâr' : 'zarar'} ${para(Math.abs(y.kar))}` + (y.net > 0 && y.kar > 0 ? `; her 100 TL satıştan ${kat1(y.kar / y.net * 100)} TL kalıyor.` : '.')];
      if (bel > f.onem) p.push(z('k1', 'Bu rakama güvenmek için erken:', 'Bu rakam bugünkü haliyle kesin değil:', 'Rakamı olduğu gibi kabul etmemek gerekiyor:') + ` içinde faturası görünmeyen ${para(bel)} gider var. Belgeleri tamamlanmazsa bu gider vergide düşülemez, vergiye esas ${y.kar + bel >= 0 ? 'kâr' : 'zarar'} ${para(Math.abs(y.kar + bel))} olur.`);
      if (eksikAy.length && eksikAy.length < o.aylar.length) p.push(`${ara(eksikAy)} ${eksikAy.length > 1 ? 'aylarının' : 'ayının'} maliyeti ise henüz yazılmamış, o yüzden ${Y.t} kârlı görünür ama gerçeği göstermez.`);
      giris.push(p.join(' '));
    }

    const is = [];
    for (const b of l) { const e = EYLEM[b.id]?.(b, f); if (e) is.push({ z: e[0], x: e[1], n: e[2], b }); }
    const isS = is.filter(x => x.z === 'simdi').sort((a, b) => b.b.sev - a.b.sev || b.b.tutar - a.b.tutar);
    if (isS.length > 1 && n3.length > 1) giris.push(z('i1', 'Sıraya koymak gerekirse:', 'Nereden başlanacağı sorulursa:', 'İlk hafta için öneri:') + ` ${isS.slice(0, 3).map((x, i) => ['önce ', 'ardından ', 'sonra '][i] + kucuk(x.x)).join('; ')}.`);

    const olayYaz = ([a, m, ad]) => ({
      nakitSon: () => B.K10 && 'Kasaya yazılan son nakit satış. Bu tarihten sonra bütün satış kart ya da POS olarak kaydedilmiş.',
      ortak: () => `${insan(ad)} hesabına ${Y.nin} en büyük ${f.sahis ? 'çekişi' : 'ortak ödemesi'}: ${tl(m)}.`,
      fatura: () => `${Y.Nin} en büyük alış faturası: ${insan(ad)}, ${tl(m)}.`,
      kredi: () => `Bankadan ${tl(m)} kredi girişi (${insan(ad)}).`,
      sermaye: () => B.K21 && `${tl(m)} sermaye borcu, bankaya para girmeden kapatılmış.`,
      vade: () => B.K27 && `Ödenmemiş görünen ilk borcun vadesi: ${sozluk(ad)}. Açık bakiye bugün ${tl(m)}.`,
      maliyetSon: () => 'Son maliyet fişi. Sonraki satışların maliyeti yazılmamış.',
      gunTepe: () => per && `En yüksek satış günü: ${tl(m)}.`,
      satisSon: () => B.K43 && 'Deftere yazılmış son satış günü.',
      kanalBas: () => `“${ad}” hesabında satış başlamış, toplamı ${para(m)}.`,
      kanalSon: () => `“${ad}” hesabındaki satış bu tarihten sonra durmuş.`
    })[a]?.();
    let olay = f.olay.map(x => [gunAy(x.tarih), olayYaz(x.x)]).filter(x => x[1]);
    if (olay.length < 4) olay = [];

    const sa = f.satis, sat = ayl.map(a => a.satis), tam = f.tamAy, portre = [], goz = [], d0 = Analiz.tarihNesne(f.ilkG), gunSay = q => new Date(Date.UTC(d0.getUTCFullYear(), d0.getUTCMonth() + q + 1, 0)).getUTCDate(), ortl = (m, l) => l.length ? topla(l, q => m[q] || 0) / l.length : 0, gunl = (m, l) => l.length ? topla(l, q => m[q] || 0) / topla(l, gunSay) : 0;
    const bdt = q => P.belge[q] ? sat[q] / P.belge[q] : 0, ilk3 = tam.slice(0, 3), sn3 = tam.slice(-3), gunlukBelge = gunl(P.belge, tam);
    const NE = { yeme: 'bir kafe ya da restorana', ticaret: per ? 'bir mağaza ya da markete' : 'toptan satış yapan bir firmaya', insaat: 'bir inşaat ve taahhüt firmasına', imalat: 'üretim yapan bir firmaya', nakliye: 'taşımacılık yapan bir firmaya', hizmet: 'hizmet satan bir firmaya' }[sk];
    if (NE) {
      const p = [P.sec ? `Rapor, defterin ${NE} ait olduğu bilgisiyle yazıldı.` : `Kayıtlar, defterin ${NE} ait olduğunu gösteriyor` + (P.neden.length ? ` (${listele(P.neden.slice(0, 2))})` : '') + '; rapor buna göre yorumlandı.'];
      if (per && tam.length) {
        p.push(gunlukBelge >= 5 ? `Günde ortalama ${sayi(Math.round(gunlukBelge))} satış belgesi kesiliyor, bir belgenin ortalaması ${tl(ortl(sat, tam) / ortl(P.belge, tam))} (KDV hariç).` : `Günlük ortalama satış ${para(gunl(sat, tam))}, KDV hariç.`);
        p.push(P.pay.pos >= 0.93 ? 'Satışın neredeyse tamamı kartla ödeniyor.' : P.pay.kasa >= 0.93 ? 'Satışın neredeyse tamamı nakit.' : `Satışın ${yuzde(P.pay.pos, 0)} kadarı kartla, ${yuzde(P.pay.kasa, 0)} kadarı nakit.`);
      } else if (P.tip === 'cari' && P.musteri.n) p.push(`Satış ${P.musteri.n} müşteriye cari hesapla yapılıyor` + (tam.length ? `, ayda ortalama ${sayi(Math.round(ortl(P.belge, tam)))} fatura kesiliyor.` : '.') + (P.musteri.l[0].pay < 0.35 ? ` En büyük müşteri ${insan(P.musteri.l[0].ad, 4)}, payı ${yuzde(P.musteri.l[0].pay, 0)}.` : ''));
      else if (P.hak > 0) { const pj = f.proje.filter(x => x.ana === 170); if (pj.length) p.push(`${pj.length === 1 ? 'Tek proje var' : pj.length + ' proje yürüyor'}: ${listele(pj.slice(0, 3).map(x => `${insan(x.ad)} (birikmiş maliyet ${para(x.t)})`))}.`); }
      const T = P.tahsil && P.tahsil[1], O = P.odeme && P.odeme[1];
      if (T > 3 && O > 3) p.push(`Son aylarda müşteriler ortalama ${Math.round(T)} günde ödüyor, firma satıcılarına ortalama ${Math.round(O)} günde.` + (T > O + 10 ? ' Aradaki süreyi firma kendi parasıyla finanse ediyor.' : T < O - 10 ? ' Yani satıcılar firmanın nakdini bir ölçüde rahatlatıyor.' : ''));
      else if (O > 3) p.push(`Satıcılara son aylarda ortalama ${Math.round(O)} günde ödeme yapılıyor.`);
      portre.push(p.join(' '));
    }
    if (sa.enAy) {
      const fr = sa.ikinciYari / sa.ilkYari - 1;
      goz.push([6, [Math.abs(fr) < 0.08 ? `Aylık satış dönem boyunca birbirine yakın seyretmiş, ortalama ${para((sa.ilkYari + sa.ikinciYari) / 2)}.` : `Aylık ortalama satış ${f.tamYil ? 'ilk yarıda' : 'dönemin ilk yarısında'} ${para(sa.ilkYari)} iken ${f.tamYil ? 'ikinci yarıda' : 'ikinci yarısında'} ${para(sa.ikinciYari)} olmuş, yani ${yuzde(Math.abs(fr), 0)} ${fr > 0 ? 'artmış' : 'azalmış'}.`, `En güçlü ay ${sa.enAy} (${para(sa.enT)}), en zayıf ay ${sa.azAy} (${para(sa.azT)}).`, sa.kir && Math.abs(sa.kir.r) > 0.25 ? `En keskin değişim ${sa.kir.a} – ${sa.kir.b} arasında: ${yuzde(Math.abs(sa.kir.r), 0)} ${sa.kir.r > 0 ? 'artış' : 'düşüş'}.` : '', sa.dus && sa.dus[2] < -0.1 ? `${sa.dus[0]} ayından ${sa.dus[1]} ayına kadar satış her ay gerilemiş, toplam düşüş ${yuzde(-sa.dus[2], 0)}.` : ''].filter(Boolean).join(' ')]);
    }
    if (per && gunlukBelge >= 5 && tam.length >= 6) {
      let en = null;
      for (let q = 0; q + 3 <= tam.length; q++) { const w = tam.slice(q, q + 3), x = ortl(sat, w); if (!en || x > en.x) en = { w, x }; }
      const b1 = gunl(P.belge, ilk3), b2 = gunl(P.belge, en.w), o1 = ortl(sat, ilk3) / ortl(P.belge, ilk3), o2 = en.x / ortl(P.belge, en.w), db = b2 / b1 - 1, dt = o2 / o1 - 1, an = `${ayAd[en.w[0]]} – ${ayAd[en.w[2]]}`;
      if (en.x > ortl(sat, ilk3) * 1.2) goz.push([5, Math.abs(dt) < 0.07 ? `Satışı büyüten fiyat değil, müşteri sayısı: günde ortalama ${sayi(Math.round(b1))} belge kesilirken ${an} döneminde ${sayi(Math.round(b2))} belgeye çıkılmış, belge başına tutar ise ${tl(o1)} ile ${tl(o2)} arasında, neredeyse aynı kalmış.` : db < 0.07 ? `Satışı büyüten müşteri sayısı değil, belge başına tutar: ortalama ${tl(o1)} iken ${an} döneminde ${tl(o2)} olmuş.` : `Satış iki yönden büyümüş: günlük belge sayısı ${sayi(Math.round(b1))} iken ${an} döneminde ${sayi(Math.round(b2))}, belge başına tutar ${tl(o1)} iken ${tl(o2)} olmuş.`]);
      const l = tam.map(bdt), mn = Math.min(...l), mx = Math.max(...l);
      if (f.tamYil && tam.length >= 9 && Math.abs(bdt(tam[tam.length - 1]) / bdt(tam[0]) - 1) < 0.07 && mx / mn < 1.12) goz.push([4.6, `Belge başına tutar bütün yıl ${tl(mn)} – ${tl(mx)} bandından çıkmamış. Satış fiyatları yıl içinde güncellenmediyse maliyetteki her artış doğrudan kârdan gitmiş demektir.`]);
    }
    const dm = t.donemler.filter(d => d.satis > 0), mzO = P.kat.malzeme ? dm.map(d => [d.ad, dil(P.kat.malzeme, d.bas, d.son) / d.satis]).filter(x => x[1] > 0.03) : [];
    if (mzO.length >= 2 && mzO.length === dm.length && ['yeme', 'imalat'].includes(sk)) {
      const u = mzO[0], v = mzO[mzO.length - 1], fk = v[1] - u[1];
      if (Math.abs(fk) >= 0.03) goz.push([5.2, fk > 0 ? `100 TL’lik satışın malzemesi ${u[0]} döneminde ${kat1(u[1] * 100)} TL iken ${v[0]} döneminde ${kat1(v[1] * 100)} TL olmuş. Bugünkü satış düzeyinde her 1 TL’lik artış ayda ${para(ortl(sat, sn3) * 0.01)} kâr kaybı demek.` : `100 TL’lik satışın malzemesi ${u[0]} döneminde ${kat1(u[1] * 100)} TL iken ${v[0]} döneminde ${kat1(v[1] * 100)} TL’ye inmiş. Alım ya da kullanımda iyileşme olabilir; yazılmamış bir maliyet kalmadığından da emin olunmalı.`]);
    }
    const rk = P.kat.reklam;
    if (rk && top(rk) > f.onem / 2 && tam.length >= 6) {
      const ba = tam.find(q => rk[q] > 0), p = [], ak = tam.filter(q => rk[q] > 0), tp = ak.reduce((a, b) => rk[b] > rk[a] ? b : a, ak[0]);
      if (ba > tam[0] && sa.kir && sa.kir.r > 0.25 && sa.kir.b === ayAd[ba]) p.push(`Reklam harcaması ${ayAd[ba]} ayında başlamış, satıştaki en büyük sıçrama da aynı aya denk geliyor.`);
      const md = [...ak].map(q => rk[q]).sort((a, b) => a - b)[ak.length >> 1];
      if (ak.length >= 4 && rk[tp] > md * 1.6 && tp > 0 && sat[tp] < sat[tp - 1]) p.push(`${ayAd[tp]} ayında reklam en yüksek düzeyine (${para(rk[tp])}) çıkmış, satış ise bir önceki aya göre ${yuzde(1 - sat[tp] / sat[tp - 1], 0)} gerilemiş. Bu harcamanın ne getirdiğine bakmaya değer.`);
      if (p.length) goz.push([5.1, p.join(' ')]);
    }
    if (per && sa.gun && sa.gun[1] > sa.gun[3] * 1.5) goz.push([3, `Haftanın en iyi günü ${sa.gun[0]}: ortalama ${para(sa.gun[1])}, ${sa.gun[2]} gününün ${kat1(sa.gun[1] / sa.gun[3])} katı. Personel ve alım planı bu farka göre kurulabilir.`]);
    if (P.tahsil && P.tahsil[0] > 5 && P.tahsil[1] > P.tahsil[0] * 1.2 && P.tahsil[1] - P.tahsil[0] >= 7) goz.push([5.4, `Müşterilerin ödeme süresi uzamış: ${f.tamYil ? 'ilk yarıda' : 'dönemin ilk yarısında'} ortalama ${Math.round(P.tahsil[0])} gün, ${f.tamYil ? 'ikinci yarıda' : 'ikinci yarısında'} ${Math.round(P.tahsil[1])} gün. Bu fark, bugünkü satış düzeyinde yaklaşık ${para((P.tahsil[1] - P.tahsil[0]) * P.ciro * 1.15 * P.pay.cari / (f.sonG - f.ilkG + 1))} paranın kasa yerine müşteride durması demek.`]);
    if (P.odeme && P.odeme[0] > 5 && P.odeme[1] > P.odeme[0] * 1.25 && P.odeme[1] - P.odeme[0] >= 10) goz.push([4.4, `Firma satıcılarına daha geç ödemeye başlamış: ortalama ${Math.round(P.odeme[0])} gün iken ${Math.round(P.odeme[1])} gün. Bu çoğu zaman nakit sıkışıklığının ilk işaretidir.`]);
    if (P.kredi.son - P.kredi.bas > f.onem) goz.push([4.5, `Banka kredisi ${P.kredi.bas > 100 ? para(P.kredi.bas) + ' iken' : 'yokken'} ${para(P.kredi.son)} olmuş.` + (P.kredi.faiz > 0 && P.ciro > 0 ? ` Finansman gideri ${para(P.kredi.faiz)}, satışın ${yuzde(P.kredi.faiz / P.ciro)} kadarı.` : '')]);
    else if (P.kredi.faiz > f.onem && P.ciro > 0) goz.push([4, `Kredilere ${Y.ic} ${para(P.kredi.faiz)} finansman gideri ödenmiş, satışın ${yuzde(P.kredi.faiz / P.ciro)} kadarı.` + (P.kredi.bas - P.kredi.son > f.onem ? ` Kredi borcu ${para(P.kredi.bas)} iken ${para(P.kredi.son)} düzeyine inmiş.` : '')]);
    const oranK = (q, ad) => { if (!P.kat[q] || !P.ciro || tam.length < 5) return; const l = tam.filter(m => sat[m] > 0 && P.kat[q][m] > 0); if (l.length < 5) return; const r = l.map(m => P.kat[q][m] / sat[m]), e = r.indexOf(Math.max(...r)), h = topla(l, m => P.kat[q][m]) / topla(l, m => sat[m]); if (h < 0.05 || (B.K74 && kucuk(B.K74.baslik).startsWith(kucuk(ad).slice(0, 5)))) return; goz.push([4.8, `${ad} satışın ortalama ${yuzde(h, 0)} kadarını götürüyor.` + (r[e] > h * 1.25 ? ` En ağır ay ${ayAd[l[e]]}, ${yuzde(r[e], 0)}.` : ' Oran aydan aya fazla oynamıyor.')]); };
    if (sk === 'nakliye') oranK('yakit', 'Yakıt'); if (sk === 'imalat' || sk === 'yeme') oranK('enerji', 'Enerji'); if (sk === 'hizmet') oranK('personel', 'Personel gideri');
    if (P.hak > 0 && sk === 'insaat') { const l = [['malzeme', 'malzeme'], ['taseron', 'taşeron'], ['personel', 'işçilik'], ['makinekira', 'makine kirası']].map(([a, b]) => [b, kt(a)]).filter(x => x[1] > 0), h = topla(l, x => x[1]); if (l.length > 1) goz.push([5.5, `Proje giderinin ${listele(l.sort((a, b) => b[1] - a[1]).map(x => `${yuzde(x[1] / h, 0)} kadarı ${x[0]}`))}.`]); }
    goz.sort((a, b) => b[0] - a[0]);

    if (sira.filter(c => l.some(b => konu(b) === c && b.sev === 3)).length < 2) { const h = goz.filter(x => x[0] >= 5 && x[0] !== 6)[0]; if (h) { giris.push(h[1]); goz.splice(goz.indexOf(h), 1); } }
    const gozlem = goz.slice(0, 6).map(x => x[1]);
    const cey = f.cey, hc = q => topla(sat.slice(q.bas, q.son + 1), x => x), sg = [], satir = (ad, h) => { const r = cey.map(h); if (r.some(x => x !== '–')) sg.push([ad, ...r]); }, dolu = q => q.bas <= (tam.length ? tam[tam.length - 1] : -1), or1 = (kk, ad, kosul) => { if (P.kat[kk] && top(P.kat[kk]) > 0) satir(ad, q => { const s1 = hc(q), v = dil(P.kat[kk], q.bas, q.son); return s1 > 0 && v > 0 && (!kosul || kosul(q)) ? yuzde(v / s1) : '–'; }); };
    if (P.ciro > 0 && cey.length > 1 && sat.some(x => x > 0)) {
      satir('Aylık ortalama satış', q => { const l = tam.filter(m => m >= q.bas && m <= q.son); return l.length ? para(ortl(sat, l)) : '–'; });
      if (per && gunlukBelge >= 5) { satir('Günlük satış belgesi', q => { const l = tam.filter(m => m >= q.bas && m <= q.son); return l.length ? sayi(Math.round(gunl(P.belge, l))) : '–'; }); satir('Belge başına tutar', q => { const l = tam.filter(m => m >= q.bas && m <= q.son && P.belge[m]); return l.length ? tl(ortl(sat, l) / ortl(P.belge, l)) : '–'; }); }
      else if (P.tip === 'cari') satir('Aylık fatura sayısı', q => { const l = tam.filter(m => m >= q.bas && m <= q.son); return l.length ? sayi(Math.round(ortl(P.belge, l))) : '–'; });
      const kap = q => q.son <= son, KL = { yeme: [['malzeme', 'Malzeme / satış', kap], ['personel', 'Personel / satış'], ['enerji', 'Enerji / satış'], ['reklam', 'Reklam / satış']], ticaret: [['personel', 'Personel / satış'], ['kira', 'Kira / satış'], ['nakliye', 'Nakliye / satış'], ['reklam', 'Reklam / satış']], imalat: [['malzeme', 'Malzeme / satış', kap], ['personel', 'İşçilik / satış'], ['enerji', 'Enerji / satış'], ['nakliye', 'Nakliye / satış']], nakliye: [['yakit', 'Yakıt / satış'], ['arac', 'Yol, lastik, sigorta / satış'], ['bakim', 'Bakım / satış'], ['personel', 'Personel / satış']], hizmet: [['personel', 'Personel / satış'], ['taseron', 'Dışarıdan hizmet / satış'], ['kira', 'Kira / satış'], ['yazilim', 'Yazılım ve bulut / satış']], insaat: [] }[sk] || [['personel', 'Personel / satış'], ['malzeme', 'Malzeme / satış', kap], ['kira', 'Kira / satış']];
      if ((P.m621 > 0 || sk === 'nakliye' || sk === 'hizmet' || sk === 'imalat') && t.donemler.length > 1) satir('Brüt marj', q => { const l = t.donemler.filter(d => d.bas >= q.bas && d.son <= q.son), s1 = topla(l, d => d.satis); return s1 > 0 && l[l.length - 1].son === q.son ? yuzde((s1 - topla(l, d => d.maliyet)) / s1) : '–'; });
      for (const [a, b, c] of KL) or1(a, b, c);
    }
    const gosterge = sg.length > 1 ? { bas: ['Gösterge', ...cey.map(q => q.ad)], sag: cey.map((_, i) => i + 1), satir: sg } : null;
    const projeT = f.proje.length ? { bas: ['Proje hesabı', 'Önceden devreden', `${Y.Ic} eklenen`, 'Toplam'], sag: [1, 2, 3], gen: [40, 20, 20, 20], satir: f.proje.map(x => [(x.ana === 170 ? 'Maliyet: ' : 'Hakediş: ') + insan(x.ad), tl(x.devir), tl(x.donem), tl(x.t)]) } : null;

    const AL = { satis: P.hak > 0 && !(g('satis') > 0 && P.ciro > P.hak * 1.5) ? 'Hakediş' : 'Satış', banka: 'Banka', kart: 'Kredi kartı', alis: 'Alış faturaları', bordro: 'Bordro', maliyet: 'Maliyet fişi' }, alan = Object.entries(P.alan).filter(([, x]) => x).map(([a, x]) => [a, AL[a], x, f.sonG - gunNo(x)]), geri = alan.filter(x => x[3] > Math.max(P.alanMax[x[0]] || 0, x[0] === 'bordro' || x[0] === 'maliyet' ? 27 : x[0] === 'alis' ? 12 : 6));
    const alanY = alan.length > 2 && geri.length ? `Defter her alanda aynı güne kadar işlenmemiş: ${listele(alan.filter(x => !geri.includes(x)).map(x => kucuk(x[1])).slice(0, 2).concat([]))}${alan.length > geri.length ? ` ${gunAy(alan.filter(x => !geri.includes(x)).reduce((a, b) => b[3] < a[3] ? b : a)[2])} gününe kadar gelmiş; ` : ''}${listele(geri.sort((a, b) => a[3] - b[3]).map(x => `${kucuk(x[1])} ${gunAy(x[2])}`))} tarihinde kalmış. Son ayların rakamları bu yüzden tam dönem gibi okunmamalı.` : '';

    const GR = [['satici', 'Satıcılar'], ['ortak', f.sahis ? 'İşletme sahibi, net' : 'Ortaklar, net'], ['personel', 'Personel ve SGK'], ['vergi', 'Vergi'], ['kredi', 'Kredi ve kart ödemesi'], ['komisyon', 'POS komisyonu'], ['yatirim', 'Yatırım'], ['gider', 'Doğrudan ödenen giderler'], ['diger', 'Diğer'], ['satis', 'Müşterilere iade']].filter(([a]) => g(a) < 0).map(([a, b]) => [b, -g(a) / giren * 100]).sort((a, b) => b[1] - a[1]);
    const kucukG = GR.filter(x => x[1] < 0.6), akis = GR.filter(x => x[1] >= 0.6), fark = f.nakit.son - f.nakit.bas, para2 = [];
    if (kucukG.length) { const d = topla(kucukG, x => x[1]); if (d >= 0.05) akis.push(['Diğer kalemler', d]); }
    if (akis.length > 1 && giren > f.onem) {
      para2.push(`${P.pay.pos > 0 ? 'Kasa, banka ve POS' : 'Kasa ve banka'} hesaplarından geçen bütün hareketler gittiği yere göre ayrıldı. ` + (f.nakit.bas < 0 || f.nakit.son < 0 ? `Dönem başındaki bakiye ${para(f.nakit.bas)}, dönem sonundaki ${para(f.nakit.son)}; eksi bakiye kredili hesap ya da eksik kayıt demektir.` : `Dönem başında ${para(f.nakit.bas)} olan para, dönem sonunda ${para(f.nakit.son)}.`));
      const uc = [[ortC, f.sahis ? 'işletme sahibine çıkmış' : 'ortaklara çıkmış'], [f.kul.yatirim, sk === 'nakliye' ? 'araç ve ekipmana yatırılmış' : 'makine, demirbaş ve tadilata yatırılmış'], [f.kul.stok, 'stokta görünüyor'], [f.kul.alacak, 'müşterilerde bekliyor'], [-g('kredi'), 'banka ve kart borcuna ödenmiş']].filter(x => x[0] > f.onem * 1.5).sort((a, b) => b[0] - a[0]).slice(0, 3);
      if (y && y.kar > f.onem * 2 && fark < y.kar * 0.6 && uc.length > 1) para2.push(`${z('kn', '“Kâr ettiysek para nerede?” sorusunun defterdeki cevabı:', 'Kâr ile kasadaki para arasındaki farkı şunlar açıklıyor:')} ${listele(uc.map(x => `${para(x[0])} ${x[1]}`))}.`);
      const cek = (t.mizan.find(x => x.kod === '101') || {}).bakiye || 0;
      if (cek > f.onem) para2.push(`Bunun dışında portföyde ${para(cek)} tutarında tahsil edilmeyi bekleyen çek var; vadeleri ve karşılıksız kalma ihtimali ayrıca izlenmeli.`);
      if (ortVar && ortC > giren * 0.04) para2.push(`Ortaklara çıkan net ${para(ortC)}, giren paranın ${yuzde(ortC / giren, 0)} kadarı.` + (ort.pen ? ` ${ort.pen.t >= ortC * 0.98 ? 'Tamamı' : `Bunun ${para(ort.pen.t)} kısmı`} ${ort.pen.bas} – ${ort.pen.son} arasındaki ${ort.pen.n} ayda çıkmış.` : ''));
    }

    const bolum = {};
    if (puan.ortak) {
      const p = [];
      if (ortVar) {
        const ks = ort.kisi.filter(x => x.bakiye > 0).slice(0, 3), hz = kt('huzur');
        p.push(`${z('o1', `${Y.Ic} ortaklar bankadan çektikleri kadarını geri koymamış.`, `Ortak hesapları ${Y.boyu} para çıkışı yönünde çalışmış.`, `Şirket, ortaklarına ${Y.boyu} kaynak sağlamış.`)} Banka ve kasadan net ${para(ortC)} çıkmış` + (ks.length > 1 ? `; bugün en çok borçlu görünen ${listele(ks.map(x => `${insan(x.ad)} (${para(x.bakiye)})`))}.` : ks.length ? `; tamamı ${insan(ks[0].ad)} üzerinde.` : '.') + (hz > f.onem ? ` Bunun dışında gider olarak ${para(hz)} huzur hakkı yazılmış.` : ''));
        if (B.K53 && ort.kisi.length && /^(331|131|231|431)/.test(B.K53.tablo.satir[0][2])) { const r = B.K53.tablo.satir[0]; p.push(`Bu paranın ${para(B.K53.tutar)} kısmı bankadan “fatura ödemesi” gibi bir açıklamayla çıkmış ama ortak hesabına yazılmış; en büyüğü ${gunAy(r[0])} günü ${insan(r[2].slice(4))} adına. Karşılığında fatura varsa ortak borcu azalır, yoksa faiz hesabına girmeye devam eder.`); }
        if (B.K21 && B.K21.sev === 3) p.push(`Bakiyenin ${para(B.K21.tutar)} kadarı ise gerçekte çekilmiş para değil: ödenmemiş sermaye borcu buraya aktarılmış. Dekont bulunursa borç bu kadar düşer.`);
      }
      bolum.ortak = { bas: f.sahis ? 'İşletme sahibi ve yakınları' : ortVar ? z('ob', `Ortaklarda ${para(B.K20.tutar)} var`, `Şirketin ${para(B.K20.tutar)} parası ortaklarda`, `Ortak hesapları ${para(B.K20.tutar)} borç gösteriyor`) : B.K20 ? 'Ortak hesapları' : 'Ortaklar ve ilişkili firmalar', p, grafik: ortVar && ort.ay.filter(x => x > 0).length > 2 ? { bas: 'Ortaklara net çıkan para, ay ay', l: ayl.map((a, i) => [a.kisa, ort.ay[i] || 0]) } : null };
    }
    if (puan.vergi) {
      const p = [];
      if (B.K27) { const r = B.K27.tablo.satir.length - 1; p.push(`Ödeme kaydı bulunamayan ${r > 1 ? 'borçların en eskisi' : 'borç'} ${gunAy(ort.vade || '')} vadeli.` + (ort.vadeSonra > f.onem && B.K20 ? ` ${z('v1', 'O günden bugüne', 'Aynı tarihten bugüne')} ortaklara net ${para(ort.vadeSonra)} ödenmiş; bu para ${ort.vadeSonra >= B.K27.tutar ? `açık ${brc} borcunun tamamını kapatmaya yeterdi` : `açık borcun ${yuzde(ort.vadeSonra / B.K27.tutar, 0)} kadarını kapatırdı`}. Sorun paranın olmaması değil, ödeme sırası.` : f.nakit.son > B.K27.tutar * 1.2 ? ` Kasa ve bankadaki ${para(f.nakit.son)} bu borcu kapatmaya yetiyor; ödeme unutulmuş ya da kaydı girilmemiş olabilir.` : '')); }
      if (P.hak > 0 && !B.K75) { const n = s.kontroller.find(q => q.id === 'K75'); if (n && n.not && n.sonuc === 'temiz') p.push(n.not + ' Bu kesinti, iş bittiği yıl hesaplanacak vergiden düşülür.'); }
      bolum.vergi = { bas: B.K30 && B.K27 && B.K27.sev < 3 ? `Yurt dışı hizmetlerde ${para(B.K30.tutar)} KDV eksik` : B.K27 ? z('vb', `Ödenmemiş görünen ${para(B.K27.tutar)} ${brc} borcu`, `${para(B.K27.tutar)} ${brc} borcu bekliyor`) : B.K30 ? `Yurt dışı hizmetlerde ${para(B.K30.tutar)} KDV eksik` : z('vb2', 'Vergi tarafında düzeltilecekler', 'Beyannameye dokunan konular'), p };
    }
    if (puan.kar) {
      const p = [];
      if (B.K33 && B.K34 && /amortisman/i.test(B.K33.hy || '')) p.push(z('kr1', 'Faturasız tahakkuk ile amortisman aynı kaydın iki yüzü: gider yazılmış ama karşılığı birikmiş amortisman yerine gider tahakkuklarına gitmiş. Bu yüzden hem borç hem duran varlık olduğundan yüksek görünüyor.', 'Amortisman gideri ayrılmış ama karşı hesabı yanlış. Bilançoda hem ödenecek bir borç varmış gibi duruyor hem de duran varlıklar eskimemiş görünüyor.'));
      if (B.K68 && B.K33 && /[Kk]ira/.test(B.K33.hy || '')) p.push(`Kârı iki kayıt ters yönde etkiliyor: bir yanda faturasız kira ve tahakkuk var, öbür yanda ${kucuk(B.K68.baslik.replace(/ gideri defterde yok$/, ''))} gideri hiç yazılmamış. Kira sözleşmesinde bu giderlerin kiraya dahil olup olmadığı ikisini birden açıklayabilir.`);
      if (B.K66 && B.K26 && t.donemler.length > 1) { const kd = B.K66.kanit[0], m = kd ? o.aylar.indexOf(AYL[+kd.tarih.split('.')[1] - 1]) : -1, d = t.donemler.find(x => m >= x.bas && m <= x.son), en = t.donemler.reduce((a, b) => b.marj < a.marj ? b : a); if (d && d === en && B.K66.kanit.reduce((x, y) => x + (y.borc || 0), 0) > d.satis * 0.05) p.push(`${d.ad} döneminin marjını düşüren kalemlerden biri ${gunAy(kd.tarih)} günü tek seferde gider yazılan ${tl(kd.borc)} tutarındaki yıllık ödeme. Aylara bölünürse dönemler birbirine yaklaşır.`); }
      if (eksikAy.length && eksikAy.length < o.aylar.length) { const st = topla(ayl.slice(son + 1), a => a.satis); if (st > 0) p.push(`${ara(eksikAy)} satışları ${para(st)}, karşılığında yazılmış maliyet yok.` + (B.K25 ? ` Bu aylarda alınan malzeme hâlâ stoktaymış gibi durduğu için stok da ${para(B.K25.tutar)} düzeyine çıkmış.` : '') + (f.kul.stok > f.onem ? ' Sayım yapılıp maliyet fişi kesilince kâr da stok da düşecek.' : t.bekleyen > f.onem ? ` Bu ayların gideri 7’li hesaplarda bekliyor; ${para(t.bekleyen)} yansıtılınca kâr o kadar düşecek.` : '')); }
      else if (B.K25) p.push(`Defterdeki ${para(B.K25.tutar)} stok ancak sayımla doğrulanabilir; sayım farkı doğrudan kârı değiştirir.`);
      bolum.kar = { bas: bel > f.onem ? z('kb', 'Kâr rakamı henüz kesin değil', 'Defterdeki kâra ne kadar güvenilir', 'Kârın altındaki soru işaretleri') : sk === 'insaat' && P.hak > 0 ? 'Proje maliyetleri ve kapanış' : B.K74 || B.K26 ? z('kb3', 'Kârı aşağı çeken kalemler', 'Kâr nerede eriyor') : B.K24 || B.K25 ? 'Stok ve kâr' : z('kb2', 'Kapanışta tamamlanacaklar', 'Maliyet ve kapanış'), p, yuz: 1 };
    }
    if (puan.para) {
      const p = [];
      if (B.K10 && B.K12) p.push(`${z('p1', 'İki bulgu birbirini açıklıyor olabilir.', 'Burada iki işaret aynı yeri gösteriyor.')} ${B.K10.baslik.split(' ')[0]} ayından sonra kasaya nakit satış yazılmıyor; POS hesabında ise bankaya geçmeyen ${para(B.K12.tutar)} birikmiş. Nakit alınan satışlar POS’a kaydediliyorsa fark tam olarak böyle oluşur.`);
      else if (B.K12) p.push(`Kartla yapılan satışın ${para(B.K12.tutar)} kadarı bankaya geçmemiş görünüyor. Kesinti, bloke ve yemek kartı ayrılınca kalan kısım aranmalı.`);
      if (B.K07 && B.K08) p.push('Aynı kasa bir dönem eksiye düşmüş, bugün ise fazla para gösteriyor. İkisi birlikte, tahsilat ve ödeme tarihlerinin gerçeği izlemediğini düşündürür.');
      if (B.K13 && B.K20 && B.K20.tutar > f.onem) p.push(`Kısa vadeli borçlara karşı eldeki para dar. Ortaklardaki ${para(B.K20.tutar)} geri dönse bu tablo ${B.K20.tutar + f.nakit.son > B.K13.tutar ? 'bütünüyle değişirdi' : 'rahatlardı'}.`);
      bolum.para = { bas: B.K12 && B.K10 ? z('pb', 'Satışla banka arasındaki boşluk', 'Satış kaydı ile para girişi örtüşmüyor') : B.K07 || B.K09 ? 'Kasa hareketleri' : B.K73 ? 'Kredi ve banka' : B.K43 ? 'Eksik satış kayıtları' : z('pb2', 'Kasa, banka ve satış', 'Nakit tarafı'), p };
    }
    if (puan.musteri) bolum.musteri = { bas: B.K70 ? z('mb', `${para(B.K70.tutar)} alacak gecikmiş`, `Vadesi geçen ${para(B.K70.tutar)} alacak`) : B.K72 ? 'Satış tek müşteriye yaslanıyor' : 'Müşteri hesapları', p: B.K70 && B.K72 && insan(B.K70.tablo.satir[0][0], 3) === insan(B.K72.tablo.satir[0][0], 3) ? [`Gecikmenin başındaki müşteri ile satışın en çok bağlı olduğu müşteri aynı: ${insan(B.K72.tablo.satir[0][0], 4)}. Bu yüzden iki konu tek görüşmede ele alınmalı.`] : [] };
    if (puan.personel) bolum.personel = { bas: B.K69 ? z('eb', 'Satış arttı, bordro artmadı', 'Yoğun aylarda kim çalıştı') : 'Personel ödemeleri', p: [] };
    let dosya = [];
    if (puan.satici) {
      dosya = f.firmalar.filter(x => x.iz.some(i => B[i]) && ((x.iz.filter(i => B[i] && ['K14', 'K16', 'K19', 'K23', 'K35', 'K49', 'K50', 'K51'].includes(i)).length > 1) || (x.n && x.n <= 5 && x.t >= f.onem * 2 && x.iz.some(i => B[i] && ['K19', 'K49', 'K50', 'K51'].includes(i))))).slice(0, 5);
      const p = [], tk = B.K51 && sk === 'insaat';
      if (dosya.length > 1) p.push(`${z('s1', 'Birden fazla kontrole takılan ya da az faturayla büyük tutar kesen firmalar ayrı ayrı ele alındı.', 'Aşağıdaki firmalar ayrı ayrı açıldı, çünkü az sayıda faturayla büyük tutar taşıyorlar ya da birden fazla noktada karşımıza çıkıyorlar.')} ${dosya.length} firmanın toplamı ${para(topla(dosya, x => x.t))}. Hiçbiri tek başına hata anlamına gelmez; istenen, sorulduğunda gösterilecek bir dosya.`);
      bolum.satici = { bas: dosya.length > 1 ? z('sb', 'Yakından bakılması gereken satıcılar', 'Dosyası hazır olması gereken alımlar', 'Büyük alımlar ve satıcılar') : B.K16 && B.K16.sev > 1 ? 'Parası ödenen, faturası gelmeyen alımlar' : tk ? 'Taşeron ve satıcılar' : B.K71 ? 'Geciken satıcı borçları' : 'Satıcılar ve cari hesaplar', p, dosya: dosya.length > 1 ? dosya.map((x, i) => ({ ad: insan(x.ad, 6), x: dosyaYaz(x, i) })) : [] };
      if (dosya.length < 2) dosya = [];
    }
    if (puan.kayit) bolum.kayit = { bas: butun ? z('cb', 'Tek tek bakılacak kayıtlar', 'Alışılmışın dışındaki fişler') : 'Defterin tutmayan yerleri', p: butun && l.some(b => konu(b) === 'kayit' && b.sev > 1) ? [z('c1', 'Bu fişlerin yanlış olduğu kesin değil. Defterin genel düzenine uymadıkları için belgesi görülmeli.', 'Aşağıdakiler hata olarak değil, belgesi açılıp geçilecek kayıtlar olarak okunmalı.')] : [] };

    function dosyaYaz(x, sira) {
      const c = [], v = q => B[q] && x.iz.includes(q), tek = x.ilk === x.son, gf = x.n ? gunNo(x.son) - gunNo(x.ilk) : 0, eb = f.olay.find(q => q.x[0] === 'fatura'), sec = (...a) => a[(tohumS + sira) % a.length];
      const od = x.n && x.bakiye <= f.onem / 4 && -x.bakiye <= f.onem / 2 && x.odenen >= x.t * 0.98;
      if (x.n === 1) c.push(sec(`${gunAy(x.ilk)} tarihli tek fatura, ${tl(x.t)}${od ? '; ödenmiş' : ''}.`, `${Y.Ic} tek faturası var: ${gunAy(x.ilk)}, ${tl(x.t)}${od ? ', bedeli ödenmiş' : ''}.`));
      else if (x.n && gf <= 7) c.push(sec(`Bütün alışveriş ${gunAy(x.ilk)}${tek ? ' gününe' : ' – ' + gunAy(x.son) + ' arasına'} sığmış: ${x.n} fatura, ${tl(x.t)}${od ? ', tamamı ödenmiş' : ''}.`, `${x.n} faturanın hepsi ${gunAy(x.ilk)}${tek ? ' günü' : ' ile ' + gunAy(x.son) + ' arasında'} kesilmiş, toplam ${tl(x.t)}${od ? ' ve ödenmiş' : ''}. ${Y.Nin} geri kalanında alışveriş yok.`));
      else if (x.n) c.push(sec(`${x.n} faturada ${tl(x.t)} alım yapılmış, ilki ${gunAy(x.ilk)}, sonuncusu ${gunAy(x.son)}${od ? '; borç kapanmış' : ''}.`, `${gunAy(x.ilk)} – ${gunAy(x.son)} arasında ${x.n} fatura, toplam ${tl(x.t)}${od ? '; hepsi ödenmiş' : ''}.`, `${tl(x.t)} tutarında ${x.n} fatura kesmiş (${gunAy(x.ilk)} – ${gunAy(x.son)})${od ? ', bedeli ödenmiş' : ''}.`));
      else c.push(`${Y.Ic} hiç fatura yok, ${tl(x.odenen)} ödeme var.`);
      if (eb && eb.x[2] === x.ad && x.n > 1) c.push(x.enBT === x.ilk ? `İlk fatura, aynı zamanda ${Y.nin} en büyük alış faturası: ${tl(x.enB)}.` : `${Y.Nin} en büyük alış faturası bu firmadan: ${gunAy(x.enBT)}, ${tl(x.enB)}.`);
      if (v('K49') && gf > 7) { const r = B.K49.tablo.satir.find(q => insan(q[0], 3) === insan(x.ad, 3)); if (r) c.push(+r[1] === x.n ? `Faturaların hepsi ${r[2] === r[3] ? gunAy(r[2]) + ' günü' : gunAy(r[2]) + ' – ' + gunAy(r[3]) + ' arasında'} art arda gelmiş.` : `Bunların ${r[1]} tanesi ${r[2] === r[3] ? gunAy(r[2]) + ' günü' : gunAy(r[2]) + ' – ' + gunAy(r[3]) + ' arasında'} art arda gelmiş.`); }
      if (v('K51')) c.push(sk === 'insaat' ? 'Fatura numaraları neredeyse aralıksız, yani yalnız bu firmaya çalışıyor görünüyor; SGK borcu yoktur yazısı istenmeli.' : 'Fatura numaraları neredeyse aralıksız, yani başka müşterisi yok gibi görünüyor.');
      if (x.hesap && x.n) { const h = `${x.hesap.replace(/^(\d+) (.)/, (_, a, b) => a + ' ' + b.toLocaleLowerCase('tr'))} hesabı`, alt = x.hesapAd && !katla(x.hesapAd).startsWith(katla(x.hesap.slice(4)).slice(0, 12)) ? okunur(x.hesapAd) : ''; c.push(alt ? sec(`Kayıt ${h}nda, “${alt}” adıyla.`, `Defterde ${h}na, “${alt}” altına yazılmış.`, `${buyuk(h)}na “${alt}” olarak girilmiş.`) : sec(`Kayıt ${h}nda.`, `Defterde ${h}na yazılmış.`)); }
      if (v('K35')) c.push(sec('Doğrudan gider yazılmış; iş bir yenileme ya da ilaveyse duran varlığa alınıp yıllara yayılması gerekir.', 'Bakım gideri olarak geçilmiş. Faturada tadilat ya da yeni imalat yazıyorsa aktife alınmalı.'));
      if (v('K50')) { const r = B.K50.tablo.satir.find(q => insan(q[0], 3) === insan(x.ad, 3)), al = r && r[1] ? r[1].toLocaleLowerCase('tr') : ''; c.push(al ? sec(`Unvanı “${al}” alanını çağrıştırıyor, firmanın kendi işinden farklı; malın ya da işin nerede kullanıldığı not edilmeli.`, `Unvandaki iş (${al}) firmanın konusuna uzak; ne için alındığını gösteren kısa bir not iyi olur.`) : 'Unvanı firmanın ana işiyle örtüşmüyor, nerede kullanıldığını gösteren kısa bir not iyi olur.'); }
      if (x.once > f.onem / 4) c.push(`İlk faturadan önce, ${gunAy(x.onceT)} günü ${tl(x.once)} ödenmiş.`);
      if (v('K48') && B.K48.tablo.satir.some(q => insan(q[1], 3) === insan(x.ad, 3) && q[3] === 'İade')) c.push('Bir ödemesi iki kez yapılmış, sonra iade alınmış.');
      if (x.bakiye > f.onem / 4) c.push(`Ödenen tutar faturadan ${tl(x.bakiye)} fazla.`);
      else if (-x.bakiye > f.onem / 2) c.push(sec(`${tl(-x.bakiye)} borç hâlâ duruyor.`, `Bugün kalan borç ${tl(-x.bakiye)}.`));
      return c.join(' ');
    }

    const yuk = [], kv = f.kurumlar / 100, ekY = (b, ad, m, kdv) => { if (b && m > 0) yuk.push([ad, m, Math.round(m * kv), kdv || 0]); };
    ekY(B.K33, 'Faturasız tahakkukların belgesi gelmezse', B.K33?.tutar);
    if (B.K20) { const fz = kurusCoz(B.K20.tablo.satir.at(-1)[3]); ekY(1, 'Ortaklara hesaplanan faiz', fz, Math.round(fz * f.adatKdv / 100)); }
    ekY(B.K35, 'Gider yazılan bakım ve demirbaş aktife alınırsa', B.K35?.tutar);
    const yukNot = [B.K36 ? `${tl(B.K36.tutar)} kanunen kabul edilmeyen gider tabloda yok, çünkü beyannamede zaten matraha eklenecek (${tl(Math.round(B.K36.tutar * kv))} vergi).` : '', B.K30 ? 'Sorumlu KDV beyan edildiği dönemde indirilebildiği için oradaki asıl yük gecikme faizi ve cezadır.' : ''].filter(Boolean).join(' ');
    ekY(B.K37, 'Kabul edilmeyen gidere alınması gerekenler', B.K37?.tutar);
    ekY(B.K64, 'Araç giderinin kabul edilmeyen kısmı', B.K64?.tutar);
    ekY(B.K65, 'Finansman gider kısıtlaması', B.K65?.tutar);
    if (B.K30) yuk.push(['Yurt dışı hizmetlerin sorumlu KDV’si', Math.round(B.K30.tutar * 5), 0, B.K30.tutar]);

    const sorO = [], sorI = [], sorM = [], tkA = (r, u) => r.replace(/,\d\d$/, '');
    if (B.K53) {
      const gr = new Map();
      for (const r of B.K53.tablo.satir.slice(0, 6)) { const ne = /FATURA/.test(katla(r[3])) ? 'fatura ödemesi' : /MAAS|UCRET/.test(katla(r[3])) ? 'maaş' : 'kira', a = r[2] + '|' + ne; if (!gr.has(a)) gr.set(a, { h: r[2], ne, l: [] }); gr.get(a).l.push(r); }
      for (const g of [...gr.values()].slice(0, 3)) (/^(331|131|231|431)/.test(g.h) ? sorO : sorM).push(g.l.length === 1 ? `${gunAy(g.l[0][0])} günü ${insan(g.h.slice(4))} hesabına “${g.ne}” açıklamasıyla giden ${tkA(g.l[0][4])} TL neyin karşılığıydı?` : `${insan(g.h.slice(4))} hesabına “${g.ne}” açıklamasıyla giden paralar neyin karşılığıydı? ${listele(g.l.slice(0, 4).map(r => `${gunAy(r[0])} ${tkA(r[4])} TL`))}${g.l.length > 4 ? ' ve diğerleri' : ''}.`);
    }
    if (B.K20) { const ks = ort.kisi.filter(x => x.bakiye > f.onem).slice(0, 4); if (ks.length) sorO.push(`${listele(ks.map(x => insan(x.ad)))} üzerindeki borç nasıl kapanacak: nakit iade mi, kâr payı mı, huzur hakkı mı?`); }
    if (B.K21?.sev === 3) sorO.push(`${tl(B.K21.tutar)} sermaye borcu için şirketin bankasına para yatırıldı mı, dekontu var mı?`);
    if (B.K14) sorO.push(`${insan(B.K14.tablo.satir[0][0].replace(/^\S+\s/, ''), 4)} ile borç alıp verirken yazılı bir sözleşme yapıldı mı? İki firmanın ortakları aynı mı?`);
    if (B.K23) sorO.push(`${B.K23.baslik.split(' hem ortak')[0]} şirkete ne sattı, fiyatı kim belirledi?`);
    if (B.K54) sorO.push(`${listele(B.K54.tablo.satir.slice(0, 3).map(r => insan(r[0])))} ${f.sahis ? 'iş yerinde' : 'şirkette'} fiilen çalışıyor mu, görevleri ne?`);
    if (B.K08) sorO.push(`Kasada görünen ${tl(B.K08.tutar)} gerçekten kasada mı?`);
    if (B.K68) sorI.push(`${B.K68.tablo.satir[0][0]} ${/^(Elektrik|Kira)/.test(B.K68.tablo.satir[0][0]) ? (/^Kira/.test(B.K68.tablo.satir[0][0]) ? 'neden görünmüyor, iş yeri kime ait?' : 'aboneliği kimin adına, faturası kime kesiliyor?') : 'neden defterde yok?'}`);
    if (B.K33) { const h = B.K33.hy || B.K33.yorum, m = /Kira için ([\d.]+ TL)/.exec(h), a = /Amortisman için ([\d.]+ TL)/.exec(h); if (m) sorI.push(`Kira için yazılan ${m[1]} hangi sözleşmeye dayanıyor? Kiraya veren fatura kesti mi, yoksa şahıs mı?`); if (a) sorM.push(`${a[1]} amortisman hangi kıymet listesine göre hesaplandı?`); if (!m && !a) sorM.push(`${tl(B.K33.tutar)} gider tahakkukunun belgesi nerede?`); }
    if (B.K69) sorI.push(`${/([A-ZÇĞİÖŞÜ]\S+ – \S+) döneminde satış/.exec(B.K69.hy || '')?.[1] || 'Yoğun'} aylarında satış bu kadar artarken ek personel çalıştı mı, nasıl ödendi?`);
    if (B.K70) sorI.push(`${insan(B.K70.tablo.satir[0][0], 4)} neden ödemiyor, arada bir anlaşmazlık var mı?`);
    if (B.K72) sorI.push(`${insan(B.K72.tablo.satir[0][0], 4)} ile yazılı sözleşme var mı, ne zaman bitiyor?`);
    if (B.K74) { const n = /^(.+?) (\S+) ayından bu yana/.exec(B.K74.baslik), pr = /^Personel/.test(B.K74.baslik); sorI.push(k74 ? `${k74[1]} ${k74[2]} ayında neden bu kadar yüksek, tek seferlik bir ödeme mi vardı?` : n ? `${n[1]} ${n[2]} ayından sonra neden arttı: ${pr ? 'zam mı yapıldı, yeni çalışan mı alındı' : 'fiyat mı, kullanım mı'}?` : 'Artan giderlerin nedeni fiyat mı, kullanım mı?'); }
    if (B.K26 && B.K26.tablo.satir.length > 1) { const r = B.K26.tablo.satir, son1 = r[r.length - 1], ilk1 = r[0], sy = x => +x[3].replace('%', '').replace(',', '.'); if (sy(son1) < sy(ilk1) - 3) sorI.push(P.m621 > 0 ? `Brüt marj ${ilk1[0]} döneminde ${ilk1[3]} iken ${son1[0]} döneminde ${son1[3]} olmuş: alış fiyatı mı arttı, iskonto mu verildi?` : `Marj ${ilk1[0]} dönemindeki ${ilk1[3]} düzeyinden ${son1[3]} düzeyine neden indi?`); }
    for (const x of dosya.slice(0, 3)) if (x.n) sorI.push(z(x.ad + 's', `${insan(x.ad, 4)}: ${tl(x.t)} karşılığında ne alındı, nerede duruyor ya da nerede kullanıldı?`, `${insan(x.ad, 4)} firmasından alınan ${tl(x.t)} tutarındaki mal ya da iş neydi, kim teslim aldı?`));
    if (B.K16) for (const r of B.K16.tablo.satir.slice(0, 2)) sorI.push(`${insan(r[0], 4)} için fazladan ödenen ${tkA(r[3])} TL karşılığında fatura gelecek mi?`);
    if (B.K10) sorI.push(`${B.K10.baslik.split(' ')[0]} ayından sonra gerçekten hiç nakit müşteri olmadı mı?`);
    if (B.K57) sorI.push(`${insan(B.K57.tablo.satir[0][0], 4)} ile kısa aralıkla yapılan nakit işlemler aynı işin parçası mıydı?`);
    if (B.K49 && !dosya.length) sorI.push(`${insan(B.K49.tablo.satir[0][0], 4)} neden birkaç gün içinde art arda fatura kesti?`);
    if (B.K25 || B.K24) sorI.push('Stok sayımı en son ne zaman yapıldı, listesi kimde?');
    if (B.K12) sorM.push(`POS hesabında bekleyen ${tl(B.K12.tutar)} hangi bankanın hangi ayından kaldı?`);
    if (B.K27) sorM.push(`Ödenmemiş görünen ${brc} borcu gerçekten ödenmedi mi, yoksa ödeme kaydı mı eksik?`);
    if (B.K07) sorM.push('Kasanın eksiye düştüğü günlerde hangi tahsilat geç yazıldı?');
    if (B.K73) sorM.push('Kredinin ödeme planı kimde, faiz neden ayrılmadı?');
    if (B.K48 && /arka arkaya/.test(B.K48.baslik)) { const r = B.K48.tablo.satir[0]; sorM.push(`${insan(r[1], 3)} hesabına arka arkaya ödenen ${r[2]} TL hangi faturaları kapattı?`); }
    if (B.K32) sorM.push(/kaydı yok/.test(B.K32.baslik) ? 'Geçici vergi beyannameleri verildi mi, kaydı neden yok?' : 'Geçici vergi beyanından sonra o döneme hangi kayıt girildi?');
    if (B.K05) sorM.push('Aylar sonra kaydedilen fişler geç gelen belge mi, yanlış tarih mi?');
    if (B.K55) sorM.push('Bordrodan fazla ödenen maaşlar avans mı, eksik bordro mu?');
    if (B.K75) sorM.push('Hakediş faturalarında stopaj satırı var mı, neden deftere yazılmadı?');

    const kn = Object.fromEntries(s.kontroller.map(q => [q.id, q])), tz = q => kn[q] && kn[q].sonuc === 'temiz', iyi = [], T = (q, x) => { if (tz(q)) iyi.push(x === 1 ? kn[q].not : x); };
    if (tz('K01') && tz('K02')) iyi.push(`${sayi(o.fis)} fişin tamamı dengeli.`);
    if (kn.K70 && kn.K70.not) T('K70', 1); if (P.tip !== 'perakende') T('K26', 1); T('K20', 1);
    if (per) T('K07', 'Kasa hiçbir gün eksiye düşmemiş.');
    T('K74', 'Düzenli giderlerin hiçbiri satıştan kopup gitmemiş.'); T('K09', 'Yasal sınırı aşan nakit işlem görülmedi.'); T('K40', 'Aynı belge iki kez kaydedilmemiş.'); T('K28', 'Satışlarda uygulanan KDV oranları tutarlı.');
    T('K56', 'SGK borcu ile maaş gideri aydan aya aynı oranda yürüyor.'); T('K61', B.K33 && /[Kk]ira/.test(B.K33.hy || B.K33.yorum) ? 'Serbest meslek ödemelerinde stopaj eksiği görülmedi.' : 'Kira ve serbest meslek ödemelerinde stopaj eksiği görülmedi.'); T('K42', 'Satış belgeleri numara atlamadan ilerliyor.'); T('K29', 'Alış faturalarındaki KDV oranları olması gerektiği gibi.');
    T('K06', 'Kapanan dönemlere sonradan kayıt girilmemiş.'); T('K24', 'Stok hiçbir gün eksiye düşmemiş.'); T('K22', 'Özkaynak yasal sınırın üzerinde.'); T('K55', 'Personele bordrodan fazla ödeme görünmüyor.');

    const yS = d0.getUTCFullYear() * 12 + d0.getUTCMonth() + f.ayN, tr = (gun, ayS) => `${gun} ${AYL[ayS % 12]} ${Math.floor(ayS / 12)}`, cS = Math.ceil(yS / 3) * 3, zam = { simdi: 'Hemen', faiz: f.yilSonu ? `Son gün ${tr(7, yS)}` : 'Dönem sonunda', beyan: `${tr(17, cS + 1)} geçici vergi beyanından önce`, kapanis: f.yilSonu ? (f.sahis ? `Yıllık gelir vergisi beyanından önce (Mart ${Math.floor(yS / 12)})` : `Kurumlar vergisi beyanından önce (Nisan ${Math.floor(yS / 12)})`) : 'Dönem sonuna kadar' };
    const takvim = ['simdi', 'faiz', 'beyan', 'kapanis'].map(q => ({ ne: zam[q], l: is.filter(x => x.z === q).sort((a, b) => b.b.sev - a.b.sev || b.b.tutar - a.b.tutar) })).filter(x => x.l.length);
    const bolumler = sira.filter(c => bolum[c]).map(c => ({ c, ...bolum[c], l: l.filter(b => konu(b) === c) }));
    return { manset, mansetP, giris, portre, gozlem, gosterge, projeT, alanY, olay, akis, para2, fark, bolumler, yuk, yukNot, vergiAd: f.sahis ? 'Gelir vergisi' : 'Kurumlar vergisi', oran: f.kurumlar, sorular: [[f.sahis ? 'İşletme sahibine' : 'Ortaklara', sorO.slice(0, 6)], ['İşletmeye', sorI.slice(0, 8)], ['Muhasebe kaydını yapana', sorM.slice(0, 6)]].filter(x => x[1].length), takvim, iyi: iyi.filter(Boolean).slice(0, 7), no, l, firma, bel, dosyaIz: dosya.length ? new Set(['K19', 'K49', 'K50', 'K51']) : new Set(), dosyaAd: new Set(dosya.map(x => insan(x.ad, 3))), z, B, KISA, sira };
  }

  return { yaz, cesitle, insan, okunur, para, gunAy, KONU };
})();
if (typeof globalThis !== 'undefined') globalThis.Anlati = Anlati;
