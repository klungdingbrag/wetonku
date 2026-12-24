// WetonKu — Calculators: Perjodohan (custom weights), Cari Jodoh Terbaik, Bio Rhythm, Jarak/Jangka Hari, Naegele, Petung Durjana

import { dateToDayNum, dayNumToDate, getWetonInfo, mod } from './calendar-core.js';
import {
  PETUNG_MOD8,
  PETUNG_MOD5,
  PETUNG_MOD4,
  PETUNG_MOD7,
  KOMPAT_PASARAN,
  DURJANA_ARAH,
  DURJANA_WAKTU,
} from './primbon-data.js';

export const DEFAULT_BOBOT = {
  mod8: 35,     // Pegat..Pesthi (paling populer)
  mod5: 20,     // Sri..Pati
  mod4: 15,     // Gento..Sri
  mod7: 15,     // Pancasuda (Wasesa Segara..Lebu Katiup Angin)
  pasaran: 15,  // Harmoni pasangan pasaran
};

export function getPasaranScore(p1, p2) {
  return KOMPAT_PASARAN[`${p1}-${p2}`] ?? KOMPAT_PASARAN[`${p2}-${p1}`] ?? 75;
}

export function hitungPerjodohan(w1, w2, bobot = DEFAULT_BOBOT) {
  const totalNeptu = w1.neptu + w2.neptu;
  const m8 = PETUNG_MOD8[mod(totalNeptu, 8)];
  const m5 = PETUNG_MOD5[mod(totalNeptu, 5)];
  const m4 = PETUNG_MOD4[mod(totalNeptu, 4)];
  const m7 = PETUNG_MOD7[mod(totalNeptu, 7)];
  const pasScore = getPasaranScore(w1.pasaran.nama, w2.pasaran.nama);

  const wSum = (bobot.mod8 + bobot.mod5 + bobot.mod4 + bobot.mod7 + bobot.pasaran) || 1;
  const skorAkhir = Math.round(
    (m8.skor * bobot.mod8 +
     m5.skor * bobot.mod5 +
     m4.skor * bobot.mod4 +
     m7.skor * bobot.mod7 +
     pasScore * bobot.pasaran) / wSum
  );

  let kategori = 'Perlu Kompromi Ekstra';
  let kelas = 'warn';
  if (skorAkhir >= 85) { kategori = 'Sangat Serasi'; kelas = 'good'; }
  else if (skorAkhir >= 72) { kategori = 'Serasi & Harmonis'; kelas = 'good'; }
  else if (skorAkhir >= 60) { kategori = 'Cukup Serasi'; kelas = 'mid'; }

  return {
    totalNeptu,
    skorAkhir,
    kategori,
    kelas,
    metode: [
      { id: 'mod8', label: 'Petung 8 (Pegat–Pesthi)', hasil: m8.nama, sisa: mod(totalNeptu, 8), skor: m8.skor, warna: m8.warna, arti: m8.arti, bobot: bobot.mod8 },
      { id: 'mod5', label: 'Petung 5 (Sri–Pati)', hasil: m5.nama, sisa: mod(totalNeptu, 5), skor: m5.skor, warna: m5.warna, arti: m5.arti, bobot: bobot.mod5 },
      { id: 'mod4', label: 'Petung 4 (Gento–Sri)', hasil: m4.nama, sisa: mod(totalNeptu, 4), skor: m4.skor, warna: m4.warna, arti: m4.arti, bobot: bobot.mod4 },
      { id: 'mod7', label: 'Petung 7 (Pancasuda)', hasil: m7.nama, sisa: mod(totalNeptu, 7), skor: m7.skor, warna: m7.warna, arti: m7.arti, bobot: bobot.mod7 },
      { id: 'pasaran', label: 'Harmoni Pasaran', hasil: `${w1.pasaran.nama} & ${w2.pasaran.nama}`, sisa: '-', skor: pasScore, warna: pasScore >= 82 ? 'good' : pasScore >= 70 ? 'mid' : 'warn', arti: `Perpaduan karakter elemen ${w1.pasaran.elemen} (${w1.pasaran.nama}) dan ${w2.pasaran.elemen} (${w2.pasaran.nama}).`, bobot: bobot.pasaran },
    ],
  };
}

// Cari kelahiran jodoh terbaik berdasarkan rentang tahun
export function cariJodohTerbaik(wSelf, startYear, endYear, minScore = 85, bobot = DEFAULT_BOBOT, limit = 60) {
  const results = [];
  const sy = Math.min(startYear, endYear);
  const ey = Math.max(startYear, endYear);
  const safeEnd = Math.min(ey, sy + 15); // Batasi 15 tahun agar responsif
  const startDN = dateToDayNum(sy, 1, 1);
  const endDN = dateToDayNum(safeEnd, 12, 31);

  for (let dn = startDN; dn <= endDN; dn++) {
    const dt = dayNumToDate(dn);
    const wCand = getWetonInfo(dt.year, dt.month, dt.day);
    const res = hitungPerjodohan(wSelf, wCand, bobot);
    if (res.skorAkhir >= minScore) {
      results.push({
        tanggal: wCand,
        skor: res.skorAkhir,
        mod8: res.metode[0].hasil,
        mod5: res.metode[1].hasil,
        totalNeptu: res.totalNeptu,
      });
    }
  }
  results.sort((a, b) => b.skor - a.skor || a.tanggal.dayNum - b.tanggal.dayNum);
  return { totalMatch: results.length, truncatedYear: ey > safeEnd ? safeEnd : null, items: results.slice(0, limit) };
}

// Bio Rhythm (Fisik 23, Emosi 28, Intelektual 33, Intuisi 38)
export const BIO_CYCLES = [
  { key: 'fisik',     label: 'Fisik',       period: 23, color: '#e06c65', desc: 'Stamina, energi tubuh, kekuatan, dan daya tahan.' },
  { key: 'emosi',     label: 'Emosi',       period: 28, color: '#58c4a6', desc: 'Suasana hati, empati, kreativitas, dan relasi.' },
  { key: 'intelek',   label: 'Intelektual', period: 33, color: '#64a5f6', desc: 'Fokus, logika, daya ingat, dan pemecahan masalah.' },
  { key: 'intuisi',   label: 'Intuisi',     period: 38, color: '#e2b857', desc: 'Kepekaan batin, insting, dan persepsi spontan.' },
];

export function hitungBioRhythm(birthDate, targetDate) {
  const bDN = dateToDayNum(birthDate.year, birthDate.month, birthDate.day);
  const tDN = dateToDayNum(targetDate.year, targetDate.month, targetDate.day);
  const daysLived = tDN - bDN;

  const nilaiAt = (offsetDays, period) => Math.sin((2 * Math.PI * (daysLived + offsetDays)) / period) * 100;

  const cycles = BIO_CYCLES.map(c => {
    const val = nilaiAt(0, c.period);
    const tomorrow = nilaiAt(1, c.period);
    const trend = tomorrow >= val ? 'naik' : 'turun';
    let fase = 'Stabil';
    if (Math.abs(val) < 12) fase = 'Hari Kritis (Transisi)';
    else if (val >= 70) fase = 'Puncak Tinggi';
    else if (val <= -70) fase = 'Fase Pemulihan';
    else if (val > 0) fase = trend === 'naik' ? 'Menguat' : 'Melandai Positif';
    else fase = trend === 'naik' ? 'Bangkit' : 'Menurun';

    return {
      ...c,
      nilai: Math.round(val),
      raw: val,
      trend,
      fase,
    };
  });

  // Series -15..+15 hari
  const series = [];
  for (let o = -15; o <= 15; o++) {
    const d = dayNumToDate(tDN + o);
    const pt = { offset: o, date: d };
    for (const c of BIO_CYCLES) {
      pt[c.key] = nilaiAt(o, c.period);
    }
    series.push(pt);
  }

  return { daysLived, cycles, series };
}

// Jarak Hari
export function hitungJarakHari(d1, d2) {
  const n1 = dateToDayNum(d1.year, d1.month, d1.day);
  const n2 = dateToDayNum(d2.year, d2.month, d2.day);
  const diff = n2 - n1;
  const abs = Math.abs(diff);
  const weeks = Math.floor(abs / 7);
  const remDays = abs % 7;
  const approxYears = (abs / 365.2425).toFixed(2);
  const approxMonths = (abs / 30.4375).toFixed(1);
  return {
    diff,
    abs,
    weeks,
    remDays,
    approxYears,
    approxMonths,
    w1: getWetonInfo(d1.year, d1.month, d1.day),
    w2: getWetonInfo(d2.year, d2.month, d2.day),
  };
}

// Jangka Hari (tambah/kurang hari)
export function hitungJangkaHari(baseDate, offsetDays) {
  const n = dateToDayNum(baseDate.year, baseDate.month, baseDate.day) + offsetDays;
  const target = dayNumToDate(n);
  return {
    base: getWetonInfo(baseDate.year, baseDate.month, baseDate.day),
    target: getWetonInfo(target.year, target.month, target.day),
    offsetDays,
  };
}

// Estimasi Persalinan (Hukum Naegele + koreksi siklus haid)
export function hitungPersalinan(hphtDate, siklus = 28) {
  const hphtDN = dateToDayNum(hphtDate.year, hphtDate.month, hphtDate.day);
  // Naegele standar: 280 hari untuk siklus 28 hari, disesuaikan selisih siklus
  const koreksi = siklus - 28;
  const hplDN = hphtDN + 280 + koreksi;
  const hpl = dayNumToDate(hplDN);
  const now = new Date();
  const todayDN = dateToDayNum(now.getFullYear(), now.getMonth() + 1, now.getDate());
  const usiaHari = todayDN - hphtDN;
  const minggu = Math.floor(usiaHari / 7);
  const sisaHari = usiaHari % 7;
  const sisaMenujuHPL = hplDN - todayDN;
  let trimester = '-';
  if (usiaHari >= 0 && usiaHari <= 91) trimester = 'Trimester 1';
  else if (usiaHari > 91 && usiaHari <= 189) trimester = 'Trimester 2';
  else if (usiaHari > 189 && usiaHari <= 300) trimester = 'Trimester 3';
  else if (usiaHari > 300) trimester = 'Melewati Perkiraan HPL';

  return {
    hpht: getWetonInfo(hphtDate.year, hphtDate.month, hphtDate.day),
    hpl: getWetonInfo(hpl.year, hpl.month, hpl.day),
    siklus,
    usiaHari,
    minggu,
    sisaHari,
    sisaMenujuHPL,
    trimester,
  };
}

// Petung Durjana (tradisi barang hilang — dengan catatan kehati-hatian)
export function hitungPetungDurjana(date, waktuKode = 0) {
  const w = getWetonInfo(date.year, date.month, date.day);
  const waktu = DURJANA_WAKTU.find(x => x.kode === Number(waktuKode)) || DURJANA_WAKTU[0];
  const arahIdx = mod(w.neptu + waktu.kode, DURJANA_ARAH.length);
  const statusPeluang = ['Cukup Besar (Segera telusuri sekitar)', 'Sedang (Periksa kembali & buat laporan)', 'Butuh Upaya Ekstra (Simpan bukti & laporkan resmi)'];
  return {
    weton: w,
    waktu,
    arahTradisi: DURJANA_ARAH[arahIdx],
    peluang: statusPeluang[mod(w.neptu + waktu.kode, statusPeluang.length)],
    warnaAsosiasi: w.pasaran.warna,
  };
}
