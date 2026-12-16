/*
 * Builds js/world-cities.js: every city and town above 15,000 people, the full place list behind
 * the map's story. The source is the GeoNames "cities15000" table.
 *
 *     node tools/build-cities.js path/to/cities15000.txt
 *
 * Get the table from https://download.geonames.org/export/dump/cities15000.zip (CC BY 4.0: the
 * About page and the map credit GeoNames). It is not kept in the repository.
 *
 * What the build does with it:
 *   - leaves out districts of a city (GeoNames code PPLX) and abandoned or historical places;
 *   - folds boroughs and suburbs into the bigger city they belong to (see isSuburb);
 *   - lets js/cities.js, the hand-kept list of well-known cities, win over the GeoNames row for the
 *     same city: its name, Turkish name, tier and coordinates are kept;
 *   - gives every other place a tier: 3 a large city (500,000 people or more, or a national
 *     capital of 100,000 or more), 4 a city (100,000 or more, any other national capital, or a
 *     regional capital of 50,000 or more; in Turkey every provincial capital), 5 a town;
 *   - adds Turkish names from tools/place-names.js.
 */
const fs = require('fs');
const path = require('path');
const ASTRO = require('../js/astro.js');
const CURATED = require('../js/cities.js');
const { COUNTRIES, CITIES_TR, RENAME, DROP } = require('./place-names.js');

const src = process.argv[2];
if (!src) { console.error('usage: node tools/build-cities.js path/to/cities15000.txt'); process.exit(1); }
const verbose = process.argv.includes('--verbose');

const tierOf = r => r.pop >= 500000 || (r.code === 'PPLC' && r.pop >= 100000) ? 3
    : r.pop >= 100000 || r.code === 'PPLC' || (r.code === 'PPLA' && (r.pop >= 50000 || r.cc === 'TR')) ? 4 : 5;
const SKIP_CODES = { PPLX: 1, PPLH: 1, PPLQ: 1, PPLW: 1 };
const fold = s => s.toLowerCase().replace(/ı/g, 'i').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const km = (a, b) => ASTRO.haversineKm(a.lat, a.lon, b.lat, b.lon);

/* ---------- read ---------- */

let rows = fs.readFileSync(src, 'utf8').split('\n').filter(Boolean).map(line => {
    const f = line.split('\t');
    return { name: f[1], ascii: f[2], alt: f[3] ? f[3].split(',') : [], lat: +f[4], lon: +f[5], code: f[7], cc: f[8], pop: +f[14] };
});
const total = rows.length;
rows = rows.filter(r => !SKIP_CODES[r.code] && (r.pop > 0 || r.code === 'PPLC') && !(DROP[r.cc] && DROP[r.cc].indexOf(r.name) !== -1));
rows.forEach(r => {
    if (!COUNTRIES[r.cc]) throw new Error('no country name for ' + r.cc + ' (' + r.name + ')');
    r.keys = new Set([r.name, r.ascii].concat(r.alt).map(fold));
    if (RENAME[r.cc] && RENAME[r.cc][r.name]) r.name = RENAME[r.cc][r.name];
});
rows.sort((a, b) => b.pop - a.pop);

/* ---------- the hand-kept cities ---------- */

const ccByCountry = {};
Object.keys(COUNTRIES).forEach(cc => { ccByCountry[COUNTRIES[cc][0]] = cc; });
const extras = [];
CURATED.forEach(c => {
    // "Bali (Denpasar)" is looked up as Denpasar.
    const inner = /\(([^)]+)\)/.exec(c.name);
    const want = fold(inner ? inner[1] : c.name);
    const near = rows.filter(r => !r.curated && Math.abs(r.lat - c.lat) < 0.6 && km(r, c) < 40);
    let hit = near.filter(r => r.keys.has(want))[0];                       // rows are largest first
    if (!hit) {
        hit = near.filter(r => km(r, c) < 12)[0];
        if (hit) console.log('  matched by position only: ' + c.name + ' -> ' + hit.name + ' (' + Math.round(km(hit, c)) + ' km)');
    }
    if (!hit) {
        console.log('  not in GeoNames, kept from cities.js: ' + c.name);
        extras.push({ curated: c, cc: ccByCountry[c.country], pop: 0, lat: c.lat, lon: c.lon, name: c.name, code: 'PPL' });
        if (!ccByCountry[c.country]) throw new Error('unknown country in cities.js: ' + c.country);
        return;
    }
    if (COUNTRIES[hit.cc][0] !== c.country) console.log('  country differs: ' + c.name + ' is ' + c.country + ' in cities.js, ' + COUNTRIES[hit.cc][0] + ' in GeoNames');
    if (verbose && fold(hit.name) !== want) console.log('  ' + c.name + ' = GeoNames ' + hit.name + ' (' + Math.round(km(hit, c)) + ' km)');
    hit.curated = c;
});
rows = rows.concat(extras);

/* ---------- suburbs ---------- */

/*
 * A place is folded into a bigger city of the same country when it is plainly part of it:
 *   - it lies within 5 km of the bigger city (a central district, or the smaller of two twins);
 *   - or within 10 km of a city at least twice its size;
 *   - or the city is at least three times its size and close by: within 8 km of a small city,
 *     growing to 30 km around the very largest (boroughs and inner suburbs);
 *   - or it is a small place (under 300,000 people) next to a city at least ten times its size,
 *     out to 10 km, growing to 45 km (outer suburbs).
 * Hand-kept cities and national capitals are never folded away, and a regional capital only by
 * the first rule.
 */
const innerKm = pop => Math.max(8, Math.min(30, 6 + 6 * Math.sqrt(pop / 1e6)));
const outerKm = pop => Math.max(10, Math.min(45, 8 + 8 * Math.sqrt(pop / 1e6)));
const kept = [], grid = {};
const cell = (lat, lon) => Math.floor(lat) + '|' + Math.floor(lon);
function isSuburb(r) {
    if (r.curated || r.code === 'PPLC') return false;
    const span = Math.ceil(0.5 / Math.max(0.1, Math.cos(r.lat * Math.PI / 180)));
    for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -span; dx <= span; dx++) {
            const list = grid[cell(r.lat + dy, r.lon + dx)] || [];
            for (const big of list) {
                if (big.cc !== r.cc || big.pop <= r.pop) continue;
                const d = km(big, r), times = big.pop / r.pop;
                if (d <= 5) return true;
                if (r.code === 'PPLA') continue;            // a regional capital is a city in its own right
                if (times >= 2 && d <= 10) return true;
                if (times >= 3 && d <= innerKm(big.pop)) return true;
                if (times >= 10 && r.pop < 300000 && d <= outerKm(big.pop)) return true;
            }
        }
    }
    return false;
}
let folded = 0;
rows.sort((a, b) => b.pop - a.pop);
rows.forEach(r => {
    if (isSuburb(r)) { folded++; return; }
    kept.push(r);
    (grid[cell(r.lat, r.lon)] || (grid[cell(r.lat, r.lon)] = [])).push(r);
});

/* ---------- Turkish names ---------- */

const trName = new Map();
let missing = 0;
Object.keys(CITIES_TR).forEach(cc => {
    Object.keys(CITIES_TR[cc]).forEach(key => {
        // The place called exactly that, else the largest place that has it among its other names.
        const inCountry = kept.filter(r => r.cc === cc && r.keys);
        const hit = inCountry.filter(r => fold(r.name) === fold(key) || fold(r.ascii) === fold(key))[0] ||
            inCountry.filter(r => r.keys.has(fold(key)))[0];
        if (!hit) { missing++; console.log('  no place for Turkish name: ' + cc + ' ' + key); return; }
        const tr = CITIES_TR[cc][key];
        if (verbose) console.log('  ' + cc + ' ' + key + ' -> ' + hit.name + ' (' + hit.pop + ') = ' + tr + (hit.alt.indexOf(tr) === -1 ? '   [not among GeoNames names]' : ''));
        if (hit.curated && (hit.curated.tr || hit.curated.name) !== tr) console.log('  Turkish name differs from cities.js, which wins: ' + key + ' ' + tr + ' / ' + (hit.curated.tr || hit.curated.name));
        trName.set(hit, tr);
    });
});

/* ---------- write ---------- */

const num = (v, digits) => String(+v.toFixed(digits));
const byCountry = {};
const count = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
kept.forEach(r => {
    const c = r.curated;
    const name = c ? c.name : r.name;
    const tier = c ? c.tier : tierOf(r);
    const tr = (c ? c.tr : trName.get(r)) || '';
    if (/[|\n]/.test(name + tr)) throw new Error('bad character in ' + name);
    const row = [name, c ? num(c.lat, 4) : num(r.lat, 2), c ? num(c.lon, 4) : num(r.lon, 2), tier];
    if (tr && tr !== name) row.push(tr);
    (byCountry[r.cc] || (byCountry[r.cc] = [])).push(row.join('|'));
    count[tier]++;
});

const codes = Object.keys(byCountry).sort();
const out = `/*
 * Every city and town above 15,000 people: the full place list behind the map's story.
 * Generated by tools/build-cities.js, so edit that (or js/cities.js, or tools/place-names.js) and
 * not this file. Place data: GeoNames (https://www.geonames.org/), CC BY 4.0.
 *
 * Each entry is { name, tr?, lat, lon, country, ctr, tier }. tr and ctr are the Turkish names of
 * the place and its country. tier: 1 world cities, 2 other well-known cities, 3 large cities,
 * 4 other cities (100,000 people or more, or a capital), 5 towns.
 */
var LA_WORLD = (function (countries, places) {
    var out = [];
    Object.keys(places).forEach(function (cc) {
        var en = countries[cc][0], tr = countries[cc][1];
        // One place per line: name|lat|lon|tier, then the Turkish name where it differs.
        places[cc].split('\\n').forEach(function (line) {
            var f = line.split('|');
            var place = { name: f[0], lat: +f[1], lon: +f[2], country: en, ctr: tr, tier: +f[3] };
            if (f[4]) place.tr = f[4];
            out.push(place);
        });
    });
    return out;
})({
${codes.map(cc => '    ' + cc + ': ' + JSON.stringify(COUNTRIES[cc])).join(',\n')}
}, {
${codes.map(cc => '    ' + cc + ': ' + JSON.stringify(byCountry[cc].join('\n'))).join(',\n')}
});
if (typeof module !== "undefined") { module.exports = LA_WORLD; }
`;
const file = path.join(__dirname, '..', 'js', 'world-cities.js');
fs.writeFileSync(file, out);
console.log(`${total} rows read, ${folded} suburbs folded, ${kept.length} places in ${codes.length} countries written`);
console.log(`tiers: ${count[1]} / ${count[2]} / ${count[3]} / ${count[4]} / ${count[5]}; Turkish city names: ${trName.size}${missing ? ' (' + missing + ' not found)' : ''}`);
console.log(`js/world-cities.js: ${(fs.statSync(file).size / 1024).toFixed(0)} KB`);
