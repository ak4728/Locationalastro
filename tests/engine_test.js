// Run with: node tests/engine_test.js
// Checks the calculation engine against independent references.
const A = require('astronomy-engine');
const L = require('../js/astro.js');

let failed = 0, passed = 0;
function check(name, ok, detail) {
    if (ok) { passed++; }
    else { failed++; console.log('FAIL  ' + name + (detail ? '  -> ' + detail : '')); }
}
function near(name, got, want, tol) {
    check(name, Math.abs(got - want) <= tol, 'got ' + got + ', want ' + want + ' ±' + tol);
}
const sep = (a, b) => Math.abs(L.wrap180(a - b));

/* 1. Time zones: historical offsets and daylight saving */
const tzCases = [
    ['New York, summer (EDT)',      '1990-07-04', '12:00', 40.7128, -74.0060, -240, 'America/New_York'],
    ['New York, winter (EST)',      '1990-01-15', '12:00', 40.7128, -74.0060, -300, 'America/New_York'],
    ['Los Angeles, summer (PDT)',   '1985-08-01', '09:00', 34.0522, -118.2437, -420, 'America/Los_Angeles'],
    ['Chicago, winter (CST)',       '2001-12-01', '09:00', 41.8781, -87.6298, -360, 'America/Chicago'],
    ['Denver, summer (MDT)',        '1995-06-01', '09:00', 39.7392, -104.9903, -360, 'America/Denver'],
    ['London, winter (GMT)',        '2000-01-01', '12:00', 51.5074, -0.1278, 0, 'Europe/London'],
    ['London, summer (BST)',        '2000-07-01', '12:00', 51.5074, -0.1278, 60, 'Europe/London'],
    ['Istanbul, summer 1986',       '1986-07-31', '13:30', 41.0082, 28.9784, 180, 'Europe/Istanbul'],
    ['Istanbul, winter 1986',       '1986-01-15', '13:30', 41.0082, 28.9784, 120, 'Europe/Istanbul'],
    ['Istanbul, 2020 (permanent +3)', '2020-01-15', '13:30', 41.0082, 28.9784, 180, 'Europe/Istanbul'],
    ['Kolkata (half hour)',         '1975-03-03', '06:00', 22.5726, 88.3639, 330, 'Asia/Kolkata'],
    ['Kathmandu (quarter hour)',    '1999-03-03', '06:00', 27.7172, 85.3240, 345, 'Asia/Kathmandu'],
    ['Sydney, January (AEDT)',      '1992-01-10', '08:00', -33.8688, 151.2093, 660, 'Australia/Sydney'],
    ['Paris, summer',               '1988-08-08', '08:00', 48.8566, 2.3522, 120, 'Europe/Paris']
];
tzCases.forEach(c => {
    const r = L.resolveBirthTime(c[1], c[2], c[3], c[4]);
    check('tz zone ' + c[0], r.zone === c[6], r.zone);
    check('tz offset ' + c[0], r.offsetMinutes === c[5], String(r.offsetMinutes));
});
{
    const r = L.resolveBirthTime('1986-07-31', '13:30', 41.0082, 28.9784);
    check('utc instant', r.utc.toISOString() === '1986-07-31T10:30:00.000Z', r.utc.toISOString());
    const m = L.resolveBirthTime('1986-07-31', '13:30', 41.0082, 28.9784, { offsetMinutes: 120 });
    check('manual override', m.utc.toISOString() === '1986-07-31T11:30:00.000Z' && m.source === 'manual');
}

/* 2. Chiron: integrate from each stored epoch to the next and compare with JPL */
{
    const S = L.CHIRON_STATES;
    let worst = 0;
    for (let i = 0; i + 1 < S.length; i++) {
        // Half-way point is the furthest any date gets from a stored epoch.
        // Compare forward-from-i with backward-from-(i+1) at a time just either
        // side of the midpoint, which exercises both integration directions.
        const mid = (S[i][0] + S[i + 1][0]) / 2 - 2451545.0;
        const a = L.chironHelio(A.AstroTime.FromTerrestrialTime(mid - 0.01));
        const b = L.chironHelio(A.AstroTime.FromTerrestrialTime(mid + 0.01));
        const d = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
        const r = Math.hypot(a.x, a.y, a.z);
        worst = Math.max(worst, (d / r) * 180 / Math.PI);
    }
    check('Chiron integration consistency (deg)', worst < 0.01, worst.toFixed(5));

    // Direct check: propagate a full decade from one JPL vector onto the next.
    const t0 = A.AstroTime.FromTerrestrialTime(S[9][0] - 2451545.0);
    const sim = new A.GravitySimulator('Sun', t0, [new A.StateVector(S[9][1], S[9][2], S[9][3], S[9][4], S[9][5], S[9][6], t0)]);
    let out;
    const span = S[10][0] - S[9][0];
    for (let k = 1; k <= 900; k++) out = sim.Update(A.AstroTime.FromTerrestrialTime(t0.tt + span * k / 900));
    const err = Math.hypot(out[0].x - S[10][1], out[0].y - S[10][2], out[0].z - S[10][3]);
    const ang = err / Math.hypot(S[10][1], S[10][2], S[10][3]) * 180 / Math.PI;
    check('Chiron 1990 -> 2000 vs JPL (deg)', ang < 0.01, ang.toFixed(5));
}

/* 3. Known positions */
{
    const t = A.MakeTime(new Date(Date.UTC(2000, 0, 1, 12, 0, 0)));
    near('Sun longitude J2000', L.bodyPosition('Sun', t).lon, 280.37, 0.05);
    near('Chiron 2000-01-01 (11°41\' Sagittarius)', L.bodyPosition('Chiron', t).lon, 251.7, 0.2);
    near('Mean Lilith 2000-01-01', L.bodyPosition('Lilith', t).lon, 263.4, 0.3);
    near('Mean node 2000-01-01', L.bodyPosition('North Node', t).lon, 125.04, 0.05);
    // Equinox: Sun at 0 Aries
    const eq = A.SearchSunLongitude(0, A.MakeTime(new Date(Date.UTC(1995, 2, 1))), 40);
    check('Sun at equinox', sep(L.bodyPosition('Sun', eq).lon, 0) < 0.01);
    // Astronomy Engine's own of-date equatorial coordinates
    ['Sun', 'Moon', 'Mars', 'Jupiter', 'Pluto'].forEach(b => {
        const tt = A.MakeTime(new Date(Date.UTC(1961, 4, 20, 3, 0, 0)));
        const ref = A.Equator(b, tt, new A.Observer(0, 0, 0), true, true); // topocentric; only a loose check
        const p = L.bodyPosition(b, tt);
        check('of-date frame ' + b, sep(p.ra, ref.ra * 15) < (b === 'Moon' ? 1.2 : 0.02) && Math.abs(p.dec - ref.dec) < (b === 'Moon' ? 1.2 : 0.02));
    });
}

/* 4. Lines: every point must really have the body on the stated angle */
function altAz(pos, time, lat, lon) {
    // Independent horizon transform from Astronomy Engine (no refraction).
    return A.Horizon(time, new A.Observer(lat, lon, 0), pos.ra / 15, pos.dec, null);
}
const charts = [
    ['1986-07-31', '13:30', 41.0082, 28.9784],
    ['1990-07-04', '12:00', 40.7128, -74.0060],
    ['1955-02-24', '19:15', 37.7749, -122.4194],
    ['2003-11-11', '23:45', -33.8688, 151.2093],
    ['1972-12-25', '04:05', 64.1466, -21.9426]
];
charts.forEach(c => {
    const r = L.resolveBirthTime(c[0], c[1], c[2], c[3]);
    const chart = L.computeChart(r.utc, c[2], c[3]);
    const lines = L.computeLines(chart);
    check('13 bodies x 4 lines ' + c[0], lines.length === 52, String(lines.length));
    let worstAlt = 0, worstHA = 0, badSide = 0, outOfRange = 0, jumps = 0;
    lines.forEach(line => {
        const pos = chart.bodies[line.planet];
        line.segments.forEach(seg => {
            for (let i = 0; i < seg.length; i++) {
                const [la, lo] = seg[i];
                if (lo < -180 || lo > 180 || Math.abs(la) > 85.0001) outOfRange++;
                if (i && Math.abs(seg[i][1] - seg[i - 1][1]) > 180) jumps++;
                const h = altAz(pos, chart.time, la, lo);
                if (line.angle === 'AC' || line.angle === 'DC') {
                    // Skip the pole-ward tip where the curve meets the meridian lines.
                    if (Math.abs(la) > 89.5 - Math.abs(pos.dec)) continue;
                    // Antimeridian edge points are interpolated between samples.
                    if (Math.abs(lo) === 180) continue;
                    worstAlt = Math.max(worstAlt, Math.abs(h.altitude));
                    const east = h.azimuth < 180;
                    if ((line.angle === 'AC') !== east) badSide++;
                } else {
                    const ha = L.wrap180(chart.gast + lo - pos.ra);
                    worstHA = Math.max(worstHA, line.angle === 'MC' ? Math.abs(ha) : Math.abs(Math.abs(ha) - 180));
                }
            }
        });
    });
    check('AC/DC on horizon ' + c[0], worstAlt < 0.02, worstAlt.toFixed(4) + ' deg');
    check('AC east / DC west ' + c[0], badSide === 0, String(badSide));
    check('MC/IC on meridian ' + c[0], worstHA < 1e-6, String(worstHA));
    check('points in range ' + c[0], outOfRange === 0, String(outOfRange));
    check('no antimeridian jumps ' + c[0], jumps === 0, String(jumps));

    // Ascendant: that ecliptic degree must sit on the eastern horizon at the birthplace.
    const ascPos = (function () {
        const l = chart.asc * Math.PI / 180;
        const v = A.RotateVector(A.Rotation_ECT_EQD(chart.time), new A.Vector(Math.cos(l), Math.sin(l), 0, chart.time));
        return { ra: L.norm360(Math.atan2(v.y, v.x) * 180 / Math.PI), dec: Math.asin(v.z) * 180 / Math.PI };
    })();
    const h = altAz(ascPos, chart.time, c[2], c[3]);
    check('Ascendant on eastern horizon ' + c[0], Math.abs(h.altitude) < 0.02 && h.azimuth < 180, JSON.stringify(h));
});

/* 5. Signs for the sample chart */
{
    const r = L.resolveBirthTime('1986-07-31', '13:30', 41.0082, 28.9784);
    const chart = L.computeChart(r.utc, 41.0082, 28.9784);
    check('sample Sun in Leo', chart.sun.name === 'Leo');
    check('sample Moon in Gemini', chart.moon.name === 'Gemini');
    check('sample rising Scorpio', chart.rising.name === 'Scorpio', chart.rising.name);
    // Cusp day: the Sun changes sign by the clock, not by the calendar date.
    const before = L.computeChart(new Date(Date.UTC(2024, 2, 20, 2, 0)), 0, 0).sun.name;
    const after = L.computeChart(new Date(Date.UTC(2024, 2, 20, 4, 0)), 0, 0).sun.name;
    check('equinox cusp 2024-03-20 03:06 UTC', before === 'Pisces' && after === 'Aries', before + '/' + after);
}

/* 6. Distances */
{
    near('haversine London-Paris', L.haversineKm(51.5074, -0.1278, 48.8566, 2.3522), 344, 2);
    const line = { planet: 'X', angle: 'MC', segments: [[[-85, 10], [85, 10]]] };
    near('distance to meridian at equator', L.distanceToLineKm(line, 0, 11).km, 111.2, 0.5);
    near('distance to meridian at 60N', L.distanceToLineKm(line, 60, 11).km, 55.6, 0.6);
    const wrap = { planet: 'X', angle: 'MC', segments: [[[-85, 179.5], [85, 179.5]]] };
    near('distance across antimeridian', L.distanceToLineKm(wrap, 0, -179.5).km, 111.2, 0.5);
    const segs = L.splitAtAntimeridian([[0, 170], [1, 178], [2, -174], [3, -166]]);
    check('antimeridian split', segs.length === 2 && segs[0][segs[0].length - 1][1] === 180 && segs[1][0][1] === -180, JSON.stringify(segs));
}

console.log(passed + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
