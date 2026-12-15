/* Home page: birth form, time zone detection, latest posts. */
(function () {
    'use strict';
    var t = I18N.t;
    var $ = function (id) { return document.getElementById(id); };
    var STORE = 'la_birth_v2';

    var state = { place: null, lat: null, lon: null };

    function manualOffsetMinutes() {
        var raw = $('utcOffset').value.trim().replace(',', '.');
        if (raw === '') return null;
        var h = parseFloat(raw);
        if (isNaN(h) || h < -14 || h > 14) return null;
        return Math.round(h * 60);
    }

    function resolve() {
        if (state.lat === null) return null;
        var date = $('birthDate').value, time = $('birthTime').value || '12:00';
        if (!date) return null;
        var opts = {};
        var m = manualOffsetMinutes();
        if (m !== null) opts.offsetMinutes = m;
        return LAstro.resolveBirthTime(date, time, state.lat, state.lon, opts);
    }

    function showZone() {
        var el = $('tzHint');
        el.classList.remove('warn');
        if (state.lat === null) { el.textContent = t('form.tz.none'); return; }
        var r = resolve();
        if (!r) {
            var zone = LAstro.zoneForLocation(state.lat, state.lon);
            el.textContent = zone ? zone.replace(/_/g, ' ') : t('form.tz.none');
            return;
        }
        var off = LAstro.formatOffset(r.offsetMinutes);
        if (r.source === 'manual') el.innerHTML = t('form.tz.manual', { offset: off });
        else if (r.source === 'zone') el.innerHTML = t('form.tz.is', { zone: I18N.esc(r.zone.replace(/_/g, ' ')), offset: off });
        else { el.textContent = t('form.tz.approx', { offset: off }); el.classList.add('warn'); }
    }

    function setPlace(p) {
        state.place = p.name; state.lat = p.lat; state.lon = p.lon;
        $('birthPlace').value = p.name;
        $('formError').textContent = '';
        showZone();
    }

    function submit(e) {
        e.preventDefault();
        var err = $('formError');
        var date = $('birthDate').value, time = $('birthTime').value;
        if (!date || !time) { err.textContent = t('form.err.date'); return; }
        var year = parseInt(date.split('-')[0], 10);
        if (!(year >= 1900 && year <= 2060)) { err.textContent = t('form.err.year'); return; }
        if (state.lat === null || $('birthPlace').value.trim() !== state.place) { err.textContent = t('form.err.place'); return; }
        err.textContent = '';

        var data = { date: date, time: time, place: state.place, lat: +state.lat.toFixed(5), lon: +state.lon.toFixed(5) };
        var m = manualOffsetMinutes();
        if (m !== null) data.utc = m;
        try { localStorage.setItem(STORE, JSON.stringify(data)); } catch (x) { /* private mode */ }

        var q = new URLSearchParams(data);
        if (I18N.lang() !== 'en') q.set('lang', I18N.lang());
        var focus = new URLSearchParams(location.search).get('focus');
        if (focus) q.set('focus', focus);
        location.href = '/map.html?' + q.toString();
    }

    function fill(data) {
        if (!data) return;
        if (data.date) $('birthDate').value = data.date;
        if (data.time) $('birthTime').value = data.time;
        if (data.utc !== undefined && data.utc !== null && data.utc !== '') {
            $('utcOffset').value = String(parseFloat(data.utc) / 60);
            $('advanced').open = true;
        }
        var lat = parseFloat(data.lat), lon = parseFloat(data.lon);
        if (!isNaN(lat) && !isNaN(lon) && data.place) setPlace({ name: data.place, lat: lat, lon: lon });
    }

    function loadPosts() {
        var box = $('latestPosts');
        if (!box) return;
        fetch('/blog/latest.php' + (I18N.lang() === 'tr' ? '?lang=tr' : '')).then(function (r) { return r.ok ? r.json() : []; }).then(function (posts) {
            if (!posts || !posts.length) return;
            box.innerHTML = posts.slice(0, 3).map(function (p) {
                return '<a class="post-card" href="' + I18N.esc(p.url) + '">' +
                    '<span class="sign">' + I18N.esc(p.glyph) + '</span>' +
                    '<span class="meta">' + I18N.esc(p.sign) + ' · ' + I18N.esc(p.date_label) + '</span>' +
                    '<h3>' + I18N.esc(p.title) + '</h3><p>' + I18N.esc(p.description) + '</p></a>';
            }).join('');
            $('blogSection').hidden = false;
        }).catch(function () { /* static preview without PHP: leave the section hidden */ });
    }

    document.addEventListener('DOMContentLoaded', function () {
        I18N.init();
        I18N.onChange(showZone);

        LAGeo.attach($('birthPlace'), $('placeSuggest'), setPlace);
        $('birthPlace').addEventListener('input', function () {
            if ($('birthPlace').value.trim() !== state.place) { state.lat = null; state.lon = null; showZone(); }
        });
        ['birthDate', 'birthTime', 'utcOffset'].forEach(function (id) { $(id).addEventListener('input', showZone); });
        $('birthForm').addEventListener('submit', submit);
        $('sampleBtn').addEventListener('click', function () {
            $('utcOffset').value = '';
            fill({ date: '1990-06-21', time: '09:30', place: 'Lisbon, Portugal', lat: 38.7223, lon: -9.1393 });
        });

        // Old shared links pointed at the home page with the data in the query string.
        var q = new URLSearchParams(location.search);
        if (q.get('date') && q.get('lat') && q.get('lon')) {
            location.replace('/map.html' + location.search);
            return;
        }
        var saved = null;
        try { saved = JSON.parse(localStorage.getItem(STORE) || 'null'); } catch (x) { /* ignore */ }
        fill(saved);
        showZone();
        loadPosts();
    });
})();
