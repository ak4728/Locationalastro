/* Place search box with suggestions.
 *
 * Primary source is the Open-Meteo geocoding API (GeoNames data); if it fails
 * or is slow, Photon (OpenStreetMap data) is tried. Each request has a
 * timeout so the box never sits on "Searching…" forever.
 */
(function (root) {
    'use strict';

    var TIMEOUT_MS = 6000;

    function joinParts(parts) {
        var out = [];
        parts.forEach(function (x) { if (x && out.indexOf(x) === -1) out.push(x); });
        return out.join(', ');
    }

    function getJson(url, signal) {
        // Abort on either the caller's signal (newer keystroke) or the timeout.
        var ctrl = new AbortController();
        var timedOut = false;
        var timer = setTimeout(function () { timedOut = true; ctrl.abort(); }, TIMEOUT_MS);
        var onAbort = function () { ctrl.abort(); };
        signal.addEventListener('abort', onAbort);
        return fetch(url, { signal: ctrl.signal })
            .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
            .catch(function (err) {
                if (timedOut) throw new Error('timeout');
                throw err;
            })
            .finally(function () { clearTimeout(timer); signal.removeEventListener('abort', onAbort); });
    }

    function fromOpenMeteo(q, lang, signal) {
        var url = 'https://geocoding-api.open-meteo.com/v1/search?count=8&format=json&language=' + lang + '&name=' + encodeURIComponent(q);
        return getJson(url, signal).then(function (data) {
            return (data.results || []).map(function (r) {
                return { name: joinParts([r.name, r.admin1, r.country]), lat: r.latitude, lon: r.longitude };
            });
        });
    }

    function fromPhoton(q, lang, signal) {
        var url = 'https://photon.komoot.io/api/?limit=8&lang=' + (lang === 'en' ? 'en' : 'default') + '&q=' + encodeURIComponent(q);
        return getJson(url, signal).then(function (data) {
            return (data.features || []).map(function (f) {
                var p = f.properties || {};
                return { name: joinParts([p.name, p.city, p.state, p.country]), lat: f.geometry.coordinates[1], lon: f.geometry.coordinates[0] };
            });
        });
    }

    function lookup(q, signal) {
        var lang = I18N.lang() === 'tr' ? 'tr' : 'en';
        return fromOpenMeteo(q, lang, signal).catch(function (err) {
            if (signal.aborted) throw err;
            return fromPhoton(q, lang, signal);
        });
    }

    /*
     * attach(input, box, onPick)
     *   input  text input the person types in
     *   box    empty element that receives the suggestion list
     *   onPick called with { name, lat, lon } when a place is chosen
     */
    function attach(input, box, onPick) {
        var timer = null, ctrl = null, items = [], active = -1, picked = null;

        function close() { box.hidden = true; box.innerHTML = ''; items = []; active = -1; }
        function status(text) { items = []; active = -1; box.innerHTML = '<div class="status">' + I18N.esc(text) + '</div>'; box.hidden = false; }

        function pick(i) {
            var it = items[i];
            if (!it) return;
            input.value = it.name;
            picked = it.name;
            close();
            onPick(it);
        }

        function render() {
            box.innerHTML = '';
            items.forEach(function (it, i) {
                var b = document.createElement('button');
                b.type = 'button';
                b.textContent = it.name;
                if (i === active) b.className = 'active';
                b.addEventListener('mousedown', function (e) { e.preventDefault(); pick(i); });
                box.appendChild(b);
            });
            box.hidden = items.length === 0;
        }

        function search(q, autoPick) {
            if (ctrl) ctrl.abort();
            var mine = ctrl = new AbortController();
            status(I18N.t('geo.searching'));
            lookup(q, mine.signal).then(function (found) {
                if (mine.signal.aborted) return;
                var seen = {};
                items = found.filter(function (it) {
                    if (!it.name || typeof it.lat !== 'number' || typeof it.lon !== 'number' || seen[it.name]) return false;
                    seen[it.name] = true; return true;
                }).slice(0, 6);
                active = -1;
                if (!items.length) { status(I18N.t('geo.none')); return; }
                if (autoPick) pick(0); else render();
            }).catch(function () {
                if (mine.signal.aborted) return;
                status(I18N.t('geo.fail'));
            });
        }

        input.addEventListener('input', function () {
            clearTimeout(timer);
            var q = input.value.trim();
            if (q.length < 2) { if (ctrl) ctrl.abort(); close(); return; }
            timer = setTimeout(function () { search(q, false); }, 250);
        });
        input.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowDown' && items.length) { e.preventDefault(); active = (active + 1) % items.length; render(); }
            else if (e.key === 'ArrowUp' && items.length) { e.preventDefault(); active = (active - 1 + items.length) % items.length; render(); }
            else if (e.key === 'Enter') {
                var q = input.value.trim();
                if (items.length) { e.preventDefault(); pick(active >= 0 ? active : 0); }
                else if (q.length >= 2 && q !== picked) { e.preventDefault(); clearTimeout(timer); search(q, true); }
            } else if (e.key === 'Escape') { close(); }
        });
        input.addEventListener('blur', function () { setTimeout(function () { if (items.length) close(); }, 150); });
    }

    root.LAGeo = { attach: attach };
})(typeof self !== 'undefined' ? self : this);
