// Builds the static reference pages:
//   lines/index.html                     hub
//   lines/<planet>/index.html            13 pages, text in content/lines/planets.js
//   lines/<rising|setting|overhead|underfoot>/index.html
//   lines/<mc-vs-ic|rising-vs-setting>/index.html   text in content/lines/types.js
//   where-should-i-live/index.html       text in content/guides/
//   lines/_urls.json                     read by sitemap.php
//
//   node tools/build-lines.js
//
// The one-line readings come from js/i18n.js and the worked examples are
// computed with js/astro.js, so these pages always agree with the map.
const fs = require('fs');
const path = require('path');
global.Astronomy = require('astronomy-engine');
global.tzlookup = require('tz-lookup');
const ASTRO = require('../js/astro.js');
const PLACES = ASTRO.indexPlaces(require('../js/world-cities.js'));
const EN = require('../js/i18n.js').STR.en;
const PLANETS = require('../content/lines/planets.js');
const { types: TYPES, compare: COMPARE } = require('../content/lines/types.js');

const ROOT = path.join(__dirname, '..');
const SITE = 'https://locationalastro.com';
const ASSET_V = '7';
const PUBLISHED = '2026-12-08';
const MODIFIED = '2026-12-16';
const ANGLES = ['AC', 'DC', 'MC', 'IC'];
const CHAPTERS = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];
const SAMPLE = { date: '1990-06-21', time: '09:30', place: 'Lisbon, Portugal', lat: 38.7223, lon: -9.1393, label: 'born 21 June 1990 at 09:30 in Lisbon' };
const NEAR_KM = 700;

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Plain text with [label](/path) links -> HTML.
const rich = s => esc(s).replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
const slugOf = name => name.toLowerCase().replace(/\s+/g, '-');
const en = key => { if (EN[key] === undefined) throw new Error('Missing string: ' + key); return EN[key]; };

const ORG = {
    '@type': 'Organization', '@id': SITE + '/#org', name: 'LocationalAstro', url: SITE + '/',
    logo: { '@type': 'ImageObject', url: SITE + '/images/android-chrome-512x512.png', width: 512, height: 512 },
    sameAs: ['https://bsky.app/profile/locationalastro.bsky.social', 'https://twitter.com/locationalastro']
};

function page({ url, title, description, h1, lede, eyebrow, crumbs, body, badge = '' }) {
    const canonical = SITE + url;
    const trail = [{ name: 'LocationalAstro', url: '/' }].concat(crumbs, [{ name: h1, url }]);
    const ld = {
        '@context': 'https://schema.org',
        '@graph': [
            ORG,
            {
                '@type': 'Article', headline: h1, description, url: canonical, mainEntityOfPage: canonical,
                image: SITE + '/images/social-share.png', datePublished: PUBLISHED, dateModified: MODIFIED, inLanguage: 'en',
                author: { '@id': ORG['@id'] }, publisher: { '@id': ORG['@id'] }
            },
            {
                '@type': 'BreadcrumbList',
                itemListElement: trail.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: SITE + c.url }))
            }
        ]
    };
    const crumbHtml = trail.slice(0, -1).map(c => `<a href="${c.url}">${esc(c.name)}</a>`).join(' › ');
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}">
    <meta name="robots" content="index, follow">
    <link rel="canonical" href="${canonical}">
    <meta property="og:type" content="article">
    <meta property="og:title" content="${esc(title)}">
    <meta property="og:description" content="${esc(description)}">
    <meta property="og:image" content="${SITE}/images/social-share.png">
    <meta property="og:url" content="${canonical}">
    <meta property="og:site_name" content="LocationalAstro">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:site" content="@locationalastro">
    <meta name="twitter:image" content="${SITE}/images/social-share.png">
    <link rel="icon" href="/favicon.ico" sizes="any">
    <link rel="icon" type="image/png" sizes="32x32" href="/images/favicon-32x32.png">
    <link rel="apple-touch-icon" sizes="180x180" href="/images/apple-touch-icon.png">
    <link rel="manifest" href="/site.webmanifest">
    <meta name="theme-color" content="#080c18">
    <link rel="alternate" type="application/rss+xml" title="LocationalAstro blog" href="/blog/feed.xml">
    <link rel="preload" href="/vendor/fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="preload" href="/vendor/fonts/fraunces-latin.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="stylesheet" href="/css/site.css?v=${ASSET_V}">
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', 'G-652WT4X6XV', { page_location: location.origin + location.pathname, page_referrer: document.referrer.split('?')[0] });
      // Load the analytics library after the page itself has finished loading.
      window.addEventListener('load', function () {
        var s = document.createElement('script');
        s.async = true;
        s.src = 'https://www.googletagmanager.com/gtag/js?id=G-652WT4X6XV';
        document.head.appendChild(s);
      });
    </script>
    <script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
    <header class="nav">
        <div class="wrap nav-inner">
            <a class="brand" href="/"><img src="/images/logo-96.png" alt="" width="36" height="36"><span>LocationalAstro</span></a>
            <nav class="nav-links" aria-label="Main">
                <a href="/#create">Create map</a>
                <a href="/locational-astrology.html" aria-current="page">Learn</a>
                <a href="/blog/">Blog</a>
            </nav>
        </div>
    </header>

    <main>
        <article>
            <header class="sky article-head">
                <div class="wrap" style="width:min(70ch, 100% - 2.5rem)">
                    <p class="crumbs">${crumbHtml}</p>${badge}
                    <p class="eyebrow">${esc(eyebrow)}</p>
                    <h1>${esc(h1)}</h1>
                    <p class="lede">${rich(lede)}</p>
                </div>
            </header>
            <div class="prose">
${body}
            </div>
        </article>
    </main>

    <footer class="footer">
        <div class="wrap">
            <div class="footer-grid">
                <div><a class="brand" href="/"><img src="/images/logo-96.png" alt="" width="36" height="36"><span>LocationalAstro</span></a><p style="margin-top:.6rem">A free locational astrology map, built as a hobby project.</p></div>
                <nav aria-label="Footer">
                    <a href="/#create">Create map</a>
                    <a href="/locational-astrology.html">Learn</a>
                    <a href="/lines/">Line meanings</a>
                    <a href="/where-should-i-live/">Where to live</a>
                    <a href="/blog/">Blog</a>
                    <a href="/about.html">About</a>
                    <a href="/privacy.html">Privacy</a>
                    <a href="https://twitter.com/locationalastro" rel="noopener">X / Twitter</a>
                    <a href="https://bsky.app/profile/locationalastro.bsky.social" rel="noopener">Bluesky</a>
                </nav>
            </div>
            <p class="fine">Astrology is a reflective tradition, not a science. Use your map as a prompt for thinking about places, alongside the practical things: work, people, climate and cost.</p>
            <p class="fine">&copy; 2026 LocationalAstro</p>
        </div>
    </footer>
</body>
</html>
`;
}

const urls = [];
function write(url, html) {
    const dir = path.join(ROOT, url);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), html);
    urls.push(url);
}

const cta = (label, focus) => `
                <div class="article-cta">
                    <h3>${esc(label)}</h3>
                    <p>Enter your birth date, time and place. The map is drawn in your browser, with the cities near each line and their distances.</p>
                    <p style="margin:0"><a class="btn btn-primary" href="/${focus ? '?focus=' + focus : ''}#create">Draw my map</a></p>
                </div>`;

const chips = (items, current) => `<p class="chips">${items.map(i =>
    i.url === current ? `<span aria-current="page">${i.label}</span>` : `<a href="${i.url}">${i.label}</a>`).join('')}</p>`;

const planetLinks = ASTRO.BODIES.map(b => ({ url: `/lines/${slugOf(b.name)}/`, label: `<span style="color:${b.color}" aria-hidden="true">${b.symbol}</span> ${esc(b.name)}` }));
const typeLinks = ANGLES.map(a => ({ url: `/lines/${TYPES[a].slug}/`, label: `${esc(TYPES[a].name)} (${a})` }))
    .concat(Object.keys(COMPARE).map(k => ({ url: `/lines/${k}/`, label: esc(COMPARE[k].h1) })));

// Worked example: the sample chart's lines and the cities the map lists for each.
const sampleBirth = ASTRO.resolveBirthTime(SAMPLE.date, SAMPLE.time, SAMPLE.lat, SAMPLE.lon);
const sampleLines = ASTRO.computeLines(ASTRO.computeChart(sampleBirth.utc, SAMPLE.lat, SAMPLE.lon));
// The cities the map would list for one of the sample chart's lines: the same rule as the story.
function picks(planet, angle) {
    const line = sampleLines.find(l => l.planet === planet && l.angle === angle);
    return ASTRO.pickPlaces(ASTRO.placesNearLine(line, PLACES, NEAR_KM));
}
const kmText = km => km < 15 ? 'on the line' : Math.round(km / 10) * 10 + ' km';
const sampleUrl = focus => '/map.html?' + new URLSearchParams({ date: SAMPLE.date, time: SAMPLE.time, place: SAMPLE.place, lat: SAMPLE.lat, lon: SAMPLE.lon }).toString()
    + (focus ? '&focus=' + focus : '');

/* ---------- planet pages ---------- */
ASTRO.BODIES.forEach(b => {
    const c = PLANETS[b.name];
    if (!c) throw new Error('No text for ' + b.name);
    const slug = slugOf(b.name);
    const sections = ANGLES.map(a => `
                <h2 id="${TYPES[a].slug}">${esc(b.name)} ${TYPES[a].name.toLowerCase()} line (${a})</h2>
                <p class="reading">${esc(en(`line.${b.name}.${a}`))}</p>
                <p>${rich(c[a])}</p>`).join('\n');
    const rows = ANGLES.map(a => {
        const p = picks(b.name, a);
        return `                        <tr><td><a href="/lines/${TYPES[a].slug}/">${TYPES[a].name}</a> (${a})</td><td>${p.length
            ? p.map(n => `${esc(n.city.name)}${n.city.country !== n.city.name ? ', ' + esc(n.city.country) : ''} (${kmText(n.km)})`).join('<br>')
            : 'No city within ' + NEAR_KM + ' km'}</td></tr>`;
    }).join('\n');
    const focus = CHAPTERS.includes(b.name) ? slug : '';
    const body = `                <div class="callout">
                    <h3>In short</h3>
                    <p>${rich(c.short)} Themes: ${esc(en('theme.' + b.name))}.</p>
                </div>
                <p>Other names for the same four lines: the ${esc(b.name)} rising line is also called the ${esc(b.name)} Ascendant, ASC or AC line; the setting line is the ${esc(b.name)} Descendant, DSC or DC line; the overhead line is the ${esc(b.name)} Midheaven or MC line; and the underfoot line is the ${esc(b.name)} Imum Coeli or IC line.</p>
${sections}

                <h2>What a ${esc(b.name)} line is good for</h2>
                <ul>
${c.good.map(g => `                    <li>${rich(g)}</li>`).join('\n')}
                </ul>
                <h3>What is harder there</h3>
                <ul>
${c.hard.map(g => `                    <li>${rich(g)}</li>`).join('\n')}
                </ul>

                <h2>A worked example</h2>
                <p>Every chart puts these lines somewhere different. In the site’s sample chart (${esc(SAMPLE.label)}), the map lists these cities for the four ${esc(b.name)} lines:</p>
                <table>
                    <thead><tr><th>Line</th><th>Cities near it</th></tr></thead>
                    <tbody>
${rows}
                    </tbody>
                </table>
                <p>The map lists up to three cities for each line: the closest one, then the best-known cities nearby. The full list of cities and towns within 700 km is one tap away on the map itself. A line is usually treated as strong within about 300 km and noticeable out to about 700 km. <a href="${esc(sampleUrl(focus))}" rel="nofollow">Open the sample map</a> to see them drawn, or <a href="/${focus ? '?focus=' + focus : ''}#create">enter your own birth details</a>.</p>

                <h2>How to test a ${esc(b.name)} line</h2>
                <p>${rich(c.test)}</p>
${c.seeAlso ? `                <p>${rich(c.seeAlso)}</p>\n` : ''}                <p>For choosing between places by goal, see <a href="/where-should-i-live/">Where should I live?</a> The <a href="/locational-astrology.html">guide to locational astrology</a> covers the method.</p>
${cta(`See your own ${b.name} lines`, focus)}

                <h2>Other lines</h2>
                ${chips(planetLinks, `/lines/${slug}/`)}
                ${chips(typeLinks, '')}`;
    write(`/lines/${slug}/`, page({
        url: `/lines/${slug}/`,
        title: `${b.name} Line Astrocartography: Meaning of All Four Lines`,
        description: `What a ${b.name} line means on your astrocartography map: rising, setting, overhead and underfoot readings, what it is good for, and how to test it.`,
        h1: `${b.name} line in astrocartography`, lede: c.lede, eyebrow: `Lines by planet · ${en('theme.' + b.name)}`,
        crumbs: [{ name: 'Line meanings', url: '/lines/' }],
        badge: `\n                    <div class="sign-badge" style="color:${b.color}" aria-hidden="true">${b.symbol}</div>`,
        body
    }));
});

/* ---------- line-type pages ---------- */
ANGLES.forEach(a => {
    const t = TYPES[a];
    const rows = ASTRO.BODIES.map(b =>
        `                        <tr><td><a href="/lines/${slugOf(b.name)}/#${t.slug}"><span style="color:${b.color}" aria-hidden="true">${b.symbol}</span> ${esc(b.name)}</a></td><td>${esc(en(`line.${b.name}.${a}`))}</td></tr>`).join('\n');
    const body = `                <div class="callout">
                    <h3>In short</h3>
                    <p>${esc(en(`angle.${a}.d`))}</p>
                </div>

                <h2>What the ${t.name.toLowerCase()} line means</h2>
                <p>${rich(t.what)}</p>

                <h2>How it is drawn</h2>
                <p>${rich(t.drawn)}</p>

                <h2>${t.name} line meaning, planet by planet</h2>
                <table>
                    <thead><tr><th>Planet</th><th>On the ${t.name.toLowerCase()} line</th></tr></thead>
                    <tbody>
${rows}
                    </tbody>
                </table>

                <h2>When to read it</h2>
                <p>${rich(t.use)}</p>
                <h3>What to watch for</h3>
                <p>${rich(t.caution)}</p>
                <p>Compare: <a href="/lines/mc-vs-ic/">overhead against underfoot</a> and <a href="/lines/rising-vs-setting/">rising against setting</a>. For choosing a place by goal, see <a href="/where-should-i-live/">Where should I live?</a></p>
${cta('See where your own lines run', '')}

                <h2>Other lines</h2>
                ${chips(typeLinks, `/lines/${t.slug}/`)}
                ${chips(planetLinks, '')}`;
    write(`/lines/${t.slug}/`, page({
        url: `/lines/${t.slug}/`, title: t.title, description: t.description,
        h1: `${t.name} line (${a}) in astrocartography`, lede: t.lede, eyebrow: `Lines by type · ${t.axis}`,
        crumbs: [{ name: 'Line meanings', url: '/lines/' }], body
    }));
});

/* ---------- comparison pages ---------- */
Object.keys(COMPARE).forEach(key => {
    const c = COMPARE[key];
    const A = TYPES[c.a], B = TYPES[c.b];
    const planetRows = ASTRO.BODIES.map(b =>
        `                        <tr><td><a href="/lines/${slugOf(b.name)}/">${esc(b.name)}</a></td><td>${esc(en(`line.${b.name}.${c.a}`))}</td><td>${esc(en(`line.${b.name}.${c.b}`))}</td></tr>`).join('\n');
    const body = `                <table>
                    <thead><tr><th></th><th><a href="/lines/${A.slug}/">${A.name} (${c.a})</a></th><th><a href="/lines/${B.slug}/">${B.name} (${c.b})</a></th></tr></thead>
                    <tbody>
${c.rows.map(r => `                        <tr><td><strong>${esc(r[0])}</strong></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('\n')}
                    </tbody>
                </table>

${c.body.map(p => `                <p>${rich(p)}</p>`).join('\n')}

                <h2>Planet by planet</h2>
                <table>
                    <thead><tr><th>Planet</th><th>${A.name}</th><th>${B.name}</th></tr></thead>
                    <tbody>
${planetRows}
                    </tbody>
                </table>
                <p>For choosing a place by goal, see <a href="/where-should-i-live/">Where should I live?</a></p>
${cta('See where your own lines run', '')}

                <h2>Other lines</h2>
                ${chips(typeLinks, `/lines/${key}/`)}
                ${chips(planetLinks, '')}`;
    write(`/lines/${key}/`, page({
        url: `/lines/${key}/`, title: c.title, description: c.description, h1: c.h1, lede: c.lede,
        eyebrow: 'Lines compared', crumbs: [{ name: 'Line meanings', url: '/lines/' }], body
    }));
});

/* ---------- hub ---------- */
write('/lines/', page({
    url: '/lines/',
    title: 'Astrocartography Lines Explained: Every Planet and Line Type',
    description: 'What every astrocartography line means: thirteen bodies from the Sun to Lilith and four line types, rising (AC), setting (DC), overhead (MC), underfoot (IC).',
    h1: 'Astrocartography lines, explained', eyebrow: 'Line meanings',
    lede: 'An astrocartography map draws four lines for each of thirteen bodies, fifty-two in all. Start with the planet for the theme, then the line type for the part of life.',
    crumbs: [],
    body: `                <h2>Lines by planet</h2>
                <div class="hub-list">
${ASTRO.BODIES.map(b => `                    <a href="/lines/${slugOf(b.name)}/"><span class="glyph" style="color:${b.color}" aria-hidden="true">${b.symbol}</span><strong>${esc(b.name)} line</strong><span>${esc(en('theme.' + b.name))}</span></a>`).join('\n')}
                </div>

                <h2>Lines by type</h2>
                <div class="hub-list">
${ANGLES.map(a => `                    <a href="/lines/${TYPES[a].slug}/"><span class="glyph" aria-hidden="true">${a}</span><strong>${TYPES[a].name} line</strong><span>${esc(en(`angle.${a}.d`))}</span></a>`).join('\n')}
${Object.keys(COMPARE).map(k => `                    <a href="/lines/${k}/"><span class="glyph" aria-hidden="true">vs</span><strong>${esc(COMPARE[k].h1)}</strong><span>${esc(COMPARE[k].lede)}</span></a>`).join('\n')}
                </div>

                <h2>Other names for the lines</h2>
                <p>Astrocartography lines are also called planetary lines, planet lines or ACG lines. Each of the four types has a traditional name too: a rising line is an Ascendant, ASC or AC line; a setting line is a Descendant, DSC or DC line; an overhead line is a Midheaven or MC line; and an underfoot line is an Imum Coeli or IC line. A Venus MC line and a Venus overhead line are the same line.</p>

                <h2>Choosing a place</h2>
                <p><a href="/where-should-i-live/">Where should I live?</a> maps common goals, such as career, love, home and rest, to the lines traditionally read for them. The <a href="/locational-astrology.html">guide to locational astrology</a> explains how the map is calculated and how to use it.</p>
${cta('See where your own lines run', '')}`
}));

/* ---------- relocation guide ---------- */
write('/where-should-i-live/', page({
    url: '/where-should-i-live/',
    title: 'Where Should I Live? Relocation Astrology by Goal',
    description: 'A practical guide to relocation astrology: which astrocartography lines to read for career, love, home, study, a fresh start or retirement, and how to test a place.',
    h1: 'Where should I live? Relocation astrology by goal', eyebrow: 'Guide',
    lede: 'How to turn an astrocartography map into a shortlist: start with what you want more of, find the lines that match, and test the places before you trust them.',
    crumbs: [],
    body: fs.readFileSync(path.join(ROOT, 'content', 'guides', 'where-should-i-live.html'), 'utf8').replace(/\r\n/g, '\n').trimEnd()
        + '\n' + cta('Draw your map and start the shortlist', '')
}));

fs.writeFileSync(path.join(ROOT, 'lines', '_urls.json'), JSON.stringify({ modified: MODIFIED, urls }, null, 1));
console.log('Built ' + urls.length + ' pages');
