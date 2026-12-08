// Builds the blog from content/blog into blog/.
//   node tools/build-blog.js
//
// Output (all read by the small PHP files in blog/):
//   blog/_data/posts.json        metadata for every post, in publish order
//   blog/_data/pages/<slug>.html complete, ready-to-serve page for each post
//   blog/_data/head.html, foot.html  page chrome for the index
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
const ASSET_V = '3';

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const dateLabel = d => { const [y, m, day] = d.split('-').map(Number); return `${MONTHS[m - 1]} ${day}, ${y}`; };

const posts = JSON.parse(fs.readFileSync(path.join(SRC, 'posts.json'), 'utf8'));
posts.sort((a, b) => a.date.localeCompare(b.date));
// U+FE0E asks for the text form of a zodiac or planet glyph instead of the emoji.
const TEXT_FORM = String.fromCharCode(0xFE0E);
const textGlyph = g => g.split(TEXT_FORM).join('') + TEXT_FORM;
posts.forEach(p => { p.glyph = textGlyph(p.glyph); p.planet_glyph = textGlyph(p.planet_glyph); });

function head({ title, description, canonical, type, extra = '' }) {
    return `<!DOCTYPE html>
<html lang="en">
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
    <link rel="alternate" type="application/rss+xml" title="LocationalAstro blog" href="/blog/feed.xml">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400..600;1,9..144,400..600&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="/css/site.css?v=${ASSET_V}">
    <script async src="https://www.googletagmanager.com/gtag/js?id=G-652WT4X6XV"></script>
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', 'G-652WT4X6XV', { page_referrer: document.referrer.split('?')[0] });
    </script>${extra}
</head>
<body>
    <header class="nav">
        <div class="wrap nav-inner">
            <a class="brand" href="/"><img src="/images/logo-small.png" alt="" width="36" height="36"><span>LocationalAstro</span></a>
            <nav class="nav-links" aria-label="Main">
                <a href="/#create">Create map</a>
                <a href="/locational-astrology.html">Learn</a>
                <a href="/blog/" aria-current="page">Blog</a>
            </nav>
        </div>
    </header>
`;
}

const foot = `
    <footer class="footer">
        <div class="wrap">
            <div class="footer-grid">
                <div><a class="brand" href="/"><img src="/images/logo-small.png" alt="" width="36" height="36"><span>LocationalAstro</span></a><p style="margin-top:.6rem">A free locational astrology map, built as a hobby project.</p></div>
                <nav aria-label="Footer">
                    <a href="/#create">Create map</a>
                    <a href="/locational-astrology.html">Learn</a>
                    <a href="/blog/">Blog</a>
                    <a href="/blog/feed.xml">RSS</a>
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

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'pages'), { recursive: true });

const meta = [];
posts.forEach((p, i) => {
    const body = fs.readFileSync(path.join(SRC, p.slug + '.html'), 'utf8').trim();
    const words = body.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
    const minutes = Math.max(3, Math.round(words / 220));
    const url = `${SITE}/blog/${p.slug}`;
    const ld = {
        '@context': 'https://schema.org', '@type': 'BlogPosting',
        headline: p.title, description: p.description, datePublished: p.date, dateModified: p.date,
        mainEntityOfPage: url, image: `${SITE}/images/social-share.png`,
        author: { '@type': 'Organization', name: 'LocationalAstro', url: SITE },
        publisher: { '@type': 'Organization', name: 'LocationalAstro', logo: { '@type': 'ImageObject', url: `${SITE}/images/android-chrome-512x512.png` } }
    };
    const page = head({
        title: `${p.title} | LocationalAstro`, description: p.description, canonical: url, type: 'article',
        extra: `\n    <meta property="article:published_time" content="${p.date}">\n    <script type="application/ld+json">${JSON.stringify(ld)}</script>`
    }) + `<!--PREVIEW-->
    <main>
        <article>
            <header class="sky article-head">
                <div class="wrap" style="width:min(70ch, 100% - 2.5rem)">
                    <div class="sign-badge" aria-hidden="true">${p.glyph}</div>
                    <p class="eyebrow">${esc(p.sign)} · ruled by ${esc(p.planet)} ${p.planet_glyph}</p>
                    <h1>${esc(p.title)}</h1>
                    <p class="lede">${esc(p.description)}</p>
                    <p class="meta"><time datetime="${p.date}">${dateLabel(p.date)}</time> · ${minutes} min read</p>
                </div>
            </header>
            <div class="prose">
${body}

                <div class="article-cta">
                    <h3>See your own ${esc(p.planet)} lines</h3>
                    <p>Enter your birth details and the story map opens on the ${esc(p.planet)} chapter, with the cities nearest each line.</p>
                    <p style="margin:0"><a class="btn btn-primary" href="/?focus=${encodeURIComponent(p.planet.toLowerCase())}#create">Draw my map</a></p>
                </div>
                <!--POSTNAV-->
            </div>
        </article>
    </main>
` + foot;
    fs.writeFileSync(path.join(OUT, 'pages', p.slug + '.html'), page);
    meta.push({ ...p, date_label: dateLabel(p.date), minutes, words });
});

fs.writeFileSync(path.join(OUT, 'posts.json'), JSON.stringify(meta, null, 1));
fs.writeFileSync(path.join(OUT, 'head.html'), head({
    title: 'Blog: Locational Astrology Sign by Sign | LocationalAstro',
    description: 'Twelve essays on locational astrology, one for each zodiac sign: which lines to read first, what they are good for, and how to test them.',
    canonical: `${SITE}/blog/`, type: 'website'
}));
fs.writeFileSync(path.join(OUT, 'foot.html'), foot);

console.log('Built ' + meta.length + ' posts');
meta.forEach(m => console.log('  ' + m.date + '  ' + String(m.words).padStart(5) + ' words  ' + m.slug));
