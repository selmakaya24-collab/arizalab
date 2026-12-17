// ------------------------------------------------- B9: tek kapı (tekrar denemeli)
async function istekGonder(yontem, yol, veri) {
  const adres = await adresYap(yol);
  const secenek = { method: yontem, headers: { "Content-Type": "application/json" } };
  if (veri !== undefined) secenek.body = JSON.stringify(veri);

  let sonHata = "";
  for (let deneme = 1; deneme <= AYAR.DENEME_SAYISI; deneme++) {
    const iptal = new AbortController();
    const saat = setTimeout(() => iptal.abort(), AYAR.ZAMAN_ASIMI_MS);
    try {
      const cevap = await fetch(adres, { ...secenek, signal: iptal.signal });
      const metin = await cevap.text();
      if (cevap.ok) return metin ? JSON.parse(metin) : null;
      if (cevap.status >= 400 && cevap.status < 500) {
        if (cevap.status === 401) localStorage.removeItem("jeton");
        throw new BulutHatasi(`HTTP ${cevap.status}: ${metin}`, cevap.status);
      }
      sonHata = `HTTP ${cevap.status}`;
    } catch (e) {
      if (e instanceof BulutHatasi) throw e;
      sonHata = e.name === "AbortError" ? "zaman aşımı" : "ağ hatası (" + e.message + ")";
    } finally {
      clearTimeout(saat);
    }
    console.warn(`${yontem} ${yol}: deneme ${deneme}/${AYAR.DENEME_SAYISI} başarısız — ${sonHata}`);
    if (deneme < AYAR.DENEME_SAYISI) await bekle(AYAR.BEKLEME_MS * 2 ** (deneme - 1));
  }
  throw new BulutaUlasilamadi(`${AYAR.DENEME_SAYISI} denemede de cevap alınamadı: ${sonHata}`);
}
