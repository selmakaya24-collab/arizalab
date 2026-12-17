// ag.js — AĞ KATMANI

class BulutHatasi extends Error {
  constructor(mesaj, kod) {
    super(mesaj);
    this.name = "BulutHatasi";
    this.kod = kod;
  }
}

class BulutaUlasilamadi extends BulutHatasi {
  constructor(mesaj) {
    super(mesaj, null);
    this.name = "BulutaUlasilamadi";
  }
}

function bekle(ms) {
  return new Promise(coz => setTimeout(coz, ms));
}

// B1: Adres üretimi
async function adresYap(yol) {
  return `${AYAR.DB_URL}/${yol}.json`;
}

// B9: Tekrar deneme mekanizması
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

// B10: PUT ile arıza bildirme
async function arizaBildir(lab, cihaz, aciklama) {
  const kimlik = "ariza-" + crypto.randomUUID().replaceAll("-", "").slice(0, 12);
  const kayit = { lab, cihaz, aciklama, durum: "acik", zaman: new Date().toISOString() };
  await istekGonder("PUT", `${AYAR.DUGUM}/${kimlik}`, kayit);
  return kimlik;
}

// B3: Arızaları listeleme
async function arizalariListele() {
  return (await istekGonder("GET", AYAR.DUGUM)) || {};
}

// B4: Durum güncelleme
async function durumGuncelle(kimlik, durum) {
  return istekGonder("PATCH", `${AYAR.DUGUM}/${kimlik}`, { durum });
}

// B5: Arıza silme
async function arizaSil(kimlik) {
  await istekGonder("DELETE", `${AYAR.DUGUM}/${kimlik}`);
}
