// Tampilan dan interaksi CekGenangan. Halaman dipilih dari alamat: #/home, #/map, dst.

const ITS_CENTER = [-7.2830, 112.7945];

const ICONS = {
  drop: '<path d="M12 2s6 6.1 6 12a6 6 0 0 1-12 0c0-5.9 6-12 6-12Z"/><path d="M9 15.5c.6 1 1.5 1.5 2.8 1.5"/>',
  pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  map: '<path d="m3 6 5-3 8 3 5-3v15l-5 3-8-3-5 3V6Z"/><path d="M8 3v15M16 6v15"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  depth: '<path d="M3 8c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 2-2M3 13c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 2-2M3 18c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 2-2"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  back: '<path d="M19 12H5M11 18l-6-6 6-6"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
  shield: '<path d="M12 3 4.5 6v5.5c0 4.7 3.2 7.8 7.5 9.5 4.3-1.7 7.5-4.8 7.5-9.5V6L12 3Z"/><path d="M12 8v4M12 16h.01"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  home: '<path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10M9 20v-6h6v6"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M5 20h14"/>',
  locate: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  chevron: '<path d="m8 10 4 4 4-4"/>',
};

const view = document.getElementById('view');
let maps = [];

/* ---------- Data ---------- */

function readStorage() {
  try { return localStorage.getItem(STORAGE_KEY); } catch { return null; }
}

function allReports() {
  return [...parseStored(readStorage()), ...seedReports()];
}

// Melempar error bila penyimpanan penuh atau diblokir, agar formulir tidak hilang.
function saveReport(report) {
  const raw = localStorage.getItem(STORAGE_KEY);
  const list = parseStored(raw);
  // Simpan salinan bila ada data lama yang tidak terbaca, supaya tidak tertimpa diam-diam.
  if (raw && raw !== JSON.stringify(list)) localStorage.setItem(`${STORAGE_KEY}.cadangan`, raw);
  localStorage.setItem(STORAGE_KEY, JSON.stringify([report, ...list]));
}

/* ---------- Bantuan tampilan ---------- */

const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const icon = (name, size = 20) => `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
const formatTime = iso => new Date(iso).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const detailLink = r => `#/detail/${encodeURIComponent(r.id)}`;
const demoLabel = '<span class="demo-label"><span></span> Data Simulasi</span>';
const levelBadge = r => `<span class="status status-${LEVELS[r.level].tone}"><span></span>${LEVELS[r.level].label}</span>`;
const mineTag = r => r.mine ? '<span class="mine-tag">Laporanmu</span>' : '';
const button = (label, go, variant = 'primary', withArrow = true) =>
  `<button type="button" class="btn btn-${variant}" data-go="${go}">${label}${withArrow ? icon('arrow', 18) : ''}</button>`;
const legend = () => `<div class="legend">${Object.values(LEVELS).map(l => `<span><i class="dot ${l.tone}"></i>${l.label}</span>`).join('')}</div>`;
const safetyBanner = (compact = '') => `<div class="safety-banner ${compact}"><span class="safety-icon">${icon('shield')}</span><div><strong>Utamakan keselamatan</strong><p>Jangan menggunakan aplikasi saat sedang berkendara. Berhenti terlebih dahulu di tempat yang aman.</p></div></div>`;
const sectionHead = (eyebrow, title, description, action = '') =>
  `<div class="section-head"><div><span class="eyebrow">${eyebrow}</span><h2>${title}</h2><p>${description}</p></div>${action}</div>`;
const selectField = (id, label, placeholder, options, selected = '') =>
  `<label class="select-field"><select id="${id}" aria-label="${label}"><option value="">${placeholder}</option>${options.map(([v, t]) => `<option value="${v}"${v === selected ? ' selected' : ''}>${t}</option>`).join('')}</select>${icon('chevron', 17)}</label>`;
const filterBar = (filters = {}) => `<div class="filter-bar" role="search">
  <label class="search-field">${icon('search')}<input id="f-q" type="search" placeholder="Cari lokasi..." aria-label="Cari lokasi"></label>
  ${selectField('f-level', 'Filter tingkat genangan', 'Semua tingkat', Object.entries(LEVELS).map(([k, v]) => [k, v.label]), filters.level)}
  ${selectField('f-status', 'Filter status laporan', 'Semua status', Object.entries(STATUSES), filters.status)}
</div>`;

function bindFilters(onChange) {
  const read = () => ({ q: view.querySelector('#f-q').value, level: view.querySelector('#f-level').value, status: view.querySelector('#f-status').value });
  view.querySelector('.filter-bar').addEventListener('input', () => onChange(read()));
  return read;
}

let flashTimer;
function flash(message, type = 'warning') {
  const box = document.getElementById('flash');
  box.innerHTML = `<div class="alert alert-${type}">${esc(message)}</div>`;
  clearTimeout(flashTimer);
  flashTimer = setTimeout(() => { box.innerHTML = ''; }, 6000);
}

/* ---------- Peta ---------- */

function createMap(element, options = {}) {
  if (!window.L) {
    element.innerHTML = '<div class="map-error">Peta gagal dimuat. Periksa koneksi internet lalu muat ulang halaman.</div>';
    return null;
  }
  const map = L.map(element, options).setView(ITS_CENTER, 15);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(map);
  maps.push(map);
  return map;
}

// Peta kecil tidak bisa digeser di HP, supaya usapan jari tetap menggulir halaman.
const miniMapOptions = () => ({ scrollWheelZoom: false, dragging: !window.L?.Browser.mobile });

const pinIcon = tone=> L.divIcon({ className: `pin-icon ${tone}`, html: icon('pin', 38), iconSize: [38, 38], iconAnchor: [19, 35], popupAnchor: [0, -32] });

function addMarker(map, r) {
  const title = `${r.location} — genangan ${LEVELS[r.level].label}`;
  return L.marker([r.lat, r.lng], { icon: pinIcon(LEVELS[r.level].tone), title, alt: title })
    .addTo(map)
    .bindPopup(`<div class="map-card-popup">${levelBadge(r)}<strong>${esc(r.location)}</strong>
      <small>Tinggi air ± ${r.height} cm · ${formatTime(r.time)}<br>${STATUSES[r.status]} · Simulasi prototype</small>
      <a class="text-link" href="${detailLink(r)}">Lihat Detail ${icon('arrow', 15)}</a></div>`);
}

const fit = (map, list, maxZoom = 16) => {
  // Tanpa animasi: Leaflet mengabaikan perpindahan baru saat animasi zoom masih berjalan (mis. mengetik cepat).
  if (list.length) map.fitBounds(list.map(r => [r.lat, r.lng]), { padding: [50, 50], maxZoom, animate: false });
};

function locateUser(map, onFound) {
  if (!navigator.geolocation) return flash('Browser ini tidak mendukung fitur lokasi.');
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => { if (maps.includes(map)) onFound([coords.latitude, coords.longitude]); },
    () => flash('Lokasi tidak bisa diakses. Izinkan akses lokasi di browser, atau geser peta secara manual.'),
    { timeout: 10000 },
  );
}

/* ---------- Beranda ---------- */

function reportCard(r) {
  return `<article class="report-card">
    <div class="report-card-top">${levelBadge(r)}${mineTag(r)}</div>
    <h3>${esc(r.location)}</h3>
    <div class="report-meta"><span>${icon('clock', 17)} ${formatTime(r.time)}</span><span>${icon('depth', 17)} ± ${r.height} cm</span></div>
    <p>${esc(r.description)}</p>
    <button class="text-link" data-go="${detailLink(r)}">Lihat Detail ${icon('arrow', 17)}</button>
  </article>`;
}

function homePage() {
  const reports = filterReports(allReports());
  const count = level => reports.filter(r => r.level === level).length;
  view.innerHTML = `<main>
    <section class="hero page-shell">
      <div class="hero-copy">
        ${demoLabel}
        <h1>Cek kondisi jalan.<br><span>Berangkat lebih siap.</span></h1>
        <p>CekGenangan membantu mahasiswa ITS dan warga sekitar melihat laporan genangan air di jalan, serta membagikan kondisi yang mereka temui.</p>
        <div class="hero-actions">${button('Lihat Peta Genangan', '#/map')}${button('Laporkan Genangan', '#/report', 'secondary', false)}</div>
        <div class="hero-trust"><span>${icon('shield', 17)} Informasi berbasis komunitas</span><span>${icon('clock', 17)} Diperbarui oleh pengguna</span></div>
      </div>
      <div class="hero-visual">
        <div class="hero-map-card">
          <div class="map-card-head"><div><span>Kondisi kawasan</span><strong>ITS &amp; Keputih</strong></div><span class="live-demo">SIMULASI</span></div>
          <div class="leaflet-box mini-map" id="hero-map" aria-label="Peta ringkas genangan"></div>
        </div>
        <div class="decor-circle one"></div><div class="decor-circle two"></div>
      </div>
    </section>

    <section class="summary-section page-shell">
      <div class="summary-title"><div><span>Ringkasan laporan</span><p>Data awal adalah simulasi untuk pengujian prototype</p></div>${demoLabel}</div>
      <div class="summary-grid four">
        <div class="summary-card neutral"><span class="summary-icon">${icon('list')}</span><div><strong>${reports.length}</strong><span>Total laporan</span></div><button data-go="#/reports" aria-label="Lihat semua laporan">${icon('arrow')}</button></div>
        ${Object.entries(LEVELS).map(([key, l]) => `<div class="summary-card ${l.tone}"><span class="summary-icon">${icon('depth')}</span><div><strong>${count(key)}</strong><span>Genangan ${l.label}</span></div><button data-go="#/reports?level=${key}" aria-label="Lihat laporan genangan ${l.label}">${icon('arrow')}</button></div>`).join('')}
      </div>
    </section>

    <section class="content-section page-shell">
      ${sectionHead('Cara Kerja', 'Tiga langkah sebelum dan saat di jalan', 'Cek peta, baca detail, lalu bagikan kondisi yang kamu lihat.')}
      <div class="reading-steps">
        <div><span>01</span><strong>Cek peta</strong><p>Lihat titik genangan di sekitar rute yang akan dilewati.</p></div>
        <div><span>02</span><strong>Baca detail</strong><p>Periksa tingkat genangan, tinggi air, foto, dan waktu laporan.</p></div>
        <div><span>03</span><strong>Bagikan kondisi</strong><p>Laporkan genangan yang kamu temui dari tempat yang aman.</p></div>
      </div>
    </section>

    <section class="page-shell">
      ${sectionHead('Tingkat Genangan', 'Kenali tiga kategori', 'Warna penanda pada peta mengikuti kategori ini.')}
      ${levelCards()}
      <p class="demo-note">${icon('info', 17)} Tidak adanya laporan bukan berarti jalan aman.</p>
    </section>

    <section class="latest-section" style="margin-top:60px">
      <div class="page-shell">
        ${sectionHead('Laporan Terbaru', 'Informasi dari komunitas', 'Bandingkan waktu dan kondisi laporan sebelum menentukan perjalanan.', `<button class="text-link" data-go="#/reports">Lihat semua laporan ${icon('arrow')}</button>`)}
        <div class="report-grid">${reports.slice(0, 3).map(reportCard).join('')}</div>
      </div>
    </section>
    <section class="page-shell safety-wrap">${safetyBanner()}</section>
  </main>`;

  const map = createMap(view.querySelector('#hero-map'), miniMapOptions());
  if (map) { reports.forEach(r => addMarker(map, r)); fit(map, reports); }
}

function levelCards() {
  return `<div class="guide-grid">${Object.values(LEVELS).map((l, i) => `<article class="guide-card g-${l.tone}">
    <div class="guide-card-top"><span class="guide-number">0${i + 1}</span><span class="status status-${l.tone}"><span></span>Saran: ${l.saran}</span></div>
    <span class="guide-icon">${icon('depth', 30)}</span><h2>${l.label}</h2><p>${l.text}</p></article>`).join('')}</div>`;
}

/* ---------- Peta ---------- */

function mapPage(_, params) {
  const reports = filterReports(allReports());
  const focus = reports.find(r => r.id === params.get('focus'));
  view.innerHTML = `<main class="page-shell inner-page map-page">
    <div class="page-title-row"><div>${demoLabel}<h1>Peta Genangan</h1><p>Laporan kondisi jalan di kawasan ITS dan Keputih.</p></div></div>
    ${filterBar()}
    <div class="results-line"><span id="map-count" role="status"></span><span>Data simulasi · bukan kondisi aktual</span></div>
    <div class="map-layout">
      <aside class="location-panel"><div class="panel-title"><strong>Daftar lokasi</strong></div><div class="location-list" id="location-list"></div></aside>
      <div class="large-map-wrap">
        <div class="leaflet-box" id="main-map" aria-label="Peta genangan"></div>
        <button type="button" class="locate-button" id="locate" title="Lokasi saya" aria-label="Tampilkan lokasi saya">${icon('locate')}</button>
        <div class="map-legend-box"><strong>Tingkat genangan</strong>${legend()}</div>
      </div>
    </div>
    <p class="demo-note">${icon('info', 17)} Ketuk penanda untuk melihat ringkasan laporan.</p>
  </main>`;

  const map = createMap(view.querySelector('#main-map'));
  const markers = new Map();
  const list = view.querySelector('#location-list');
  let me;

  function show(filtered) {
    view.querySelector('#map-count').textContent = filtered.length ? `Menampilkan ${filtered.length} laporan` : 'Tidak ada laporan yang cocok. Ubah kata kunci atau filter.';
    list.innerHTML = filtered.length
      ? filtered.map(r => `<button type="button" data-id="${esc(r.id)}"><span class="list-pin ${LEVELS[r.level].tone}">${icon('pin', 19)}</span><span><strong>${esc(r.location)}</strong><small>${formatTime(r.time)}</small></span>${levelBadge(r)}</button>`).join('')
      : `<div class="mini-empty">${icon('search')}<strong>Tidak ditemukan</strong><span>Coba ubah kata kunci atau filter.</span></div>`;
    if (!map) return;
    markers.forEach(m => m.remove());
    markers.clear();
    filtered.forEach(r => markers.set(r.id, addMarker(map, r)));
  }

  function select(id) {
    const marker = markers.get(id);
    if (!marker) return;
    map.setView(marker.getLatLng(), 17, { animate: false });
    marker.openPopup();
    list.querySelectorAll('button').forEach(b => b.classList.toggle('active', b.dataset.id === id));
  }

  list.addEventListener('click', e => { const item = e.target.closest('[data-id]'); if (item) select(item.dataset.id); });
  bindFilters(filters => {
    const filtered = filterReports(reports, filters);
    show(filtered);
    if (map) fit(map, filtered);
  });
  view.querySelector('#locate').addEventListener('click', () => {
    if (!map) return;
    locateUser(map, point => {
      me?.remove();
      me = L.circleMarker(point, { radius: 9, color: '#fff', weight: 3, fillColor: '#247ba0', fillOpacity: 1 }).addTo(map).bindPopup('Lokasimu saat ini');
      map.setView(point, 16);
      me.openPopup();
    });
  });

  show(reports);
  if (map) { if (focus) select(focus.id); else fit(map, reports); }
}

/* ---------- Detail ---------- */

function detailPage(id, params) {
  const r = allReports().find(item => item.id === id);
  if (!r) {
    view.innerHTML = `<main class="page-shell inner-page"><div class="empty-state"><span>${icon('search', 30)}</span><h2>Laporan tidak ditemukan</h2><p>Laporan ini tidak tersimpan di perangkat ini.</p>${button('Lihat Daftar Laporan', '#/reports')}</div></main>`;
    return;
  }
  const level = LEVELS[r.level];
  const mapLink = `#/map?focus=${encodeURIComponent(r.id)}`;
  const success = params.has('baru') ? `<div class="alert alert-success success-alert" role="alert">
      <span><strong>Laporan berhasil dikirim!</strong> Tersimpan di perangkat ini (simulasi, tidak dikirim ke layanan sungguhan).</span>
      <span class="d-flex flex-wrap gap-2">${button('Lihat di Peta', mapLink)}${button('Lihat Daftar Laporan', '#/reports', 'secondary', false)}</span></div>` : '';
  const stat = (name, label, value) => `<div><span class="stat-icon">${icon(name)}</span><span>${label}<strong>${value}</strong></span></div>`;

  view.innerHTML = `<main class="page-shell inner-page detail-page">
    ${success}
    <button class="back-link" data-go="${mapLink}">${icon('back')} Kembali ke Peta</button>
    <div class="detail-heading"><div><div class="detail-code">${demoLabel}${mineTag(r)}</div><h1>${esc(r.location)}</h1><p>Koordinat ${r.lat.toFixed(5)}, ${r.lng.toFixed(5)}</p></div>${levelBadge(r)}</div>
    <div class="detail-layout">
      <div class="detail-main">
        ${r.photo
          ? `<figure class="detail-photo"><img src="${esc(r.photo)}" alt="Foto genangan di ${esc(r.location)}"><figcaption>${r.mine ? 'Foto dari pelapor' : 'Ilustrasi simulasi, bukan foto asli lokasi'}</figcaption></figure>`
          : `<div class="notice-card">${icon('info')}<p>Pelapor tidak menyertakan foto.</p></div>`}
        <div class="detail-card">
          <div class="detail-stats">
            ${stat('shield', 'Tingkat genangan', level.label)}
            ${stat('depth', 'Perkiraan ketinggian air', `± ${r.height} cm`)}
            ${stat('check', 'Status laporan', STATUSES[r.status])}
            ${stat('clock', 'Waktu laporan', formatTime(r.time))}
          </div>
          <div class="status-explanation ${level.tone}">${icon('info')}<div><strong>Saran: ${level.saran}</strong><p>${level.text}</p></div></div>
          <div class="report-note"><span>Kondisi jalan menurut pelapor</span><p>“${esc(r.description)}”</p></div>
          <div class="report-note"><span>Pelapor</span><p>${esc(r.reporter || 'Pengguna Anonim')}</p></div>
        </div>
        <div class="leaflet-box mini-map" id="detail-map" aria-label="Peta lokasi laporan"></div>
      </div>
      <aside class="detail-sidebar">
        <div class="action-card"><span class="action-icon">${icon('drop')}</span><h3>Melihat genangan lain?</h3><p>Bantu pengguna lain dengan membagikan kondisi yang kamu lihat.</p>${button('Laporkan Genangan', '#/report')}${button('Kembali ke Peta', mapLink, 'secondary', false)}</div>
        <div class="notice-card">${icon('info')}<p>Informasi berasal dari laporan pengguna. Kondisi sebenarnya dapat berubah sewaktu-waktu.</p></div>
      </aside>
    </div>
  </main>`;

  const map = createMap(view.querySelector('#detail-map'), miniMapOptions());
  if (map) { addMarker(map, r); map.setView([r.lat, r.lng], 17); }
}

/* ---------- Daftar laporan ---------- */

function reportRow(r) {
  return `<div class="wide-report">
    <div class="report-photo">${r.photo ? `<img src="${esc(r.photo)}" alt="" loading="lazy">` : icon('pin')}</div>
    <div class="wide-main"><div><h3>${esc(r.location)}</h3>${mineTag(r)}</div><p>${esc(r.description)}</p><p>${icon('depth', 14)} ± ${r.height} cm · ${formatTime(r.time)}</p>
      <span class="verification ${r.status === 'terverifikasi' ? 'verified' : ''}">${icon(r.status === 'terverifikasi' ? 'check' : 'clock', 13)}${STATUSES[r.status]}</span></div>
    <div class="wide-action">${levelBadge(r)}<button class="text-link" data-go="${detailLink(r)}">Lihat Detail ${icon('arrow')}</button></div>
  </div>`;
}

function reportsPage(_, params) {
  const reports = allReports();
  const level = Object.hasOwn(LEVELS, params.get('level')) ? params.get('level') : '';
  view.innerHTML = `<main class="page-shell inner-page reports-page">
    <div class="page-title-row"><div>${demoLabel}<h1>Daftar Laporan</h1><p>Informasi kondisi jalan yang dibagikan oleh pengguna.</p></div><span class="sort-label">${icon('clock')} Terbaru lebih dulu</span></div>
    ${filterBar({ level })}
    <div class="results-line"><span id="result-count" role="status"></span><span>Data simulasi · bukan kondisi aktual</span></div>
    <div id="results"></div>
    <div class="notice-card full">${icon('info')}<p><strong>Tidak ada laporan bukan berarti jalan aman.</strong> Selalu perhatikan kondisi jalan secara langsung.</p></div>
  </main>`;

  const results = view.querySelector('#results');
  function show(filters) {
    const filtered = filterReports(reports, filters);
    view.querySelector('#result-count').textContent = `Menampilkan ${filtered.length} laporan`;
    results.innerHTML = filtered.length
      ? `<div class="reports-list">${filtered.map(reportRow).join('')}</div>`
      : `<div class="empty-state"><span>${icon('search', 30)}</span><h2>Tidak ada laporan untuk filter ini</h2><p>Coba ubah kata kunci atau filter.</p><button type="button" class="btn btn-secondary" id="reset">Atur Ulang Filter</button></div>`;
    results.querySelector('#reset')?.addEventListener('click', () => {
      view.querySelectorAll('.filter-bar input, .filter-bar select').forEach(el => { el.value = ''; });
      show({});
    });
  }
  const read = bindFilters(show);
  show(read());
}

/* ---------- Formulir ---------- */

// Foto diperkecil agar muat di LocalStorage (kapasitasnya hanya sekitar 5 MB).
async function compressPhoto(file) {
  if (!file.type.startsWith('image/')) throw new Error('File harus berupa gambar.');
  if (file.size > 15 * 1024 * 1024) throw new Error('Ukuran foto maksimal 15 MB.');
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode().catch(() => { throw new Error('Foto tidak bisa dibaca. Gunakan format JPG atau PNG.'); });
    const scale = Math.min(1, 900 / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.7);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function formSection(number, title, tag, body, description = '') {
  return `<section class="form-section"><div class="form-section-title"><span>${number}</span><div><h2>${title} ${tag}</h2>${description ? `<p>${description}</p>` : ''}</div></div><div class="form-section-body">${body}</div></section>`;
}

const errorSlot = key => `<p class="error-message" id="err-${key}"></p>`;

function reportPage() {
  const required = '<b aria-label="wajib">*</b>';
  view.innerHTML = `<main class="form-page"><div class="page-shell inner-page">
    <button class="back-link" data-go="#/home">${icon('back')} Kembali</button>
    <div class="form-intro">${demoLabel}<h1>Laporkan Genangan</h1><p>Bantu pengguna jalan lain mengetahui kondisi jalan yang kamu lihat.</p></div>
    ${safetyBanner('compact')}
    <form class="report-form" id="report-form" novalidate>
      <div class="form-progress"><span>Informasi laporan</span><span>Kolom bertanda <b>*</b> wajib diisi</span></div>
      ${formSection(1, 'Lokasi', required, `<label class="field"><span>Nama atau lokasi genangan</span><input class="form-control" name="location" maxlength="80" placeholder="Contoh: Jalan Keputih, depan minimarket" autocomplete="off"></label>${errorSlot('location')}`)}
      ${formSection(2, 'Titik pada Peta', required, `<div class="leaflet-box pick-map" id="pick-map" aria-label="Peta pemilihan lokasi"></div>
        <button type="button" class="btn btn-secondary mb-3" id="use-location">${icon('locate', 18)} Gunakan lokasi saya</button>
        <div class="row g-2"><label class="field col-6 m-0"><span>Latitude</span><input class="form-control" name="lat" readonly placeholder="Otomatis"></label><label class="field col-6 m-0"><span>Longitude</span><input class="form-control" name="lng" readonly placeholder="Otomatis"></label></div>${errorSlot('point')}`, 'Klik peta pada titik genangan. Penanda bisa digeser.')}
      ${formSection(3, 'Tingkat Genangan', required, `<div class="choice-grid" role="radiogroup" aria-label="Tingkat genangan">${Object.entries(LEVELS).map(([key, l]) => `<label class="choice"><input type="radio" name="level" value="${key}"><span><strong>${l.label}</strong><small>${l.text}</small></span></label>`).join('')}</div>${errorSlot('level')}`)}
      ${formSection(4, 'Ketinggian Air', required, `<label class="field"><span>Perkiraan ketinggian air (cm)</span><input class="form-control" name="height" type="number" inputmode="numeric" min="1" max="200" placeholder="Contoh: 20"></label>${errorSlot('height')}`, 'Perkirakan dari tempat yang aman. Mata kaki sekitar 10 cm, setengah betis sekitar 25 cm.')}
      ${formSection(5, 'Kondisi Jalan', required, `<label class="field"><span>Deskripsi kondisi jalan</span><textarea name="description" maxlength="300" placeholder="Jelaskan kondisi jalan yang kamu lihat..."></textarea></label>${errorSlot('description')}`)}
      ${formSection(6, 'Foto', '<small>Opsional</small>', `<label class="upload-zone" id="upload-zone"><input type="file" id="photo" accept="image/*"><span>${icon('upload')}</span><strong id="photo-name">Unggah foto kondisi jalan</strong><small>JPG atau PNG, maksimal 15 MB</small></label>
        <img class="photo-preview" id="preview" alt="Pratinjau foto yang dipilih" hidden>
        <button type="button" class="btn btn-secondary mt-2" id="remove-photo" hidden>Hapus foto</button>${errorSlot('photo')}
        <p class="privacy-note">${icon('shield', 18)} Hindari foto yang menampilkan wajah, pelat nomor, atau informasi pribadi orang lain.</p>`)}
      ${formSection(7, 'Waktu Laporan', '', '<p class="privacy-note">Waktu dicatat otomatis saat laporan dikirim.</p>')}
      <div class="form-alert" id="form-alert" role="alert" hidden>${icon('info')}<span></span></div>
      <div class="form-actions"><button type="button" class="btn btn-secondary" data-go="#/home">Batal</button><button type="submit" class="btn btn-primary" id="send">Kirim Laporan ${icon('arrow', 18)}</button></div>
    </form>
  </div></main>`;

  const form = view.querySelector('#report-form');
  const $ = selector => view.querySelector(selector);
  let photo = '';
  let photoJob = 0;

  const map = createMap($('#pick-map'));
  let marker;
  function setPoint([lat, lng]) {
    form.elements.lat.value = lat.toFixed(6);
    form.elements.lng.value = lng.toFixed(6);
    $('#err-point').textContent = '';
    if (marker) return marker.setLatLng([lat, lng]);
    marker = L.marker([lat, lng], { draggable: true, icon: pinIcon('pick'), alt: 'Titik genangan yang dipilih' }).addTo(map);
    marker.on('dragend', () => { const p = marker.getLatLng().wrap(); setPoint([p.lat, p.lng]); });
  }
  map?.on('click', e => { const p = e.latlng.wrap(); setPoint([p.lat, p.lng]); });
  $('#use-location').addEventListener('click', () => {
    if (!map) return flash('Peta belum termuat.');
    locateUser(map, point => { setPoint(point); map.setView(point, 17); });
  });

  function showPhoto(data, name) {
    photo = data;
    $('#preview').hidden = $('#remove-photo').hidden = !data;
    if (data) $('#preview').src = data; else $('#preview').removeAttribute('src');
    $('#upload-zone').classList.toggle('has-file', !!data);
    $('#photo-name').textContent = data ? name : 'Unggah foto kondisi jalan';
  }
  $('#photo').addEventListener('change', async e => {
    const file = e.target.files[0];
    if (!file) return;
    const job = ++photoJob;
    $('#err-photo').textContent = '';
    $('#send').disabled = true;
    try {
      const data = await compressPhoto(file);
      if (job === photoJob) showPhoto(data, file.name);
    } catch (error) {
      if (job === photoJob) { showPhoto(''); $('#err-photo').textContent = error.message; }
    } finally {
      if (job === photoJob) $('#send').disabled = false;
    }
  });
  $('#remove-photo').addEventListener('click', () => { photoJob++; $('#photo').value = ''; $('#send').disabled = false; showPhoto(''); });

  // Pesan kesalahan hilang begitu kolomnya diperbaiki.
  form.addEventListener('input', e => { const slot = $(`#err-${e.target.name}`); if (slot) slot.textContent = ''; });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const data = Object.fromEntries(['location', 'lat', 'lng', 'level', 'height', 'description'].map(name => [name, form.elements[name].value]));
    const errors = validateReport(data);
    ['location', 'point', 'level', 'height', 'description'].forEach(key => { $(`#err-${key}`).textContent = errors[key] || ''; });
    const alertBox = $('#form-alert');
    const showAlert = text => { alertBox.hidden = false; alertBox.querySelector('span').textContent = text; };
    const invalid = Object.keys(errors);
    if (invalid.length) {
      showAlert(`Laporan belum lengkap. Periksa ${invalid.length} bagian yang ditandai.`);
      $(`#err-${invalid[0]}`).closest('.form-section').scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const now = Date.now();
    const report = {
      id: `L${now.toString(36)}`,
      location: data.location.trim(),
      lat: Number(data.lat),
      lng: Number(data.lng),
      level: data.level,
      height: Number(data.height),
      description: data.description.trim(),
      photo,
      time: new Date(now).toISOString(),
      status: 'menunggu',
      reporter: `Pengguna Anonim #${String(now).slice(-4)}`,
      mine: true,
    };
    try {
      saveReport(report);
    } catch {
      showAlert(photo ? 'Gagal menyimpan: penyimpanan browser penuh atau diblokir. Coba hapus foto lalu kirim lagi.' : 'Gagal menyimpan: penyimpanan browser penuh atau diblokir.');
      return;
    }
    location.hash = `${detailLink(report)}?baru=1`;
  });
}

/* ---------- Panduan ---------- */

function guidePage() {
  view.innerHTML = `<main class="guide-page">
    <section class="guide-hero"><div class="page-shell"><span class="eyebrow light">Panduan CekGenangan</span><h1>Pahami tingkat genangan.<br>Ambil keputusan dengan bijak.</h1><p>Pelajari arti setiap kategori dan cara membagikan laporan secara aman.</p></div></section>
    <section class="page-shell guide-content">
      ${sectionHead('Arti Kategori', 'Tiga tingkat genangan', 'Kategori merangkum laporan pengguna, bukan jaminan kondisi aktual.')}
      ${levelCards()}
      <div class="report-reading"><div><span class="eyebrow">Membaca Laporan</span><h2>Periksa konteks, bukan hanya warna</h2></div><div class="reading-steps">
        <div><span>01</span><strong>Lihat waktu laporan</strong><p>Utamakan informasi dengan waktu pengamatan terbaru.</p></div>
        <div><span>02</span><strong>Bandingkan kondisi</strong><p>Periksa tinggi air, deskripsi, dan foto bila tersedia.</p></div>
        <div><span>03</span><strong>Cek status</strong><p>Status "Menunggu verifikasi" berarti laporan belum dikonfirmasi.</p></div></div></div>
      <div class="how-layout"><div><span class="eyebrow">Pelaporan</span><h2>Cara melaporkan kondisi</h2><p>Bagikan informasi seperlunya tanpa mengabaikan keselamatan.</p>${button('Mulai Buat Laporan', '#/report')}</div>
        <ol>${['Berhenti di tempat yang aman', 'Tentukan lokasi genangan', 'Isi kondisi genangan', 'Tambahkan foto bila perlu', 'Kirim laporan'].map((x, i) => `<li><span>${i + 1}</span><strong>${x}</strong></li>`).join('')}</ol></div>
      <div class="privacy-section"><div class="privacy-title"><span>${icon('shield', 28)}</span><div><h2>Keselamatan &amp; Privasi</h2><p>Ini prototype: laporanmu hanya tersimpan di browser perangkat ini.</p></div></div>
        <div class="principles">${['Jangan menggunakan aplikasi ketika sedang berkendara.', 'Jangan mengambil risiko hanya untuk memeriksa genangan.', 'Jangan unggah foto yang mengungkap identitas orang lain.', 'Perhatikan kondisi jalan secara langsung.'].map(x => `<div><span>${icon('check', 17)}</span><p>${x}</p></div>`).join('')}</div></div>
      <div class="guide-back"><button class="btn btn-secondary" data-go="#/home">${icon('back', 18)} Kembali ke Beranda</button></div>
    </section>
  </main>`;
}

/* ---------- Navigasi ---------- */

const PAGES = { home: homePage, map: mapPage, detail: detailPage, report: reportPage, reports: reportsPage, guide: guidePage };
const TITLES = { home: 'Beranda', map: 'Peta Genangan', detail: 'Detail Laporan', report: 'Laporkan Genangan', reports: 'Daftar Laporan', guide: 'Panduan' };

function render() {
  const [path, query = ''] = location.hash.replace(/^#\/?/, '').split('?');
  const [name, arg = ''] = path.split('/');
  const page = Object.hasOwn(PAGES, name) ? name : 'home';
  maps.forEach(map => map.remove());
  maps = [];
  document.getElementById('flash').innerHTML = '';
  let id = arg;
  try { id = decodeURIComponent(arg); } catch { /* alamat rusak: dianggap tidak ditemukan */ }
  window.scrollTo(0, 0);
  PAGES[page](id, new URLSearchParams(query));

  const active = page === 'detail' ? 'reports' : page;
  document.querySelectorAll('[data-page]').forEach(b => {
    const on = b.dataset.page === active;
    b.classList.toggle(b.closest('.mobile-nav') ? 'active' : 'nav-active', on);
    if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
  document.getElementById('footer').hidden = page === 'report';
  document.title = `${TITLES[page]} — CekGenangan`;
  setMenu(false);
}

function setMenu(open) {
  document.getElementById('nav-links').classList.toggle('nav-open', open);
  document.getElementById('menu-button').setAttribute('aria-expanded', open);
}

document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon, el.dataset.icon === 'arrow' ? 18 : 22); });
document.getElementById('menu-button').addEventListener('click', () => setMenu(!document.getElementById('nav-links').classList.contains('nav-open')));
document.addEventListener('click', e => {
  const target = e.target.closest('[data-go]');
  if (!target) return;
  if (location.hash === target.dataset.go) render();
  else location.hash = target.dataset.go;
});
window.addEventListener('hashchange', render);
render();
