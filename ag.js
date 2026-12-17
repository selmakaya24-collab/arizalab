async function arizaBildir(lab, cihaz, aciklama) {
  const kayit = { lab, cihaz, aciklama, durum: "acik", zaman: new Date().toISOString() };
  const cevap = await istekGonder("POST", AYAR.DUGUM, kayit);
  return cevap.name;
}

async function arizalariListele() {
  return (await istekGonder("GET", AYAR.DUGUM)) || {};
}

async function durumGuncelle(kimlik, durum) {
  return istekGonder("PATCH", `${AYAR.DUGUM}/${kimlik}`, { durum });
}

async function arizaSil(kimlik) {
  await istekGonder("DELETE", `${AYAR.DUGUM}/${kimlik}`);
}
