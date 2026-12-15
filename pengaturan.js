// Pengaturan perangkat (tema, ukuran teks, mutu foto, dll). Disimpan di perangkat ini saja.
// shortcut: belum ikut akun di server; saat GAS hidup, pindahkan ke profil pengguna agar ikut ke perangkat lain.
const K = 'ceklap.set';
export const DEF = { tema: 'auto', teks: 'sedang', kualitas: 'standar', capWaktu: true, capLogo: false, galeri: false, wifi: false };
export const pengaturan = {
  ambil() { try { return { ...DEF, ...JSON.parse(localStorage.getItem(K) || '{}') }; } catch { return { ...DEF }; } },
  ubah(k, v) { localStorage.setItem(K, JSON.stringify({ ...this.ambil(), [k]: v })); terapkan(); },
};
export function terapkan() {
  const s = pengaturan.ambil(); const r = document.documentElement;
  if (s.tema === 'auto') r.removeAttribute('data-tema'); else r.setAttribute('data-tema', s.tema);
  r.dataset.teks = s.teks;
}
export const gelapSekarang = () => { const t = pengaturan.ambil().tema; return t === 'gelap' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches); };
terapkan();
