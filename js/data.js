// Data simulasi dan logika data (tanpa tampilan, supaya bisa diuji dengan Node).

const STORAGE_KEY = 'cekgenangan.laporan.v1';

const LEVELS = {
  ringan: { label: 'Ringan', tone: 'info', saran: 'Hati-hati', text: 'Genangan tipis dan jalan relatif mudah dilewati. Tetap kurangi kecepatan.' },
  sedang: { label: 'Sedang', tone: 'warning', saran: 'Hati-hati', text: 'Genangan cukup tinggi. Berhati-hatilah dan perhatikan kondisi jalan secara langsung.' },
  berat: { label: 'Berat', tone: 'danger', saran: 'Hindari', text: 'Genangan tinggi dan jalan berpotensi sulit atau tidak aman dilewati. Cari jalur alternatif.' },
};

const STATUSES = { menunggu: 'Menunggu verifikasi', terverifikasi: 'Terverifikasi (simulasi)' };

// Koordinat diambil dari OpenStreetMap, kecuali S07 (perkiraan, periksa lagi).
// hoursAgo dipakai agar waktu laporan simulasi selalu terlihat baru.
const SEED = [
  { id: 'S01', location: 'Jalan Raya ITS', lat: -7.27574, lng: 112.79275, level: 'sedang', height: 25, hoursAgo: 1, status: 'terverifikasi', description: 'Air menutupi lajur kiri. Sepeda motor masih bisa lewat dengan pelan.' },
  { id: 'S02', location: 'Bundaran ITS', lat: -7.27893, lng: 112.79041, level: 'ringan', height: 8, hoursAgo: 2, status: 'terverifikasi', description: 'Genangan tipis di tepi bundaran, permukaan jalan masih terlihat.' },
  { id: 'S03', location: 'Jalan Teknik Kimia, Kampus ITS', lat: -7.27825, lng: 112.79745, level: 'ringan', height: 10, hoursAgo: 3, status: 'menunggu', description: 'Genangan di dekat saluran air. Pejalan kaki perlu memilih sisi jalan yang kering.' },
  { id: 'S04', location: 'Jalan Gebang Wetan', lat: -7.28219, lng: 112.78898, level: 'sedang', height: 20, hoursAgo: 4, status: 'menunggu', description: 'Air menggenang di sebagian badan jalan permukiman.' },
  { id: 'S05', location: 'Jalan Arief Rahman Hakim (depan Univ. Hang Tuah)', lat: -7.29068, lng: 112.79332, level: 'berat', height: 45, hoursAgo: 1.5, status: 'terverifikasi', description: 'Permukaan jalan tidak terlihat. Beberapa kendaraan memutar balik.' },
  { id: 'S06', location: 'Jalan Keputih Tegal', lat: -7.29075, lng: 112.80067, level: 'berat', height: 40, hoursAgo: 5, status: 'menunggu', description: 'Genangan tinggi menutupi hampir seluruh lebar jalan.' },
  { id: 'S07', location: 'Sekitar Gerbang Belakang ITS (Keputih)', lat: -7.28193, lng: 112.80034, level: 'sedang', height: 22, hoursAgo: 6, status: 'terverifikasi', description: 'Genangan di akses menuju gerbang. Disarankan pelan-pelan.' },
];

function seedReports(now = Date.now()) {
  return SEED.map(({ hoursAgo, ...r }) => ({
    ...r,
    time: new Date(now - hoursAgo * 3600000).toISOString(),
    photo: `img/${r.level}.svg`,
    reporter: `Pengguna Anonim (simulasi ${r.id})`,
    mine: false,
  }));
}

// Data dari LocalStorage bisa rusak atau diubah manual, jadi diperiksa dulu.
function isValidReport(r) {
  return !!r && typeof r.id === 'string' && typeof r.location === 'string' && typeof r.description === 'string'
    && Number.isFinite(r.lat) && Number.isFinite(r.lng) && Number.isFinite(r.height)
    && Object.hasOwn(LEVELS, r.level) && Object.hasOwn(STATUSES, r.status)
    && !Number.isNaN(Date.parse(r.time))
    && (r.photo === '' || String(r.photo).startsWith('data:image/'));
}

function parseStored(raw) {
  try {
    const list = JSON.parse(raw || '[]');
    return Array.isArray(list) ? list.filter(isValidReport) : [];
  } catch {
    return [];
  }
}

function filterReports(list, { q = '', level = '', status = '' } = {}) {
  const key = q.trim().toLowerCase();
  return list
    .filter(r => (!level || r.level === level) && (!status || r.status === status)
      && (!key || `${r.location} ${r.description}`.toLowerCase().includes(key)))
    .sort((a, b) => Date.parse(b.time) - Date.parse(a.time));
}

function validateReport(d) {
  const errors = {};
  if (d.location.trim().length < 3) errors.location = 'Isi nama atau lokasi genangan (minimal 3 huruf).';
  const hasPoint = d.lat !== '' && d.lng !== '' && Math.abs(Number(d.lat)) <= 90 && Math.abs(Number(d.lng)) <= 180;
  if (!hasPoint) errors.point = 'Klik peta untuk menentukan titik genangan.';
  if (!Object.hasOwn(LEVELS, d.level)) errors.level = 'Pilih tingkat genangan.';
  const height = Number(d.height);
  if (String(d.height).trim() === '' || !(height >= 1 && height <= 200)) errors.height = 'Isi perkiraan ketinggian air antara 1 dan 200 cm.';
  if (d.description.trim().length < 10) errors.description = 'Jelaskan kondisi jalan (minimal 10 huruf).';
  return errors;
}

if (typeof module !== 'undefined') {
  module.exports = { LEVELS, STATUSES, seedReports, isValidReport, parseStored, filterReports, validateReport };
}
