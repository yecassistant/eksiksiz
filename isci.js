{
  let durum = null, veri = null, ayar = {};
  const hazir = () => { durum = Analiz.calistir(veri, ayar); return durum.sonuc; };
  const isler = {
    async dosya({ dosya, ayar: a }) {
      ayar = a || {};
      let son = 0;
      durum = null;
      veri = await Oku.dosya(dosya, x => { const t = performance.now(); if (t - son > 60 || x.oran === 1) { son = t; postMessage({ ilerleme: x }); } });
      postMessage({ ilerleme: { oran: 1, satir: veri.n, asama: 'analiz' } });
      return hazir();
    },
    ornek({ ayar: a }) { ayar = a || {}; postMessage({ ilerleme: { oran: 0.3, satir: 0 } }); veri = Ornek.defter(1); postMessage({ ilerleme: { oran: 1, satir: veri.n, asama: 'analiz' } }); return hazir(); },
    ayarla({ ayar: a }) { ayar = a || {}; return hazir(); },
    sor({ soru }) { return Sor.sor(soru, durum.c, durum.sonuc); },
    hesap({ i, bas = 0 }) {
      const c = durum.c, s = c.satirlar(i), son = Math.min(s.length, bas + 200), l = [];
      let b = 0;
      for (let k = 0; k < son; k++) { b += c.borc[s[k]] - c.alacak[s[k]]; if (k >= bas) l.push({ ...Analiz.satirVer(c, s[k]), bakiye: b }); }
      return { kod: c.H[i].kod, ad: c.H[i].ad, toplam: s.length, satirlar: l };
    },
    fis({ no, tarih }) { const c = durum.c, f = c.F.findIndex(k => k.no === no && (!tarih || Analiz.tarih(k.tarih) === tarih)); return f < 0 ? [] : [...c.fisSatir(f)].map(i => Analiz.satirVer(c, i)); }
  };
  onmessage = async e => {
    const { id, is, ...v } = e.data;
    try { postMessage({ id, sonuc: await isler[is](v) }); }
    catch (h) { postMessage({ id, hata: h instanceof Oku.OkumaHatasi ? h.message : 'Beklenmeyen bir sorun çıktı: ' + (h && h.message || h) }); }
  };
}
