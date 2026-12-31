{
  const $ = i => document.getElementById(i), { tl, kurus, sayi, yuzde } = Analiz;
  const e = s => String(s ?? '').replace(/[&<>"']/g, h => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[h]);
  const oku = (k, v) => { try { return JSON.parse(localStorage.getItem('er.' + k)) ?? v; } catch { return v; } };
  const yaz = (k, v) => { try { localStorage.setItem('er.' + k, JSON.stringify(v)); } catch { } };
  const S = { sonuc: null, karar: {}, anahtar: '', ayar: oku('ayar', {}), suz: { sev: 0, grup: '', q: '' }, acik: new Set(), sohbet: [], tablo: 'gelir', sektor: '', rapor: { tur: 'tam', kanit: true, mali: true, mizan: true, kontrol: true, ...oku('rapor', {}) }, firma: '', ornek: false };
  let isci, sira = 0;
  const bekle = new Map();

  async function isciKur() {
    if (isci) return;
    const parca = await Promise.all(['oku', 'analiz', 'profil', 'ornek', 'sor', 'isci'].map(async a => { const g = $('gomulu-' + a); return g ? g.textContent : (await fetch(a + '.js')).text(); }));
    isci = new Worker(URL.createObjectURL(new Blob([parca.join('\n')], { type: 'text/javascript' })));
    isci.onmessage = ({ data: d }) => {
      if (d.ilerleme) return ilerle(d.ilerleme);
      const b = bekle.get(d.id);
      bekle.delete(d.id);
      if (b) d.hata ? b[1](new Error(d.hata)) : b[0](d.sonuc);
    };
    isci.onerror = h => { for (const [, r] of bekle.values()) r(new Error('Program beklenmedik biçimde durdu. Sayfayı yenileyip tekrar deneyin. ' + (h.message || ''))); bekle.clear(); isci = null; };
  }
  const iste = async (is, v = {}) => { await isciKur(); return new Promise((c, r) => { const id = ++sira; bekle.set(id, [c, r]); isci.postMessage({ id, is, ...v }); }); };

  $('kn').textContent = Analiz.KURALLAR.length;
  $('yaprak').innerHTML = '<h2>320.01.007 Satıcı hesabı</h2>' + [['03.02', 'Açılış bakiyesi', '', '186.000,00'], ['10.02', 'Alış faturası', '', '312.000,00'], ['12.03', 'Fatura ödemesi', '180.000,00', ''], ['20.04', 'Elden ödeme', '86.000,00', '', 1], ['08.05', 'Alış faturası', '', '508.000,00'], ['09.05', 'Fatura ödemesi', '740.000,00', ''], ['12.06', 'Alış faturası PDA…046', '', '20.160,00'], ['29.06', 'Alış faturası PDA…046', '', '20.160,00', 1], ['15.07', 'Virman', '750.000,00', ''], ['06.10', 'Geç gelen fatura', '', '6.600,00', 1], ['04.11', 'Fatura ödemesi', '350.000,00', ''], ['06.12', 'Alış faturası', '', '42.300,00'], ['17.12', 'Alış faturası', '', '27.450,00'], ['23.12', 'Fatura ödemesi', '18.000,00', '']].map(r => `<div${r[4] ? ' class="u"' : ''}><span>${r[0]}</span><span>${r[1]}</span><span>${r[2]}</span><span>${r[3]}</span></div>`).join('') + '<span class="tarama"></span>';

  function ilerle(x) {
    $('okunan').textContent = sayi(x.satir || 0) + ' satır';
    $('ray').style.width = Math.round((x.oran || 0) * 100) + '%';
    $('asama').textContent = x.asama === 'analiz' ? 'Kontroller çalışıyor' : x.asama === 'metin' ? 'Metinler çözülüyor' : 'Satırlar okunuyor';
  }
  function girisAc(hata) {
    $('calisma').hidden = true; $('giris').hidden = false; $('nedir').hidden = false; $('birak').hidden = false; $('okuma').hidden = true;
    $('hata').hidden = !hata; $('hata').textContent = hata || '';
  }
  async function baslat(f) {
    $('hata').hidden = true; $('birak').hidden = true; $('okuma').hidden = false; $('giris').hidden = false; $('nedir').hidden = true; $('calisma').hidden = true;
    ilerle({ oran: 0, satir: 0 });
    const t = performance.now();
    try {
      let s = f ? await iste('dosya', { dosya: f, ayar: S.ayar }) : await iste('ornek', { ayar: S.ayar });
      S.ornek = !f;
      S.sektor = f ? oku('sektor', {})[s.ozet.firma.ad] || '' : '';
      if (f && S.sektor) s = await iste('ayarla', { ayar: { ...S.ayar, sektor: S.sektor } });
      S.sure = (performance.now() - t) / 1000;
      yerlestir(s, true);
      if (location.hash.length > 1 && location.hash !== '#ozet') history.replaceState(null, '', '#ozet');
      ciz();
      scrollTo(0, 0);
    } catch (h) { girisAc(h.message); }
  }
  function yerlestir(s, yeni) {
    S.sonuc = Anlati.cesitle(s);
    if (yeni) { S.anahtar = 'k.' + [s.ozet.firma.ad, s.ozet.son, s.ozet.satir, s.ozet.borc].join('|'); S.karar = oku(S.anahtar, {}); S.sohbet = []; S.acik = new Set(); S.suz = { sev: 0, grup: '', q: '' }; S.firma = s.ozet.firma.ad; S.tablo = 'gelir'; }
    $('giris').hidden = true; $('calisma').hidden = false;
    $('firma').textContent = s.ozet.firma.ad || 'Unvanı yazılı olmayan defter';
    $('kunye').textContent = `${s.ozet.ilk} – ${s.ozet.son}, ${sayi(s.ozet.satir)} satır` + (S.ornek ? ', kurgu veri' : '');
    const n = s.bulgular.filter(b => b.sev === 3).length;
    $('n3').textContent = n; $('n3').hidden = !n;
  }

  const tablo = (t, s = {}) => {
    const sag = new Set(t.sag || []), k = new Set([...(t.kalin || []), ...t.satir.map((r, i) => r[0] === 'Toplam' ? i : -1)]);
    return `<div class="scroll"><table><thead><tr>${t.bas.map((h, i) => `<th class="${sag.has(i) ? 'sg' : ''}">${e(h)}</th>`).join('')}</tr></thead><tbody>${t.satir.slice(0, s.n || 500).map((r, j) => `<tr class="${k.has(j) ? 'k' : ''}">${r.map((v, i) => `<td class="${sag.has(i) ? 'sg' : /açıklama|bulgu|hesap|satıcı|not|yapılacak|kontrol|nasıl|durum/i.test(t.bas[i]) && !/kodu|^Hesap$/.test(t.bas[i]) ? 'uz' : ''}">${/^Fiş$/.test(t.bas[i]) && v ? `<button class="bg" data-fis="${e(v)}" data-t="${e(/\d{2}\.\d{2}\.\d{4}/.exec(r.join(' '))?.[0] || '')}">${e(v)}</button>` : e(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  };
  const kanitT = l => ({ bas: ['Excel satırı', 'Tarih', 'Fiş', 'Hesap kodu', 'Hesap adı', 'Açıklama', 'Borç', 'Alacak'], sag: [0, 6, 7], satir: l.map(x => [sayi(x.satir), x.tarih, x.fis, x.kod, x.ad, x.acik, x.borc ? kurus(x.borc) : '', x.alacak ? kurus(x.alacak) : '']) });
  const gizli = () => new Set(Object.entries(S.karar).filter(([, k]) => k.d === 'gizle').map(([i]) => i));

  function ozet() {
    const s = S.sonuc, o = s.ozet, t = s.tablolar, an = Anlati.yaz(s, { gizli: gizli(), karar: S.karar, firma: S.firma }), pr = s.olgu && s.olgu.prof, oto = pr && pr.k && Analiz.SEKTOR[pr.k], b3 = s.bulgular.filter(b => b.sev === 3), ilk = (b3.length ? b3 : s.bulgular).slice(0, 6), m = Math.max(...t.aylik.map(a => a.satis), 1), y = t.yuz;
    const bas = b3.length ? `${b3.length} konu bekletilmemeli` : s.bulgular.length ? 'Acil bir konu yok' : 'Defter temiz görünüyor';
    return `<div class="gor"><div class="ozet1"><div class="yorum"><h2>${an ? e(an.manset) : bas}</h2>${(an ? an.giris : o.paragraflar).map(p => `<p>${e(p)}</p>`).join('')}<p class="gr">Okuma ve inceleme ${S.sure.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} saniye sürdü.</p><label class="sek" for="sektor">Firmanın işi <select class="gir" id="sektor"><option value="">${oto ? 'Otomatik: ' + oto[0] : 'Anlaşılamadı, siz seçin'}</option>${Object.entries(Analiz.SEKTOR).map(([k, v]) => `<option value="${k}"${S.sektor === k ? ' selected' : ''}>${v[0]}</option>`).join('')}</select></label></div>
      ${ilk.length ? `<div class="once"><h3>Önce bunlara bakın</h3>${ilk.map(b => `<button data-bulgu="${b.id}"><span>${e(b.baslik)}</span></button>`).join('')}<a class="dg" href="#bulgular" style="text-decoration:none">${b3.length ? b3.length + ' öncelikli, toplam ' + s.bulgular.length + ' bulgu' : 'Bütün bulgular'}</a></div>` : ''}</div>
      ${an && an.gozlem.length ? `<h3>Rakamların anlattığı</h3><div class="gozlem">${an.gozlem.slice(0, 6).map(p => `<p>${e(p)}</p>`).join('')}</div>` : ''}
      <div class="sayilar"><div><span>Net satış</span><b>${tl(o.satis)}</b><span>${e(o.ilk)} – ${e(o.son)}</span></div>${y ? `<div><span>Vergi öncesi ${y.kar >= 0 ? 'kâr' : 'zarar'}</span><b>${tl(Math.abs(y.kar))}</b><span>${e(y.ad)}, maliyeti yazılan aylar</span></div>` : ''}<div><span>Kasa ve bankalar</span><b>${tl(s.olgu && s.olgu.nakit ? s.olgu.nakit.son : t.bilanco.hazir)}</b><span>${e(o.son)} defter bakiyesi</span></div><div><span>Kısa vadeli borçlar</span><b>${tl(t.bilanco.kvyk)}</b><span>Gider tahakkukları dahil, ${e(o.son)}</span></div></div>
      ${o.satis > 0 ? `<div class="ikili"><section><h3>Aylık net satış, ${Rapor.birim(t.aylik.map(a => [a.kisa, a.satis])).ad.toLocaleLowerCase('tr').replace('tl', 'TL')}</h3><div class="grafik">${t.aylik.map(a => `<button class="${a.satis === m ? 'tepe' : ''}" data-ip="${e(a.ad + ': ' + tl(a.satis) + ' satış, ' + tl(a.alim) + ' stok alımı, ' + tl(a.personel) + ' personel')}" aria-label="${e(a.ad + ' ' + tl(a.satis))}"><b>${Rapor.birim(t.aylik.map(z => [z.kisa, z.satis])).yaz(a.satis)}</b><i style="height:${Math.max(0, a.satis / m * 84)}%"></i></button>`).join('')}</div><div class="aylar">${t.aylik.map(a => `<span>${a.kisa}</span>`).join('')}</div><p id="ipucu">Bir aya dokunun, ayrıntısı burada yazar.</p></section>
      ${y ? `<section><h3>100 TL satıştan ${(y.kar / y.net * 100).toLocaleString('tr-TR', { maximumFractionDigits: 1 })} TL kalıyor</h3><p class="gr" style="margin-bottom:10px">${e(y.ad)}, KDV hariç, vergi öncesi</p>${cubuk([...y.kalem.filter(x => x[1] > 0).map(x => [x[0], x[1] / y.net * 100]), [y.kar >= 0 ? 'Kalan' : 'Zarar', y.kar / y.net * 100, 1]])}</section>` : ''}</div>` : ''}</div>`;
  }
  const cubuk = l => { const m = Math.max(...l.map(x => Math.abs(x[1]))); return l.map(x => `<div class="bar${x[2] ? ' son' : ''}"><span>${e(x[0])}</span><i style="width:${Math.max(0.5, Math.abs(x[1]) / m * 100)}%"></i><b>${x[1].toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} TL</b></div>`).join(''); };

  function bulgular() {
    const s = S.sonuc, q = Analiz.katla(S.suz.q), l = s.bulgular.filter(b => (!S.suz.sev || b.sev === S.suz.sev) && (!S.suz.grup || b.grup === S.suz.grup) && (!q || Analiz.katla(b.baslik + ' ' + b.yorum + ' ' + b.kural).includes(q))), gr = [...new Set(s.bulgular.map(b => b.grup))];
    return `<div class="gor"><h2>${s.bulgular.length} bulgu</h2><p class="gr">${s.kontroller.length} kontrolden ${s.kontroller.filter(k => k.sonuc === 'temiz').length} tanesi temiz çıktı. Tutarlar ilgili kayıtların büyüklüğüdür, ceza ya da hata tutarı değildir.</p>
      <div class="suz">${[[0, 'Hepsi'], [3, 'Öncelikli'], [2, 'Önemli'], [1, 'Bilgi']].map(([k, a]) => `<button data-sev="${k}" aria-pressed="${S.suz.sev === k}">${a} ${k ? s.bulgular.filter(b => b.sev === k).length : ''}</button>`).join('')}<select class="gir" id="grup" aria-label="Alan"><option value="">Bütün alanlar</option>${gr.map(g => `<option${S.suz.grup === g ? ' selected' : ''}>${e(g)}</option>`).join('')}</select><input class="gir" id="bq" type="search" placeholder="Bulgularda ara" aria-label="Bulgularda ara" value="${e(S.suz.q)}"></div>
      <div id="bliste">${l.map(bulgu).join('') || '<p style="padding:24px 0">Bu süzgece uyan bulgu yok.</p>'}</div>
      <h3>Diğer kontroller</h3>${tablo({ bas: ['Alan', 'Kontrol', 'Sonuç', 'Not'], satir: s.kontroller.filter(k => k.sonuc !== 'bulgu').map(k => [k.grup, k.ad, { temiz: 'Temiz', atlandi: 'Uygulanmadı', hata: 'Çalışmadı' }[k.sonuc], k.not || 'Sorun görülmedi.']) })}</div>`;
  }
  function bulgu(b) {
    const a = S.acik.has(b.id), k = S.karar[b.id] || {};
    return `<article class="blg" id="b-${b.id}"><button data-ac="${b.id}" aria-expanded="${a}"><span class="sv s${b.sev}">${Rapor.SEV[b.sev]}</span><b>${e(b.baslik)}</b><em>${b.tutar ? tl(b.tutar) : ''}</em><small>${e(b.grup)}${k.d ? ', ' + { duzelt: 'düzeltilecek', aciklama: 'açıklaması var', gizle: 'rapora alınmıyor' }[k.d] : ''}</small></button>${a ? `<div class="ic2"><p>${e(b.yorum)}</p><div class="yap"><b>Ne yapılmalı</b><br>${e(b.oneri)}</div>${b.dayanak ? `<p class="gr">Dayanak: ${e(b.dayanak)}</p>` : ''}
      <div class="karar" role="group" aria-label="Kararınız">${[['duzelt', 'Düzeltilecek'], ['aciklama', 'Açıklaması var'], ['gizle', 'Rapora alma']].map(([d, ad]) => `<button data-karar="${b.id}" data-d="${d}" aria-pressed="${k.d === d}">${ad}</button>`).join('')}</div><input class="gir" style="max-width:76ch" data-not="${b.id}" id="not-${b.id}" aria-label="Rapora girecek not" placeholder="Rapora girecek notunuz" value="${e(k.n || '')}">
      ${b.tablo ? '<h4>Döküm</h4>' + tablo(b.tablo) : ''}${b.not ? `<p class="gr" style="margin-top:8px">${e(b.not)}</p>` : ''}${b.kanit.length ? `<h4>${b.kanitSayi > b.kanit.length ? `İlgili ${sayi(b.kanitSayi)} satırdan ${b.kanit.length} tanesi` : `İlgili ${b.kanit.length} satır`}</h4>` + tablo(kanitT(b.kanit)) : ''}</div>` : ''}</article>`;
  }

  const ORN = ['Hangi hatalar acil?', 'Ağustos satışı ne kadar?', 'En çok kimden mal aldık?', 'Ortakların borcu', 'Ödenmemiş vergiler', '100.000 TL üstü ödemeler', 'En yüksek giderler', 'Personel maliyeti'];
  const onr = l => `<div class="onr">${l.map(x => `<button data-soru="${e(x)}">${e(x)}</button>`).join('')}</div>`;
  function sorGor() {
    return `<div class="gor"><h2>Deftere sorun</h2><p class="gr">Firma adı, hesap kodu, fiş numarası, ay ya da tutar yazın. Cevap bu defterdeki kayıtlardan gelir, internet gerekmez.</p><form id="soruF"><input class="gir" id="soru" autocomplete="off" aria-label="Sorunuz" placeholder="Örneğin: mart ayı giderleri"><button class="dg">Sor</button></form>${onr(ORN)}<div id="cevaplar">${S.sohbet.map(cevap).join('')}</div></div>`;
  }
  const cevap = c => `<section class="cvp"><span>${e(c.soru)}</span><h3>${e(c.baslik)}</h3><p>${e(c.metin)}</p>${c.tablo ? tablo(c.tablo) : ''}${c.oneri ? onr(c.oneri) : ''}</section>`;
  async function sorSor(q) {
    q = q.trim();
    if (!q) return;
    const c = await iste('sor', { soru: q });
    S.sohbet.unshift({ soru: q, ...c });
    S.sohbet.length = Math.min(S.sohbet.length, 20);
    if (gorunum() === 'sor') { $('cevaplar').innerHTML = S.sohbet.map(cevap).join(''); $('soru').value = ''; }
  }

  function tablolar() {
    const t = S.sonuc.tablolar, sec = { gelir: 'Gelir tablosu', bilanco: 'Bilanço ve oranlar', aylik: 'Aylık', kdv: 'KDV', satici: 'Satıcılar', mizan: 'Mizan' }, y = t.bilanco;
    let ic = '';
    if (S.tablo === 'gelir') ic = tablo({ bas: ['Kalem', ...t.ceyrek, 'Toplam'], sag: [...t.ceyrek.map((_, i) => i + 1), t.ceyrek.length + 1], satir: t.gelir.map(g => [g.ad, ...g.deger.map(kurus)]), kalin: t.gelir.map((g, i) => g.kalin ? i : -1) }) + (t.bekleyen > 100 ? `<p class="gr" style="margin-top:12px">Maliyet hesaplarında ${tl(t.bekleyen)} yansıtılmayı bekliyor; yazılınca kâr bu kadar düşer.</p>` : '');
    if (S.tablo === 'bilanco') ic = tablo({ bas: ['Varlıklar', 'TL', 'Kaynaklar', 'TL'], sag: [1, 3], kalin: [3], satir: [['Dönen varlıklar', kurus(y.donen), 'Kısa vadeli borçlar', kurus(y.kvyk)], ['Duran varlıklar', kurus(y.duran), 'Uzun vadeli borçlar', kurus(y.uvyk)], ['', '', 'Özkaynak ve dönem sonucu', kurus(y.oz)], ['Toplam', kurus(y.donen + y.duran), 'Toplam', kurus(y.kvyk + y.uvyk + y.oz)]] }) + '<p class="gr" style="margin:12px 0 26px">Ters bakiyeli cari hesaplar karşı tarafa alındı, kapanmamış gelir ve gider hesapları dönem sonucuna eklendi.</p>' + tablo({ bas: ['Gösterge', 'Değer', 'Nasıl okunur'], sag: [1], satir: t.oran.map(x => [x[0], x[3] ? yuzde(x[1]) : x[1].toLocaleString('tr-TR', { maximumFractionDigits: 2 }), x[2]]) });
    if (S.tablo === 'aylik') ic = tablo({ bas: ['Ay', 'Net satış', 'Stok alımı', 'Personel', 'İşletme gideri', 'Komisyon'], sag: [1, 2, 3, 4, 5], satir: t.aylik.map(a => [a.ad, kurus(a.satis), kurus(a.alim), kurus(a.personel), kurus(a.gider), kurus(a.komisyon)]) }) + (t.hafta.some(x => x) ? `<h3>Haftanın günlerine göre ortalama satış</h3>${tablo({ bas: ['Gün', 'Ortalama'], sag: [1], satir: ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'].map((g, i) => [g, kurus(Math.round(t.hafta[i]))]) })}` : '');
    if (S.tablo === 'kdv') ic = t.kdv.length ? tablo({ bas: ['Ay', 'Net satış', 'Hesaplanan', 'İndirilecek', 'Devreden', 'Ödenecek'], sag: [1, 2, 3, 4, 5], satir: t.kdv.map(k => [k.ad, kurus(k.matrah), kurus(k.hesaplanan), kurus(k.indirilecek), kurus(k.devreden), kurus(k.odenecek)]) }) : '<p>Defterde hesaplanan KDV hesabı yok.</p>';
    if (S.tablo === 'satici') ic = t.saticilar.length ? tablo({ bas: ['Satıcı', 'Fatura toplamı', 'Ödeme', 'Bakiye'], sag: [1, 2, 3], satir: t.saticilar.map(x => [x.ad, kurus(x.alim), kurus(x.odeme), kurus(Math.abs(x.bakiye)) + (Math.abs(x.bakiye) < 100 ? '' : x.bakiye > 0 ? ' B' : ' A')]) }) : '<p>Defterde satıcılar hesabı yok.</p>';
    if (S.tablo === 'mizan') ic = `<input class="gir" id="mq" type="search" placeholder="Hesap kodu ya da adı" aria-label="Mizanda ara" style="max-width:420px;margin-bottom:14px"><div id="mizan">${mizan('')}</div>`;
    return `<div class="gor"><h2>Tablolar</h2><div class="tsec">${Object.entries(sec).map(([k, a]) => `<button data-tab="${k}" aria-pressed="${S.tablo === k}">${a}</button>`).join('')}</div>${ic}</div>`;
  }
  function mizan(q) {
    q = Analiz.katla(q);
    const r = [];
    for (const a of S.sonuc.tablolar.mizan) {
      const alt = a.alt.filter(x => !q || Analiz.katla(x.kod + ' ' + x.ad).includes(q));
      if (!alt.length) continue;
      const s = (x, k) => `<tr class="${k ? 'k' : 'altk'}"><td class="uz">${k ? e(x.kod + ' ' + x.ad) : `<button class="bg" data-hesap="${x.i}">${e(x.kod + ' ' + x.ad)}</button>`}</td><td class="sg">${kurus(x.borc)}</td><td class="sg">${kurus(x.alacak)}</td><td class="sg">${x.bakiye > 0 ? kurus(x.bakiye) : ''}</td><td class="sg">${x.bakiye < 0 ? kurus(-x.bakiye) : ''}</td></tr>`;
      r.push(s(a, 1), ...alt.map(x => s(x)));
    }
    return r.length ? `<div class="scroll"><table><thead><tr><th>Hesap</th><th class="sg">Borç</th><th class="sg">Alacak</th><th class="sg">Borç bakiyesi</th><th class="sg">Alacak bakiyesi</th></tr></thead><tbody>${r.join('')}</tbody></table></div>` : '<p>Eşleşen hesap yok.</p>';
  }

  const bugun = () => { const d = new Date(); return [d.getDate(), d.getMonth() + 1].map(x => String(x).padStart(2, '0')).join('.') + '.' + d.getFullYear(); };
  const raporK = () => ({ ...S.rapor, firma: S.firma, tarih: S.rTarih || bugun(), karar: S.karar, gizli: gizli() });
  function raporGor() {
    const r = S.rapor, n = gizli().size;
    return `<div class="gor"><h2>Rapor</h2><p class="gr">Bulgulara yazdığınız kararlar ve notlar rapora geçer.${n ? ` ${n} bulgu rapora alınmıyor.` : ''}</p><div class="rap"><div>
      <div class="tur"><button data-tur="tam" aria-pressed="${r.tur === 'tam'}"><b>Tam inceleme raporu</b><span class="gr">Müşavir dosyası için. Bulgular, kanıt satırları, mali tablolar, mizan ve yapılan kontroller.</span></button><button data-tur="patron" aria-pressed="${r.tur === 'patron'}"><b>Patron özeti</b><span class="gr">İşveren için sade dille. Önemli konular, paranın nereye gittiği ve istenen belgeler.</span></button></div>
      <label for="r-firma">Mükellef</label><input class="gir" id="r-firma" value="${e(S.firma)}"><label for="r-musavir">Hazırlayan</label><input class="gir" id="r-musavir" placeholder="Ad soyad" value="${e(r.musavir || '')}"><label for="r-unvan">Unvan ve büro</label><input class="gir" id="r-unvan" placeholder="SMMM, büro adı" value="${e(r.unvan || '')}"><label for="r-tarih">Rapor tarihi</label><input class="gir" id="r-tarih" value="${e(S.rTarih || bugun())}">
      ${r.tur === 'tam' ? `<div style="margin-top:12px">${[['kanit', 'Kanıt satırları'], ['mali', 'Mali tablolar'], ['mizan', 'Mizan'], ['kontrol', 'Yapılan kontroller listesi']].map(([k, a]) => `<label class="ck"><input type="checkbox" id="r-${k}" data-ck="${k}"${r[k] ? ' checked' : ''}>${a}</label>`).join('')}</div>` : ''}
      <div class="indir"><button class="dg" id="pdf">PDF indir</button><button class="dg" id="word">Word indir</button><button class="dg bos" id="csv">Kanıt listesi (CSV)</button></div><p class="gr" id="rdurum" role="status"></p>
      <h3>Müşteriye belge isteme mesajı</h3><textarea class="gir" id="mesaj" rows="11" aria-label="Müşteriye mesaj">${e(Rapor.mesaj(S.sonuc, raporK()) || 'Bu defter için istenecek belge çıkmadı.')}</textarea><button class="dg bos" id="kopya" style="margin-top:10px">Mesajı kopyala</button></div>
      <div class="kagit" id="kagit" tabindex="0" aria-label="Rapor önizlemesi">${onizle()}</div></div></div>`;
  }
  function onizle() {
    const r = Rapor.kur(S.sonuc, raporK());
    let ust = '', ic = '';
    for (const b of r.B) {
      if (b.t === 'kapak') ust = `<div class="kap"><h2>${e(b.x)}</h2><b>${e(b.firma)}</b><span>${e(b.donem)}</span></div><div class="kap2"><b>${e(b.k.musavir || 'Hazırlayan adı')}</b><br>${e(b.k.unvan || '')} ${e(b.k.tarih)}</div>`;
      else if (b.t === 'bant') ust = `<div class="kap" style="padding-block:28px"><b style="font-size:15px">${e(b.ust)}</b><h2 style="font-size:28px;max-width:none;margin:6px 0">${e(b.x)}</h2><span>${e(b.alt)}</span></div>`;
      else if (b.t === 'h1') ic += `<h3>${e(b.x)}</h3>`;
      else if (b.t === 'h2') ic += `<h4>${e(b.x)}</h4>`;
      else if (b.t === 'p') ic += `<p${b.buyuk ? ' style="font-size:1.08em"' : ''}>${e(b.x)}</p>`;
      else if (b.t === 'kucuk') ic += `<p class="gr" style="font-size:13px">${e(b.x)}</p>`;
      else if (b.t === 'rakam') ic += `<div class="sayilar" style="margin:12px 0">${b.l.map(x => `<div><span>${e(x[0])}</span><b>${e(x[1])}</b><span>${e(x[2])}</span></div>`).join('')}</div>`;
      else if (b.t === 'grafik') { const m = Math.max(...b.l.map(x => x[1]), 1); const br = Rapor.birim(b.l), v1 = (x, i) => b.vur ? b.vur.includes(i) : x[1] === m; ic += `<h4>${e(b.bas)}</h4><div class="rgr">${b.l.map((x, i) => `<div><span>${br.yaz(x[1])}</span><i style="height:${Math.max(0, x[1]) / m * 120}px;background:${v1(x, i) ? '#ffd21f' : '#1d49d6'}"></i></div>`).join('')}</div><div class="aylar">${b.l.map(x => `<span>${e(x[0])}</span>`).join('')}</div><p class="gr" style="font-size:12px">${Rapor.grafikAlt(b)}</p>`; }
      else if (b.t === 'cubuk') ic += `<h4>${e(b.bas)}</h4><p class="gr" style="font-size:13px">${e(b.alt)}</p>` + cubuk(b.l);
      else if (b.t === 'tablo') ic += tablo(b).replace(/<button class="bg"[^>]*>([^<]*)<\/button>/g, '$1');
      else if (b.t === 'liste') ic += `<ol style="padding-left:22px">${b.l.map(x => `<li style="margin-bottom:5px">${e(x)}</li>`).join('')}</ol>`;
      else if (b.t === 'madde') ic += `<p style="margin-bottom:12px"><span class="sv" style="color:#c22a1f"></span><b>${e(b.x)}</b><br><span class="gr">${e(b.alt)}</span></p>`;
      else if (b.t === 'h3') ic += `<p style="margin:16px 0 4px"><b>${e(b.x)}</b></p>`;
      else if (b.t === 'mans') ic += `<h3>${e(b.x)}</h3>`;
      else if (b.t === 'bk') ic += `<p class="rbk"><b>${e(b.x)}</b> <span>Bulgu ${b.no}</span></p>`;
      else if (b.t === 'ri' || b.t === 'mini') ic += `<p class="${b.t === 'mini' ? 'rmini' : ''}"><b>${e(b.b)}.</b> <span class="rno">Bulgu ${b.no}</span> ${e(b.x)}</p>${b.son ? `<p class="gr" style="font-size:12px">${e(b.son)}</p>` : ''}`;
      else if (b.t === 'dosya') ic += `<p><b style="color:#1d49d6">${e(b.ad)}.</b> ${e(b.x)}</p>`;
      else if (b.t === 'yap') ic += `<p class="ryap">${e(b.x)}</p>${b.son ? `<p class="gr" style="font-size:12px">${e(b.son)}</p>` : ''}`;
      else if (b.t === 'not') ic += `<p style="color:#1d49d6"><b>${e(b.d)}${b.x ? ':' : ''}</b> ${e(b.x)}</p>`;
      else if (b.t === 'dayanak') ic += `<p class="gr" style="font-size:12px">${e(b.x)}</p>`;
      else if (b.t === 'nokta') ic += `<ul style="padding-left:20px">${b.l.map(x => `<li style="margin-bottom:5px">${e(x)}</li>`).join('')}</ul>`;
      else if (b.t === 'zaman') ic += `<dl class="rzam">${b.l.map(x => `<dt>${e(x[0])}</dt><dd>${e(x[1])}</dd>`).join('')}</dl>`;
      else if (b.t === 'imza') ic += `<p style="text-align:right;margin-top:26px">${e(b.tarih)}<br><b>${e(b.musavir || '')}</b><br>${e(b.unvan || '')}</p>`;
    }
    return ust + `<div class="icerik">${ic}</div>`;
  }

  const yuklenen = {};
  const kutuphane = a => yuklenen[a] ??= new Promise((c, r) => { const g = $('gomulu-' + a), s = document.createElement('script'); if (g) { s.src = URL.createObjectURL(new Blob([g.textContent], { type: 'text/javascript' })); } else s.src = 'lib/' + a + '.js'; s.onload = c; s.onerror = () => { delete yuklenen[a]; r(new Error('Rapor kütüphanesi yüklenemedi.')); }; document.head.append(s); });
  async function kaydet(blob, ad) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = ad; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    return true;
  }
  async function uret(tur) {
    const d = $('rdurum'), dg = $(tur), k = raporK(), ad = (S.firma || 'muavin').replace(/[^\p{L}\d]+/gu, ' ').trim().split(' ').slice(0, 4).join(' ') + (tur === 'csv' ? ' kanıt listesi' : k.tur === 'patron' ? ' durum özeti' : ' inceleme raporu');
    dg.disabled = true; d.textContent = 'Hazırlanıyor…';
    await new Promise(r => setTimeout(r, 30));
    try {
      let b, u;
      if (tur === 'csv') { b = Rapor.csv(S.sonuc, k); u = '.csv'; }
      else if (tur === 'pdf') { await kutuphane('pdfmake'); await kutuphane('pdfyazi'); b = await Rapor.pdf(Rapor.kur(S.sonuc, k)); u = '.pdf'; }
      else { await kutuphane('docx'); b = await Rapor.word(Rapor.kur(S.sonuc, k)); u = '.docx'; }
      d.textContent = await kaydet(b, ad + u) ? `${ad + u} hazır.` : 'İndirme iptal edildi.';
    } catch (h) { d.textContent = h.message; }
    if ($(tur)) $(tur).disabled = false;
  }

  let zam;
  const bildir = m => { $('bildir').textContent = m; $('bildir').hidden = false; clearTimeout(zam); zam = setTimeout(() => { $('bildir').hidden = true; }, 2600); };
  const pencere = (b, ic) => { $('pBas').textContent = b; $('pIc').innerHTML = ic; if (!$('pencere').open) $('pencere').showModal(); $('pencere').scrollTop = 0; };
  async function fisAc(no, t) { const l = await iste('fis', { no, tarih: t }); if (l.length) pencere(`${no} numaralı fiş, ${l[0].tarih}`, tablo({ bas: ['Hesap kodu', 'Hesap adı', 'Açıklama', 'Borç', 'Alacak'], sag: [3, 4], kalin: [l.length], satir: [...l.map(x => [x.kod, x.ad, x.acik, x.borc ? kurus(x.borc) : '', x.alacak ? kurus(x.alacak) : '']), ['Toplam', '', '', kurus(l.reduce((a, x) => a + x.borc, 0)), kurus(l.reduce((a, x) => a + x.alacak, 0))]] })); }
  async function hesapAc(i, bas = 0) {
    const h = await iste('hesap', { i, bas }), t = { bas: ['Tarih', 'Fiş', 'Açıklama', 'Borç', 'Alacak', 'Bakiye'], sag: [3, 4, 5], satir: h.satirlar.map(x => [x.tarih, x.fis, x.acik, x.borc ? kurus(x.borc) : '', x.alacak ? kurus(x.alacak) : '', kurus(Math.abs(x.bakiye)) + (Math.abs(x.bakiye) < 1 ? '' : x.bakiye > 0 ? ' B' : ' A')]) };
    const son = bas + h.satirlar.length;
    pencere(h.kod + ' ' + h.ad, `<p class="gr" style="margin-bottom:10px">${sayi(h.toplam)} hareketten ${sayi(bas + 1)} – ${sayi(son)} arası</p>${tablo(t)}<div class="indir">${bas ? `<button class="dg bos" data-hesap="${i}" data-bas="${bas - 200}">Önceki 200</button>` : ''}${son < h.toplam ? `<button class="dg" data-hesap="${i}" data-bas="${son}">Sonraki 200</button>` : ''}</div>`);
  }
  function ayarAc() {
    const a = S.ayar, y = +S.sonuc.ozet.son.slice(-4), v = Analiz.VARSAYILAN;
    pencere('Ayarlar', `<p>Boş bırakılan alanda varsayılan kullanılır. Hadler her yıl değişir, incelemeden önce kontrol edin.</p><form id="ayarF" class="ayarl">${[
      ['onemlilik', 'Önemlilik sınırı (TL)', `Boşsa net satışın binde 5’i. Bu defterde ${tl(S.sonuc.ozet.onemlilik)}.`, a.onemlilik || ''],
      ['nakitHaddi', 'Nakit ödeme sınırı (TL)', 'Varsayılan 30.000 TL. 30.11.2024 tarihinden beri geçerli.', a.nakitHaddi || ''],
      ['demirbasHaddi', 'Doğrudan gider yazma sınırı (TL)', `Varsayılan 2025 için 9.900, 2026 için 12.000 TL.`, a.demirbasHaddi || ''],
      ['kurumlar', 'Kurumlar vergisi oranı (%)', 'Varsayılan 25.', a.kurumlar || ''],
      ['faiz', 'Ortaklara uygulanacak yıllık faiz (%)', 'Boşsa TCMB avans faizi günlere göre: 17.12.2026’ya kadar 39,75, sonrası 37,75.', a.faiz || ''],
      ['adatKdv', 'Faiz faturasının KDV oranı (%)', 'Varsayılan 20.', a.adatKdv || '']
    ].map(([k, ad, n, x]) => `<div><label for="a-${k}">${ad}</label><small>${n}</small><input class="gir" id="a-${k}" name="${k}" inputmode="decimal" value="${e(String(x).replace('.', ','))}"></div>`).join('')}</form><div class="indir"><button class="dg" id="ayarKaydet">Kaydet ve yeniden incele</button><button class="dg bos" id="ayarSil">Varsayılana dön</button></div>`);
  }
  async function ayarUygula(a) {
    S.ayar = a; yaz('ayar', a);
    if ($('pencere').open) $('pencere').close();
    try { yerlestir(await iste('ayarla', { ayar: { ...a, sektor: S.sektor } }), false); ciz(); bildir('Defter yeniden incelendi'); } catch (h) { bildir(h.message); }
  }

  const GOR = { ozet, bulgular, sor: sorGor, tablolar, rapor: raporGor };
  const gorunum = () => GOR[location.hash.slice(1)] ? location.hash.slice(1) : 'ozet';
  function ciz() {
    if (!S.sonuc) return;
    const g = gorunum();
    $('ekran').innerHTML = GOR[g]();
    document.querySelectorAll('#sekmeler a').forEach(a => a.getAttribute('href') === '#' + g ? (a.setAttribute('aria-current', 'page'), a.parentNode.scrollTo({ left: a.offsetLeft - 60 })) : a.removeAttribute('aria-current'));
  }
  const bulguYenile = id => { const b = S.sonuc.bulgular.find(x => x.id === id); $('b-' + id).outerHTML = bulgu(b); };

  addEventListener('hashchange', () => { ciz(); scrollTo(0, 0); });
  $('sec').onclick = () => $('dosya').click();
  $('dosya').onchange = h => { const f = h.target.files[0]; h.target.value = ''; if (f) baslat(f); };
  $('ornek').onclick = () => baslat(null);
  $('nedirOrnek').onclick = () => baslat(null);
  $('nedirAc').onclick = () => $('nedir').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  $('yeni').onclick = () => { girisAc(); scrollTo(0, 0); };
  $('ayarAc').onclick = ayarAc;
  $('pKapat').onclick = () => $('pencere').close();
  $('pencere').onclick = h => { if (h.target === $('pencere')) $('pencere').close(); };
  addEventListener('dragover', h => { h.preventDefault(); $('birak').classList.add('ust'); });
  addEventListener('dragleave', h => { if (!h.relatedTarget) $('birak').classList.remove('ust'); });
  addEventListener('drop', h => { h.preventDefault(); $('birak').classList.remove('ust'); const f = h.dataTransfer.files[0]; if (f && $('okuma').hidden) baslat(f); });

  document.addEventListener('click', async h => {
    const b = h.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (d.bulgu) { S.acik.add(d.bulgu); S.suz = { sev: 0, grup: '', q: '' }; location.hash = 'bulgular'; setTimeout(() => $('b-' + d.bulgu)?.scrollIntoView(), 60); }
    else if (d.ac) { S.acik.has(d.ac) ? S.acik.delete(d.ac) : S.acik.add(d.ac); bulguYenile(d.ac); document.querySelector(`[data-ac="${d.ac}"]`).focus({ preventScroll: true }); }
    else if (d.sev !== undefined) { S.suz.sev = +d.sev; ciz(); }
    else if (d.karar) { const k = S.karar[d.karar] ||= {}; k.d = k.d === d.d ? '' : d.d; yaz(S.anahtar, S.karar); bulguYenile(d.karar); document.querySelector(`[data-karar="${d.karar}"][data-d="${d.d}"]`).focus({ preventScroll: true }); }
    else if (d.soru) { if (gorunum() !== 'sor') location.hash = 'sor'; sorSor(d.soru); }
    else if (d.tab) { S.tablo = d.tab; ciz(); }
    else if (d.hesap) hesapAc(+d.hesap, +(d.bas || 0));
    else if (d.fis) fisAc(d.fis, d.t);
    else if (d.tur) { S.rapor.tur = d.tur; yaz('rapor', S.rapor); ciz(); }
    else if (d.ip) $('ipucu').textContent = d.ip;
    else if (['pdf', 'word', 'csv'].includes(b.id)) uret(b.id);
    else if (b.id === 'kopya') { try { await navigator.clipboard.writeText($('mesaj').value); bildir('Mesaj kopyalandı'); } catch { $('mesaj').select(); bildir('Metin seçildi, Ctrl+C ile kopyalayın'); } }
    else if (b.id === 'ayarKaydet') { const a = {}; for (const [k, v] of new FormData($('ayarF'))) { const n = Oku.tutarCoz(v) / 100; if (v.trim() && n > 0) a[k] = n; } ayarUygula(a); }
    else if (b.id === 'ayarSil') ayarUygula({});
  });
  document.addEventListener('pointerover', h => { const b = h.target.closest?.('[data-ip]'); if (b && $('ipucu')) $('ipucu').textContent = b.dataset.ip; });
  document.addEventListener('submit', h => { h.preventDefault(); if (h.target.id === 'soruF') sorSor($('soru').value); if (h.target.id === 'ayarF') $('ayarKaydet').click(); });
  document.addEventListener('input', h => {
    const t = h.target;
    if (t.id === 'bq') { S.suz.q = t.value; ciz(); const y = $('bq'); y.focus(); y.setSelectionRange(y.value.length, y.value.length); }
    else if (t.id === 'mq') $('mizan').innerHTML = mizan(t.value);
    else if (t.dataset.not) { (S.karar[t.dataset.not] ||= {}).n = t.value; yaz(S.anahtar, S.karar); }
    else if (t.id?.startsWith('r-') && !t.dataset.ck) { const k = t.id.slice(2); if (k === 'firma') S.firma = t.value; else if (k === 'tarih') S.rTarih = t.value; else { S.rapor[k] = t.value; yaz('rapor', S.rapor); } $('kagit').innerHTML = onizle(); }
  });
  document.addEventListener('change', h => { const t = h.target; if (t.id === 'grup') { S.suz.grup = t.value; ciz(); } else if (t.id === 'sektor') { S.sektor = t.value; if (!S.ornek) { const k = oku('sektor', {}); k[S.sonuc.ozet.firma.ad] = t.value; yaz('sektor', k); } ayarUygula(S.ayar); } else if (t.dataset.ck) { S.rapor[t.dataset.ck] = t.checked; yaz('rapor', S.rapor); $('kagit').innerHTML = onizle(); } });
}
