// Builds the blog from content/blog into blog/.
//   node tools/build-blog.js
//
// Output (all read by the small PHP files in blog/):
//   blog/_data/posts.json        metadata for every post, in publish order
//   blog/_data/pages/<slug>.html complete, ready-to-serve page for each post
//   blog/_data/head.html, foot.html  page chrome for the index
//   blog/_data/tr/...            the same four things for the Turkish edition
//
// Turkish posts live in content/blog/tr: one <slug>.html per post plus a
// posts.json holding the translated title and description. Dates, glyphs and
// slugs come from the English posts.json, so both editions publish together.
// A post without a Turkish source is simply left out of /tr/blog/.
//
// Posts are scheduled by the "date" in content/blog/posts.json. The server
// only serves a post once that date has arrived (see blog/_lib.php), so this
// script always builds everything.
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'content', 'blog');
const OUT = path.join(ROOT, 'blog', '_data');
const SITE = 'https://locationalastro.com';
const ASSET_V = '6';
const ORG = {
    '@type': 'Organization', '@id': SITE + '/#org', name: 'LocationalAstro', url: SITE + '/',
    logo: { '@type': 'ImageObject', url: SITE + '/images/android-chrome-512x512.png', width: 512, height: 512 },
    sameAs: ['https://bsky.app/profile/locationalastro.bsky.social', 'https://twitter.com/locationalastro']
};

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const ymd = d => d.split('-').map(Number);

// Everything that differs between the two editions.
const LANGS = {
    en: {
        code: 'en', other: 'tr', otherLabel: 'TR', otherName: 'Türkçe',
        src: SRC, out: OUT, base: '/blog', home: '/', learn: '/locational-astrology.html', wpm: 220,
        dateLabel: d => { const [y, m, day] = ymd(d); return `${MONTHS[m - 1]} ${day}, ${y}`; },
        sign: p => p.sign, planet: p => p.planet,
        nav: { create: 'Create map', learn: 'Learn', lines: 'Line meanings', guide: 'Where to live', about: 'About', privacy: 'Privacy' },
        tag: 'A free locational astrology map, built as a hobby project.',
        fine: 'Astrology is a reflective tradition, not a science. Use your map as a prompt for thinking about places, alongside the practical things: work, people, climate and cost.',
        ruledBy: (planet, glyph) => `ruled by ${planet} ${glyph}`,
        minutes: n => `${n} min read`,
        ctaTitle: planet => `See your own ${planet} lines`,
        ctaBody: (planet, key) => `Enter your birth details and the story map opens on the ${planet} chapter, with the cities nearest each line. The <a href="/lines/${key}/">guide to ${planet} lines</a> goes through all four.`,
        ctaButton: 'Draw my map',
        indexTitle: 'Blog: Locational Astrology Sign by Sign | LocationalAstro',
        indexDescription: 'A twelve-part series on locational astrology, one zodiac sign each week: which lines to read first, what they are good for, and how to test them.'
    },
    tr: {
        code: 'tr', other: 'en', otherLabel: 'EN', otherName: 'English',
        src: path.join(SRC, 'tr'), out: path.join(OUT, 'tr'), base: '/tr/blog', home: '/tr/', learn: '/tr/locational-astrology.html', wpm: 180,
        dateLabel: d => { const [y, m, day] = ymd(d); return `${day} ${AYLAR[m - 1]} ${y}`; },
        sign: p => ({ Aries: 'Koç', Taurus: 'Boğa', Gemini: 'İkizler', Cancer: 'Yengeç', Leo: 'Aslan', Virgo: 'Başak', Libra: 'Terazi', Scorpio: 'Akrep', Sagittarius: 'Yay', Capricorn: 'Oğlak', Aquarius: 'Kova', Pisces: 'Balık' })[p.sign],
        planet: p => ({ Sun: 'Güneş', Moon: 'Ay', Mercury: 'Merkür', Venus: 'Venüs', Mars: 'Mars', Jupiter: 'Jüpiter', Saturn: 'Satürn', Uranus: 'Uranüs', Neptune: 'Neptün', Pluto: 'Plüton' })[p.planet],
        nav: { create: 'Harita oluştur', learn: 'Öğren', lines: 'Çizgi anlamları', guide: 'Nerede yaşamalı', about: 'Hakkında', privacy: 'Gizlilik' },
        tag: 'Hobi olarak geliştirilen ücretsiz bir konumsal astroloji haritası.',
        fine: 'Astroloji bir bilim değil, düşünmeye yardımcı bir gelenektir. Haritanızı yerler hakkında düşünmek için bir ipucu olarak kullanın; iş, insanlar, iklim ve maliyet gibi somut konuları da hesaba katın.',
        ruledBy: (planet, glyph) => `yöneticisi ${planet} ${glyph}`,
        minutes: n => `${n} dk okuma`,
        ctaTitle: planet => `Kendi ${planet} çizgilerinizi görün`,
        ctaBody: (planet, key) => `Doğum bilgilerinizi girin; hikâye haritası ${planet} bölümünden açılır ve her çizgiye en yakın şehirleri gösterir. Dört çizginin tamamı <a href="/lines/${key}/" hreflang="en">${planet} çizgileri rehberinde</a> (İngilizce) anlatılıyor.`,
        ctaButton: 'Haritamı çiz',
        indexTitle: 'Blog: Burç Burç Konumsal Astroloji | LocationalAstro',
        indexDescription: 'On iki bölümlük bir konumsal astroloji dizisi, her hafta bir burç: önce hangi çizgilere bakmalı, bu çizgiler neye yarar ve nasıl sınanır.'
    }
};

const posts = JSON.parse(fs.readFileSync(path.join(SRC, 'posts.json'), 'utf8'));
posts.sort((a, b) => a.date.localeCompare(b.date));
// U+FE0E asks for the text form of a zodiac or planet glyph instead of the emoji.
const TEXT_FORM = String.fromCharCode(0xFE0E);
const textGlyph = g => g.split(TEXT_FORM).join('') + TEXT_FORM;
posts.forEach(p => { p.glyph = textGlyph(p.glyph); p.planet_glyph = textGlyph(p.planet_glyph); });

// Turkish title and description by slug, for the posts that have a translation.
const trFile = path.join(LANGS.tr.src, 'posts.json');
const TR_META = {};
(fs.existsSync(trFile) ? JSON.parse(fs.readFileSync(trFile, 'utf8')) : []).forEach(m => {
    if (fs.existsSync(path.join(LANGS.tr.src, m.slug + '.html'))) TR_META[m.slug] = m;
});
const hasTr = slug => TR_META[slug] !== undefined;
// The posts of one edition, with the text fields in that language.
const postsFor = L => L.code === 'en' ? posts : posts.filter(p => hasTr(p.slug)).map(p => (
    { ...p, sign: L.sign(p), title: TR_META[p.slug].title, description: TR_META[p.slug].description }));
// <link rel="alternate"> lines pairing an English path with its Turkish twin.
const hreflang = tail => ['en', 'tr', 'x-default'].map(l =>
    `\n    <link rel="alternate" hreflang="${l}" href="${SITE}${LANGS[l === 'tr' ? 'tr' : 'en'].base}${tail}">`).join('');

function head(L, { title, description, canonical, type, alt = '', extra = '' }) {
    return `<!DOCTYPE html>
<html lang="${L.code}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}">
    <meta name="robots" content="index, follow">
    <link rel="canonical" href="${canonical}">
    <meta property="og:type" content="${type}">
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
    <link rel="alternate" type="application/rss+xml" title="LocationalAstro blog" href="${L.base}/feed.xml">
    <link rel="preload" href="/vendor/fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="preload" href="/vendor/fonts/fraunces-latin.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="stylesheet" href="/css/site.css?v=${ASSET_V}">
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      // Query strings can hold birth details or a preview key; keep them out of analytics.
      gtag('config', 'G-652WT4X6XV', { page_location: location.origin + location.pathname, page_referrer: document.referrer.split('?')[0] });
      // Load the analytics library after the page itself has finished loading.
      window.addEventListener('load', function () {
        var s = document.createElement('script');
        s.async = true;
        s.src = 'https://www.googletagmanager.com/gtag/js?id=G-652WT4X6XV';
        document.head.appendChild(s);
      });
    </script>${extra}
</head>
<body>
    <header class="nav">
        <div class="wrap nav-inner">
            <a class="brand" href="${L.home}"><img src="/images/logo-96.png" alt="" width="36" height="36"><span>LocationalAstro</span></a>
            <nav class="nav-links" aria-label="Main">
                <a href="${L.home}#create">${L.nav.create}</a>
                <a href="${L.learn}">${L.nav.learn}</a>
                <a href="${L.base}/" aria-current="page">Blog</a>${alt ? `
                <a class="lang-btn" href="${alt}" hreflang="${L.other}" lang="${L.other}" aria-label="${L.otherName}" style="text-decoration:none">${L.otherLabel}</a>` : ''}
            </nav>
        </div>
    </header>
`;
}

const foot = L => `
    <footer class="footer">
        <div class="wrap">
            <div class="footer-grid">
                <div><a class="brand" href="${L.home}"><img src="/images/logo-96.png" alt="" width="36" height="36"><span>LocationalAstro</span></a><p style="margin-top:.6rem">${L.tag}</p></div>
                <nav aria-label="Footer">
                    <a href="${L.home}#create">${L.nav.create}</a>
                    <a href="${L.learn}">${L.nav.learn}</a>
                    <a href="/lines/">${L.nav.lines}</a>
                    <a href="/where-should-i-live/">${L.nav.guide}</a>
                    <a href="${L.base}/">Blog</a>
                    <a href="/about.html">${L.nav.about}</a>
                    <a href="/privacy.html">${L.nav.privacy}</a>
                    <a href="${L.base}/feed.xml">RSS</a>
                    <a href="https://twitter.com/locationalastro" rel="noopener">X / Twitter</a>
                    <a href="https://bsky.app/profile/locationalastro.bsky.social" rel="noopener">Bluesky</a>
                </nav>
            </div>
            <p class="fine">${L.fine}</p>
            <p class="fine">&copy; 2026 LocationalAstro</p>
        </div>
    </footer>
</body>
</html>
`;

fs.rmSync(OUT, { recursive: true, force: true });

function build(L) {
    fs.mkdirSync(path.join(L.out, 'pages'), { recursive: true });
    const list = postsFor(L);
    const meta = [];
    list.forEach(p => {
        const body = fs.readFileSync(path.join(L.src, p.slug + '.html'), 'utf8').trim();
        const words = body.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
        const minutes = Math.max(3, Math.round(words / L.wpm));
        const url = `${SITE}${L.base}/${p.slug}`;
        const paired = hasTr(p.slug);
        const planet = L.planet(p), planetKey = p.planet.toLowerCase();
        const ld = {
            '@context': 'https://schema.org',
            '@graph': [
                ORG,
                {
                    '@type': 'BlogPosting',
                    headline: p.title, description: p.description, datePublished: p.date, dateModified: p.date,
                    url, mainEntityOfPage: url, image: `${SITE}/images/social-share.png`, inLanguage: L.code,
                    author: { '@id': ORG['@id'] }, publisher: { '@id': ORG['@id'] },
                    isPartOf: { '@type': 'Blog', name: 'LocationalAstro blog', url: `${SITE}${L.base}/` }
                },
                {
                    '@type': 'BreadcrumbList', itemListElement: [
                        { '@type': 'ListItem', position: 1, name: 'LocationalAstro', item: `${SITE}${L.home}` },
                        { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE}${L.base}/` },
                        { '@type': 'ListItem', position: 3, name: p.title, item: url }
                    ]
                }
            ]
        };
        const page = head(L, {
            title: `${p.title} | LocationalAstro`, description: p.description, canonical: url, type: 'article',
            alt: paired ? `${LANGS[L.other].base}/${p.slug}` : '',
            extra: `${paired ? hreflang('/' + p.slug) : ''}\n    <meta property="article:published_time" content="${p.date}">\n    <script type="application/ld+json">${JSON.stringify(ld)}</script>`
        }) + `<!--PREVIEW-->
    <main>
        <article>
            <header class="sky article-head">
                <div class="wrap" style="width:min(70ch, 100% - 2.5rem)">
                    <div class="sign-badge" aria-hidden="true">${p.glyph}</div>
                    <p class="eyebrow">${esc(p.sign)} · ${L.ruledBy(esc(planet), p.planet_glyph)}</p>
                    <h1>${esc(p.title)}</h1>
                    <p class="lede">${esc(p.description)}</p>
                    <p class="meta"><time datetime="${p.date}">${L.dateLabel(p.date)}</time> · ${L.minutes(minutes)}</p>
                </div>
            </header>
            <div class="prose">
${body}

                <div class="article-cta">
                    <h3>${L.ctaTitle(esc(planet))}</h3>
                    <p>${L.ctaBody(esc(planet), planetKey)}</p>
                    <p style="margin:0"><a class="btn btn-primary" href="${L.home}?focus=${encodeURIComponent(planetKey)}#create">${L.ctaButton}</a></p>
                </div>
                <!--POSTNAV-->
            </div>
        </article>
    </main>
` + foot(L);
        fs.writeFileSync(path.join(L.out, 'pages', p.slug + '.html'), page);
        meta.push({ ...p, date_label: L.dateLabel(p.date), minutes, words });
    });

    fs.writeFileSync(path.join(L.out, 'posts.json'), JSON.stringify(meta, null, 1));
    fs.writeFileSync(path.join(L.out, 'head.html'), head(L, {
        title: L.indexTitle,
        description: L.indexDescription,
        canonical: `${SITE}${L.base}/`, type: 'website', alt: `${LANGS[L.other].base}/`,
        extra: `${hreflang('/')}\n    <script type="application/ld+json">${JSON.stringify({
            '@context': 'https://schema.org',
            '@graph': [ORG, { '@type': 'Blog', name: 'LocationalAstro blog', url: `${SITE}${L.base}/`, inLanguage: L.code, publisher: { '@id': ORG['@id'] } }]
        })}</script>`
    }));
    fs.writeFileSync(path.join(L.out, 'foot.html'), foot(L));

    console.log(`Built ${meta.length} ${L.code} posts`);
    meta.forEach(m => console.log('  ' + m.date + '  ' + String(m.words).padStart(5) + ' words  ' + m.slug));
}

build(LANGS.en);
build(LANGS.tr);
