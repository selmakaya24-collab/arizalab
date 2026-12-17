async function arizaBildir(lab, cihaz, aciklama) {
  const kayit = { lab, cihaz, aciklama, durum: "acik", zaman: new Date().toISOString() };
  const cevap = await istekGonder("POST", AYAR.DUGUM, kayit);
  return cevap.name;
}
