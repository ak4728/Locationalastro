<?php
// Sitemap, served at /sitemap.xml. Blog posts appear on their publish date.
require __DIR__ . '/blog/_lib.php';

$site = 'https://locationalastro.com';
$live = la_live_posts();
$newest = count($live) ? $live[count($live) - 1]['date'] : '2026-12-07';

// /map.html is left out on purpose: without birth details it is an empty
// shell, and it carries a noindex tag.
$urls = array(
    array('/', '2026-12-16'),
    array('/locational-astrology.html', '2026-12-16'),
    array('/blog/', max($newest, '2026-12-08')),
    array('/tr/', '2026-12-16'),
    array('/tr/blog/', max($newest, '2026-12-14')),
    array('/tr/locational-astrology.html', '2026-12-16'),
    array('/about.html', '2026-12-08'),
    array('/privacy.html', '2026-12-08'),
);
// Reference pages built by tools/build-lines.js.
$ref = json_decode((string) @file_get_contents(__DIR__ . '/lines/_urls.json'), true);
if (is_array($ref) && isset($ref['urls']) && is_array($ref['urls'])) {
    foreach ($ref['urls'] as $u) {
        $urls[] = array((string) $u, isset($ref['modified']) ? (string) $ref['modified'] : '2026-12-08');
    }
}
foreach (array_reverse($live) as $p) {
    $urls[] = array('/blog/' . $p['slug'], max($p['date'], '2026-12-08'));
}
foreach (array_reverse(la_live_posts('tr')) as $p) {
    $urls[] = array('/tr/blog/' . $p['slug'], max($p['date'], '2026-12-14'));
}

header('Content-Type: application/xml; charset=UTF-8');
header('Cache-Control: public, max-age=600');

echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";
foreach ($urls as $u) {
    echo '  <url><loc>' . la_h($site . $u[0]) . '</loc><lastmod>' . $u[1] . "</lastmod></url>\n";
}
echo "</urlset>\n";
la_indexnow_new_posts();
