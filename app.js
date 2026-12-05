// Mesin ujian. Biasanya TIDAK perlu diubah.
// Untuk ganti soal / waktu / warna, buka soal.js

const $ = (id) => document.getElementById(id);
const KUNCI = "ujian-" + PENGATURAN.judul; // tempat simpan progres di HP

let data = null;      // { nama, kelas, urutan, jawaban, selesaiPada, pelanggaran, nomor }
let timer = null;
let sedangUjian = false;
let terakhirLapor = 0;

// ---------- Persiapan halaman ----------
document.documentElement.style.setProperty("--utama", PENGATURAN.warnaUtama);
document.title = PENGATURAN.judul;
$("judul").textContent = PENGATURAN.judul;
$("info-ujian").textContent = SOAL.length + " soal pilihan ganda · " + PENGATURAN.waktuMenit + " menit";
$("aturan-batas").textContent = "Pelanggaran ke-" + PENGATURAN.batasPelanggaran + " = ujian otomatis dikumpulkan.";

function acak(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function simpan() { localStorage.setItem(KUNCI, JSON.stringify(data)); }
function tampil(layar) {
  ["layar-awal", "layar-soal", "layar-hasil"].forEach(id => $(id).classList.toggle("tersembunyi", id !== layar));
}

// ---------- Mulai ----------
$("tombol-mulai").onclick = () => {
  const nama = $("nama").value.trim(), kelas = $("kelas").value.trim();
  if (!nama || !kelas) { $("pesan-awal").textContent = "Isi nama dan kelas dulu."; return; }

  let urutan = SOAL.map((_, i) => i);
  if (PENGATURAN.acakSoal) urutan = acak(urutan);
  data = {
    nama, kelas,
    urutan: urutan.map(i => ({
      soal: i,
      pilihan: PENGATURAN.acakPilihan ? acak(SOAL[i].pilihan.map((_, k) => k)) : SOAL[i].pilihan.map((_, k) => k)
    })),
    jawaban: {},                 // nomor soal asli -> nomor pilihan asli
    selesaiPada: Date.now() + PENGATURAN.waktuMenit * 60000,
    pelanggaran: 0,
    nomor: 0,
    selesai: false
  };
  simpan();
  masukUjian();
};

function masukUjian() {
  sedangUjian = true;
  layarPenuh();
  tampil("layar-soal");
  tampilSoal();
  timer = setInterval(detik, 1000);
  detik();
}

function layarPenuh() {
  const el = document.documentElement;
  if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
}

// ---------- Soal ----------
function tampilSoal() {
  const u = data.urutan[data.nomor];
  const s = SOAL[u.soal];
  $("nomor").textContent = "Soal " + (data.nomor + 1) + "/" + SOAL.length;
  $("teks-soal").textContent = s.tanya;
  const daftar = $("daftar-pilihan");
  daftar.innerHTML = "";
  u.pilihan.forEach((asli, k) => {
    const b = document.createElement("button");
    b.className = "pilihan" + (data.jawaban[u.soal] === asli ? " dipilih" : "");
    b.textContent = String.fromCharCode(65 + k) + ". " + s.pilihan[asli];
    b.onclick = () => { data.jawaban[u.soal] = asli; simpan(); tampilSoal(); };
    daftar.appendChild(b);
  });
  $("tombol-sebelum").disabled = data.nomor === 0;
  $("tombol-sebelum").style.opacity = data.nomor === 0 ? .4 : 1;
  $("tombol-lanjut").textContent = data.nomor === SOAL.length - 1 ? "Soal terakhir" : "Berikutnya ›";

  const kotak = $("kotak-nomor");
  kotak.innerHTML = "";
  data.urutan.forEach((uu, i) => {
    const b = document.createElement("button");
    b.textContent = i + 1;
    if (data.jawaban[uu.soal] !== undefined) b.classList.add("terjawab");
    if (i === data.nomor) b.classList.add("aktif");
    b.onclick = () => { data.nomor = i; simpan(); tampilSoal(); };
    kotak.appendChild(b);
  });
  $("pelanggaran").textContent = "Pelanggaran: " + data.pelanggaran;
}
$("tombol-sebelum").onclick = () => { if (data.nomor > 0) { data.nomor--; simpan(); tampilSoal(); } };
$("tombol-lanjut").onclick = () => { if (data.nomor < SOAL.length - 1) { data.nomor++; simpan(); tampilSoal(); } };
$("tombol-selesai").onclick = () => {
  const kosong = SOAL.length - Object.keys(data.jawaban).length;
  const tanya = kosong > 0 ? "Masih ada " + kosong + " soal belum dijawab. Yakin kumpulkan?" : "Yakin kumpulkan jawaban?";
  sedangUjian = false;            // supaya kotak konfirmasi tidak dihitung pelanggaran
  const ya = confirm(tanya);
  sedangUjian = true;
  if (ya) selesai();
};

// ---------- Waktu ----------
function detik() {
  const sisa = Math.max(0, Math.round((data.selesaiPada - Date.now()) / 1000));
  const m = String(Math.floor(sisa / 60)).padStart(2, "0"), d = String(sisa % 60).padStart(2, "0");
  $("waktu").textContent = m + ":" + d;
  $("waktu").classList.toggle("mepet", sisa <= 60);
  if (sisa === 0) selesai();
}

// ---------- Deteksi keluar tab ----------
function catatPelanggaran() {
  if (!sedangUjian) return;
  const now = Date.now();
  if (now - terakhirLapor < 1500) return; // blur + visibilitychange sering datang berbarengan
  terakhirLapor = now;
  data.pelanggaran++;
  simpan();
  $("pelanggaran").textContent = "Pelanggaran: " + data.pelanggaran;
  if (data.pelanggaran >= PENGATURAN.batasPelanggaran) { selesai(); return; }
  $("teks-peringatan").textContent = "Kamu keluar dari halaman ujian. Pelanggaran ke-" + data.pelanggaran +
    " dari " + PENGATURAN.batasPelanggaran + ". Jika mencapai batas, ujian otomatis dikumpulkan.";
  $("peringatan").classList.remove("tersembunyi");
}
document.addEventListener("visibilitychange", () => { if (document.hidden) catatPelanggaran(); });
window.addEventListener("blur", catatPelanggaran);
$("tombol-kembali").onclick = () => { $("peringatan").classList.add("tersembunyi"); layarPenuh(); };

// cegah klik kanan / tahan lama untuk copy
document.addEventListener("contextmenu", e => e.preventDefault());

// ---------- Selesai ----------
function selesai() {
  sedangUjian = false;
  clearInterval(timer);
  data.selesai = true;
  simpan();
  $("peringatan").classList.add("tersembunyi");
  if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});

  let benar = 0;
  SOAL.forEach((s, i) => { if (data.jawaban[i] === s.jawaban) benar++; });
  const nilai = Math.round(benar / SOAL.length * 100);
  $("hasil-nama").textContent = data.nama + " · " + data.kelas;
  $("nilai").textContent = nilai;
  $("hasil-detail").textContent = "Benar " + benar + " dari " + SOAL.length + " soal";
  $("hasil-pelanggaran").textContent = "Pelanggaran (keluar tab): " + data.pelanggaran;
  tampil("layar-hasil");
}

// ---------- Kalau halaman di-refresh, lanjutkan ujian ----------
// Guru bisa mengulang ujian di HP ini dengan membuka alamat + "?ulang"
if (location.search.includes("ulang")) {
  localStorage.removeItem(KUNCI);
  history.replaceState(null, "", location.pathname);
}
const lama = localStorage.getItem(KUNCI);
if (lama) {
  data = JSON.parse(lama);
  if (data.selesai) selesai();
  else masukUjian();
}
