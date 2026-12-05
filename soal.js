// =====================================================
//  FILE INI YANG DIUBAH UNTUK GANTI SOAL & PENGATURAN
// =====================================================

const PENGATURAN = {
  judul: "Ujian Harian IPA Kelas 7",
  waktuMenit: 10,          // lama ujian (menit)
  batasPelanggaran: 3,     // keluar tab sebanyak ini = ujian otomatis selesai
  acakSoal: true,          // true = urutan soal diacak
  acakPilihan: true,       // true = urutan pilihan jawaban diacak
  warnaUtama: "#1e6fd9"    // warna tombol & judul
};

// Cara menulis soal:
//   tanya   : teks pertanyaan
//   pilihan : daftar jawaban (boleh 2 sampai 5)
//   jawaban : nomor pilihan yang benar, mulai dari 0
//             (0 = pilihan pertama, 1 = kedua, dst.)

const SOAL = [
  {
    tanya: "Planet terdekat dengan Matahari adalah...",
    pilihan: ["Venus", "Merkurius", "Bumi", "Mars"],
    jawaban: 1
  },
  {
    tanya: "Air mendidih pada suhu ... °C (di permukaan laut).",
    pilihan: ["50", "80", "100", "120"],
    jawaban: 2
  },
  {
    tanya: "Bagian tumbuhan yang berfungsi untuk fotosintesis adalah...",
    pilihan: ["Akar", "Batang", "Daun", "Bunga"],
    jawaban: 2
  },
  {
    tanya: "Satuan massa dalam Sistem Internasional (SI) adalah...",
    pilihan: ["Gram", "Kilogram", "Ons", "Ton"],
    jawaban: 1
  },
  {
    tanya: "Perubahan wujud dari cair menjadi gas disebut...",
    pilihan: ["Membeku", "Mencair", "Menguap", "Mengembun"],
    jawaban: 2
  }
];
