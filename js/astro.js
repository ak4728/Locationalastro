/*
 * LocationalAstro calculation engine.
 *
 * Pure computation, no DOM. Runs in the browser (globals: Astronomy, tzlookup)
 * and in Node (require) so the same code is covered by tests/engine_test.js.
 *
 * Conventions
 *  - All positions are geocentric, referred to the true equator and equinox of
 *    date, so they can be combined directly with Greenwich apparent sidereal
 *    time. (Astronomy Engine returns J2000 vectors; they are rotated here.)
 *  - Lines are "in mundo": where the body itself is rising, setting,
 *    culminating or anti-culminating. This is the standard astrocartography map.
 *  - Longitudes are east-positive degrees in [-180, 180).
 */
(function (root, factory) {
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = factory(require('astronomy-engine'), require('tz-lookup'));
    } else {
        root.LAstro = factory(root.Astronomy, root.tzlookup);
    }
})(typeof self !== 'undefined' ? self : this, function (Astronomy, tzlookup) {
    'use strict';

    var DEG = Math.PI / 180;
    var EARTH_RADIUS_KM = 6371.0088;
    var C_AU_PER_DAY = 173.1446326846693;

    var BODIES = [
        { name: 'Sun',        symbol: '☉︎', color: '#f2c14e' },
        { name: 'Moon',       symbol: '☽︎', color: '#cfd6e6' },
        { name: 'Mercury',    symbol: '☿︎', color: '#7fd1e8' },
        { name: 'Venus',      symbol: '♀︎', color: '#f28cb1' },
        { name: 'Mars',       symbol: '♂︎', color: '#ef5b3c' },
        { name: 'Jupiter',    symbol: '♃︎', color: '#f39c3d' },
        { name: 'Saturn',     symbol: '♄︎', color: '#b08d6a' },
        { name: 'Uranus',     symbol: '♅︎', color: '#4fd8c4' },
        { name: 'Neptune',    symbol: '♆︎', color: '#6c8cff' },
        { name: 'Pluto',      symbol: '♇︎', color: '#b07cf0' },
        { name: 'North Node', symbol: '☊︎', color: '#e8dcc0' },
        { name: 'Chiron',     symbol: '⚷︎', color: '#c9a36b' },
        { name: 'Lilith',     symbol: '⚸︎', color: '#c45ac4' }
    ];
    var MAJOR = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];
    var ANGLES = ['AC', 'DC', 'MC', 'IC'];

    var SIGNS = [
        { name: 'Aries', symbol: '♈︎' }, { name: 'Taurus', symbol: '♉︎' },
        { name: 'Gemini', symbol: '♊︎' }, { name: 'Cancer', symbol: '♋︎' },
        { name: 'Leo', symbol: '♌︎' }, { name: 'Virgo', symbol: '♍︎' },
        { name: 'Libra', symbol: '♎︎' }, { name: 'Scorpio', symbol: '♏︎' },
        { name: 'Sagittarius', symbol: '♐︎' }, { name: 'Capricorn', symbol: '♑︎' },
        { name: 'Aquarius', symbol: '♒︎' }, { name: 'Pisces', symbol: '♓︎' }
    ];

    /* ---------- small helpers ---------- */

    function norm360(d) { d = d % 360; return d < 0 ? d + 360 : d; }
    function wrap180(d) { d = norm360(d + 180) - 180; return d; }

    function signOf(lonDeg) {
        var l = norm360(lonDeg);
        var s = SIGNS[Math.floor(l / 30) % 12];
        return { name: s.name, symbol: s.symbol, degree: l % 30, lon: l };
    }

    /* ---------- time zones ---------- */

    // Offset (minutes east of UTC) that `zone` observed at the instant `utcMs`.
    function zoneOffsetMinutes(zone, utcMs) {
        var fmt = new Intl.DateTimeFormat('en-US', {
            timeZone: zone, hourCycle: 'h23', era: 'short',
            year: 'numeric', month: 'numeric', day: 'numeric',
            hour: 'numeric', minute: 'numeric', second: 'numeric'
        });
        var p = {};
        fmt.formatToParts(new Date(utcMs)).forEach(function (x) { p[x.type] = x.value; });
        var year = parseInt(p.year, 10);
        if (p.era && /^B/i.test(p.era)) year = 1 - year;
        var d = new Date(0);
        d.setUTCFullYear(year, parseInt(p.month, 10) - 1, parseInt(p.day, 10));
        d.setUTCHours(parseInt(p.hour, 10) % 24, parseInt(p.minute, 10), parseInt(p.second, 10), 0);
        return (d.getTime() - Math.floor(utcMs / 1000) * 1000) / 60000;
    }

    function zoneForLocation(lat, lon) {
        try { return tzlookup(lat, lon); } catch (e) { return null; }
    }

    function parseDateTime(dateStr, timeStr) {
        var d = String(dateStr || '').split('-');
        var t = String(timeStr || '12:00').split(':');
        if (d.length !== 3) return null;
        var v = {
            y: parseInt(d[0], 10), mo: parseInt(d[1], 10), d: parseInt(d[2], 10),
            h: parseInt(t[0], 10) || 0, mi: parseInt(t[1], 10) || 0, s: parseInt(t[2], 10) || 0
        };
        if (isNaN(v.y) || isNaN(v.mo) || isNaN(v.d)) return null;
        return v;
    }

    function wallClockMs(v) {
        var d = new Date(0);
        d.setUTCFullYear(v.y, v.mo - 1, v.d);
        d.setUTCHours(v.h, v.mi, v.s, 0);
        return d.getTime();
    }

    /*
     * Convert birth wall-clock time at (lat, lon) to UTC.
     * opts.zone           IANA zone to use instead of looking one up
     * opts.offsetMinutes  fixed UTC offset override (wins over everything)
     * Returns { utc: Date, zone, offsetMinutes, source } or null on bad input.
     */
    function resolveBirthTime(dateStr, timeStr, lat, lon, opts) {
        opts = opts || {};
        var v = parseDateTime(dateStr, timeStr);
        if (!v) return null;
        var wall = wallClockMs(v);

        if (typeof opts.offsetMinutes === 'number' && !isNaN(opts.offsetMinutes)) {
            return { utc: new Date(wall - opts.offsetMinutes * 60000), zone: null,
                     offsetMinutes: opts.offsetMinutes, source: 'manual' };
        }

        var zone = opts.zone || zoneForLocation(lat, lon);
        if (zone) {
            try {
                // Two passes settle the offset on either side of a DST change.
                var off = zoneOffsetMinutes(zone, wall);
                var utc = wall - off * 60000;
                var off2 = zoneOffsetMinutes(zone, utc);
                if (off2 !== off) { off = off2; utc = wall - off * 60000; }
                return { utc: new Date(utc), zone: zone, offsetMinutes: off, source: 'zone' };
            } catch (e) { /* unknown zone in this runtime: fall through */ }
        }

        // Last resort: local mean time from longitude.
        var lmt = Math.round(lon * 4);
        return { utc: new Date(wall - lmt * 60000), zone: null, offsetMinutes: lmt, source: 'longitude' };
    }

    function formatOffset(mins) {
        var sign = mins < 0 ? '−' : '+';
        var a = Math.abs(mins), h = Math.floor(a / 60), m = Math.round(a - h * 60);
        if (m === 60) { h += 1; m = 0; }
        return 'UTC' + sign + h + (m ? ':' + (m < 10 ? '0' : '') + m : '');
    }

    /* ---------- body positions ---------- */

    function vecToSpherical(v) {
        var lon = norm360(Math.atan2(v.y, v.x) / DEG);
        var lat = Math.atan2(v.z, Math.sqrt(v.x * v.x + v.y * v.y)) / DEG;
        return { lon: lon, lat: lat };
    }

    function fromEqjVector(vec, time) {
        var eqd = vecToSpherical(Astronomy.RotateVector(Astronomy.Rotation_EQJ_EQD(time), vec));
        var ect = vecToSpherical(Astronomy.RotateVector(Astronomy.Rotation_EQJ_ECT(time), vec));
        return { ra: eqd.lon, dec: eqd.lat, lon: ect.lon, lat: ect.lat };
    }

    // A point given in true ecliptic-of-date coordinates.
    function fromEcliptic(lonDeg, latDeg, time) {
        var l = lonDeg * DEG, b = latDeg * DEG;
        var v = new Astronomy.Vector(Math.cos(b) * Math.cos(l), Math.cos(b) * Math.sin(l), Math.sin(b), time);
        var eqd = vecToSpherical(Astronomy.RotateVector(Astronomy.Rotation_ECT_EQD(time), v));
        return { ra: eqd.lon, dec: eqd.lat, lon: norm360(lonDeg), lat: latDeg };
    }

    function centuriesTT(time) { return time.tt / 36525; }

    function meanNodeLon(time) {
        var T = centuriesTT(time);
        return norm360(125.0445479 - 1934.1362891 * T + 0.0020754 * T * T);
    }

    // Mean lunar apogee ("Black Moon Lilith"), projected from the Moon's mean
    // orbital plane onto the ecliptic.
    function meanLilith(time) {
        var T = centuriesTT(time);
        var node = meanNodeLon(time);
        var apogee = norm360(83.3532465 + 4069.0137287 * T - 0.0103200 * T * T + 180);
        var incl = 5.1453964 * DEG;
        var u = (apogee - node) * DEG;
        var lon = node + Math.atan2(Math.cos(incl) * Math.sin(u), Math.cos(u)) / DEG;
        var lat = Math.asin(Math.sin(incl) * Math.sin(u)) / DEG;
        return { lon: norm360(lon), lat: lat };
    }

    /*
     * Chiron. Heliocentric J2000 state vectors from JPL Horizons (DE441), one
     * every ten years: [JD_TDB, x, y, z, vx, vy, vz] in AU and AU/day. The
     * position at any date is found by integrating from the nearest epoch.
     */
    var CHIRON_STATES = [
        [2415020.500000000, -2.088198396173186E+00, -9.633943180375301E+00, -3.159805192687331E+00, 5.185263544166098E-03, -2.890229155249866E-03, -5.767077228935042E-04],
        [2418672.500000000, 1.400548728066060E+01, -8.527089787238772E+00, -1.801861005209951E+00, 2.908893748738271E-03, 2.222898174190737E-03, 8.790127881350361E-04],
        [2422324.500000000, 1.867025180103277E+01, 1.659275842564366E+00, 1.687982962318937E+00, -2.980401474938732E-04, 2.967739804152703E-03, 9.128881745576694E-04],
        [2425977.500000000, 1.221807482698164E+01, 1.089233883597422E+01, 4.182131925827680E+00, -3.207740578159118E-03, 1.732036335630213E-03, 3.439627579397698E-04],
        [2429629.500000000, -3.307696673201593E+00, 1.003862494484166E+01, 2.944012592537079E+00, -4.532441501806064E-03, -3.175653849895393E-03, -1.278621057447962E-03],
        [2433282.500000000, -2.740132567118795E+00, -9.216496972237929E+00, -3.059730130213896E+00, 5.133152970699423E-03, -3.201717910395262E-03, -6.837181170018219E-04],
        [2436934.500000000, 1.367887536845391E+01, -8.709998284300646E+00, -1.878805089985773E+00, 3.030560084249811E-03, 2.172851702846972E-03, 8.688362551752307E-04],
        [2440587.500000000, 1.871239344997945E+01, 1.413960214014120E+00, 1.607766392560790E+00, -1.970495666532956E-04, 2.974492246606180E-03, 9.189696280767541E-04],
        [2444239.500000000, 1.260923342273589E+01, 1.076696577272292E+01, 4.159029511851374E+00, -3.100004380637982E-03, 1.793095507832234E-03, 3.683837999212748E-04],
        [2447892.500000000, -2.655803191772771E+00, 1.054060860659524E+01, 3.137315404256531E+00, -4.602067468306866E-03, -2.858442410390404E-03, -1.181321543938254E-03],
        [2451544.500000000, -3.532082800158515E+00, -8.673587566473985E+00, -2.935491687582515E+00, 4.970678433214026E-03, -3.627773228369622E-03, -8.262541284877823E-04],
        [2455197.500000000, 1.319148992913600E+01, -9.058771971419992E+00, -2.018744308807161E+00, 3.172737183938610E-03, 2.077241872772193E-03, 8.475052019483574E-04],
        [2458849.500000000, 1.874979015362379E+01, 9.060856546860300E-01, 1.445166327813159E+00, -5.188250854659226E-05, 2.988627503816386E-03, 9.318734045501728E-04],
        [2462502.500000000, 1.313185174598001E+01, 1.045171372861953E+01, 4.086005510887595E+00, -2.967275255157995E-03, 1.899724573508438E-03, 4.099535209003275E-04],
        [2466154.500000000, -1.878330141750106E+00, 1.099286849360305E+01, 3.325776671634062E+00, -4.676386182360859E-03, -2.507129249365376E-03, -1.075315594353350E-03],
        [2469807.500000000, -4.387500259888862E+00, -8.008474728744764E+00, -2.778103294934064E+00, 4.745895904230427E-03, -4.102677295805630E-03, -9.901449814041620E-04],
        [2473459.500000000, 1.262354727650398E+01, -9.393282860393686E+00, -2.158836809284740E+00, 3.324110773316888E-03, 1.964270100771349E-03, 8.216053434901922E-04]
    ];
    var CHIRON_STEP_DAYS = 4;

    function chironHelio(time) {
        var jd = time.tt + 2451545.0;
        var first = CHIRON_STATES[0][0], last = CHIRON_STATES[CHIRON_STATES.length - 1][0];
        if (jd < first - 1830 || jd > last + 1830) return null; // outside 1895-2065
        var best = CHIRON_STATES[0];
        for (var i = 1; i < CHIRON_STATES.length; i++) {
            if (Math.abs(CHIRON_STATES[i][0] - jd) < Math.abs(best[0] - jd)) best = CHIRON_STATES[i];
        }
        var t0 = Astronomy.AstroTime.FromTerrestrialTime(best[0] - 2451545.0);
        var sim = new Astronomy.GravitySimulator('Sun', t0, [
            new Astronomy.StateVector(best[1], best[2], best[3], best[4], best[5], best[6], t0)
        ]);
        var span = time.tt - t0.tt;
        var steps = Math.max(1, Math.ceil(Math.abs(span) / CHIRON_STEP_DAYS));
        var out = null;
        for (var k = 1; k <= steps; k++) {
            out = sim.Update(Astronomy.AstroTime.FromTerrestrialTime(t0.tt + span * k / steps));
        }
        return out[0];
    }

    function chironPosition(time) {
        var s = chironHelio(time);
        if (!s) return null;
        var earth = Astronomy.HelioVector('Earth', time);
        var gx = s.x - earth.x, gy = s.y - earth.y, gz = s.z - earth.z;
        // One light-time correction using Chiron's own velocity.
        var lt = Math.sqrt(gx * gx + gy * gy + gz * gz) / C_AU_PER_DAY;
        var v = new Astronomy.Vector(gx - s.vx * lt, gy - s.vy * lt, gz - s.vz * lt, time);
        return fromEqjVector(v, time);
    }

    function bodyPosition(name, time) {
        if (MAJOR.indexOf(name) !== -1) {
            return fromEqjVector(Astronomy.GeoVector(name, time, true), time);
        }
        if (name === 'North Node') return fromEcliptic(meanNodeLon(time), 0, time);
        if (name === 'Lilith') { var l = meanLilith(time); return fromEcliptic(l.lon, l.lat, time); }
        if (name === 'Chiron') return chironPosition(time);
        return null;
    }

    /* ---------- chart ---------- */

    /*
     * Build a chart for a UTC instant and birthplace.
     * Returns { time, gast (deg), obliquity (deg), bodies: {name: pos},
     *           asc, mc (ecliptic longitudes), sun, moon, rising (signs) }.
     */
    function computeChart(utcDate, lat, lon) {
        var time = Astronomy.MakeTime(utcDate);
        var gast = Astronomy.SiderealTime(time) * 15;
        var eps = Astronomy.e_tilt(time).tobl * DEG;

        var bodies = {};
        BODIES.forEach(function (b) {
            var pos = bodyPosition(b.name, time);
            if (pos) bodies[b.name] = pos;
        });

        var ramc = norm360(gast + lon) * DEG;
        var phi = lat * DEG;
        var mc = norm360(Math.atan2(Math.sin(ramc), Math.cos(ramc) * Math.cos(eps)) / DEG);
        var asc = norm360(Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps))) / DEG);

        return {
            time: time, utc: utcDate, lat: lat, lon: lon,
            gast: norm360(gast), obliquity: eps / DEG,
            bodies: bodies, asc: asc, mc: mc,
            sun: signOf(bodies.Sun.lon), moon: signOf(bodies.Moon.lon), rising: signOf(asc)
        };
    }

    /* ---------- lines ---------- */

    var LAT_LIMIT = 85;      // Web Mercator runs out just past this
    var LAT_STEP = 0.5;

    // Split a run of [lat, lon] points wherever it crosses the antimeridian,
    // adding a point on each edge so segments end cleanly at +/-180.
    function splitAtAntimeridian(points) {
        var segments = [], cur = [];
        for (var i = 0; i < points.length; i++) {
            var p = points[i];
            if (cur.length) {
                var q = cur[cur.length - 1];
                var d = p[1] - q[1];
                if (Math.abs(d) > 180) {
                    var edge = d > 0 ? -180 : 180;           // side we leave from
                    var total = d > 0 ? d - 360 : d + 360;   // true signed step
                    var f = total === 0 ? 0 : (edge - q[1]) / total;
                    var latX = q[0] + (p[0] - q[0]) * f;
                    cur.push([latX, edge]);
                    segments.push(cur);
                    cur = [[latX, -edge]];
                }
            }
            cur.push(p);
        }
        if (cur.length > 1) segments.push(cur);
        return segments;
    }

    function meridianLine(lonDeg) {
        var lon = wrap180(lonDeg);
        return [[[-LAT_LIMIT, lon], [LAT_LIMIT, lon]]];
    }

    function horizonLine(pos, gast, rising) {
        var dec = pos.dec * DEG;
        var maxLat = Math.min(LAT_LIMIT, 90 - Math.abs(pos.dec));
        var lats = [];
        var start = Math.ceil(-maxLat / LAT_STEP) * LAT_STEP;
        if (start > -maxLat) lats.push(-maxLat);
        for (var la = start; la <= maxLat + 1e-9; la += LAT_STEP) lats.push(Math.min(la, maxLat));
        if (lats[lats.length - 1] < maxLat) lats.push(maxLat);

        var pts = [];
        for (var i = 0; i < lats.length; i++) {
            var c = -Math.tan(lats[i] * DEG) * Math.tan(dec);
            c = Math.max(-1, Math.min(1, c));
            var H = Math.acos(c) / DEG;                      // semi-diurnal arc
            var lst = rising ? pos.ra - H : pos.ra + H;
            pts.push([lats[i], wrap180(lst - gast)]);
        }
        return splitAtAntimeridian(pts);
    }

    /*
     * All lines for a chart:
     * [{ planet, angle, segments: [ [[lat, lon], ...], ... ] }]
     */
    function computeLines(chart) {
        var out = [];
        BODIES.forEach(function (b) {
            var pos = chart.bodies[b.name];
            if (!pos) return;
            out.push({ planet: b.name, angle: 'MC', segments: meridianLine(pos.ra - chart.gast) });
            out.push({ planet: b.name, angle: 'IC', segments: meridianLine(pos.ra - chart.gast + 180) });
            out.push({ planet: b.name, angle: 'AC', segments: horizonLine(pos, chart.gast, true) });
            out.push({ planet: b.name, angle: 'DC', segments: horizonLine(pos, chart.gast, false) });
        });
        return out;
    }

    /* ---------- distances ---------- */

    function haversineKm(lat1, lon1, lat2, lon2) {
        var dLat = (lat2 - lat1) * DEG, dLon = (lon2 - lon1) * DEG;
        var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                Math.cos(lat1 * DEG) * Math.cos(lat2 * DEG) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(a)));
    }

    // How far along the stretch a-b a place is closest to it: 0 at a, 1 at b.
    // Measured on a local flat projection centred on the place (degrees).
    function closestOnStretch(a, b, lat, lon, cosLat) {
        var ax = wrap180(a[1] - lon) * cosLat, ay = a[0] - lat;
        var bx = wrap180(b[1] - lon) * cosLat, by = b[0] - lat;
        var dx = bx - ax, dy = by - ay;
        var len2 = dx * dx + dy * dy;
        return len2 === 0 ? 0 : Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len2));
    }

    // Shortest distance from a place to a line, and the closest point on it.
    function distanceToLineKm(line, lat, lon) {
        var best = { km: Infinity, lat: null, lon: null };
        var cosLat = Math.cos(lat * DEG);
        line.segments.forEach(function (seg) {
            for (var i = 0; i < seg.length - 1; i++) {
                var a = seg[i], b = seg[i + 1];
                var t = closestOnStretch(a, b, lat, lon, cosLat);
                var pLat = a[0] + (b[0] - a[0]) * t;
                var pLon = a[1] + (b[1] - a[1]) * t;
                var km = haversineKm(lat, lon, pLat, pLon);
                if (km < best.km) best = { km: km, lat: pLat, lon: pLon };
            }
        });
        return best;
    }

    /*
     * For each place, the lines that pass within maxKm.
     * Returns [{ place, hits: [{ planet, angle, km, lat, lon }] }], hits nearest first.
     */
    function linesNearPlaces(lines, places, maxKm) {
        return places.map(function (place) {
            var hits = [];
            lines.forEach(function (line) {
                var d = distanceToLineKm(line, place.lat, place.lon);
                if (d.km <= maxKm) hits.push({ planet: line.planet, angle: line.angle, km: d.km, lat: d.lat, lon: d.lon });
            });
            hits.sort(function (x, y) { return x.km - y.km; });
            return { place: place, hits: hits };
        });
    }

    /* ---------- many places at once ---------- */

    /*
     * A place list sorted into rows one degree of latitude deep, each row ordered by longitude.
     * Build it once for a list and hand it to placesNearLine.
     */
    function indexPlaces(places) {
        var rows = [], i;
        for (i = 0; i < 180; i++) rows.push({ places: [], lons: [] });
        places.forEach(function (p) { rows[Math.max(0, Math.min(179, Math.floor(p.lat) + 90))].places.push(p); });
        rows.forEach(function (row) {
            row.places.sort(function (a, b) { return a.lon - b.lon; });
            row.lons = row.places.map(function (p) { return p.lon; });
        });
        return rows;
    }

    // First position in a sorted list whose value is at least x (or, with after, greater than x).
    function sortedIndex(sorted, x, after) {
        var lo = 0, hi = sorted.length;
        while (lo < hi) {
            var mid = (lo + hi) >> 1;
            if (sorted[mid] < x || (after && sorted[mid] === x)) lo = mid + 1; else hi = mid;
        }
        return lo;
    }

    /*
     * The places within maxKm of one line: [{ city, km }], nearest first. The distances are the
     * ones distanceToLineKm gives. Each stretch of the line is only measured against the places
     * around it, which keeps this quick for tens of thousands of places.
     */
    function placesNearLine(line, index, maxKm) {
        var reach = maxKm / (EARTH_RADIUS_KM * DEG) + 0.01;      // maxKm in degrees of latitude
        var sinHalf = Math.sin(maxKm / EARTH_RADIUS_KM / 2);
        var best = new Map();

        function measure(a, b, row, from, to) {
            for (var i = from; i < to; i++) {
                var p = row.places[i];
                var t = closestOnStretch(a, b, p.lat, p.lon, Math.cos(p.lat * DEG));
                var km = haversineKm(p.lat, p.lon, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t);
                if (km <= maxKm && !(km >= best.get(p))) best.set(p, km);
            }
        }

        line.segments.forEach(function (seg) {
            for (var i = 0; i < seg.length - 1; i++) {
                var a = seg[i], b = seg[i + 1];
                var south = Math.min(a[0], b[0]), north = Math.max(a[0], b[0]);
                var west = Math.min(a[1], b[1]), east = Math.max(a[1], b[1]);
                var first = Math.max(0, Math.floor(south - reach) + 90), last = Math.min(179, Math.floor(north + reach) + 90);
                for (var r = first; r <= last; r++) {
                    var row = index[r], n = row.lons.length;
                    if (!n) continue;
                    // The row, and the part of the stretch a place in it can reach, where they come nearest a pole.
                    var polar = Math.max(Math.abs(r - 90), Math.abs(r - 89),
                        Math.abs(Math.max(south, r - 90 - reach)), Math.abs(Math.min(north, r - 89 + reach)));
                    // How many degrees east or west of the stretch such a place can lie and still be within maxKm.
                    var s = sinHalf / Math.cos(Math.min(polar, 89.9) * DEG);
                    var w = s >= 1 ? 360 : 2 * Math.asin(s) / DEG + 0.01;
                    if (east - west + 2 * w >= 360) { measure(a, b, row, 0, n); continue; }
                    measure(a, b, row, sortedIndex(row.lons, west - w), sortedIndex(row.lons, east + w, true));
                    // The window can run past the date line on either side.
                    if (west - w < -180) measure(a, b, row, sortedIndex(row.lons, west - w + 360), n);
                    if (east + w > 180) measure(a, b, row, 0, sortedIndex(row.lons, east + w - 360, true));
                }
            }
        });

        var out = [];
        best.forEach(function (km, place) { out.push({ city: place, km: km }); });
        return out.sort(function (x, y) { return x.km - y.km; });
    }

    /*
     * How the story chooses the places it lists for one line. Only cities are in the running
     * (tier 1 to cityTier in cities.js and world-cities.js); towns stand in when no city is in
     * range.
     *   - The closest city always gets a slot. Every city nearer than onLineKm counts as on the
     *     line, and of those the best known is taken as the closest.
     *   - The other slots go first to well-known cities (tier 1 to knownTier) within knownKm of
     *     the line, then to whatever is nearest. Within each group a tier 1 or 2 city ranks as if
     *     it were headStart km closer.
     *   - A city within spreadKm of one already chosen is left out unless it is the better known
     *     of the two, so that a metropolis and its neighbours do not fill the list.
     */
    var PLACE_PICK = { count: 3, headStart: { 1: 150, 2: 60 }, spreadKm: 100, cityTier: 4, knownTier: 2, knownKm: 400, onLineKm: 15 };

    /* near: [{ city: { lat, lon, tier }, km }]. Returns at most opts.count of them, nearest first. */
    function pickPlaces(near, opts) {
        opts = opts || PLACE_PICK;
        if (opts.cityTier) {
            var cities = near.filter(function (n) { return !(n.city.tier > opts.cityTier); });
            if (cities.length) near = cities;
        }
        if (!near.length || opts.count < 1) return [];
        var head = opts.headStart || {}, spread = opts.spreadKm || 0, onLine = opts.onLineKm || 0;
        var byKm = function (a, b) { return a.km - b.km; };
        var reach = function (n) { return n.km < onLine ? 0 : n.km; };
        var known = function (n) { return n.city.tier <= opts.knownTier && n.km <= opts.knownKm ? 0 : 1; };
        var rank = function (n) { return n.km - (head[n.city.tier] || 0); };
        var closest = near.slice().sort(function (a, b) { return (reach(a) - reach(b)) || (a.city.tier - b.city.tier) || byKm(a, b); })[0];
        var ranked = near.slice().sort(function (a, b) { return (known(a) - known(b)) || (rank(a) - rank(b)) || byKm(a, b); });
        var out = [closest];
        for (var i = 0; i < ranked.length && out.length < opts.count; i++) {
            var n = ranked[i], skip = n === closest;
            for (var j = 0; j < out.length && !skip; j++) {
                var o = out[j];
                skip = !(n.city.tier < o.city.tier) && haversineKm(o.city.lat, o.city.lon, n.city.lat, n.city.lon) < spread;
            }
            if (!skip) out.push(n);
        }
        return out.sort(byKm);
    }

    return {
        BODIES: BODIES, ANGLES: ANGLES, SIGNS: SIGNS,
        norm360: norm360, wrap180: wrap180, signOf: signOf,
        zoneForLocation: zoneForLocation, zoneOffsetMinutes: zoneOffsetMinutes,
        resolveBirthTime: resolveBirthTime, formatOffset: formatOffset,
        bodyPosition: bodyPosition, chironHelio: chironHelio, CHIRON_STATES: CHIRON_STATES,
        computeChart: computeChart, computeLines: computeLines,
        splitAtAntimeridian: splitAtAntimeridian,
        haversineKm: haversineKm, distanceToLineKm: distanceToLineKm, linesNearPlaces: linesNearPlaces,
        indexPlaces: indexPlaces, placesNearLine: placesNearLine,
        PLACE_PICK: PLACE_PICK, pickPlaces: pickPlaces
    };
});
