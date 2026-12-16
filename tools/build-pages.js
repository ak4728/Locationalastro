// Regenerates the parts of the static pages that are derived from js/i18n.js
// and js/astro.js, so the visible text, the structured data and the map's own
// wording cannot drift apart.
//   node tools/build-pages.js
//
// It rewrites only the regions between <!--gen:NAME--> and <!--/gen:NAME-->:
//   index.html                  faq, ld
//   locational-astrology.html   planets, faq, ld
const fs = require('fs');
const path = require('path');
const I18N = require('../js/i18n.js');
const ASTRO = require('../js/astro.js');

const ROOT = path.join(__dirname, '..');
const SITE = 'https://locationalastro.com';
const EN = I18N.STR.en;
const MODIFIED = '2026-12-16';

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const en = key => { if (EN[key] === undefined) throw new Error('Missing string: ' + key); return EN[key]; };

const FAQ = {
    'index.html': ['what', 'free', 'reading', 'time', 'good', 'close', 'sci', 'priv'],
    'locational-astrology.html': ['diff', 'read', 'acc', 'reloc', 'cross', 'best', 'none', 'travel']
};
// Planets that have their own story chapter (and so a ?focus= deep link).
const CHAPTERS = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];

function faqHtml(keys, indent) {
    return keys.map(k =>
        `${indent}<details><summary data-i18n="faq.${k}.q">${esc(en(`faq.${k}.q`))}</summary><p data-i18n="faq.${k}.a">${esc(en(`faq.${k}.a`))}</p></details>`
    ).join('\n');
}

function faqLd(keys) {
    return {
        '@type': 'FAQPage',
        mainEntity: keys.map(k => ({
            '@type': 'Question', name: en(`faq.${k}.q`),
            acceptedAnswer: { '@type': 'Answer', text: en(`faq.${k}.a`) }
        }))
    };
}

const ORG = {
    '@type': 'Organization', '@id': SITE + '/#org', name: 'LocationalAstro', url: SITE + '/',
    logo: { '@type': 'ImageObject', url: SITE + '/images/android-chrome-512x512.png', width: 512, height: 512 },
    sameAs: ['https://bsky.app/profile/locationalastro.bsky.social', 'https://twitter.com/locationalastro']
};

function ldScript(graph, indent) {
    return `${indent}<script type="application/ld+json">\n${indent}${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })}\n${indent}</script>`;
}

function planetsHtml(indent) {
    const i2 = indent + '    ', i3 = i2 + '    ';
    return ASTRO.BODIES.map(b => {
        const id = b.name.toLowerCase().replace(/\s+/g, '-');
        const rows = ['AC', 'DC', 'MC', 'IC'].map(a =>
            `${i3}<div><dt><span class="tag">${a}</span><span data-i18n="angle.${a}.t">${esc(en(`angle.${a}.t`))}</span></dt><dd data-i18n="line.${b.name}.${a}">${esc(en(`line.${b.name}.${a}`))}</dd></div>`
        ).join('\n');
        const story = EN[`story.${b.name}.p`]
            ? `\n${i2}<p data-i18n="story.${b.name}.p">${esc(EN[`story.${b.name}.p`])}</p>` : '';
        const more = `<a href="/lines/${id}/" data-i18n="learn.all.more">${esc(en('learn.all.more'))}</a>`;
        const cta = `\n${i2}<p class="more">${more}${CHAPTERS.includes(b.name)
            ? ` · <a href="/?focus=${id}#create" data-i18n="learn.all.cta">${esc(en('learn.all.cta'))}</a>` : ''}</p>`;
        return `${indent}<article class="planet-block" id="${id}">
${i2}<h3><span class="glyph" style="color:${b.color}" aria-hidden="true">${b.symbol}</span><span data-i18n="p.${b.name}">${esc(en('p.' + b.name))}</span></h3>
${i2}<p class="themes" data-i18n="theme.${b.name}">${esc(en('theme.' + b.name))}</p>${story}
${i2}<dl class="line-list">
${rows}
${i2}</dl>${cta}
${indent}</article>`;
    }).join('\n');
}

function fill(file, regions) {
    const p = path.join(ROOT, file);
    let html = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
    Object.keys(regions).forEach(name => {
        const re = new RegExp(`([ \\t]*)<!--gen:${name}-->[\\s\\S]*?<!--/gen:${name}-->`);
        if (!re.test(html)) throw new Error(`${file}: no region "${name}"`);
        html = html.replace(re, (m, indent) => `${indent}<!--gen:${name}-->\n${regions[name](indent)}\n${indent}<!--/gen:${name}-->`);
    });
    fs.writeFileSync(p, html);
    console.log('Updated ' + file + ': ' + Object.keys(regions).join(', '));
}

const ALT = {
    'index.html': { en: '/', tr: '/tr/' },
    'locational-astrology.html': { en: '/locational-astrology.html', tr: '/tr/locational-astrology.html' }
};
const hreflang = file => indent => [['en', ALT[file].en], ['tr', ALT[file].tr], ['x-default', ALT[file].en]]
    .map(([l, u]) => `${indent}<link rel="alternate" hreflang="${l}" href="${SITE}${u}">`).join('\n');

fill('index.html', {
    hreflang: hreflang('index.html'),
    faq: indent => faqHtml(FAQ['index.html'], indent),
    ld: indent => ldScript([
        ORG,
        { '@type': 'WebSite', '@id': SITE + '/#site', name: 'LocationalAstro', alternateName: 'Locational Astro', url: SITE + '/', publisher: { '@id': ORG['@id'] }, inLanguage: 'en' },
        {
            '@type': 'WebApplication', name: 'LocationalAstro', url: SITE + '/',
            description: 'Free astrocartography calculator: a personal astrocartography map (also called an astrocartography chart or locational astrology map) of planetary lines, drawn from a birth date, time and place, with a guided story map.',
            keywords: 'astrocartography map, astrocartography chart, astrocartography calculator, free astrocartography reading, ACG map, astro map, locational astrology map, relocation astrology, astrolocality, planetary lines',
            applicationCategory: 'LifestyleApplication', operatingSystem: 'Web', browserRequirements: 'Requires JavaScript',
            inLanguage: 'en', isAccessibleForFree: true,
            image: SITE + '/images/social-share.png', screenshot: SITE + '/images/sample-map.jpg',
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
            featureList: [
                'Rising, setting, overhead and underfoot lines for 13 bodies: Sun, Moon, Mercury to Pluto, North Node, Chiron and Lilith',
                'Positions from a full ephemeris, not approximations',
                'Historical time zones and daylight saving time looked up automatically',
                'Guided story map with up to three cities near each line and their distances',
                'Place lookup that lists the lines within 700 km of any town',
                'Computed in the browser; birth details are not stored on the server'
            ],
            publisher: { '@id': ORG['@id'] }
        },
        faqLd(FAQ['index.html'])
    ], indent)
});

fill('locational-astrology.html', {
    hreflang: hreflang('locational-astrology.html'),
    planets: planetsHtml,
    faq: indent => faqHtml(FAQ['locational-astrology.html'], indent),
    ld: indent => ldScript([
        ORG,
        {
            '@type': 'Article', headline: 'What Is Locational Astrology? Astrocartography Explained',
            description: 'A plain-language guide to locational astrology: astrocartography, relocation charts and local space, what each line and planet means, and how to read your map.',
            url: SITE + '/locational-astrology.html', mainEntityOfPage: SITE + '/locational-astrology.html',
            image: [SITE + '/images/sample-map.jpg', SITE + '/images/social-share.png'],
            datePublished: '2026-01-15', dateModified: MODIFIED, inLanguage: 'en',
            keywords: 'locational astrology, astrocartography, astro cartography, ACG, astrocartography map, astrocartography chart, relocation astrology, relocation chart, astrolocality, travel astrology, local space astrology, geodetic astrology, astrogeography, planetary lines',
            author: { '@id': ORG['@id'] }, publisher: { '@id': ORG['@id'] }
        },
        {
            '@type': 'BreadcrumbList', itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'LocationalAstro', item: SITE + '/' },
                { '@type': 'ListItem', position: 2, name: 'Learn', item: SITE + '/locational-astrology.html' }
            ]
        },
        faqLd(FAQ['locational-astrology.html'])
    ], indent)
});

/* ---------- Turkish editions: /tr/ and /tr/locational-astrology.html ---------- */
const TR = I18N.STR.tr;
const TR_META = {
    'index.html': {
        title: 'LocationalAstro | Ücretsiz Astrokartografi ve Konumsal Astroloji Haritası',
        description: 'Ücretsiz astrokartografi haritası ve hesaplama (konumsal astroloji): doğum tarihinizi, saatinizi ve yerinizi girin, gezegen çizgilerinizi ve hikâyenizi görün.',
        ogTitle: 'LocationalAstro: haritanıza uyan yerleri bulun', type: 'WebPage'
    },
    'locational-astrology.html': {
        title: 'Konumsal Astroloji Nedir? Astrokartografi Rehberi',
        description: 'Konumsal astroloji için sade bir rehber: astrokartografi, relokasyon haritası ve yerel uzay, her çizginin ve gezegenin anlamı, haritanızı nasıl okuyacağınız.',
        ogTitle: 'Konumsal astroloji, sade bir anlatımla', type: 'Article'
    }
};

function turkish(file) {
    const meta = TR_META[file], url = SITE + ALT[file].tr;
    let html = fs.readFileSync(path.join(ROOT, file), 'utf8').replace(/\r\n/g, '\n');
    const sub = (re, to) => { if (!re.test(html)) throw new Error(`${file}: nothing matches ${re}`); html = html.replace(re, to); };

    // Visible text.
    html = html.replace(/(<([a-z0-9]+)\b[^>]*\bdata-i18n="([^"]+)"[^>]*>)([\s\S]*?)(<\/\2>)/g, (m, open, tag, key, inner, close) =>
        TR[key] === undefined ? m : open + (/\bdata-i18n-html\b/.test(open) ? TR[key] : esc(TR[key])) + close);
    html = html.replace(/(<input\b[^>]*\bplaceholder=")[^"]*("[^>]*\bdata-i18n-ph="([^"]+)")/g, (m, a, b, key) =>
        TR[key] === undefined ? m : a + esc(TR[key]) + b);

    // Head.
    sub(/<html lang="en" data-lang-alt="[^"]*">/, `<html lang="tr" data-lang-alt="${ALT[file].en}">`);
    sub(/<title>[^<]*<\/title>/, `<title>${esc(meta.title)}</title>`);
    sub(/(<meta name="description" content=")[^"]*"/, `$1${esc(meta.description)}"`);
    sub(/(<meta property="og:title" content=")[^"]*"/, `$1${esc(meta.ogTitle)}"`);
    sub(/(<meta property="og:description" content=")[^"]*"/, `$1${esc(meta.description)}"`);
    sub(/(<link rel="canonical" href=")[^"]*"/, `$1${url}"`);
    sub(/(<meta property="og:url" content=")[^"]*"/, `$1${url}"`);
    sub(/([ \t]*)<!--gen:ld-->[\s\S]*?<!--\/gen:ld-->/, (m, indent) => ldScript([
        ORG,
        { '@type': meta.type, [meta.type === 'Article' ? 'headline' : 'name']: meta.ogTitle, description: meta.description, url, inLanguage: 'tr', publisher: { '@id': ORG['@id'] } },
        {
            '@type': 'FAQPage', inLanguage: 'tr',
            mainEntity: FAQ[file].map(k => ({ '@type': 'Question', name: TR[`faq.${k}.q`], acceptedAnswer: { '@type': 'Answer', text: TR[`faq.${k}.a`] } }))
        }
    ], indent));

    // Links between the Turkish pages and the Turkish blog; everything else stays where it is.
    html = html.replace(/href="\/(\?focus=[a-z-]+)?#create"/g, (m, q) => `href="/tr/${q || ''}#create"`)
        .replace(/href="\/locational-astrology\.html"/g, 'href="/tr/locational-astrology.html"')
        .replace(/href="\/blog\/(feed\.xml)?"/g, (m, feed) => `href="/tr/blog/${feed || ''}"`)
        .replace(/(<a class="brand" href=")\/"/g, '$1/tr/"');

    const out = path.join(ROOT, 'tr', file);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, html);
    console.log('Wrote tr/' + file);
}
Object.keys(ALT).forEach(turkish);
