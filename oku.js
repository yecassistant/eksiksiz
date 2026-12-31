const Oku = (() => {
  const KATLA = { 'İ': 'I', 'I': 'I', 'Î': 'I', 'Ş': 'S', 'Ğ': 'G', 'Ü': 'U', 'Û': 'U', 'Ö': 'O', 'Ç': 'C', 'Â': 'A' };
  const katla = s => String(s).toLocaleUpperCase('tr-TR').replace(/[İIÎŞĞÜÛÖÇÂ]/g, h => KATLA[h]).replace(/\s+/g, ' ').trim();

  class OkumaHatasi extends Error {}

  function xmlCoz(s) {
    if (s.indexOf('&') < 0) return s;
    return s.replace(/&(#x?[0-9a-fA-F]+|amp|lt|gt|quot|apos|nbsp);/g, (m, k) => {
      if (k[0] === '#') return String.fromCodePoint(k[1] === 'x' ? parseInt(k.slice(2), 16) : +k.slice(1));
      return { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }[k];
    });
  }

  async function zipAc(dosya) {
    const boy = dosya.size;
    const kuyruk = new Uint8Array(await dosya.slice(Math.max(0, boy - 66000)).arrayBuffer());
    const kv = new DataView(kuyruk.buffer);
    let e = -1;
    for (let i = kuyruk.length - 22; i >= 0; i--) if (kv.getUint32(i, true) === 0x06054b50) { e = i; break; }
    if (e < 0) throw new OkumaHatasi('Dosyanın sonu eksik. Yarım inmiş ya da bozulmuş olabilir; programdan yeniden dışa aktarın.');
    let adet = kv.getUint16(e + 10, true), dBoy = kv.getUint32(e + 12, true), dYer = kv.getUint32(e + 16, true);
    if (dYer === 0xffffffff || adet === 0xffff) {
      for (let i = e - 20; i >= 0; i--) if (kv.getUint32(i, true) === 0x07064b50) {
        const yer = Number(kv.getBigUint64(i + 8, true));
        const z = new DataView(await dosya.slice(yer, yer + 56).arrayBuffer());
        adet = Number(z.getBigUint64(32, true)); dBoy = Number(z.getBigUint64(40, true)); dYer = Number(z.getBigUint64(48, true));
        break;
      }
    }
    const dizin = new DataView(await dosya.slice(dYer, dYer + dBoy).arrayBuffer());
    const girisler = new Map(), cz = new TextDecoder();
    for (let p = 0, k = 0; k < adet && p + 46 <= dizin.byteLength; k++) {
      if (dizin.getUint32(p, true) !== 0x02014b50) break;
      const yontem = dizin.getUint16(p + 10, true);
      let kucuk = dizin.getUint32(p + 20, true), buyuk = dizin.getUint32(p + 24, true), yer = dizin.getUint32(p + 42, true);
      const aN = dizin.getUint16(p + 28, true), eN = dizin.getUint16(p + 30, true), yN = dizin.getUint16(p + 32, true);
      const ad = cz.decode(new Uint8Array(dizin.buffer, p + 46, aN));
      if (kucuk === 0xffffffff || buyuk === 0xffffffff || yer === 0xffffffff) {
        for (let x = p + 46 + aN, s = x + eN; x + 4 <= s;) {
          const id = dizin.getUint16(x, true), n = dizin.getUint16(x + 2, true);
          if (id === 1) {
            let y = x + 4;
            if (buyuk === 0xffffffff) { buyuk = Number(dizin.getBigUint64(y, true)); y += 8; }
            if (kucuk === 0xffffffff) { kucuk = Number(dizin.getBigUint64(y, true)); y += 8; }
            if (yer === 0xffffffff) yer = Number(dizin.getBigUint64(y, true));
          }
          x += 4 + n;
        }
      }
      girisler.set(ad.replace(/\\/g, '/').replace(/^\//, ''), { yontem, kucuk, buyuk, yer });
      p += 46 + aN + eN + yN;
    }
    const akis = async ad => {
      const g = girisler.get(ad);
      if (!g) return null;
      const bas = new DataView(await dosya.slice(g.yer, g.yer + 30).arrayBuffer());
      const b = g.yer + 30 + bas.getUint16(26, true) + bas.getUint16(28, true);
      const ham = dosya.slice(b, b + g.kucuk).stream();
      return g.yontem === 0 ? ham : ham.pipeThrough(new DecompressionStream('deflate-raw'));
    };
    const metin = async ad => {
      const a = await akis(ad);
      return a ? await new Response(a).text() : null;
    };
    return { girisler, akis, metin };
  }

  function ortakMetinler(x) {
    const cikti = [];
    if (!x) return cikti;
    const on = /<(\w+:)?sst[\s>]/.exec(x.slice(0, 2000))?.[1] || '';
    const ac = '<' + on + 'si', kapa = '</' + on + 'si>', tA = '<' + on + 't', tK = '</' + on + 't>', rA = '<' + on + 'rPh', rK = '</' + on + 'rPh>';
    const sesli = x.includes(rA);
    let p = 0;
    for (;;) {
      const a = x.indexOf(ac, p);
      if (a < 0) break;
      const u = x.indexOf('>', a);
      if (x[u - 1] === '/') { cikti.push(''); p = u + 1; continue; }
      const e = x.indexOf(kapa, u);
      if (e < 0) break;
      cikti.push(sesli ? tMetin(x.slice(u + 1, e).replace(new RegExp(rA + '[\\s\\S]*?' + rK, 'g'), ''), 0, e, tA, tK) : tMetin(x, u + 1, e, tA, tK));
      p = e + kapa.length;
    }
    return cikti;
  }

  function tMetin(x, a, e, tA, tK) {
    let s = '', p = a;
    for (;;) {
      const i = x.indexOf(tA, p);
      if (i < 0 || i >= e) break;
      const c = x.charCodeAt(i + tA.length);
      if (c !== 62 && c !== 32 && c !== 47) { p = i + tA.length; continue; }
      const u = x.indexOf('>', i);
      if (x[u - 1] === '/') { p = u + 1; continue; }
      const k = x.indexOf(tK, u);
      s += x.slice(u + 1, k);
      p = k + tK.length;
    }
    return xmlCoz(s);
  }

  async function sayfaOku(akis, boy, metinler, satir, ilerle) {
    const okuyucu = akis.pipeThrough(new TextDecoderStream()).getReader();
    let t = '', okunan = 0, on = null, son = 0, bitti = false;
    const d = [];
    while (!bitti) {
      let ek = '';
      while (ek.length < 1 << 20) {
        const { done, value } = await okuyucu.read();
        if (done) { bitti = true; break; }
        ek += value;
      }
      okunan += ek.length;
      t += ek;
      if (on === null) {
        const m = /<(\w+:)?worksheet[\s>]/.exec(t);
        if (!m && !bitti) continue;
        on = m?.[1] || '';
      }
      const rA = '<' + on + 'row', rK = '</' + on + 'row>', cA = '<' + on + 'c', cK = '</' + on + 'c>', vA = '<' + on + 'v', vK = '</' + on + 'v>', tA = '<' + on + 't', tK = '</' + on + 't>';
      let p = 0;
      for (;;) {
        const a = t.indexOf(rA, p);
        if (a < 0) { p = Math.max(p, t.length - rA.length); break; }
        const c0 = t.charCodeAt(a + rA.length);
        if (c0 !== 32 && c0 !== 62 && c0 === c0) { p = a + rA.length; continue; }
        const u = t.indexOf('>', a);
        if (u < 0) { p = a; break; }
        const bas = t.slice(a, u), rn = / r="(\d+)"/.exec(bas);
        const no = rn ? +rn[1] : son + 1;
        if (t.charCodeAt(u - 1) === 47) { son = no; p = u + 1; continue; }
        const e = t.indexOf(rK, u);
        if (e < 0) { p = a; break; }
        d.length = 0;
        let q = u + 1, kol = -1;
        for (;;) {
          const i = t.indexOf(cA, q);
          if (i < 0 || i >= e) break;
          const cc = t.charCodeAt(i + cA.length);
          if (cc !== 32 && cc !== 62 && cc !== 47) { q = i + cA.length; continue; }
          const g = t.indexOf('>', i);
          let tur = 'n', r = -1;
          for (let y = i + cA.length; y < g;) {
            if (t.charCodeAt(y) !== 32) { y++; continue; }
            const h = t.charCodeAt(y + 1);
            if (t.charCodeAt(y + 2) === 61 && t.charCodeAt(y + 3) === 34) {
              const s = t.indexOf('"', y + 4);
              if (h === 114) {
                r = 0;
                for (let z = y + 4; z < s; z++) { const k = t.charCodeAt(z); if (k >= 65 && k <= 90) r = r * 26 + k - 64; else break; }
                r--;
              } else if (h === 116) tur = t.slice(y + 4, s);
              y = s + 1;
            } else y++;
          }
          kol = r >= 0 ? r : kol + 1;
          if (t.charCodeAt(g - 1) === 47) { q = g + 1; continue; }
          const k = t.indexOf(cK, g);
          q = k + cK.length;
          if (kol > 60) continue;
          if (tur === 'inlineStr') { d[kol] = tMetin(t, g + 1, k, tA, tK); continue; }
          const v = t.indexOf(vA, g);
          if (v < 0 || v >= k) continue;
          const vu = t.indexOf('>', v);
          if (t.charCodeAt(vu - 1) === 47) continue;
          const ham = t.slice(vu + 1, t.indexOf(vK, vu));
          if (tur === 's') d[kol] = metinler[+ham];
          else if (tur === 'str' || tur === 'd') d[kol] = xmlCoz(ham);
          else if (tur === 'n') { const s = Number(ham); if (s === s) d[kol] = s; }
        }
        satir(no, d);
        son = no;
        p = e + rK.length;
      }
      t = t.slice(p);
      ilerle(Math.min(1, okunan / boy));
    }
    return son;
  }

  function csvOku(metin, satir, ilerle) {
    const ilk = metin.slice(0, 20000);
    let ayrac = ';', enCok = 0;
    for (const a of [';', '\t', '|', ',']) { const n = ilk.split(a).length; if (n > enCok) { enCok = n; ayrac = a; } }
    let no = 1, d = [], b = 0, i = 0;
    const n = metin.length;
    while (i < n) {
      if (metin[i] === '"') {
        let s = '';
        i++;
        for (;;) {
          const k = metin.indexOf('"', i);
          if (k < 0) { s += metin.slice(i); i = n; break; }
          s += metin.slice(i, k);
          if (metin[k + 1] === '"') { s += '"'; i = k + 2; } else { i = k + 1; break; }
        }
        d.push(s);
        b = -1;
      } else {
        b = i;
        while (i < n && metin[i] !== ayrac && metin[i] !== '\n' && metin[i] !== '\r') i++;
        d.push(metin.slice(b, i));
      }
      if (metin[i] === ayrac) { i++; if (i >= n || metin[i] === '\n' || metin[i] === '\r') d.push(''); else continue; }
      if (metin[i] === '\r') i++;
      if (metin[i] === '\n') i++;
      satir(no++, d);
      if (no % 20000 === 0) ilerle(i / n);
      d = [];
    }
    ilerle(1);
  }

  function htmlOku(metin, satir, ilerle) {
    const tr = /<tr[\s>][\s\S]*?(?=<tr[\s>]|<\/table|$)/gi, td = /<t[dh]([^>]*)>([\s\S]*?)<\/t[dh]>/gi;
    let m, no = 1;
    while ((m = tr.exec(metin))) {
      const d = [];
      let h;
      td.lastIndex = 0;
      while ((h = td.exec(m[0]))) {
        d.push(xmlCoz(h[2].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim());
        const c = /colspan\s*=\s*"?(\d+)/i.exec(h[1]);
        for (let k = 1; c && k < +c[1]; k++) d.push('');
      }
      satir(no++, d);
      if (no % 20000 === 0) ilerle(m.index / metin.length);
    }
    ilerle(1);
  }

  const GUN = 86400000;
  const gunNo = (y, a, g) => Date.UTC(y, a - 1, g) / GUN + 25569;
  function tarihCoz(v) {
    if (typeof v === 'number') return v > 20000 && v < 80000 ? Math.floor(v) : 0;
    if (!v) return 0;
    const s = v.trim();
    let m = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4})(?:\s|$)/.exec(s);
    if (m) return +m[2] >= 1 && +m[2] <= 12 && +m[1] >= 1 && +m[1] <= 31 ? gunNo(+m[3], +m[2], +m[1]) : 0;
    m = /^(\d{4})-(\d{2})-(\d{2})(?:[T\s]|$)/.exec(s);
    return m ? gunNo(+m[1], +m[2], +m[3]) : 0;
  }
  function tutarCoz(v) {
    if (typeof v === 'number') return Math.round(v * 100);
    if (v === undefined || v === null) return 0;
    let s = v.replace(/[\s\u00a0₺]|TL|TRY/gi, '');
    if (s === '' || s === '-') return 0;
    let eksi = false;
    if (/^\(.*\)$/.test(s)) { eksi = true; s = s.slice(1, -1); }
    if (s[0] === '-') { eksi = true; s = s.slice(1); } else if (s.endsWith('-')) { eksi = true; s = s.slice(0, -1); }
    if (!/^[\d.,]+$/.test(s)) return NaN;
    const vi = s.lastIndexOf(','), ni = s.lastIndexOf('.');
    if (vi >= 0 && ni >= 0) s = vi > ni ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
    else if (vi >= 0) s = s.indexOf(',') !== vi ? s.replace(/,/g, '') : s.replace(',', '.');
    else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    const n = Number(s);
    return n === n ? Math.round(n * 100) * (eksi ? -1 : 1) : NaN;
  }

  const BASLIK = {
    tarih: ['TARIH', 'FIS TARIHI', 'KAYIT TARIHI', 'ISLEM TARIHI', 'YEVMIYE TARIHI', 'YEV TARIHI', 'TARIHI'],
    tip: ['TIP', 'FIS TIPI', 'FIS TURU', 'TUR', 'TURU', 'FIS TUR'],
    fis: ['FIS NO', 'FIS NUMARASI', 'YEVMIYE NO', 'YEV NO', 'YEVMIYE MADDE NO', 'MADDE NO', 'FIS', 'YEVMIYE', 'FISNO'],
    belge: ['BELGE NO', 'EVRAK NO', 'FATURA NO', 'BELGE NUMARASI', 'BELGENO', 'EVRAK NUMARASI'],
    acik: ['ACIKLAMA', 'ACIKLAMASI', 'DETAY ACIKLAMA', 'SATIR ACIKLAMASI', 'IZAHAT', 'FIS ACIKLAMASI', 'ACIKLAMALAR'],
    borc: ['BORC', 'BORC TUTARI', 'BORC TL', 'BORC TUTAR', 'BORC YEREL', 'BORC MIKTARI'],
    alacak: ['ALACAK', 'ALACAK TUTARI', 'ALACAK TL', 'ALACAK TUTAR', 'ALACAK YEREL'],
    tutar: ['TUTAR', 'TUTAR TL', 'TUTARI'],
    ba: ['B A', 'BA', 'BORC ALACAK'],
    kod: ['HESAP KODU', 'HESAP NO', 'HESAP KOD', 'HESAPKODU', 'KOD', 'HESAP NUMARASI', 'HESAP'],
    ad: ['HESAP ADI', 'HESAP ISMI', 'HESAP TANIMI', 'HESAPADI', 'HESAP ACIKLAMASI', 'HESAP UNVANI']
  };
  const TERS = new Map(Object.entries(BASLIK).flatMap(([k, l]) => l.map(x => [x, k])));
  const KOD = [/^(\d{3}(?:[.\-\/][0-9A-Za-zÇĞİÖŞÜçğıöşü_]+)+)(?:\s+[-–:]?\s*(.*))?$/, /^(\d{3}(?:\s\d{2,})+)(?:\s+[-–:]?\s*(.*))?$/, /^(\d{3})(?:\s+[-–:]?\s*(.*))?$/];
  function kodCoz(s) {
    for (const r of KOD) { const m = r.exec(s); if (m) return { kod: m[1].replace(/[\s\-\/]/g, '.'), ad: (m[2] || '').trim() }; }
    return null;
  }

  class Yorumcu {
    constructor() {
      this.k = null; this.hesaplar = []; this.hIdx = new Map(); this.h = -1; this.ust = [];
      this.kap = 1 << 16; this.n = 0;
      this.hesap = new Int32Array(this.kap); this.tarih = new Int32Array(this.kap); this.satirNo = new Int32Array(this.kap);
      this.borc = new Float64Array(this.kap); this.alacak = new Float64Array(this.kap); this.tip = new Uint16Array(this.kap);
      this.fis = []; this.acik = []; this.tipler = ['']; this.tipIdx = new Map([['', 0]]);
      this.kontrol = new Map(); this.okunamayan = []; this.okunamayanSayi = 0; this.devirler = []; this.kopuk = 0; this.baslikSatiri = 0;
    }
    buyut() {
      this.kap *= 2;
      for (const a of ['hesap', 'tarih', 'satirNo', 'borc', 'alacak', 'tip']) { const y = new this[a].constructor(this.kap); y.set(this[a]); this[a] = y; }
    }
    hesapAc(kod, ad) {
      let i = this.hIdx.get(kod);
      if (i === undefined) { i = this.hesaplar.length; this.hesaplar.push({ kod, ad: ad || '' }); this.hIdx.set(kod, i); }
      else if (ad && !this.hesaplar[i].ad) this.hesaplar[i].ad = ad;
      return i;
    }
    ekle(no, h, t, tip, fis, acik, b, a) {
      if (this.n === this.kap) this.buyut();
      const i = this.n++;
      this.hesap[i] = h; this.tarih[i] = t; this.satirNo[i] = no; this.borc[i] = b; this.alacak[i] = a;
      let ti = this.tipIdx.get(tip);
      if (ti === undefined) { ti = this.tipler.length; this.tipler.push(tip); this.tipIdx.set(tip, ti); }
      this.tip[i] = ti; this.fis.push(fis); this.acik.push(acik);
      return i;
    }
    sorun(no, neden, d) {
      this.okunamayanSayi++;
      if (this.okunamayan.length < 200) this.okunamayan.push({ no, neden, icerik: d.filter(x => x !== undefined && String(x).trim() !== '').join(' | ').slice(0, 160) });
    }
    baslik(d) {
      const k = {};
      let s = 0;
      for (let i = 0; i < d.length; i++) {
        if (typeof d[i] !== 'string') continue;
        const ad = TERS.get(katla(d[i]).replace(/[^A-Z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim());
        if (ad && k[ad] === undefined) { k[ad] = i; s++; }
      }
      const para = (k.borc !== undefined && k.alacak !== undefined) || (k.tutar !== undefined && k.ba !== undefined);
      return s >= 4 && k.tarih !== undefined && para ? k : null;
    }
    satir(no, d) {
      const yz = i => { const v = d[i]; return v === undefined ? '' : typeof v === 'string' ? v.trim() : String(v); };
      let k = this.k;
      if (k) {
        const t = tarihCoz(d[k.tarih]);
        if (t) {
          let h = this.h;
          if (k.kod !== undefined) {
            const c = kodCoz(yz(k.kod));
            h = c ? this.hesapAc(c.kod, k.ad !== undefined ? yz(k.ad) : c.ad) : -1;
          }
          let b, a;
          if (k.borc !== undefined) { b = tutarCoz(d[k.borc]); a = tutarCoz(d[k.alacak]); }
          else { const u = tutarCoz(d[k.tutar]), x = katla(yz(k.ba))[0]; b = x === 'B' ? u : 0; a = x === 'A' ? u : 0; if (x !== 'B' && x !== 'A') b = NaN; }
          if (h < 0) return this.sorun(no, 'Hesap kodu bulunamadı', d);
          if (b !== b || a !== a) return this.sorun(no, 'Tutar okunamadı', d);
          let acik = k.acik !== undefined ? yz(k.acik) : '';
          if (k.belge !== undefined && yz(k.belge) && !acik.includes(yz(k.belge))) acik = yz(k.belge) + ' ' + acik;
          this.ekle(no, h, t, k.tip !== undefined ? yz(k.tip) : '', k.fis !== undefined ? yz(k.fis) : '', acik, b, a);
          return;
        }
      }
      let ilk = -1, dolu = 0;
      for (let i = 0; i < d.length; i++) if (d[i] !== undefined && (typeof d[i] === 'number' || d[i].trim() !== '')) { if (ilk < 0) ilk = i; dolu++; }
      if (ilk < 0) return;
      if (dolu >= 4) {
        const b = this.baslik(d);
        if (b) { this.k = b; if (!this.baslikSatiri) this.baslikSatiri = no; return; }
      }
      const s = yz(ilk);
      let c = kodCoz(s);
      if (!c) { const m = /^HESAP\s*(?:KODU|NO)?\s*[:\-]?\s*(\d{3}.*)$/i.exec(s); if (m) c = kodCoz(m[1]); }
      const u = katla(s);
      const pB = k && k.borc !== undefined ? tutarCoz(d[k.borc]) : 0, pA = k && k.alacak !== undefined ? tutarCoz(d[k.alacak]) : 0;
      const para = (pB === pB && pB) || (pA === pA && pA);
      if (c && !(k && k.kod !== undefined)) {
        if (!c.ad) for (let i = ilk + 1; i < d.length; i++) if (typeof d[i] === 'string' && d[i].trim() && !/^(TL|TRY|USD|EUR)$/.test(d[i].trim())) { c.ad = d[i].trim(); break; }
        this.h = this.hesapAc(c.kod, c.ad);
        return;
      }
      if (!k) { if (this.ust.length < 40) this.ust.push(d.filter(x => x !== undefined && String(x).trim()).map(x => String(x).trim())); return; }
      const ac = k.acik !== undefined ? katla(yz(k.acik)) : '';
      const etiket = u + ' ' + ac;
      if (/NAKLI YEKUN HARIC|SAYFA TOPLAM/.test(etiket)) return;
      if (/NAKLI YEKUN|^DEVIR|DEVREDEN BAKIYE|ONCEKI DONEM/.test(ac) || /^(NAKLI YEKUN|DEVIR|DEVREDEN)/.test(u)) {
        if (para && this.h >= 0) { const i = this.ekle(no, this.h, 0, 'Devir', 'DEVİR', 'Nakli yekün', pB || 0, pA || 0); this.devirler.push(i); }
        return;
      }
      if (/TOPLAM/.test(etiket)) {
        if (this.h >= 0 && k.borc !== undefined && pB === pB && pA === pA && (d[k.borc] !== undefined || d[k.alacak] !== undefined)) this.kontrol.set(this.h, { borc: pB, alacak: pA, no });
        return;
      }
      if (para) this.sorun(no, 'Tarihi olmayan tutarlı satır', d);
    }
    bitir() {
      const n = this.n;
      if (!this.k) throw new OkumaHatasi('Dosyada muavin başlığı bulunamadı. TARİH, FİŞ NO, AÇIKLAMA, BORÇ ve ALACAK sütunları olan muavin defteri dökümünü yükleyin.');
      if (!n) throw new OkumaHatasi('Başlık bulundu ama altında tarihli kayıt yok. Döküm boş alınmış olabilir.');
      let ilk = 1e9;
      for (let i = 0; i < n; i++) if (this.tarih[i] && this.tarih[i] < ilk) ilk = this.tarih[i];
      for (const i of this.devirler) this.tarih[i] = ilk;
      const kes = a => a.slice(0, n);
      return {
        n, hesaplar: this.hesaplar, hesap: kes(this.hesap), tarih: kes(this.tarih), satirNo: kes(this.satirNo), borc: kes(this.borc), alacak: kes(this.alacak),
        tip: kes(this.tip), tipler: this.tipler, fis: this.fis, acik: this.acik, ust: this.ust, kontrol: this.kontrol,
        okunamayan: this.okunamayan, okunamayanSayi: this.okunamayanSayi, devir: this.devirler.length, duz: this.k.kod !== undefined
      };
    }
  }

  async function dosya(f, ilerle = () => {}) {
    const bas = new Uint8Array(await f.slice(0, 8).arrayBuffer());
    const y = new Yorumcu();
    let sayac = 0;
    const satir = (no, d) => { y.satir(no, d); sayac = no; };
    const bildir = o => ilerle({ oran: o, satir: y.n });
    if (bas[0] === 0x50 && bas[1] === 0x4b) {
      if (typeof DecompressionStream === 'undefined') throw new OkumaHatasi('Tarayıcınız çok eski. Chrome, Edge ya da Firefox güncel sürümüyle açın.');
      const z = await zipAc(f);
      const wb = await z.metin('xl/workbook.xml');
      if (!wb) throw new OkumaHatasi('Bu dosya bir Excel çalışma kitabı değil.');
      ilerle({ oran: 0, satir: 0, asama: 'metin' });
      const rel = await z.metin('xl/_rels/workbook.xml.rels') || '';
      const yol = new Map();
      for (const m of rel.matchAll(/<(?:\w+:)?Relationship\s[^>]*>/g)) {
        const id = /Id="([^"]+)"/.exec(m[0])?.[1], h = /Target="([^"]+)"/.exec(m[0])?.[1];
        if (id && h) yol.set(id, h.startsWith('/') ? h.slice(1) : 'xl/' + h);
      }
      const sst = [...z.girisler.keys()].find(a => /sharedStrings\.xml$/i.test(a));
      const metinler = sst ? ortakMetinler(await z.metin(sst)) : [];
      let sayfalar = [...wb.matchAll(/<(?:\w+:)?sheet\s[^>]*>/g)].map(m => yol.get(/r:id="([^"]+)"/.exec(m[0])?.[1])).filter(a => a && z.girisler.has(a) && /worksheets\//.test(a));
      if (!sayfalar.length) sayfalar = [...z.girisler.keys()].filter(a => /worksheets\/[^/]+\.xml$/.test(a));
      const toplam = sayfalar.reduce((t, a) => t + z.girisler.get(a).buyuk, 0);
      let once = 0;
      for (const a of sayfalar) {
        const g = z.girisler.get(a), pay = g.buyuk / toplam;
        await sayfaOku(await z.akis(a), g.buyuk, metinler, satir, o => bildir(once + o * pay));
        once += pay;
      }
    } else if (bas[0] === 0xd0 && bas[1] === 0xcf) {
      throw new OkumaHatasi('Bu dosya eski Excel biçiminde (.xls) ya da parolalı. Excel’de açın, parola varsa kaldırın, Farklı Kaydet ile “Excel Çalışma Kitabı (.xlsx)” seçip onu yükleyin.');
    } else {
      const ham = await f.arrayBuffer();
      let m;
      try { m = new TextDecoder('utf-8', { fatal: true }).decode(ham); } catch { m = new TextDecoder('windows-1254').decode(ham); }
      m = m.replace(/^\ufeff/, '');
      if (/<table[\s>]/i.test(m.slice(0, 50000))) htmlOku(m, satir, bildir); else csvOku(m, satir, bildir);
    }
    const v = y.bitir();
    v.sonSatir = sayac;
    return v;
  }

  return { dosya, katla, OkumaHatasi, tarihCoz, tutarCoz, kodCoz, Yorumcu, gunNo };
})();
if (typeof globalThis !== 'undefined') globalThis.Oku = Oku;
