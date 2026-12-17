async function arizaBildir(lab, cihaz, aciklama) {
  const kimlik = "ariza-" + crypto.randomUUID().replaceAll("-", "").slice(0, 12);
  const kayit = { lab, cihaz, aciklama, durum: "acik", zaman: new Date().toISOString() };
  await istekGonder("PUT", `${AYAR.DUGUM}/${kimlik}`, kayit);
  return kimlik;
}
