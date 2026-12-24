// WetonKu — Data Primbon Orisinal (Ditulis ulang bersih untuk pelestarian budaya & edukasi)

export const WATAK_HARI = {
  Minggu: 'Memiliki semangat hangat, mudah menarik perhatian, dan senang menjadi pelopor dalam lingkungan sekitar.',
  Senin:  'Cenderung lembut, peduli pada perasaan orang lain, dan menghargai kerapian serta keharmonisan.',
  Selasa: 'Pemberani, cepat bertindak, jujur apa adanya, namun perlu menjaga kesabaran saat berbeda pendapat.',
  Rabu:   'Tenang dalam berpikir, gemar berdiskusi, komunikatif, serta senang mencari tahu hal-hal baru.',
  Kamis:  'Berwibawa, penuh tanggung jawab, senang menolong, dan menyukai tujuan hidup yang jelas.',
  Jumat:  'Peka secara batin, mudah berempati, menyukai suasana damai, dan kerap menjadi pendengar yang baik.',
  Sabtu:  'Mandiri, tahan banting, berpikir jangka panjang, dan tidak mudah goyah saat menghadapi tantangan.',
};

export const WATAK_PASARAN = {
  Legi:   'Bersifat terbuka, optimis, supel, dan mampu mencairkan suasana. Cocok mengembangkan relasi dan kreativitas.',
  Pahing: 'Berambisi kuat, cerdas, tegas dalam prinsip, namun sebaiknya melatih keluwesan dan pengelolaan emosi.',
  Pon:    'Suka ketenangan, disiplin, cermat dalam merencanakan sesuatu, dan memiliki daya tahan mental yang baik.',
  Wage:   'Setia pada komitmen, hemat, teliti, dan pekerja keras. Terkadang terkesan pendiam namun sangat dapat diandalkan.',
  Kliwon: 'Pandai merangkai kata, intuitif, berkarisma, dan mudah diterima di berbagai kalangan sosial.',
};

export const ARTI_ZODIAK = {
  Capricorn:  'Disiplin, realistis, tekun mengejar target, dan berorientasi jangka panjang.',
  Aquarius:   'Inovatif, berpikiran terbuka, menghargai kebebasan, dan senang berkolaborasi.',
  Pisces:     'Berimajinasi tinggi, penyayang, intuitif, dan mudah berempati pada sesama.',
  Aries:      'Antusias, penuh inisiatif, berani mencoba hal baru, dan berjiwa kompetitif.',
  Taurus:     'Stabil, sabar, menghargai kenyamanan, dan konsisten dalam berkarya.',
  Gemini:     'Cepat beradaptasi, komunikatif, ingin tahu tinggi, dan pandai membangun jaringan.',
  Cancer:     'Hangat, protektif terhadap keluarga, peka, dan mengandalkan intuisi.',
  Leo:        'Percaya diri, dermawan, ekspresif, dan senang menginspirasi banyak orang.',
  Virgo:      'Teliti, analitis, rapi, praktis, dan selalu berusaha memberi hasil terbaik.',
  Libra:      'Diplomatis, mencintai keseimbangan, estetis, dan adil dalam menimbang pilihan.',
  Scorpio:    'Fokus, mendalam, tangguh, setia, dan memiliki tekad yang kuat.',
  Sagitarius: 'Optimis, suka belajar dan menjelajah, jujur, serta berwawasan luas.',
};

export const ARTI_SHIO = {
  Tikus:   'Cerdik, gesit menangkap peluang, hemat, dan mudah menyesuaikan diri.',
  Kerbau:  'Tekun, sabar, dapat dipercaya, dan konsisten membangun fondasi yang kokoh.',
  Macan:   'Berani, karismatik, penuh energi, dan selalu siap menghadapi tantangan besar.',
  Kelinci: 'Halus budi, diplomatis, menyukai kedamaian, dan tajam dalam membaca situasi.',
  Naga:    'Visioner, percaya diri, bersemangat tinggi, dan menginspirasi orang lain.',
  Ular:    'Bijaksana, tenang, penuh pertimbangan, dan intuitif.',
  Kuda:    'Mandiri, aktif, ramah, dan mencintai kebebasan berekspresi.',
  Kambing: 'Kreatif, lembut hati, penuh empati, dan peka terhadap keindahan.',
  Monyet:  'Lincah berpikir, humoris, kreatif dalam memecahkan masalah, dan mudah bergaul.',
  Ayam:    'Jujur, rapi, percaya diri, dan memiliki etos kerja yang terstruktur.',
  Anjing:  'Setia, menjunjung keadilan, peduli pada sesama, dan dapat diandalkan.',
  Babi:    'Tulus, dermawan, ramah, dan senang berbagi kebahagiaan bersama orang dekat.',
};

export const WATAK_NEPTU_RINGKAS = [
  { min: 7,  max: 9,  judul: 'Tenang & Selektif', saran: 'Kekuatan Anda ada pada ketelitian dan kesabaran. Ambil langkah kecil yang konsisten.' },
  { min: 10, max: 12, judul: 'Seimbang & Adaptif', saran: 'Mudah menyesuaikan diri di berbagai situasi. Jaga fokus agar energi tidak terbagi-bagi.' },
  { min: 13, max: 15, judul: 'Hangat & Berkarisma', saran: 'Pandai membangun komunikasi dan kepercayaan. Manfaatkan untuk kerja sama positif.' },
  { min: 16, max: 18, judul: 'Tegas & Berdaya Besar', saran: 'Memiliki dorongan besar untuk memimpin. Seimbangkan ambisi dengan sikap mau mendengar.' },
];

// Metode 1 Perjodohan: Jumlah neptu mod 8 (Pegat..Pesthi)
export const PETUNG_MOD8 = [
  { nama: 'Pesthi',   skor: 92, warna: 'good', arti: 'Melambangkan ketenangan, saling pengertian, dan rumah tangga yang tenteram.' },
  { nama: 'Pegat',    skor: 48, warna: 'warn', arti: 'Mengingatkan agar kedua pihak lebih menjaga komunikasi, ekonomi, dan kompromi.' },
  { nama: 'Ratu',     skor: 95, warna: 'good', arti: 'Harmonis, saling menghormati, dan berpotensi mendapat dukungan dari lingkungan sekitar.' },
  { nama: 'Jodoh',    skor: 96, warna: 'good', arti: 'Sangat serasi; mudah menerima kelebihan maupun kekurangan satu sama lain.' },
  { nama: 'Topo',     skor: 66, warna: 'mid',  arti: 'Awal perjalanan mungkin butuh penyesuaian ekstra, namun berangsur membaik seiring waktu.' },
  { nama: 'Tinari',   skor: 88, warna: 'good', arti: 'Penuh kebahagiaan, saling mendukung, dan cenderung lapang dalam urusan rezeki.' },
  { nama: 'Padu',     skor: 58, warna: 'warn', arti: 'Rentan berbeda pendapat dalam hal kecil; penting untuk belajar mengalah dan berdialog.' },
  { nama: 'Sujanan',  skor: 52, warna: 'warn', arti: 'Perlu membangun rasa saling percaya dan keterbukaan agar terhindar dari salah sangka.' },
];

// Metode 2 Perjodohan: Jumlah neptu mod 5 (Sri, Lungguh, Gedhong, Lara, Pati)
export const PETUNG_MOD5 = [
  { nama: 'Pati',    skor: 45, warna: 'warn', arti: 'Simbol ujian batin atau usaha ekstra dalam menjaga keharmonisan dan kesehatan hubungan.' },
  { nama: 'Sri',     skor: 93, warna: 'good', arti: 'Membawa simbol kemakmuran, rasa syukur, dan kelancaran rezeki.' },
  { nama: 'Lungguh', skor: 90, warna: 'good', arti: 'Mendukung kemajuan karier, kehormatan, dan kestabilan sosial.' },
  { nama: 'Gedhong', skor: 92, warna: 'good', arti: 'Melambangkan kecukupan materi serta manajemen rumah tangga yang baik.' },
  { nama: 'Lara',    skor: 60, warna: 'mid',  arti: 'Pengingat untuk saling menjaga perasaan, kebugaran, dan tidak memendam masalah.' },
];

// Metode 3 Perjodohan: Jumlah neptu mod 4 (Gento, Gembili, Sri, Punggel)
export const PETUNG_MOD4 = [
  { nama: 'Punggel', skor: 50, warna: 'warn', arti: 'Mengajak pasangan agar lebih kuat menghadapi perubahan dan merawat komitmen.' },
  { nama: 'Gento',   skor: 65, warna: 'mid',  arti: 'Perlu kesabaran dan perencanaan yang matang dalam urusan keluarga & keturunan.' },
  { nama: 'Gembili', skor: 88, warna: 'good', arti: 'Melambangkan kehangatan keluarga, kebahagiaan, dan suasana rumah yang hidup.' },
  { nama: 'Sri',     skor: 94, warna: 'good', arti: 'Melambangkan kecukupan, keberkahan, dan saling melengkapi.' },
];

// Metode 4 Perjodohan: Jumlah neptu mod 7 (Wasesa Segara..Lebu Katiup Angin)
export const PETUNG_MOD7 = [
  { nama: 'Lebu Katiup Angin', skor: 56, warna: 'warn', arti: 'Perlu konsistensi dan perencanaan keuangan bersama agar arah tetap jelas.' },
  { nama: 'Wasesa Segara',     skor: 94, warna: 'good', arti: 'Saling memaafkan, lapang dada, dan membawa keteduhan bagi keluarga.' },
  { nama: 'Tunggak Semi',      skor: 92, warna: 'good', arti: 'Rezeki dan harapan selalu tumbuh kembali meskipun menghadapi masa sulit.' },
  { nama: 'Satria Wibawa',     skor: 90, warna: 'good', arti: 'Keluarga yang dihormati, berprinsip kuat, dan saling mengangkat martabat.' },
  { nama: 'Sumur Sinaba',      skor: 89, warna: 'good', arti: 'Rumah yang penuh ilmu, bijaksana, dan sering menjadi tempat berbagi nasihat.' },
  { nama: 'Satria Wirang',     skor: 60, warna: 'mid',  arti: 'Belajarlah menjaga privasi rumah tangga dan selesaikan masalah dengan kepala dingin.' },
  { nama: 'Bumi Kapetak',      skor: 78, warna: 'mid',  arti: 'Kuat, pekerja keras, dan penuh keteguhan; imbangi dengan kehangatan dan rekreasi.' },
];

// Metode 5 Perjodohan: Pasaran + Pasaran (kombinasi klasik sederhana)
export const KOMPAT_PASARAN = {
  'Legi-Legi': 80, 'Legi-Pahing': 72, 'Legi-Pon': 88, 'Legi-Wage': 65, 'Legi-Kliwon': 86,
  'Pahing-Pahing': 70, 'Pahing-Pon': 82, 'Pahing-Wage': 62, 'Pahing-Kliwon': 90,
  'Pon-Pon': 78, 'Pon-Wage': 86, 'Pon-Kliwon': 84,
  'Wage-Wage': 76, 'Wage-Kliwon': 88,
  'Kliwon-Kliwon': 82,
};

// Referensi Firasat Tradisional (Tubuh, Alam, Mimpi) — ditulis ulang sebagai catatan budaya
export const FIRASAT_KATEGORI = {
  tubuh: {
    judul: 'Firasat Tubuh',
    item: [
      { tanda: 'Telinga Berdengung', pagi: 'Tanda akan menerima kabar penting atau undangan.', siang: 'Ada rekan yang sedang membicarakan hal baik tentang Anda.', malam: 'Pengingat untuk beristirahat dan menenangkan pikiran.' },
      { tanda: 'Telinga Terasa Panas', pagi: 'Akan ada percakapan hangat bersama orang dekat.', siang: 'Sebuah ide atau peluang sedang menuju ke arah Anda.', malam: 'Jaga ucapan agar tidak terjadi kesalahpahaman.' },
      { tanda: 'Jantung Bergetar / Trataban', pagi: 'Bersiaplah menghadapi kejutan yang tak terduga.', siang: 'Isyarat agar tetap tenang dalam mengambil keputusan.', malam: 'Sebaiknya luangkan waktu untuk refleksi dan berdoa.' },
      { tanda: 'Bersin di Luar Kebiasaan', pagi: 'Kabar baik atau ajakan pertemuan dari kawan lama.', siang: 'Rezeki kecil atau keberuntungan ringan menghampiri.', malam: 'Perhatikan kesehatan dan suhu tubuh sebelum tidur.' },
      { tanda: 'Lupa Seketika', pagi: 'Fokus sedang terbagi; catat prioritas utama hari ini.', siang: 'Waktu tepat untuk rehat sejenak dari rutinitas.', malam: 'Pikiran butuh jeda agar esok lebih segar.' },
      { tanda: 'Muka Terasa Panas', pagi: 'Ada pujian atau perhatian dari lingkungan kerja.', siang: 'Berhati-hatilah terhadap gosip atau kabar belum pasti.', malam: 'Evaluasi kembali agenda esok hari dengan tenang.' },
      { tanda: 'Mata Berkunang-kunang', pagi: 'Pengingat menjaga asupan air dan sarapan.', siang: 'Akan melihat solusi baru dari persoalan lama.', malam: 'Kurangi layar dan beri waktu istirahat bagi mata.' },
    ],
  },
  alam: {
    judul: 'Firasat Alam',
    item: [
      { tanda: 'Gempa Bumi', makna: 'Dalam tradisi Jawa, waktu dan hari terjadinya gempa dimaknai sebagai pengingat masyarakat untuk mempererat gotong royong dan kewaspadaan.' },
      { tanda: 'Gerhana Matahari / Bulan', makna: 'Dipercaya sebagai momen perenungan batin, memperbanyak doa, dan menjaga keselarasan dengan alam.' },
      { tanda: 'Lintang Kemukus (Komet)', makna: 'Di masa lampau dianggap pertanda perubahan zaman besar; secara ilmiah merupakan fenomena benda langit es yang melintasi Matahari.' },
      { tanda: 'Kilatan Petir Tanpa Mendung', makna: 'Secara tradisional ditafsirkan sebagai tanda datangnya berita mendadak atau perubahan cuaca yang cepat.' },
    ],
  },
  mimpi: {
    judul: 'Petung Mimpi',
    item: [
      { tanda: 'Mimpi di Awal Malam (18.00–22.00)', makna: 'Umumnya disebut "titiyoni" — cerminan pikiran, aktivitas, atau kelelahan di siang hari.' },
      { tanda: 'Mimpi Tengah Malam (22.00–02.00)', makna: 'Disebut "gondoyoni" — sering dikaitkan dengan keinginan terpendam atau kegelisahan batin.' },
      { tanda: 'Mimpi Menjelang Subuh (02.00–05.30)', makna: 'Disebut "puspatajem" — dalam tradisi Jawa paling sering dianggap memiliki pesan simbolis.' },
    ],
  },
};

export const PRESET_SELAMETAN = [
  { label: 'Geblag (Hari ke-1)', hari: 0 },
  { label: 'Nelung Dina (3 Hari)', hari: 2 },
  { label: 'Mitung Dina (7 Hari)', hari: 6 },
  { label: 'Matang Puluh (40 Hari)', hari: 39 },
  { label: 'Nyatus (100 Hari)', hari: 99 },
  { label: 'Mendhak Pisan (354 Hari)', hari: 353 },
  { label: 'Mendhak Pindho (708 Hari)', hari: 707 },
  { label: 'Nyewu (1000 Hari)', hari: 999 },
];

export const DURJANA_ARAH = [
  'Timur', 'Tenggara', 'Selatan', 'Barat Daya', 'Barat', 'Barat Laut', 'Utara', 'Timur Laut',
];

export const DURJANA_WAKTU = [
  { label: '00.00 – 05.59 (Dini Hari)', kode: 0, ket: 'Kejadian berlangsung saat lingkungan sepi; periksa akses luar dan rekaman sekitar.' },
  { label: '06.00 – 11.59 (Pagi)',      kode: 1, ket: 'Kemungkinan terjadi saat aktivitas harian mulai ramai; tanya orang yang melintas.' },
  { label: '12.00 – 17.59 (Siang/Sore)', kode: 2, ket: 'Bisa karena kelalaian sementara atau perpindahan barang; telusuri ulang lokasi terakhir.' },
  { label: '18.00 – 23.59 (Malam)',     kode: 3, ket: 'Terjadi menjelang waktu istirahat; amankan kembali pintu, kunci, dan barang berharga.' },
];
