// WetonKu — Main Application Controller (ES Module)

import {
  BULAN_MASEHI,
  dateToDayNum,
  dayNumToDate,
  formatISODate,
  getWetonInfo,
  parseISODate,
  todayLocal,
} from './calendar-core.js';

import {
  ARTI_SHIO,
  ARTI_ZODIAK,
  DURJANA_WAKTU,
  FIRASAT_KATEGORI,
  PRESET_SELAMETAN,
  WATAK_HARI,
  WATAK_NEPTU_RINGKAS,
  WATAK_PASARAN,
} from './primbon-data.js';

import {
  BIO_CYCLES,
  DEFAULT_BOBOT,
  cariJodohTerbaik,
  hitungBioRhythm,
  hitungJangkaHari,
  hitungJarakHari,
  hitungPerjodohan,
  hitungPersalinan,
  hitungPetungDurjana,
} from './calculators.js';

import { renderBioChartSVG } from './biorhythm-chart.js';

const STORAGE_BOBOT = 'wetonku_bobot_v1';
const STORAGE_AGENDA = 'wetonku_agenda_v1';
const STORAGE_PROFILE = 'wetonku_profile_v1';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJSON(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore storage quota errors
  }
}

let toastTimer;
function showToast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

// App State
const today = todayLocal();
const todayISO = formatISODate(today.year, today.month, today.day);
let state = {
  bobot: { ...DEFAULT_BOBOT, ...loadJSON(STORAGE_BOBOT, {}) },
  agenda: loadJSON(STORAGE_AGENDA, {}),
  calYear: today.year,
  calMonth: today.month,
  calSelected: todayISO,
  bioActive: { fisik: true, emosi: true, intelek: true, intuisi: false },
  lastPribadiSummary: '',
};

// ===== INIT =====
function init() {
  initTodayChip();
  initTabs();
  initPribadi();
  initPerjodohan();
  initKalender();
  initBioRhythm();
  initAlat();
}

function initTodayChip() {
  const w = getWetonInfo(today.year, today.month, today.day);
  const chip = $('#todayChip');
  chip.textContent = `Hari Ini: ${w.weton} • ${w.day} ${BULAN_MASEHI[w.month - 1]} ${w.year}`;
  chip.addEventListener('click', () => {
    switchTab('kalender');
    state.calYear = today.year;
    state.calMonth = today.month;
    state.calSelected = todayISO;
    renderKalender();
  });
}

function switchTab(tabId) {
  $$('.nav-tab').forEach(btn => {
    const active = btn.dataset.tab === tabId;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });
  $$('.tab-panel').forEach(panel => {
    panel.classList.toggle('active', panel.id === `tab-${tabId}`);
  });
}

function initTabs() {
  $$('.nav-tab').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  $$('.tab-panel').forEach(panel => {
    const subTabs = $$('.sub-tab', panel);
    if (!subTabs.length) return;
    subTabs.forEach(btn => {
      btn.addEventListener('click', () => {
        subTabs.forEach(b => b.classList.toggle('active', b === btn));
        $$('.sub-panel', panel).forEach(sp => {
          sp.classList.toggle('active', sp.id === `sub-${btn.dataset.sub}`);
        });
      });
    });
  });
}

// ===== TAB 1: RAMALAN PRIBADI =====
function initPribadi() {
  const saved = loadJSON(STORAGE_PROFILE, {
    nama: '',
    gender: 'Laki-laki',
    tanggal: '1995-08-17',
    jam: '',
  });
  $('#pNama').value = saved.nama || '';
  $('#pGender').value = saved.gender || 'Laki-laki';
  $('#pTanggal').value = saved.tanggal || '1995-08-17';
  $('#pJam').value = saved.jam || '';

  $('#formPribadi').addEventListener('submit', e => {
    e.preventDefault();
    renderPribadi();
  });

  $('#btnCopyPribadi').addEventListener('click', async () => {
    if (!state.lastPribadiSummary) {
      renderPribadi();
    }
    try {
      await navigator.clipboard.writeText(state.lastPribadiSummary);
      showToast('Ringkasan weton disalin ke clipboard');
    } catch {
      showToast('Tidak dapat mengakses clipboard');
    }
  });

  $('#btnPrintPribadi').addEventListener('click', () => window.print());
  renderPribadi();
}

function renderPribadi() {
  const dt = parseISODate($('#pTanggal').value);
  if (!dt) return;
  const nama = $('#pNama').value.trim() || 'Pribadi';
  const gender = $('#pGender').value;
  const jam = $('#pJam').value;

  saveJSON(STORAGE_PROFILE, { nama, gender, tanggal: $('#pTanggal').value, jam });

  const w = getWetonInfo(dt.year, dt.month, dt.day);
  const magribNote = jam && Number(jam.split(':')[0]) >= 18
    ? `Lahir pukul ${jam} (setelah Magrib). Dalam penanggalan Jawa tradisional, pergantian hari dapat dihitung sejak matahari terbenam — pertimbangkan juga weton hari berikutnya.`
    : '';
  const neptuRingkas = WATAK_NEPTU_RINGKAS.find(r => w.neptu >= r.min && w.neptu <= r.max) || WATAK_NEPTU_RINGKAS[1];

  state.lastPribadiSummary = [
    `=== WetonKu — Ringkasan Pribadi ===`,
    `Nama: ${nama} (${gender})`,
    `Tanggal Lahir: ${w.tanggalID}${jam ? ` pukul ${jam}` : ''}`,
    `Weton: ${w.weton} (Neptu ${w.neptu}: ${w.hari.nama} ${w.hari.neptu} + ${w.pasaran.nama} ${w.pasaran.neptu})`,
    `Wuku: ${w.wuku} (Pawukon ke-${w.pawukon})`,
    `Kalender Jawa: ${w.jawa.day} ${w.jawa.monthName} ${w.jawa.year} (Tahun ${w.jawa.tahunNama}, Windu ${w.jawa.winduNama})`,
    `Kalender Hijriah: ${w.hijri.day} ${w.hijri.monthName} ${w.hijri.year} H`,
    `Pranotomongso: ${w.pranotomongso.mangsa}`,
    `Zodiak: ${w.zodiak.nama} | Shio: ${w.shio.nama} (${w.shio.elemen})`,
    `Pancasuda: ${w.pancasuda.nama} | Pangarasan: ${w.pangarasan.nama} | Rakam: ${w.rakam.nama}`,
  ].join('\n');

  $('#hasilPribadi').innerHTML = `
    <div class="hero-result">
      <div>
        <p class="hero-eyebrow">${esc(nama)} • ${esc(gender)} • ${esc(w.tanggalID)}</p>
        <h2 class="hero-weton">${esc(w.weton)}</h2>
        <p class="hero-meta">
          Hari <strong>${esc(w.hari.nama)}</strong> (${w.hari.neptu}) + Pasaran <strong>${esc(w.pasaran.nama)}</strong> (${w.pasaran.neptu})
          &bull; Wuku <strong>${esc(w.wuku)}</strong> (Pawukon ke-${w.pawukon})
        </p>
        ${magribNote ? `<p class="muted small" style="margin-top:0.5rem;"><em>${esc(magribNote)}</em></p>` : ''}
      </div>
      <div class="neptu-badge">
        <span class="num">${w.neptu}</span>
        <span class="lbl">Neptu</span>
      </div>
    </div>

    <div class="info-grid">
      <div class="info-tile">
        <div class="k">Kalender Jawa</div>
        <div class="v">${w.jawa.day} ${esc(w.jawa.monthName)} ${w.jawa.year}</div>
        <div class="sub">Tahun ${esc(w.jawa.tahunNama)} • Windu ${esc(w.jawa.winduNama)}</div>
      </div>
      <div class="info-tile">
        <div class="k">Kalender Hijriah</div>
        <div class="v">${w.hijri.day} ${esc(w.hijri.monthName)} ${w.hijri.year} H</div>
        <div class="sub">Perhitungan astronomis (tabular)</div>
      </div>
      <div class="info-tile">
        <div class="k">Pranotomongso</div>
        <div class="v">${esc(w.pranotomongso.mangsa)}</div>
        <div class="sub">Siklus ${w.pranotomongso.lama} hari</div>
      </div>
      <div class="info-tile">
        <div class="k">Zodiak &amp; Shio</div>
        <div class="v">${w.zodiak.simbol} ${esc(w.zodiak.nama)} • ${w.shio.simbol} ${esc(w.shio.nama)}</div>
        <div class="sub">Elemen ${esc(w.zodiak.elemen)} / ${esc(w.shio.elemen)}</div>
      </div>
      <div class="info-tile">
        <div class="k">Pancasuda</div>
        <div class="v">${esc(w.pancasuda.nama)}</div>
        <div class="sub">${esc(w.pancasuda.arti)}</div>
      </div>
      <div class="info-tile">
        <div class="k">Pangarasan</div>
        <div class="v">${esc(w.pangarasan.nama)}</div>
        <div class="sub">${esc(w.pangarasan.arti)}</div>
      </div>
      <div class="info-tile">
        <div class="k">Rakam</div>
        <div class="v">${esc(w.rakam.nama)}</div>
        <div class="sub">${esc(w.rakam.arti)}</div>
      </div>
      <div class="info-tile">
        <div class="k">Arah &amp; Warna Pasaran</div>
        <div class="v">${esc(w.pasaran.arah)}</div>
        <div class="sub">${esc(w.pasaran.warna)} • Elemen ${esc(w.pasaran.elemen)}</div>
      </div>
    </div>

    <div class="narrative-grid">
      <div class="narrative-card">
        <h3>Watak Hari &amp; Pasaran</h3>
        <p><strong>${esc(w.hari.nama)} (${esc(w.hari.saptawara)}):</strong> ${esc(WATAK_HARI[w.hari.nama])}</p>
        <p><strong>${esc(w.pasaran.nama)}:</strong> ${esc(WATAK_PASARAN[w.pasaran.nama])}</p>
      </div>
      <div class="narrative-card">
        <h3>Karakter Neptu ${w.neptu}: ${esc(neptuRingkas.judul)}</h3>
        <p>${esc(neptuRingkas.saran)}</p>
        <p><strong>Nuansa Musim (${esc(w.pranotomongso.mangsa)}):</strong> ${esc(w.pranotomongso.sifat)}</p>
      </div>
      <div class="narrative-card">
        <h3>Zodiak &amp; Shio</h3>
        <p><strong>${esc(w.zodiak.nama)} (${esc(w.zodiak.rentang)}):</strong> ${esc(ARTI_ZODIAK[w.zodiak.nama])}</p>
        <p><strong>Shio ${esc(w.shio.nama)} ${esc(w.shio.elemen)}:</strong> ${esc(ARTI_SHIO[w.shio.nama])}</p>
        ${w.shio.catatan ? `<p class="muted small"><em>${esc(w.shio.catatan)}</em></p>` : ''}
      </div>
    </div>
  `;
}

// ===== TAB 2: PERJODOHAN =====
function initPerjodohan() {
  $('#jTgl1').value = '1995-08-17';
  $('#jTgl2').value = '1997-04-21';
  $('#cjTgl').value = '1995-08-17';
  $('#cjDari').value = '1994';
  $('#cjSampai').value = '1999';

  $('#formJodoh').addEventListener('submit', e => {
    e.preventDefault();
    renderJodoh();
  });

  $('#formCariJodoh').addEventListener('submit', e => {
    e.preventDefault();
    renderCariJodoh();
  });

  $('#btnResetBobot').addEventListener('click', () => {
    state.bobot = { ...DEFAULT_BOBOT };
    saveJSON(STORAGE_BOBOT, state.bobot);
    renderBobotForm();
    renderJodoh();
    showToast('Bobot dikembalikan ke nilai default');
  });

  renderBobotForm();
  renderJodoh();
}

function renderJodoh() {
  const d1 = parseISODate($('#jTgl1').value);
  const d2 = parseISODate($('#jTgl2').value);
  if (!d1 || !d2) return;

  const n1 = $('#jNama1').value.trim() || 'Pihak Pertama';
  const n2 = $('#jNama2').value.trim() || 'Pihak Kedua';
  const w1 = getWetonInfo(d1.year, d1.month, d1.day);
  const w2 = getWetonInfo(d2.year, d2.month, d2.day);
  const res = hitungPerjodohan(w1, w2, state.bobot);

  const ringColor = res.kelas === 'good' ? '#4ec595' : res.kelas === 'mid' ? '#e6bc5a' : '#e07668';

  $('#hasilJodoh').innerHTML = `
    <div class="panel-card">
      <div class="score-hero">
        <div class="score-ring" style="--pct:${res.skorAkhir}; --ring-color:${ringColor};">
          <span>${res.skorAkhir}%</span>
        </div>
        <div style="flex:1; min-width:240px;">
          <span class="badge ${res.kelas}">${esc(res.kategori)}</span>
          <h3 style="margin-top:0.45rem; font-size:1.3rem;">${esc(n1)} &amp; ${esc(n2)}</h3>
          <p class="muted" style="margin:0.25rem 0;">
            <strong>${esc(w1.weton)}</strong> (Neptu ${w1.neptu}) + <strong>${esc(w2.weton)}</strong> (Neptu ${w2.neptu})
            = Total Neptu <strong style="color:var(--gold-bright);">${res.totalNeptu}</strong>
          </p>
          <p class="muted small" style="margin:0;">Skor dihitung dari bobot aktif Anda di tab "Atur Bobot Perhitungan".</p>
        </div>
      </div>
    </div>

    <div class="panel-card">
      <h3>Rincian Metode Perhitungan</h3>
      <div class="method-list" style="margin-top:0.75rem;">
        ${res.metode.map(m => {
          const barColor = m.warna === 'good' ? 'var(--good)' : m.warna === 'mid' ? 'var(--mid)' : 'var(--warn)';
          return `
            <div class="method-item">
              <div class="method-top">
                <strong>${esc(m.label)}</strong>
                <div>
                  <span class="badge ${m.warna}">${esc(m.hasil)} (${m.skor}%)</span>
                  <span class="muted small" style="margin-left:0.35rem;">Bobot ${m.bobot}</span>
                </div>
              </div>
              <div class="progress-bar"><div style="width:${m.skor}%; background:${barColor};"></div></div>
              <p class="muted small" style="margin:0;">${esc(m.arti)}</p>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

function renderCariJodoh() {
  const dt = parseISODate($('#cjTgl').value);
  if (!dt) return;
  const dari = Number($('#cjDari').value);
  const sampai = Number($('#cjSampai').value);
  const minScore = Number($('#cjMin').value) || 85;
  const wSelf = getWetonInfo(dt.year, dt.month, dt.day);
  const out = cariJodohTerbaik(wSelf, dari, sampai, minScore, state.bobot, 60);

  $('#hasilCariJodoh').innerHTML = `
    <div class="panel-card">
      <h3>Hasil Pencarian (${out.totalMatch} tanggal cocok, menampilkan ${out.items.length} teratas)</h3>
      <p class="muted small">Acuan Anda: <strong>${esc(wSelf.weton)}</strong> (Neptu ${wSelf.neptu}). ${out.truncatedYear ? `Rentang dipotong sampai tahun ${out.truncatedYear} (maks 15 tahun).` : ''}</p>
      ${out.items.length ? `
        <div class="table-wrap" style="margin-top:0.8rem;">
          <table>
            <thead>
              <tr>
                <th>Tanggal Lahir</th>
                <th>Weton</th>
                <th>Neptu Gab.</th>
                <th>Petung 8</th>
                <th>Petung 5</th>
                <th>Skor</th>
              </tr>
            </thead>
            <tbody>
              ${out.items.map(it => `
                <tr>
                  <td>${esc(it.tanggal.tanggalID)}</td>
                  <td>${esc(it.tanggal.weton)}</td>
                  <td>${it.totalNeptu}</td>
                  <td>${esc(it.mod8)}</td>
                  <td>${esc(it.mod5)}</td>
                  <td><span class="badge good">${it.skor}%</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      ` : `<p class="muted" style="margin-top:0.75rem;">Tidak ada tanggal yang mencapai skor minimal ${minScore}%. Coba turunkan nilai minimal atau ubah rentang tahun.</p>`}
    </div>
  `;
}

const BOBOT_LABELS = [
  ['mod8', 'Petung 8 (Pegat, Ratu, Jodoh, Topo, Tinari, Padu, Sujanan, Pesthi)'],
  ['mod5', 'Petung 5 (Sri, Lungguh, Gedhong, Lara, Pati)'],
  ['mod4', 'Petung 4 (Gento, Gembili, Sri, Punggel)'],
  ['mod7', 'Petung 7 (Pancasuda)'],
  ['pasaran', 'Harmoni Kombinasi Pasaran'],
];

function renderBobotForm() {
  $('#bobotForm').innerHTML = BOBOT_LABELS.map(([key, label]) => `
    <div class="weight-row">
      <span>${esc(label)}</span>
      <input type="range" min="0" max="100" step="5" value="${state.bobot[key]}" data-bobot="${key}" />
      <strong style="text-align:right; color:var(--gold-bright);" data-bobot-val="${key}">${state.bobot[key]}</strong>
    </div>
  `).join('');

  const updateTotal = () => {
    const total = Object.values(state.bobot).reduce((a, b) => a + b, 0);
    $('#bobotTotalInfo').textContent = `Total bobot saat ini: ${total} (otomatis dinormalisasi ke 100%).`;
  };
  updateTotal();

  $$('[data-bobot]', $('#bobotForm')).forEach(inp => {
    inp.addEventListener('input', () => {
      const k = inp.dataset.bobot;
      state.bobot[k] = Number(inp.value);
      $(`[data-bobot-val="${k}"]`).textContent = inp.value;
      saveJSON(STORAGE_BOBOT, state.bobot);
      updateTotal();
      renderJodoh();
    });
  });
}

// ===== TAB 3: KALENDER JAWA =====
function initKalender() {
  $$('[data-cal-nav]').forEach(btn => {
    btn.addEventListener('click', () => {
      const deltaMonths = Number(btn.dataset.calNav);
      const d = new Date(Date.UTC(state.calYear, state.calMonth - 1 + deltaMonths, 1));
      state.calYear = d.getUTCFullYear();
      state.calMonth = d.getUTCMonth() + 1;
      renderKalender();
    });
  });

  $('#btnCalToday').addEventListener('click', () => {
    state.calYear = today.year;
    state.calMonth = today.month;
    state.calSelected = todayISO;
    renderKalender();
  });

  $('#calJumpInput').addEventListener('change', e => {
    const dt = parseISODate(e.target.value);
    if (!dt) return;
    state.calYear = dt.year;
    state.calMonth = dt.month;
    state.calSelected = formatISODate(dt.year, dt.month, dt.day);
    renderKalender();
  });

  renderKalender();
}

function renderKalender() {
  const y = state.calYear;
  const m = state.calMonth;
  $('#calTitle').textContent = `${BULAN_MASEHI[m - 1]} ${y}`;

  const midInfo = getWetonInfo(y, m, 15);
  $('#calSubtitle').textContent = `Jawa: ${midInfo.jawa.monthName} ${midInfo.jawa.year} • Hijriah: ${midInfo.hijri.monthName} ${midInfo.hijri.year} H`;

  const firstDOW = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const startDN = dateToDayNum(y, m, 1) - firstDOW;

  const cells = [];
  for (let i = 0; i < 42; i++) {
    const dn = startDN + i;
    const d = dayNumToDate(dn);
    const info = getWetonInfo(d.year, d.month, d.day);
    const isOther = d.month !== m;
    const isToday = info.iso === todayISO;
    const isSelected = info.iso === state.calSelected;
    const hasAgenda = Boolean(state.agenda[info.iso]?.trim());
    const hasEvent = info.penanda.some(p => ['Galungan', 'Kuningan', '1 Sura'].includes(p));

    const cls = [
      'cal-cell',
      isOther ? 'other' : '',
      info.dow === 0 ? 'sun' : '',
      info.dow === 5 ? 'fri' : '',
      isToday ? 'today' : '',
      isSelected ? 'selected' : '',
    ].filter(Boolean).join(' ');

    cells.push(`
      <button type="button" class="${cls}" data-date="${info.iso}" title="${esc(info.tanggalID)} — ${esc(info.weton)}">
        <span class="cal-day">${d.day}</span>
        <span class="cal-pasaran">${esc(info.pasaran.nama)}</span>
        <span class="cal-dots">
          ${hasEvent ? '<span class="cal-dot" title="Hari tradisi"></span>' : ''}
          ${hasAgenda ? '<span class="cal-dot agenda" title="Ada agenda"></span>' : ''}
        </span>
      </button>
    `);
  }

  $('#calGrid').innerHTML = cells.join('');
  $$('.cal-cell', $('#calGrid')).forEach(btn => {
    btn.addEventListener('click', () => {
      state.calSelected = btn.dataset.date;
      const dt = parseISODate(state.calSelected);
      if (dt && (dt.month !== state.calMonth || dt.year !== state.calYear)) {
        state.calYear = dt.year;
        state.calMonth = dt.month;
      }
      renderKalender();
    });
  });

  renderKalenderDetail();
}

function renderKalenderDetail() {
  const dt = parseISODate(state.calSelected) || today;
  const w = getWetonInfo(dt.year, dt.month, dt.day);
  const noteVal = state.agenda[w.iso] || '';

  $('#calDetail').innerHTML = `
    <p class="hero-eyebrow">${esc(w.tanggalID)}</p>
    <h2 style="margin-bottom:0.2rem;">${esc(w.weton)}</h2>
    <p class="muted small" style="margin-top:0;">Neptu ${w.neptu} (${w.hari.neptu} + ${w.pasaran.neptu}) • Wuku ${esc(w.wuku)}</p>
    ${w.penanda.length ? `<div style="display:flex; gap:0.35rem; flex-wrap:wrap; margin-top:0.5rem;">${w.penanda.map(p => `<span class="badge gold">${esc(p)}</span>`).join('')}</div>` : ''}

    <div class="cal-detail-list">
      <div class="cal-detail-row"><span>Kalender Jawa</span><span>${w.jawa.day} ${esc(w.jawa.monthName)} ${w.jawa.year}</span></div>
      <div class="cal-detail-row"><span>Tahun / Windu</span><span>${esc(w.jawa.tahunNama)} / ${esc(w.jawa.winduNama)}</span></div>
      <div class="cal-detail-row"><span>Kalender Hijriah</span><span>${w.hijri.day} ${esc(w.hijri.monthName)} ${w.hijri.year} H</span></div>
      <div class="cal-detail-row"><span>Pawukon</span><span>Hari ke-${w.pawukon} / 210</span></div>
      <div class="cal-detail-row"><span>Pranotomongso</span><span>${esc(w.pranotomongso.mangsa)}</span></div>
      <div class="cal-detail-row"><span>Zodiak</span><span>${w.zodiak.simbol} ${esc(w.zodiak.nama)}</span></div>
      <div class="cal-detail-row"><span>Shio</span><span>${w.shio.simbol} ${esc(w.shio.nama)} (${esc(w.shio.elemen)})</span></div>
      <div class="cal-detail-row"><span>Pancasuda</span><span>${esc(w.pancasuda.nama)}</span></div>
      <div class="cal-detail-row"><span>Pangarasan</span><span>${esc(w.pangarasan.nama)}</span></div>
      <div class="cal-detail-row"><span>Rakam</span><span>${esc(w.rakam.nama)}</span></div>
    </div>

    <div class="btn-row" style="margin-bottom:0.5rem;">
      <button type="button" class="btn btn-sm btn-gold" id="btnRamalCalDate">Ramal Tanggal Ini</button>
      <button type="button" class="btn btn-sm btn-ghost" id="btnBioCalDate">Cek Bio Rhythm</button>
    </div>

    <div class="agenda-box">
      <label class="field">
        <span>Catatan / Agenda Lokal (tersimpan di browser)</span>
        <textarea id="calAgendaText" rows="3" placeholder="Tulis catatan atau acara untuk tanggal ini...">${esc(noteVal)}</textarea>
      </label>
      <div class="btn-row" style="margin-top:0.55rem;">
        <button type="button" class="btn btn-sm btn-ghost" id="btnSaveAgenda">Simpan Catatan</button>
        ${noteVal ? `<button type="button" class="btn btn-sm btn-ghost" id="btnDelAgenda">Hapus</button>` : ''}
      </div>
    </div>
  `;

  $('#btnRamalCalDate').addEventListener('click', () => {
    $('#pTanggal').value = w.iso;
    renderPribadi();
    switchTab('pribadi');
  });

  $('#btnBioCalDate').addEventListener('click', () => {
    $('#bioTarget').value = w.iso;
    renderBioRhythm();
    switchTab('biorhythm');
  });

  $('#btnSaveAgenda').addEventListener('click', () => {
    const val = $('#calAgendaText').value.trim();
    if (val) state.agenda[w.iso] = val;
    else delete state.agenda[w.iso];
    saveJSON(STORAGE_AGENDA, state.agenda);
    renderKalender();
    showToast('Catatan tanggal disimpan');
  });

  const delBtn = $('#btnDelAgenda');
  if (delBtn) {
    delBtn.addEventListener('click', () => {
      delete state.agenda[w.iso];
      saveJSON(STORAGE_AGENDA, state.agenda);
      renderKalender();
      showToast('Catatan tanggal dihapus');
    });
  }
}

// ===== TAB 4: BIO RHYTHM =====
function initBioRhythm() {
  const saved = loadJSON(STORAGE_PROFILE, { tanggal: '1995-08-17' });
  $('#bioBirth').value = saved.tanggal || '1995-08-17';
  $('#bioTarget').value = todayISO;

  $('#bioToggles').innerHTML = BIO_CYCLES.map(c => `
    <label class="bio-chip">
      <input type="checkbox" data-bio-toggle="${c.key}" ${state.bioActive[c.key] ? 'checked' : ''} />
      <span class="bio-swatch" style="background:${c.color};"></span>
      <span>${esc(c.label)} (${c.period} hr)</span>
    </label>
  `).join('');

  $$('[data-bio-toggle]').forEach(cb => {
    cb.addEventListener('change', () => {
      state.bioActive[cb.dataset.bioToggle] = cb.checked;
      renderBioRhythm();
    });
  });

  $$('[data-bio-shift]').forEach(btn => {
    btn.addEventListener('click', () => {
      const shift = Number(btn.dataset.bioShift);
      const dn = dateToDayNum(today.year, today.month, today.day) + shift;
      const d = dayNumToDate(dn);
      $('#bioTarget').value = formatISODate(d.year, d.month, d.day);
      renderBioRhythm();
    });
  });

  $('#formBio').addEventListener('submit', e => {
    e.preventDefault();
    renderBioRhythm();
  });

  renderBioRhythm();
}

function renderBioRhythm() {
  const birth = parseISODate($('#bioBirth').value);
  const target = parseISODate($('#bioTarget').value);
  if (!birth || !target) return;

  const res = hitungBioRhythm(birth, target);
  const activeCycles = BIO_CYCLES.filter(c => state.bioActive[c.key]);
  const svg = renderBioChartSVG(res.series, activeCycles);

  $('#hasilBio').innerHTML = `
    <div class="panel-card">
      <div class="card-head" style="margin-bottom:0.5rem;">
        <div>
          <h3>Grafik 30 Hari (±15 hari dari tanggal acuan)</h3>
          <p class="muted small">Usia hidup pada tanggal acuan: <strong>${res.daysLived.toLocaleString('id-ID')}</strong> hari.</p>
        </div>
      </div>
      ${svg}
    </div>

    <div class="info-grid">
      ${res.cycles.filter(c => state.bioActive[c.key]).map(c => {
        const badgeCls = c.nilai >= 25 ? 'good' : c.nilai <= -25 ? 'warn' : 'mid';
        return `
          <div class="info-tile" style="border-top:3px solid ${c.color};">
            <div class="k" style="color:${c.color};">${esc(c.label)} (${c.period} hari)</div>
            <div class="v">${c.nilai > 0 ? '+' : ''}${c.nilai}% <span class="badge ${badgeCls}" style="margin-left:0.35rem;">${esc(c.fase)}</span></div>
            <div class="sub">${esc(c.desc)}</div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

// ===== TAB 5: ALAT & FIRASAT =====
function initAlat() {
  $('#jkTgl1').value = '1995-08-17';
  $('#jkTgl2').value = todayISO;
  $('#jgTgl').value = todayISO;
  $('#hplHpht').value = todayISO;
  $('#djTgl').value = todayISO;

  // Selametan preset chips
  $('#presetSelametan').innerHTML = PRESET_SELAMETAN.map(p =>
    `<button type="button" class="chip-btn" data-preset-hari="${p.hari}">${esc(p.label)}</button>`
  ).join('');
  $$('[data-preset-hari]').forEach(btn => {
    btn.addEventListener('click', () => {
      $('#jgHari').value = btn.dataset.presetHari;
      renderJangka();
    });
  });

  // Durjana waktu select
  $('#djWaktu').innerHTML = DURJANA_WAKTU.map(w =>
    `<option value="${w.kode}">${esc(w.label)}</option>`
  ).join('');

  $('#formJarak').addEventListener('submit', e => { e.preventDefault(); renderJarak(); });
  $('#formJangka').addEventListener('submit', e => { e.preventDefault(); renderJangka(); });
  $('#formHpl').addEventListener('submit', e => { e.preventDefault(); renderHpl(); });
  $('#formDurjana').addEventListener('submit', e => { e.preventDefault(); renderDurjana(); });

  renderJarak();
  renderJangka();
  renderFirasat();
}

function renderJarak() {
  const d1 = parseISODate($('#jkTgl1').value);
  const d2 = parseISODate($('#jkTgl2').value);
  if (!d1 || !d2) return;
  const r = hitungJarakHari(d1, d2);
  $('#hasilJarak').innerHTML = `
    <div class="result-box">
      <p style="margin:0 0 0.4rem;">Selisih: <strong style="color:var(--gold-bright); font-size:1.2rem;">${r.abs.toLocaleString('id-ID')} hari</strong> ${r.diff < 0 ? '(mundur)' : ''}</p>
      <p class="muted small" style="margin:0;">
        ≈ ${r.weeks.toLocaleString('id-ID')} minggu ${r.remDays} hari • ${r.approxMonths} bulan • ${r.approxYears} tahun
      </p>
      <p class="muted small" style="margin:0.45rem 0 0;">
        Awal: <strong>${esc(r.w1.weton)}</strong> → Akhir: <strong>${esc(r.w2.weton)}</strong>
      </p>
    </div>
  `;
}

function renderJangka() {
  const d = parseISODate($('#jgTgl').value);
  if (!d) return;
  const offset = Number($('#jgHari').value) || 0;
  const r = hitungJangkaHari(d, offset);
  $('#hasilJangka').innerHTML = `
    <div class="result-box">
      <p style="margin:0 0 0.35rem;">Tanggal Tujuan: <strong style="color:var(--gold-bright); font-size:1.15rem;">${esc(r.target.tanggalID)}</strong></p>
      <p style="margin:0 0 0.35rem;">Weton: <strong>${esc(r.target.weton)}</strong> (Neptu ${r.target.neptu}) • Wuku ${esc(r.target.wuku)}</p>
      <p class="muted small" style="margin:0;">
        Jawa: ${r.target.jawa.day} ${esc(r.target.jawa.monthName)} ${r.target.jawa.year} • Hijriah: ${r.target.hijri.day} ${esc(r.target.hijri.monthName)} ${r.target.hijri.year} H
      </p>
    </div>
  `;
}

function renderHpl() {
  const hpht = parseISODate($('#hplHpht').value);
  if (!hpht) return;
  const siklus = Number($('#hplSiklus').value) || 28;
  const r = hitungPersalinan(hpht, siklus);
  $('#hasilHpl').innerHTML = `
    <div class="result-box">
      <p style="margin:0 0 0.35rem;">Perkiraan Lahir (HPL): <strong style="color:var(--gold-bright); font-size:1.2rem;">${esc(r.hpl.tanggalID)}</strong></p>
      <p style="margin:0 0 0.35rem;">Perkiraan Weton Lahir: <strong>${esc(r.hpl.weton)}</strong> (Neptu ${r.hpl.neptu}) • Wuku ${esc(r.hpl.wuku)}</p>
      <p class="muted small" style="margin:0;">
        ${r.usiaHari >= 0 ? `Usia kehamilan: <strong>${r.minggu} minggu ${r.sisaHari} hari</strong> (${esc(r.trimester)})` : 'Tanggal HPHT berada di masa mendatang.'}
        ${r.sisaMenujuHPL > 0 ? ` • ${r.sisaMenujuHPL} hari lagi menuju HPL.` : ''}
      </p>
    </div>
  `;
}

function renderDurjana() {
  const dt = parseISODate($('#djTgl').value);
  if (!dt) return;
  const waktuKode = $('#djWaktu').value;
  const r = hitungPetungDurjana(dt, waktuKode);
  $('#hasilDurjana').innerHTML = `
    <div class="result-box">
      <p style="margin:0 0 0.35rem;">Hari Kejadian: <strong>${esc(r.weton.weton)}</strong> (Neptu ${r.weton.neptu}) • ${esc(r.waktu.label)}</p>
      <p style="margin:0 0 0.35rem;">Arah Simbolis Tradisi: <strong style="color:var(--gold-bright);">${esc(r.arahTradisi)}</strong> • Asosiasi Warna: ${esc(r.warnaAsosiasi)}</p>
      <p style="margin:0 0 0.35rem;">Catatan Peluang (Tradisi): ${esc(r.peluang)}</p>
      <p class="muted small" style="margin:0;">Saran praktis: ${esc(r.waktu.ket)}</p>
    </div>
  `;
}

function renderFirasat() {
  const html = Object.values(FIRASAT_KATEGORI).map(kat => `
    <div>
      <h4 style="color:var(--gold); margin:0.6rem 0 0.4rem;">${esc(kat.judul)}</h4>
      <div class="firasat-grid">
        ${kat.item.map(it => `
          <div class="firasat-item">
            <h4>${esc(it.tanda)}</h4>
            ${it.makna ? `<p>${esc(it.makna)}</p>` : `
              <p><strong>Pagi:</strong> ${esc(it.pagi)}</p>
              <p><strong>Siang/Sore:</strong> ${esc(it.siang)}</p>
              <p><strong>Malam:</strong> ${esc(it.malam)}</p>
            `}
          </div>
        `).join('')}
      </div>
    </div>
  `).join('');
  $('#firasatContainer').innerHTML = html;
}

init();
