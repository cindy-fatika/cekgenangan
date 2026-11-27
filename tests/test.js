// Jalankan: node tests/test.js
const assert = require('assert');
const d = require('../js/data.js');

const seed = d.seedReports();
assert.ok(seed.length >= 5 && seed.length <= 8, 'data simulasi harus 5-8');
assert.strictEqual(new Set(seed.map(r => r.id)).size, seed.length, 'ID harus unik');
seed.forEach(r => assert.ok(r.lat > -7.31 && r.lat < -7.26 && r.lng > 112.77 && r.lng < 112.82, `${r.id} di luar kawasan ITS`));

assert.ok(d.filterReports(seed, { level: 'berat' }).every(r => r.level === 'berat'));
assert.ok(d.filterReports(seed, { status: 'menunggu' }).every(r => r.status === 'menunggu'));
assert.strictEqual(d.filterReports(seed, { q: '  KEPUTIH TEGAL ' })[0].id, 'S06');
assert.strictEqual(d.filterReports(seed, { q: 'tidak-ada' }).length, 0);

const empty = { location: '', lat: '', lng: '', level: '', height: '', description: '' };
assert.deepStrictEqual(Object.keys(d.validateReport(empty)), ['location', 'point', 'level', 'height', 'description']);
const good = { location: 'Jalan Uji', lat: '-7.28', lng: '112.79', level: 'ringan', height: '10', description: 'Air tipis di tepi jalan' };
assert.deepStrictEqual(d.validateReport(good), {});
['0', '-5', '201', 'abc'].forEach(height => assert.ok(d.validateReport({ ...good, height }).height, height));

const saved = { ...seed[0], id: 'Lx', photo: '' };
assert.strictEqual(d.parseStored(JSON.stringify([saved])).length, 1);
assert.strictEqual(d.parseStored('rusak{').length, 0);
assert.strictEqual(d.parseStored(JSON.stringify([null, { ...saved, level: 'toString' }, { ...saved, photo: 'javascript:alert(1)' }])).length, 0);

console.log('Semua uji logika data lulus.');
