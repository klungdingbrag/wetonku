// WetonKu — Lightweight interactive SVG Bio Rhythm Chart (zero external dependencies)

import { BULAN_MASEHI } from './calendar-core.js';

export function renderBioChartSVG(series, activeCycles) {
  const W = 760;
  const H = 290;
  const padL = 44;
  const padR = 20;
  const padT = 22;
  const padB = 42;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const midY = padT + plotH / 2;

  const xOf = idx => padL + (idx / (series.length - 1)) * plotW;
  const yOf = val => midY - (val / 100) * (plotH / 2);

  // Horizontal grid lines
  const gridLevels = [100, 50, 0, -50, -100];
  const grids = gridLevels
    .map(lv => {
      const y = yOf(lv).toFixed(1);
      const isZero = lv === 0;
      return `
        <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}"
              stroke="${isZero ? 'rgba(226,184,87,0.55)' : 'rgba(255,255,255,0.09)'}"
              stroke-width="${isZero ? 1.5 : 1}"
              stroke-dasharray="${isZero ? '' : '4 4'}" />
        <text x="${padL - 8}" y="${Number(y) + 4}" text-anchor="end" fill="#a8b5ab" font-size="11">${lv > 0 ? '+' : ''}${lv}%</text>
      `;
    })
    .join('');

  // Vertical day ticks (every 3 days + target day 0)
  const ticks = series
    .map((pt, i) => {
      const isTarget = pt.offset === 0;
      if (!isTarget && pt.offset % 3 !== 0) return '';
      const x = xOf(i).toFixed(1);
      const label = isTarget
        ? `${pt.date.day} ${BULAN_MASEHI[pt.date.month - 1].slice(0, 3)}`
        : `${pt.date.day}`;
      return `
        <line x1="${x}" y1="${padT}" x2="${x}" y2="${H - padB}"
              stroke="${isTarget ? 'rgba(226,184,87,0.8)' : 'rgba(255,255,255,0.06)'}"
              stroke-width="${isTarget ? 1.8 : 1}"
              stroke-dasharray="${isTarget ? '5 3' : ''}" />
        <text x="${x}" y="${H - padB + 18}" text-anchor="middle"
              fill="${isTarget ? '#f0cf79' : '#94a399'}"
              font-weight="${isTarget ? '700' : '400'}" font-size="${isTarget ? 11.5 : 10.5}">${label}</text>
      `;
    })
    .join('');

  // Wave paths
  const targetIdx = series.findIndex(p => p.offset === 0);
  const paths = activeCycles
    .map(c => {
      const d = series
        .map((pt, i) => `${i === 0 ? 'M' : 'L'}${xOf(i).toFixed(1)},${yOf(pt[c.key]).toFixed(1)}`)
        .join(' ');
      const cx = xOf(targetIdx).toFixed(1);
      const cy = yOf(series[targetIdx][c.key]).toFixed(1);
      return `
        <path d="${d}" fill="none" stroke="${c.color}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
        <circle cx="${cx}" cy="${cy}" r="5" fill="${c.color}" stroke="#0d1b16" stroke-width="2">
          <title>${c.label}: ${Math.round(series[targetIdx][c.key])}%</title>
        </circle>
      `;
    })
    .join('');

  return `
    <svg viewBox="0 0 ${W} ${H}" class="bio-svg" role="img" aria-label="Grafik siklus biorhythm 30 hari">
      ${grids}
      ${ticks}
      ${paths}
      <text x="${xOf(targetIdx).toFixed(1)}" y="${padT - 7}" text-anchor="middle" fill="#f0cf79" font-size="11" font-weight="600">Tanggal Acuan</text>
    </svg>
  `;
}
