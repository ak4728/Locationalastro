/* Map page: draws the lines, runs story mode, place lookup, share and export. */
(function () {
    'use strict';
    var t = I18N.t, esc = I18N.esc;
    var $ = function (id) { return document.getElementById(id); };

    var STORY_PLANETS = ['Sun', 'Moon', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Mercury', 'Uranus', 'Neptune', 'Pluto'];
    var NEAR_KM = 700;     // a line is "noticeable" out to here
    var STRONG_KM = 400;   // used for the shortlist
    var SHORT_TIER = 3;    // the shortlist keeps to well-known and large cities (tiers 1 to 3)
    var SHORT_SPREAD_KM = 150;   // and to places at least this far apart
    var MORE_STEP = 40;    // rows the full list of a line shows at a time
    var DASH = { AC: null, DC: '9 7', MC: null, IC: '2 7' };
    var COPIES = [-360, 0, 360];
    // Keep in step with .la-tiles in site.css: turns the standard OSM tiles into a dark basemap.
    var TILE_FILTER = 'invert(1) hue-rotate(200deg) saturate(0.45) brightness(0.8) contrast(0.92)';

    var birth = null, resolved = null, chart = null, lines = [];
    var map = null, canvas = null;
    var planetLayers = {};          // planet -> { strokes: [], labels: [] }
    var hidden = {};                // planet -> true when switched off
    var focused = null;             // planet highlighted by the story
    var pin = null;
    var placeIndex = null;          // the place list in use, indexed (LAstro.indexPlaces)
    var lineByKey = {};             // 'Planet|AC' -> line
    var nearCache = {};             // 'Planet|AC' -> { all: [{ city, km }] nearest first, picks: the few the story lists }
    var shortCache = null;
    var chapterIndex = 0, chapters = [];
    var bodyByName = {};
    LAstro.BODIES.forEach(function (b) { bodyByName[b.name] = b; });

    /* ---------- input ---------- */

    function safeDecode(s) {
        try { return /%[0-9a-f]{2}/i.test(s) ? decodeURIComponent(s) : s; } catch (e) { return s; }
    }

    function readBirth() {
        var q = new URLSearchParams(location.search);
        var lat = parseFloat(q.get('lat')), lon = parseFloat(q.get('lon'));
        var date = q.get('date'), time = q.get('time') || '12:00';
        if (!date || isNaN(lat) || isNaN(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{1,2}:\d{2}(:\d{2})?$/.test(time)) return null;
        var place = safeDecode(q.get('place') || q.get('location') || '');
        var utc = q.get('utc');
        return {
            date: date, time: time, lat: lat, lon: lon,
            place: place.slice(0, 120) || (lat.toFixed(2) + ', ' + lon.toFixed(2)),
            utc: utc !== null && utc !== '' && !isNaN(parseFloat(utc)) ? parseFloat(utc) : null,
            focus: q.get('focus')
        };
    }

    function shareUrl() {
        var q = new URLSearchParams({ date: birth.date, time: birth.time, place: birth.place, lat: birth.lat, lon: birth.lon });
        if (birth.utc !== null) q.set('utc', birth.utc);
        if (I18N.lang() !== 'en') q.set('lang', I18N.lang());
        return location.origin + location.pathname + '?' + q.toString();
    }

    /* ---------- text helpers ---------- */

    function planetName(p) { return t('p.' + p); }
    function lineTitle(planet, angle) {
        return bodyByName[planet].symbol + ' ' + planetName(planet) + ' · ' + t('a.' + angle) + ' (' + angle + ')';
    }
    // Place names as the reader's language writes them (the place lists carry the Turkish ones).
    function cityName(c) { return (I18N.lang() === 'tr' && c.tr) || c.name; }
    function countryName(c) {
        var name = (I18N.lang() === 'tr' && (c.ctr || LA_COUNTRIES_TR[c.country])) || c.country || '';
        return name === cityName(c) ? '' : name;      // Singapore, Hong Kong: once is enough
    }
    // Lower case without accents, so "sanliurfa" finds Şanlıurfa.
    function fold(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i'); }
    // The line's name plus the part of life it is read for, e.g. "♀ Venus · setting (DC) · relationships".
    function lineHead(planet, angle) {
        return esc(lineTitle(planet, angle)) + '<span class="area"> · ' + esc(t('area.' + angle)) + '</span>';
    }
    function kmText(km) { return km < 15 ? t('map.on') : t('map.km', { n: Math.round(km / 10) * 10 }); }
    function signText(s) { return s.symbol + ' ' + t('s.' + s.name); }
    function degText(s) { return Math.floor(s.degree) + '° ' + t('s.' + s.name); }

    function tipHtml(planet, angle) {
        var near = nearLine(planet, angle).picks;
        var extra = near.length ? '<div style="margin-top:.35rem;color:#a8a496">' +
            near.map(function (n) { return esc(cityName(n.city)); }).join(' · ') + '</div>' : '';
        return '<b style="color:' + bodyByName[planet].color + '">' + esc(lineTitle(planet, angle)) + '</b>' +
            esc(t('line.' + planet + '.' + angle)) + extra;
    }

    /* ---------- map ---------- */

    function buildMap() {
        canvas = L.canvas({ padding: 0.3, tolerance: 6 });
        map = L.map('map', {
            center: [20, birth.lon], zoom: 2, minZoom: 2, maxZoom: 9,
            worldCopyJump: true, renderer: canvas, zoomSnap: 0.5,
            maxBounds: [[-85.05, -100000], [85.05, 100000]], maxBoundsViscosity: 1
        });
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19, crossOrigin: 'anonymous', className: 'la-tiles',
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors · places: <a href="https://www.geonames.org/">GeoNames</a>'
        }).addTo(map);

        // Everything is drawn on three copies of the world so nothing goes
        // missing when the view straddles the date line.
        COPIES.forEach(function (off) {
            LA_CITIES.forEach(function (c) {
                L.circleMarker([c.lat, c.lon + off], { radius: 2.5, color: '#080c18', weight: 1, fillColor: '#ece6d8', fillOpacity: 0.8, renderer: canvas })
                    .bindTooltip(function () { return esc(cityName(c)) + (countryName(c) ? ', ' + esc(countryName(c)) : ''); }, { className: 'la-tip', direction: 'top' })
                    .addTo(map);
            });
            L.marker([birth.lat, birth.lon + off], {
                icon: L.divIcon({ className: '', html: '<div class="birth-dot"></div>', iconSize: [16, 16], iconAnchor: [8, 8] }),
                zIndexOffset: 900
            }).bindTooltip(function () { return '<b>' + esc(t('map.birth')) + '</b>' + esc(birth.place); }, { className: 'la-tip', direction: 'top' }).addTo(map);
        });

        lines.forEach(drawLine);

        // After a programmatic move, bring the view back to the main world copy.
        map.on('moveend', function () {
            var c = map.getCenter();
            if (c.lng < -180 || c.lng >= 180) map.setView([c.lat, LAstro.wrap180(c.lng)], map.getZoom(), { animate: false });
        });
    }

    function labelSpot(line) {
        // Stagger labels by planet so neighbouring lines do not stack up.
        var idx = LAstro.BODIES.indexOf(bodyByName[line.planet]);
        if (line.angle === 'MC' || line.angle === 'IC') {
            return [line.angle === 'MC' ? 64 - idx * 2.4 : -22 - idx * 2.4, line.segments[0][0][1]];
        }
        var want = line.angle === 'AC' ? 44 - idx * 3 : -2 - idx * 3, best = null, bd = Infinity;
        line.segments.forEach(function (seg) {
            seg.forEach(function (p) {
                var d = Math.abs(p[0] - want);
                if (d < bd && Math.abs(p[1]) < 178) { bd = d; best = p; }
            });
        });
        return best;
    }

    function drawLine(line) {
        var body = bodyByName[line.planet];
        var group = planetLayers[line.planet] || (planetLayers[line.planet] = { strokes: [], hits: [], labels: [] });
        COPIES.forEach(function (off) {
            line.segments.forEach(function (seg) {
                var pts = seg.map(function (p) { return [p[0], p[1] + off]; });
                var stroke = L.polyline(pts, {
                    color: body.color, weight: 2.2, opacity: 0.9, dashArray: DASH[line.angle],
                    interactive: false, renderer: canvas, lineCap: 'round'
                }).addTo(map);
                var hit = L.polyline(pts, { color: body.color, weight: 16, opacity: 0, renderer: canvas }).addTo(map);
                hit.bindTooltip(function () { return tipHtml(line.planet, line.angle); }, { sticky: true, className: 'la-tip' });
                hit.on('click', function (e) {
                    L.popup({ className: 'la-pop', maxWidth: 280 }).setLatLng(e.latlng).setContent(tipHtml(line.planet, line.angle)).openOn(map);
                });
                group.strokes.push(stroke); group.hits.push(hit);
            });
        });
        var spot = labelSpot(line);
        if (spot) {
            COPIES.forEach(function (off) {
                var label = L.marker([spot[0], spot[1] + off], {
                    interactive: false, keyboard: false, zIndexOffset: 400,
                    icon: L.divIcon({ className: '', iconSize: [0, 0],
                        html: '<span class="line-label" style="background:' + body.color + '">' + body.symbol + ' ' + line.angle + '</span>' })
                }).addTo(map);
                label._laSpot = [spot[0], spot[1] + off]; label._laText = body.symbol + ' ' + line.angle;
                group.labels.push(label);
            });
        }
    }

    function restyle() {
        Object.keys(planetLayers).forEach(function (name) {
            var g = planetLayers[name];
            var off = !!hidden[name];
            var dim = focused && focused !== name;
            var strong = focused === name;
            g.strokes.forEach(function (s) {
                s.setStyle({ opacity: off ? 0 : (dim ? 0.13 : 0.9), weight: strong ? 3.4 : 2.2 });
            });
            g.hits.forEach(function (h) {
                var usable = !off && !dim;
                if (usable && !map.hasLayer(h)) h.addTo(map);
                if (!usable && map.hasLayer(h)) map.removeLayer(h);
            });
            g.labels.forEach(function (l) { l.setOpacity(off ? 0 : (dim ? 0.15 : 1)); });
        });
    }

    function setFocus(planet) {
        focused = planet || null;
        if (focused && hidden[focused]) { hidden[focused] = false; renderLegend(); }
        restyle();
    }

    function clearPin() {
        if (pin) { map.removeLayer(pin); pin = null; }
    }

    function dropPin(lat, lon, text) {
        clearPin();
        pin = L.layerGroup(COPIES.map(function (off) {
            var m = L.marker([lat, LAstro.wrap180(lon) + off], {
                icon: L.divIcon({ className: '', html: '<div class="pin-dot"></div>', iconSize: [14, 14], iconAnchor: [7, 7] }),
                zIndexOffset: 1000
            });
            if (text) m.bindTooltip(esc(text), { className: 'la-tip', direction: 'top', permanent: true, offset: [0, -8] });
            return m;
        })).addTo(map);
    }

    function flyTo(lat, lon, zoom) {
        // Take the short way round the globe from wherever the view is now.
        var c = map.getCenter().lng;
        var target = lon + Math.round((c - lon) / 360) * 360;
        map.flyTo([lat, target], zoom, { duration: 1.1 });
        return target;
    }

    function showPlaces(places) {
        if (!places.length) { map.flyTo([20, birth.lon], 2, { duration: 0.9 }); return; }
        if (places.length === 1) { flyTo(places[0].lat, places[0].lon, 4); return; }
        // Fit the smallest longitude window that holds every place.
        var lons = places.map(function (p) { return LAstro.norm360(p.lon); }).sort(function (a, b) { return a - b; });
        var gap = 0, start = lons[0];
        for (var i = 0; i < lons.length; i++) {
            var next = i + 1 < lons.length ? lons[i + 1] : lons[0] + 360;
            if (next - lons[i] > gap) { gap = next - lons[i]; start = next % 360; }
        }
        var west = LAstro.wrap180(start), span = 360 - gap;
        var lats = places.map(function (p) { return p.lat; });
        var c = map.getCenter().lng;
        var mid = west + span / 2;
        var shift = Math.round((c - mid) / 360) * 360;
        map.flyToBounds([[Math.min.apply(null, lats), west + shift], [Math.max.apply(null, lats), west + span + shift]],
            { padding: [60, 60], maxZoom: 4.5, duration: 1.1 });
    }

    /* ---------- proximity ---------- */

    function usePlaces(list) {
        placeIndex = LAstro.indexPlaces(list);
        nearCache = {};
        shortCache = null;
    }

    // The places near one line, worked out the first time the line is asked for.
    function nearLine(planet, angle) {
        var k = planet + '|' + angle, near = nearCache[k];
        if (!near) {
            var all = lineByKey[k] ? LAstro.placesNearLine(lineByKey[k], placeIndex, NEAR_KM) : [];
            near = nearCache[k] = { all: all, picks: LAstro.pickPlaces(all) };
        }
        return near;
    }

    // The full place list is large, so it arrives after the page is up. Until then the story runs
    // on the well-known cities; when it lands, the chapter on screen is drawn again from it.
    function loadWorld() {
        var link = $('worldCities');
        if (!link) return;
        var s = document.createElement('script');
        s.src = link.getAttribute('href');
        s.onload = function () {
            if (!window.LA_WORLD) return;
            usePlaces(window.LA_WORLD);
            var top = $('panel-story').scrollTop;
            renderStory(false);
            $('panel-story').scrollTop = top;
        };
        document.head.appendChild(s);
    }

    function hitsForPlace(lat, lon) {
        return LAstro.linesNearPlaces(lines, [{ lat: lat, lon: lon }], NEAR_KM)[0].hits;
    }

    // The cities where the most story lines come close together.
    function shortlist() {
        if (shortCache) return shortCache;
        var byPlace = new Map();
        STORY_PLANETS.forEach(function (planet) {
            LAstro.ANGLES.forEach(function (angle) {
                var all = nearLine(planet, angle).all;
                for (var i = 0; i < all.length && all[i].km <= STRONG_KM; i++) {
                    var c = all[i].city;
                    if (c.tier > SHORT_TIER) continue;
                    var row = byPlace.get(c);
                    if (!row) byPlace.set(c, row = { place: c, hits: [] });
                    row.hits.push({ planet: planet, angle: angle, km: all[i].km });
                }
            });
        });
        var rows = [];
        byPlace.forEach(function (row) {
            if (row.hits.length < 2) return;
            // Closeness decides, with the same head start for well-known cities as the chapters use.
            var head = LAstro.PLACE_PICK.headStart[row.place.tier] || 0;
            row.hits.sort(function (a, b) { return a.km - b.km; });
            row.score = row.hits.reduce(function (s, h) { return s + (1 - Math.max(0, h.km - head) / STRONG_KM); }, 0);
            rows.push(row);
        });
        rows.sort(function (a, b) { return b.score - a.score; });
        // One city per area: a place close to a stronger one already listed is left out.
        var out = [];
        for (var i = 0; i < rows.length && out.length < 6; i++) {
            var p = rows[i].place;
            var crowded = out.some(function (o) { return LAstro.haversineKm(o.place.lat, o.place.lon, p.lat, p.lon) < SHORT_SPREAD_KM; });
            if (!crowded) out.push(rows[i]);
        }
        return (shortCache = out);
    }

    /* ---------- story ---------- */

    function buildChapters() {
        chapters = [{ type: 'intro' }];
        STORY_PLANETS.forEach(function (p) { chapters.push({ type: 'planet', planet: p }); });
        chapters.push({ type: 'end' });
    }

    function hitButton(city, km, planet, angle, withText) {
        var color = bodyByName[planet].color;
        return '<li><button class="hit" type="button" data-lat="' + city.lat + '" data-lon="' + city.lon + '" data-name="' + esc(cityName(city)) + '" data-planet="' + esc(planet) + '">' +
            '<span class="top"><span class="where">' + esc(cityName(city)) + (city.country ? '<span class="muted" style="font-family:var(--sans);font-size:.8rem"> ' + esc(countryName(city)) + '</span>' : '') + '</span>' +
            '<span class="km">' + esc(kmText(km)) + '</span></span>' +
            '<span class="what" style="color:' + color + ';display:block">' + lineHead(planet, angle) + '</span>' +
            (withText ? '<span class="txt" style="display:block">' + esc(t('line.' + planet + '.' + angle)) + '</span>' : '') +
            '</button></li>';
    }

    function cityRow(planet, n) {
        var c = n.city;
        return '<li><button class="hit" type="button" data-lat="' + c.lat + '" data-lon="' + c.lon + '" data-name="' + esc(cityName(c)) + '" data-planet="' + esc(planet) + '">' +
            '<span class="where">' + esc(cityName(c)) + '<span class="country"> ' + esc(countryName(c)) + '</span></span>' +
            '<span class="km">' + esc(kmText(n.km)) + '</span></button></li>';
    }

    // One card per line: what the line means once, the cities chosen for it, then a list of everything else in range.
    function lineGroup(planet, g) {
        return '<li class="line-group"><p class="what" style="color:' + bodyByName[planet].color + '">' + lineHead(planet, g.angle) + '</p>' +
            '<p class="txt">' + esc(t('line.' + planet + '.' + g.angle)) + '</p>' +
            '<ul class="city-rows">' + g.cities.map(function (n) { return cityRow(planet, n); }).join('') + '</ul>' +
            (g.more ? '<details class="more-cities" data-line="' + esc(planet + '|' + g.angle) + '"><summary>' +
                esc(t('story.more', { n: g.more.toLocaleString(I18N.lang()), km: NEAR_KM })) + '</summary></details>' : '') +
            '</li>';
    }

    // The full list under a line is built when it is first opened: it can run to a couple of thousand places.
    function openMore(box) {
        if (box.querySelector('.more-body')) return;
        var key = box.getAttribute('data-line').split('|'), near = nearLine(key[0], key[1]);
        box._all = near.all;
        box._rest = near.all.filter(function (n) { return near.picks.indexOf(n) === -1; });
        box._shown = MORE_STEP;
        box.insertAdjacentHTML('beforeend', '<div class="more-body">' +
            (box._rest.length > MORE_STEP / 2 ? '<input type="search" class="more-find" autocomplete="off" placeholder="' + esc(t('story.more.find')) + '" aria-label="' + esc(t('story.more.find')) + '">' : '') +
            '<div class="more-list"></div></div>');
        fillMore(box);
    }

    function fillMore(box) {
        var planet = box.getAttribute('data-line').split('|')[0];
        var find = box.querySelector('.more-find'), q = find ? fold(find.value.trim()) : '';
        // A search looks through every place near the line, the ones listed above it included.
        var rows = q ? box._all.filter(function (n) {
            return fold(n.city.name).indexOf(q) !== -1 || (n.city.tr ? fold(n.city.tr).indexOf(q) !== -1 : false);
        }) : box._rest;
        var left = rows.length - box._shown;
        box.querySelector('.more-list').innerHTML = rows.length
            ? '<ul class="city-rows">' + rows.slice(0, box._shown).map(function (n) { return cityRow(planet, n); }).join('') + '</ul>' +
                (left > 0 ? '<button class="linklike more-btn" type="button" data-more="1">' + esc(t('story.more.show', { n: Math.min(MORE_STEP, left) })) + '</button>' : '')
            : '<p class="note">' + esc(t('story.more.none')) + '</p>';
    }

    function chapterHtml(ch) {
        var html = '';
        if (ch.type === 'intro') {
            var here = hitsForPlace(birth.lat, birth.lon);
            html += '<p class="kicker">' + esc(t('story.intro.k')) + '</p>' +
                '<h2>' + esc(t('story.intro.h', { place: birth.place.split(',')[0] })) + '</h2>' +
                '<p>' + esc(t('story.intro.p1', { sun: t('s.' + chart.sun.name), moon: t('s.' + chart.moon.name), rising: t('s.' + chart.rising.name) })) + '</p>' +
                '<p>' + esc(t('story.intro.p2')) + '</p>';
            if (here.length) {
                html += '<p>' + esc(t('story.intro.birth')) + '</p><ul class="hit-list">' +
                    here.slice(0, 4).map(function (h) {
                        return hitButton({ name: birth.place.split(',')[0], lat: birth.lat, lon: birth.lon }, h.km, h.planet, h.angle, true);
                    }).join('') + '</ul>';
            } else {
                html += '<p>' + esc(t('story.intro.nobirth')) + '</p>';
            }
        } else if (ch.type === 'planet') {
            var p = ch.planet, body = bodyByName[p];
            var pos = chart.bodies[p];
            html += '<p class="kicker">' + esc(t('story.' + p + '.k')) + '</p>' +
                '<h2><span class="glyph-lg" style="color:' + body.color + '">' + body.symbol + '</span>' + esc(t('story.' + p + '.h')) + '</h2>' +
                '<p>' + esc(t('story.' + p + '.p')) + '</p>' +
                '<p class="muted" style="font-size:.85rem">' + esc(planetName(p)) + ': ' + esc(degText(LAstro.signOf(pos.lon))) + '</p>';
            var groups = planetGroups(p);
            if (groups.length) {
                html += '<ul class="hit-list">' + groups.map(function (g) { return lineGroup(p, g); }).join('') + '</ul>';
            } else {
                html += '<p class="note">' + esc(t('story.nohits')) + '</p>';
            }
        } else {
            var list = shortlist();
            html += '<p class="kicker">' + esc(t('story.end.k')) + '</p><h2>' + esc(t('story.end.h')) + '</h2><p>' + esc(t('story.end.p')) + '</p>';
            if (list.length) {
                html += '<ul class="hit-list">' + list.map(function (r) {
                    return '<li><button class="hit" type="button" data-lat="' + r.place.lat + '" data-lon="' + r.place.lon + '" data-name="' + esc(cityName(r.place)) + '">' +
                        '<span class="top"><span class="where">' + esc(cityName(r.place)) + '<span class="muted" style="font-family:var(--sans);font-size:.8rem"> ' + esc(countryName(r.place)) + '</span></span></span>' +
                        r.hits.map(function (h) {
                            return '<span class="what" style="display:block;color:' + bodyByName[h.planet].color + '">' + esc(lineTitle(h.planet, h.angle)) +
                                ' <span class="km" style="font-weight:400">' + esc(kmText(h.km)) + '</span></span>';
                        }).join('') + '</button></li>';
                }).join('') + '</ul>';
            } else {
                html += '<p class="note">' + esc(t('story.end.none')) + '</p>';
            }
        }
        return html;
    }

    // The cities chosen for each of a planet's four lines, and how many more places are in range; the line with the closest city comes first.
    function planetGroups(planet) {
        var out = [];
        LAstro.ANGLES.forEach(function (a) {
            var near = nearLine(planet, a);
            if (near.picks.length) out.push({ angle: a, cities: near.picks, more: near.all.length - near.picks.length });
        });
        out.sort(function (x, y) { return x.cities[0].km - y.cities[0].km; });
        return out;
    }

    function renderStory(move) {
        var ch = chapters[chapterIndex];
        var last = chapters.length - 1;
        var dots = chapters.map(function (c, i) {
            return '<button type="button" data-ch="' + i + '" class="' + (i === chapterIndex ? 'on' : (i < chapterIndex ? 'done' : '')) + '" aria-label="' + (i + 1) + '"></button>';
        }).join('');
        $('panel-story').innerHTML =
            '<div class="story-progress">' + dots + '</div>' +
            '<p class="muted" style="font-size:.78rem;margin:0 0 .8rem">' + esc(t('story.of', { a: chapterIndex + 1, b: chapters.length })) + '</p>' +
            '<div class="chapter">' + chapterHtml(ch) + '</div>' +
            '<div class="story-nav">' +
            (chapterIndex > 0 ? '<button class="btn btn-ghost btn-small" type="button" data-go="-1">← ' + esc(t('story.prev')) + '</button>' : '<span></span>') +
            (chapterIndex < last
                ? '<button class="btn btn-primary btn-small" type="button" data-go="1">' + esc(chapterIndex === 0 ? t('story.start') : t('story.next')) + ' →</button>'
                : '<button class="btn btn-ghost btn-small" type="button" data-ch="0">' + esc(t('story.restart')) + '</button>') +
            '</div>' +
            '<p class="note">' + esc(t('map.tz', { offset: LAstro.formatOffset(resolved.offsetMinutes) + (resolved.zone ? ' · ' + resolved.zone.replace(/_/g, ' ') : '') })) + '</p>';
        $('panel-story').scrollTop = 0;

        if (!move) return;
        clearPin();
        map.closePopup();
        if (ch.type === 'planet') {
            setFocus(ch.planet);
            // Frame the closest city on each line; the others are a tap away.
            showPlaces(planetGroups(ch.planet).map(function (g) { return g.cities[0].city; }));
        } else if (ch.type === 'intro') {
            setFocus(null);
            flyTo(birth.lat, birth.lon, 3);
        } else {
            setFocus(null);
            showPlaces(shortlist().map(function (r) { return r.place; }));
        }
    }

    function goChapter(i, move) {
        chapterIndex = Math.max(0, Math.min(chapters.length - 1, i));
        renderStory(move !== false);
    }

    /* ---------- legend ---------- */

    function swatch(dash) {
        return '<svg width="34" height="6" aria-hidden="true"><line x1="1" y1="3" x2="33" y2="3" stroke="#ece6d8" stroke-width="2.2" stroke-linecap="round"' +
            (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/></svg>';
    }

    function renderLegend() {
        var html = '<div class="legend-angles">' +
            LAstro.ANGLES.map(function (a) { return '<div>' + swatch(DASH[a]) + '<span><b style="color:var(--text)">' + a + '</b> ' + esc(t('a.' + a)) + '</span></div>'; }).join('') +
            '</div>' +
            '<div class="toggle-all"><button class="linklike" type="button" data-all="1">' + esc(t('map.showall')) + '</button>' +
            '<button class="linklike" type="button" data-all="0">' + esc(t('map.hideall')) + '</button></div>' +
            '<div class="planet-toggles">' +
            LAstro.BODIES.filter(function (b) { return chart.bodies[b.name]; }).map(function (b) {
                return '<button class="planet-toggle" type="button" data-planet="' + esc(b.name) + '" aria-pressed="' + (hidden[b.name] ? 'false' : 'true') + '">' +
                    '<span class="sw" style="background:' + b.color + '"></span><span class="g" style="color:' + b.color + '">' + b.symbol + '</span>' +
                    '<span class="nm">' + esc(planetName(b.name)) + '<span class="pos" style="display:block">' + esc(t('theme.' + b.name)) + '</span></span>' +
                    '<span class="pos">' + esc(degText(LAstro.signOf(chart.bodies[b.name].lon))) + '</span></button>';
            }).join('') + '</div>' +
            '<p class="note">' + esc(t('map.lines.note')) + '</p>';
        $('panel-lines').innerHTML = html;
    }

    /* ---------- places ---------- */

    var lastPlace = null;

    function renderPlaces() {
        $('panel-places').innerHTML =
            '<h2 style="font-size:1.4rem">' + esc(t('map.places.h')) + '</h2><p class="muted">' + esc(t('map.places.p')) + '</p>' +
            '<div class="field" style="margin-top:.8rem"><input type="search" id="placeSearch" placeholder="' + esc(t('map.places.ph')) + '" autocomplete="off">' +
            '<div class="suggest" id="placeSearchBox" hidden></div></div><div id="placeResult" class="place-result"></div>';
        LAGeo.attach($('placeSearch'), $('placeSearchBox'), function (p) { lastPlace = p; showPlaceResult(true); });
        if (lastPlace) { $('placeSearch').value = lastPlace.name; showPlaceResult(false); }
    }

    function showPlaceResult(move) {
        var p = lastPlace, hits = hitsForPlace(p.lat, p.lon);
        var html = '<h3>' + esc(p.name) + '</h3>';
        if (!hits.length) {
            html += '<p class="muted">' + esc(t('map.places.none', { km: NEAR_KM })) + '</p>';
        } else {
            html += '<p class="muted" style="font-size:.85rem">' + esc(t('map.places.within', { km: NEAR_KM })) + '</p><ul class="hit-list">' +
                hits.map(function (h) {
                    return '<li><div class="hit" style="cursor:default"><span class="top"><span class="what" style="color:' + bodyByName[h.planet].color + '">' +
                        lineHead(h.planet, h.angle) + '</span><span class="km">' + esc(kmText(h.km)) + '</span></span>' +
                        '<span class="txt" style="display:block">' + esc(t('line.' + h.planet + '.' + h.angle)) + '</span></div></li>';
                }).join('') + '</ul>';
        }
        $('placeResult').innerHTML = html;
        if (move) {
            setFocus(null);
            var lon = flyTo(p.lat, p.lon, 5);
            dropPin(p.lat, lon, p.name.split(',')[0]);
        }
    }

    /* ---------- header, tabs, actions ---------- */

    function renderSummary() {
        $('chartSummary').innerHTML =
            '<span class="chip"><span class="g">☉︎</span>' + esc(t('map.sun')) + ' <b>' + esc(signText(chart.sun)) + '</b></span>' +
            '<span class="chip"><span class="g">☽︎</span>' + esc(t('map.moon')) + ' <b>' + esc(signText(chart.moon)) + '</b></span>' +
            '<span class="chip"><span class="g">↑</span>' + esc(t('map.rising')) + ' <b>' + esc(signText(chart.rising)) + '</b></span>' +
            '<span class="chip place" title="' + esc(birth.place) + '">' + esc(birth.place) + '</span>' +
            '<span class="chip when">' + esc(birth.date) + ' · ' + esc(birth.time) + '</span>';
    }

    function selectTab(name) {
        ['story', 'lines', 'places'].forEach(function (n) {
            $('tab-' + n).setAttribute('aria-selected', n === name ? 'true' : 'false');
            $('panel-' + n).hidden = n !== name;
        });
        if (name !== 'story' && focused) setFocus(null);
        if (name === 'story' && chapters[chapterIndex].type === 'planet') setFocus(chapters[chapterIndex].planet);
    }

    function toast(msg) {
        var el = document.createElement('div');
        el.className = 'toast'; el.textContent = msg;
        document.body.appendChild(el);
        setTimeout(function () { el.remove(); }, 2600);
    }

    function share() {
        var url = shareUrl();
        if (navigator.share) {
            navigator.share({ title: document.title, url: url }).catch(function () { /* cancelled */ });
        } else if (navigator.clipboard) {
            navigator.clipboard.writeText(url).then(function () { toast(t('map.copied')); }, function () { prompt('', url); });
        } else {
            prompt('', url);
        }
    }

    // Paint the current view (tiles, lines, labels) to a canvas and download it.
    function saveImage() {
        try {
            var box = map.getContainer(), size = map.getSize();
            var scale = Math.min(2, window.devicePixelRatio || 1);
            var cv = document.createElement('canvas');
            cv.width = size.x * scale; cv.height = (size.y + 44) * scale;
            var g = cv.getContext('2d');
            g.scale(scale, scale);
            g.fillStyle = '#0b0e14'; g.fillRect(0, 0, size.x, size.y + 44);
            var origin = box.getBoundingClientRect();
            g.filter = TILE_FILTER;
            box.querySelectorAll('.leaflet-tile-pane img').forEach(function (img) {
                if (!img.complete || !img.naturalWidth) return;
                var r = img.getBoundingClientRect();
                g.drawImage(img, r.left - origin.left, r.top - origin.top, r.width, r.height);
            });
            g.filter = 'none';
            g.save(); g.beginPath(); g.rect(0, 0, size.x, size.y); g.clip();
            g.lineCap = 'round';
            lines.forEach(function (line) {
                if (hidden[line.planet]) return;
                var dim = focused && focused !== line.planet;
                g.strokeStyle = bodyByName[line.planet].color;
                g.globalAlpha = dim ? 0.13 : 0.9;
                g.lineWidth = focused === line.planet ? 3.4 : 2.2;
                g.setLineDash(DASH[line.angle] ? DASH[line.angle].split(' ').map(Number) : []);
                COPIES.forEach(function (off) {
                    line.segments.forEach(function (seg) {
                        g.beginPath();
                        seg.forEach(function (p, i) {
                            var pt = map.latLngToContainerPoint([p[0], p[1] + off]);
                            if (i) g.lineTo(pt.x, pt.y); else g.moveTo(pt.x, pt.y);
                        });
                        g.stroke();
                    });
                });
            });
            g.setLineDash([]); g.globalAlpha = 1;
            g.font = '600 11px Inter, sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'center';
            Object.keys(planetLayers).forEach(function (name) {
                if (hidden[name] || (focused && focused !== name)) return;
                planetLayers[name].labels.forEach(function (l) {
                    var pt = map.latLngToContainerPoint(l._laSpot), w = g.measureText(l._laText).width + 10;
                    g.fillStyle = bodyByName[name].color; g.fillRect(pt.x - w / 2, pt.y - 8, w, 16);
                    g.fillStyle = '#0b0e14'; g.fillText(l._laText, pt.x, pt.y + 0.5);
                });
            });
            g.fillStyle = '#dcb56a'; g.strokeStyle = '#0b0e14'; g.lineWidth = 3;
            COPIES.forEach(function (off) {
                var b = map.latLngToContainerPoint([birth.lat, birth.lon + off]);
                g.beginPath(); g.arc(b.x, b.y, 7, 0, Math.PI * 2); g.fill(); g.stroke();
            });
            g.restore();
            g.fillStyle = '#080c18'; g.fillRect(0, size.y, size.x, 44);
            g.textAlign = 'left'; g.fillStyle = '#ece6d8'; g.font = '600 14px Inter, sans-serif';
            g.fillText(birth.place + ' · ' + birth.date + ' ' + birth.time, 14, size.y + 22);
            g.textAlign = 'right'; g.fillStyle = '#dcb56a';
            g.fillText('locationalastro.com', size.x - 14, size.y + 22);

            cv.toBlob(function (blob) {
                if (!blob) { toast(t('map.savefail')); return; }
                var a = document.createElement('a');
                a.href = URL.createObjectURL(blob);
                a.download = 'locationalastro-map-' + birth.date + '.png';
                document.body.appendChild(a); a.click(); a.remove();
                setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
                toast(t('map.saved'));
            }, 'image/png');
        } catch (e) {
            toast(t('map.savefail'));
        }
    }

    function wire() {
        ['story', 'lines', 'places'].forEach(function (n) {
            $('tab-' + n).addEventListener('click', function () { selectTab(n); });
        });
        $('shareBtn').addEventListener('click', share);
        $('saveBtn').addEventListener('click', saveImage);

        $('panel-story').addEventListener('click', function (e) {
            var go = e.target.closest('[data-go]'), ch = e.target.closest('[data-ch]'), hit = e.target.closest('.hit[data-lat]');
            var more = e.target.closest('[data-more]');
            if (more) {
                var box = more.closest('.more-cities');
                box._shown += MORE_STEP;
                fillMore(box);
            }
            else if (go) goChapter(chapterIndex + parseInt(go.getAttribute('data-go'), 10));
            else if (ch) goChapter(parseInt(ch.getAttribute('data-ch'), 10));
            else if (hit) {
                var lat = parseFloat(hit.getAttribute('data-lat')), lon = parseFloat(hit.getAttribute('data-lon'));
                var planet = hit.getAttribute('data-planet');
                if (planet) setFocus(planet);
                dropPin(lat, flyTo(lat, lon, 5), hit.getAttribute('data-name'));
            }
        });
        // toggle does not bubble, so it is caught on the way down.
        $('panel-story').addEventListener('toggle', function (e) {
            if (e.target.classList && e.target.classList.contains('more-cities') && e.target.open) openMore(e.target);
        }, true);
        $('panel-story').addEventListener('input', function (e) {
            if (!e.target.classList.contains('more-find')) return;
            var box = e.target.closest('.more-cities');
            box._shown = MORE_STEP;
            fillMore(box);
        });
        $('panel-lines').addEventListener('click', function (e) {
            var all = e.target.closest('[data-all]'), btn = e.target.closest('[data-planet]');
            if (all) {
                var on = all.getAttribute('data-all') === '1';
                LAstro.BODIES.forEach(function (b) { hidden[b.name] = !on; });
            } else if (btn) {
                var p = btn.getAttribute('data-planet');
                hidden[p] = !hidden[p];
            } else return;
            renderLegend(); restyle();
        });
        window.addEventListener('resize', function () { map.invalidateSize(); });
        I18N.onChange(function () {
            renderSummary(); renderStory(false); renderLegend(); renderPlaces();
        });
    }

    document.addEventListener('DOMContentLoaded', function () {
        I18N.init();
        birth = readBirth();
        if (birth) {
            var opts = birth.utc !== null ? { offsetMinutes: birth.utc } : {};
            resolved = LAstro.resolveBirthTime(birth.date, birth.time, birth.lat, birth.lon, opts);
        }
        if (!birth || !resolved || isNaN(resolved.utc.getTime())) { $('mapEmpty').hidden = false; return; }

        chart = LAstro.computeChart(resolved.utc, birth.lat, birth.lon);
        lines = LAstro.computeLines(chart);
        lines.forEach(function (l) { lineByKey[l.planet + '|' + l.angle] = l; });
        usePlaces(window.LA_WORLD || LA_CITIES);
        buildChapters();
        buildMap();
        renderSummary(); renderLegend(); renderPlaces();
        wire();

        var start = 0;
        if (birth.focus) {
            var want = birth.focus.toLowerCase();
            chapters.forEach(function (c, i) { if (c.type === 'planet' && c.planet.toLowerCase() === want) start = i; });
        }
        chapterIndex = start;
        renderStory(false);
        if (start > 0) setTimeout(function () { goChapter(start); }, 400);
        document.title = birth.place.split(',')[0] + ' · ' + document.title;
        window.LAMap = { map: map, lines: lines, chart: chart, goChapter: goChapter, selectTab: selectTab };
        if (!window.LA_WORLD) loadWorld();
    });
})();
