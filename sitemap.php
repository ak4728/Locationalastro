<?php
// Sitemap, served at /sitemap.xml. Blog posts appear on their publish date.
require __DIR__ . '/blog/_lib.php';

$site = 'https://locationalastro.com';
$live = la_live_posts();
$newest = count($live) ? $live[count($live) - 1]['date'] : '2026-12-07';

$urls = array(
    array('/', '2026-12-07', 'monthly', '1.0'),
    array('/locational-astrology.html', '2026-12-07', 'monthly', '0.9'),
    array('/blog/', $newest, 'weekly', '0.8'),
    array('/map.html', '2026-12-07', 'monthly', '0.5'),
);
foreach (array_reverse($live) as $p) {
    $urls[] = array('/blog/' . $p['slug'], $p['date'], 'yearly', '0.7');
}

header('Content-Type: application/xml; charset=UTF-8');
header('Cache-Control: public, max-age=600');

echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";
foreach ($urls as $u) {
    echo '  <url><loc>' . la_h($site . $u[0]) . '</loc><lastmod>' . $u[1] . '</lastmod>'
        . '<changefreq>' . $u[2] . '</changefreq><priority>' . $u[3] . "</priority></url>\n";
}
echo "</urlset>\n";
