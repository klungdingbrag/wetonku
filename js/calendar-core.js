// WetonKu — Core Javanese, Hijri, Pawukon, Pranotomongso, Zodiac & Shio Calendar Engine
// Pure ES module, zero dependencies, UTC-safe day-number arithmetic.

export const HARI = [
  { nama: 'Minggu', jawa: 'Ahad / Ngahad', neptu: 5, saptawara: 'Radite' },
  { nama: 'Senin',  jawa: 'Senen',         neptu: 4, saptawara: 'Soma' },
  { nama: 'Selasa', jawa: 'Selasa',        neptu: 3, saptawara: 'Anggara' },
  { nama: 'Rabu',   jawa: 'Rebo',          neptu: 7, saptawara: 'Buda' },
  { nama: 'Kamis',  jawa: 'Kemis',         neptu: 8, saptawara: 'Respati' },
  { nama: 'Jumat',  jawa: 'Jemuwah',       neptu: 6, saptawara: 'Sukra' },
  { nama: 'Sabtu',  jawa: 'Setu',          neptu: 9, saptawara: 'Tumpak' },
];

export const PASARAN = [
  { nama: 'Legi',   neptu: 5, arah: 'Timur',   warna: 'Putih / Perak',   elemen: 'Angin' },
  { nama: 'Pahing', neptu: 9, arah: 'Selatan', warna: 'Merah / Oranye',  elemen: 'Api' },
  { nama: 'Pon',    neptu: 7, arah: 'Barat',   warna: 'Kuning / Emas',   elemen: 'Air' },
  { nama: 'Wage',   neptu: 4, arah: 'Utara',   warna: 'Hitam / Biru Tua', elemen: 'Tanah' },
  { nama: 'Kliwon', neptu: 8, arah: 'Tengah',  warna: 'Mancawarna / Hijau', elemen: 'Eter / Pusat' },
];

export const WUKU = [
  'Sinta','Landep','Wukir','Kurantil','Tolu','Gumbreg','Warigalit','Warigagung','Julungwangi','Sungsang',
  'Dungulan','Kuningan','Langkir','Medangsia','Pujut','Pahang','Krulut','Merakih','Tambir','Medangkungan',
  'Maktal','Wuye','Manahil','Prangbakat','Bala','Wugu','Wayang','Kulawu','Dukut','Watugunung'
];

export const BULAN_MASEHI = [
  'Januari','Februari','Maret','April','Mei','Juni',
  'Juli','Agustus','September','Oktober','November','Desember'
];

export const BULAN_JAWA = [
  'Sura','Sapar','Mulud','Bakda Mulud','Jumadil Awal','Jumadil Akhir',
  'Rejeb','Ruwah','Pasa','Sawal','Sela','Besar'
];

export const BULAN_HIJRI = [
  'Muharram','Safar','Rabiulawal','Rabiulakhir','Jumadilawal','Jumadilakhir',
  'Rajab','Syakban','Ramadan','Syawal','Zulkaidah','Zulhijah'
];

export const TAHUN_JAWA_LIST = [
  'Alip','Ehe','Jimawal','Je','Dal','Be','Wawu','Jimakir'
];

export const WINDU_LIST = [
  'Adi','Kunthara','Sengara','Sancaya'
];

// Anchor terverifikasi: 17 Agustus 1945 = Jumat (5) Legi (0), Wuku Manahil (22), pawukon 159 (0-based, ke-160)
const ANCHOR_DAY = dateToDayNum(1945, 8, 17);
const ANCHOR_PASARAN = 0; // Legi
const ANCHOR_PAWUKON = 22 * 7 + 5; // Manahil, Jumat

export const mod = (n, m) => ((n % m) + m) % m;

export function dateToDayNum(year, month, day) {
  return Math.floor(Date.UTC(year, month - 1, day) / 86400000);
}

export function dayNumToDate(dayNum) {
  const dt = new Date(dayNum * 86400000);
  return {
    year: dt.getUTCFullYear(),
    month: dt.getUTCMonth() + 1,
    day: dt.getUTCDate(),
  };
}

export function parseISODate(str) {
  if (!str) return null;
  const parts = str.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  const [year, month, day] = parts;
  const test = new Date(Date.UTC(year, month - 1, day));
  if (test.getUTCFullYear() !== year || test.getUTCMonth() + 1 !== month || test.getUTCDate() !== day) {
    return null;
  }
  return { year, month, day };
}

export function formatISODate(year, month, day) {
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function formatTanggalID(year, month, day) {
  return `${day} ${BULAN_MASEHI[month - 1]} ${year}`;
}

export function todayLocal() {
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
}

// Konversi Hijriah (tabular islamic-civil dengan fallback aritmatika murni)
export function getHijri(year, month, day) {
  try {
    const dt = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
    const fmt = new Intl.DateTimeFormat('en-u-ca-islamic-civil', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
    });
    const parts = fmt.formatToParts(dt);
    const hDay = Number(parts.find(p => p.type === 'day')?.value);
    const hMonth = Number(parts.find(p => p.type === 'month')?.value);
    const hYear = Number(parts.find(p => p.type === 'year')?.value);
    if (hDay && hMonth && hYear) {
      return {
        day: hDay,
        month: hMonth,
        monthName: BULAN_HIJRI[hMonth - 1] || `Bulan ${hMonth}`,
        year: hYear,
      };
    }
  } catch {
    // fallback below
  }
  return gregorianToHijriTabular(year, month, day);
}

// Kuweit/Civil tabular algorithm fallback
function gregorianToHijriTabular(year, month, day) {
  let jd = dateToDayNum(year, month, day) + 2440588;
  let l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  l = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) +
    Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
  l =
    l -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const hMonth = Math.floor((24 * l) / 709);
  const hDay = l - Math.floor((709 * hMonth) / 24);
  const hYear = 30 * n + j - 30;
  return {
    day: hDay,
    month: hMonth,
    monthName: BULAN_HIJRI[mod(hMonth - 1, 12)],
    year: hYear,
  };
}

// Tahun Jawa = Hijriah + 512 (sejak reformasi Sultan Agung 1555 Jawa / 1043 H)
export function getJawaDate(year, month, day) {
  const hijri = getHijri(year, month, day);
  const jYear = hijri.year + 512;
  // Siklus 8 tahun (Windu) tradisional — referensi 1959 = Dal (index 4)
  const tahunIdx = mod(jYear - 1955, 8);
  // Windu berganti setiap 8 tahun — referensi 1959 = Windu Sancaya (index 3)
  const winduIdx = mod(Math.floor((jYear - 1931) / 8), 4);
  return {
    day: hijri.day,
    month: hijri.month,
    monthName: BULAN_JAWA[mod(hijri.month - 1, 12)],
    year: jYear,
    tahunNama: TAHUN_JAWA_LIST[tahunIdx],
    winduNama: WINDU_LIST[winduIdx],
    hijri,
  };
}

// Pranotomongso (kalender musim tradisional Jawa, 12 mangsa)
const PRANOTOMONGSO_TABLE = [
  { mangsa: 'Kasa (Kartika)',  start: [6, 22],  lama: 41, sifat: 'Kemarau awal, tanah mulai mengering, daun berguguran.' },
  { mangsa: 'Karo (Pusa)',     start: [8, 2],   lama: 23, sifat: 'Puncak kemarau pendek, hawa panas dan angin kering.' },
  { mangsa: 'Katiga (Manggasri)', start: [8, 25], lama: 24, sifat: 'Tanah merekah, tanaman semusim mulai bertunas.' },
  { mangsa: 'Kapat (Sitra)',   start: [9, 18],  lama: 25, sifat: 'Tanda peralihan musim, sumur mulai dangkal, burung bersarang.' },
  { mangsa: 'Kalima (Manggakala)', start: [10, 13], lama: 27, sifat: 'Hujan pertama turun, udara sejuk, mulai olah tanah.' },
  { mangsa: 'Kanem (Naya)',    start: [11, 9],  lama: 43, sifat: 'Musim hujan mulai merata, masa tanam dan pertumbuhan.' },
  { mangsa: 'Kapitu (Palguna)', start: [12, 22], lama: 43, sifat: 'Puncak musim hujan, angin kencang, air melimpah.' },
  { mangsa: 'Kawolu (Wisaka)', start: [2, 3],   lama: 26, sifat: 'Tanaman padi berbunga, hawa hangat dan lembap.' },
  { mangsa: 'Kasanga (Jita)',  start: [3, 1],   lama: 25, sifat: 'Akhir musim hujan deras, suara tonggeret ramai.' },
  { mangsa: 'Kasadasa (Srawana)', start: [3, 26], lama: 24, sifat: 'Masa peralihan ke kemarau, panen raya dan hawa cerah.' },
  { mangsa: 'Desta (Padrawana)', start: [4, 19], lama: 23, sifat: 'Panas terasa lembut, masa tanam palawija.' },
  { mangsa: 'Sadha (Asuji)',   start: [5, 12],  lama: 41, sifat: 'Angin mulai dingin di malam hari, awal kemarau.' },
];

export function getPranotomongso(month, day) {
  const md = month * 100 + day;
  const ranges = [
    [622, 801, 0], [802, 824, 1], [825, 917, 2], [918, 1012, 3],
    [1013, 1108, 4], [1109, 1221, 5], [1222, 1231, 6], [101, 202, 6],
    [203, 229, 7], [301, 325, 8], [326, 418, 9], [419, 511, 10], [512, 621, 11],
  ];
  for (const [s, e, idx] of ranges) {
    if (md >= s && md <= e) return PRANOTOMONGSO_TABLE[idx];
  }
  return PRANOTOMONGSO_TABLE[6];
}

// Zodiak Barat (12 rasi)
export const ZODIAK_LIST = [
  { nama: 'Capricorn',   simbol: '♑', rentang: '22 Des – 19 Jan', elemen: 'Tanah', s: 1222, e: 119 },
  { nama: 'Aquarius',    simbol: '♒', rentang: '20 Jan – 18 Feb', elemen: 'Udara', s: 120,  e: 218 },
  { nama: 'Pisces',      simbol: '♓', rentang: '19 Feb – 20 Mar', elemen: 'Air',   s: 219,  e: 320 },
  { nama: 'Aries',       simbol: '♈', rentang: '21 Mar – 19 Apr', elemen: 'Api',   s: 321,  e: 419 },
  { nama: 'Taurus',      simbol: '♉', rentang: '20 Apr – 20 Mei', elemen: 'Tanah', s: 420,  e: 520 },
  { nama: 'Gemini',      simbol: '♊', rentang: '21 Mei – 20 Jun', elemen: 'Udara', s: 521,  e: 620 },
  { nama: 'Cancer',      simbol: '♋', rentang: '21 Jun – 22 Jul', elemen: 'Air',   s: 621,  e: 722 },
  { nama: 'Leo',         simbol: '♌', rentang: '23 Jul – 22 Agu', elemen: 'Api',   s: 723,  e: 822 },
  { nama: 'Virgo',       simbol: '♍', rentang: '23 Agu – 22 Sep', elemen: 'Tanah', s: 823,  e: 922 },
  { nama: 'Libra',       simbol: '♎', rentang: '23 Sep – 22 Okt', elemen: 'Udara', s: 923,  e: 1022 },
  { nama: 'Scorpio',     simbol: '♏', rentang: '23 Okt – 21 Nov', elemen: 'Air',   s: 1023, e: 1121 },
  { nama: 'Sagitarius',  simbol: '♐', rentang: '22 Nov – 21 Des', elemen: 'Api',   s: 1122, e: 1221 },
];

export function getZodiak(month, day) {
  const md = month * 100 + day;
  if (md >= 1222 || md <= 119) return ZODIAK_LIST[0];
  return ZODIAK_LIST.find(z => md >= z.s && md <= z.e) || ZODIAK_LIST[0];
}

// Shio Tionghoa (perkiraan berdasarkan tahun Masehi dengan koreksi kasar sebelum 4 Feb)
const SHIO_LIST = ['Tikus','Kerbau','Macan','Kelinci','Naga','Ular','Kuda','Kambing','Monyet','Ayam','Anjing','Babi'];
const SHIO_SIMBOL = ['🐀','🐂','🐅','🐇','🐉','🐍','🐎','🐐','🐒','🐓','🐕','🐖'];
const ELEMEN_SHIO = ['Kayu','Api','Tanah','Logam','Air'];

export function getShio(year, month, day) {
  // Pendekatan umum: jika lahir sebelum ~4 Feb, gunakan tahun sebelumnya
  const effYear = (month === 1 || (month === 2 && day < 4)) ? year - 1 : year;
  const idx = mod(effYear - 1900, 12);
  const elIdx = mod(Math.floor((effYear - 1924) / 2), 5);
  return {
    nama: SHIO_LIST[idx],
    simbol: SHIO_SIMBOL[idx],
    elemen: ELEMEN_SHIO[elIdx],
    catatan: (month === 1 || month === 2) ? 'Mendekati Imlek; periksa tanggal Imlek tahun lahir.' : '',
  };
}

// Pancasuda (Sisa Neptu mod 7 — versi umum 7 kategori)
const PANCASUDA_7 = [
  { nama: 'Wasesa Segara', arti: 'Berwibawa, berjiwa luas, mudah memaafkan, dan lapang rezeki.' },
  { nama: 'Tunggak Semi',  arti: 'Tekun, mudah bangkit kembali, dan rezeki bertumbuh berkelanjutan.' },
  { nama: 'Satria Wibawa', arti: 'Disegani, senang menjaga kehormatan, cocok dalam peran kepemimpinan.' },
  { nama: 'Sumur Sinaba',  arti: 'Banyak dicari untuk dimintai nasihat, cerdas, dan senang belajar.' },
  { nama: 'Satria Wirang', arti: 'Perlu melatih kesabaran menghadapi ujian dan menghindari salah paham.' },
  { nama: 'Bumi Kapetak',  arti: 'Pekerja keras, tahan banting, gemar ketenangan, dan hati-hati.' },
  { nama: 'Lebu Katiup Angin', arti: 'Dinamis dan suka perubahan; perlu fokus agar rencana tidak mudah buyar.' },
];

// Pangarasan (Neptu mod 10)
const PANGARASAN_10 = [
  { nama: 'Lakuning Bumi',   arti: 'Sabar, tenang, suka melindungi, dan menjadi tumpuan sekitar.' },
  { nama: 'Aras Tuding',     arti: 'Tegas, dipercaya memimpin, namun perlu mendengar masukan orang lain.' },
  { nama: 'Aras Kembang',    arti: 'Menarik perhatian, mudah bergaul, halus budi, dan kreatif.' },
  { nama: 'Lakuning Lintang', arti: 'Menyukai ketenangan, jujur, mandiri, dan penuh pertimbangan.' },
  { nama: 'Lakuning Rembulan', arti: 'Menyejukkan suasana, dermawan, dan mudah mendapat simpati.' },
  { nama: 'Lakuning Srengenge', arti: 'Berenergi besar, optimis, berjiwa pemimpin, dan jujur.' },
  { nama: 'Lakuning Banyu',  arti: 'Fleksibel, tenang, mudah beradaptasi, dan pandai menjaga rahasia.' },
  { nama: 'Lakuning Geni',   arti: 'Cepat bertindak, bersemangat tinggi; perlu kendali emosi.' },
  { nama: 'Lakuning Angin',  arti: 'Lincah, komunikatif, menyukai kebebasan dan petualangan.' },
  { nama: 'Aras Pepet',      arti: 'Hemat kata, dalam berpikir, tekun, dan cenderung perfeksionis.' },
];

// Rakam (Sisa Neptu mod 6)
const RAKAM_6 = [
  { nama: 'Nuju Pati',      arti: 'Pengingat untuk selalu waspada, cermat, dan menjauhi keputusan tergesa.' },
  { nama: 'Kala Tinantang', arti: 'Berani menghadapi tantangan, namun sebaiknya tetap rendah hati.' },
  { nama: 'Demang Kandhuruwan', arti: 'Cenderung tegas dan penuh pertimbangan dalam mengambil sikap.' },
  { nama: 'Sanggar Waringin', arti: 'Menjadi tempat bernaung yang meneduhkan bagi keluarga dan kerabat.' },
  { nama: 'Mantri Sinaroja', arti: 'Pekerja giat yang kerap mendapatkan kepercayaan dan kemudahan.' },
  { nama: 'Macan Ketawan',  arti: 'Dihormati namun perlu mengelola ekspektasi agar hidup terasa tenang.' },
];

export function getWetonInfo(year, month, day) {
  const dayNum = dateToDayNum(year, month, day);
  const diff = dayNum - ANCHOR_DAY;
  const dow = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  const pasaranIdx = mod(ANCHOR_PASARAN + diff, 5);
  const pawukonIdx = mod(ANCHOR_PAWUKON + diff, 210); // 0..209
  const wukuIdx = Math.floor(pawukonIdx / 7);
  const hari = HARI[dow];
  const pasaran = PASARAN[pasaranIdx];
  const neptu = hari.neptu + pasaran.neptu;
  const wuku = WUKU[wukuIdx];
  const jawa = getJawaDate(year, month, day);
  const pranotomongso = getPranotomongso(month, day);
  const zodiak = getZodiak(month, day);
  const shio = getShio(year, month, day);

  // Hitung Pancasuda, Pangarasan, Rakam (konvensi mod)
  const pancasuda = PANCASUDA_7[mod(neptu - 1, 7)];
  const pangarasan = PANGARASAN_10[mod(neptu, 10)];
  const rakam = RAKAM_6[mod(neptu, 6)];

  // Penanda hari besar tradisi
  const penanda = [];
  if (dow === 3 && pasaranIdx === 4 && wukuIdx === 10) penanda.push('Galungan');
  if (dow === 6 && pasaranIdx === 0 && wukuIdx === 11) penanda.push('Kuningan');
  if (jawa.month === 1 && jawa.day === 1) penanda.push('1 Sura');
  if (dow === 1 && pasaranIdx === 4) penanda.push('Senin Kliwon');
  if (dow === 4 && pasaranIdx === 4) penanda.push('Malam Jumat Kliwon');

  return {
    year, month, day, dayNum,
    iso: formatISODate(year, month, day),
    tanggalID: formatTanggalID(year, month, day),
    dow,
    hari,
    pasaranIdx,
    pasaran,
    weton: `${hari.nama} ${pasaran.nama}`,
    neptu,
    pawukon: pawukonIdx + 1,
    wukuIdx,
    wuku,
    jawa,
    hijri: jawa.hijri,
    pranotomongso,
    zodiak,
    shio,
    pancasuda,
    pangarasan,
    rakam,
    penanda,
  };
}
