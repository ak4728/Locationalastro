<?php
// RSS feed of published posts, served at /blog/feed.xml.
require __DIR__ . '/_lib.php';

$site = 'https://locationalastro.com';
$live = array_reverse(la_live_posts());

header('Content-Type: application/rss+xml; charset=UTF-8');
header('Cache-Control: public, max-age=600');

echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
echo '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">' . "\n";
echo "<channel>\n";
echo "  <title>LocationalAstro blog</title>\n";
echo '  <link>' . $site . "/blog/</link>\n";
echo "  <description>Locational astrology, sign by sign.</description>\n";
echo "  <language>en</language>\n";
echo '  <atom:link href="' . $site . '/blog/feed.xml" rel="self" type="application/rss+xml"/>' . "\n";
foreach ($live as $p) {
    $url = $site . '/blog/' . $p['slug'];
    echo "  <item>\n";
    echo '    <title>' . la_h($p['title']) . "</title>\n";
    echo '    <link>' . la_h($url) . "</link>\n";
    echo '    <guid isPermaLink="true">' . la_h($url) . "</guid>\n";
    echo '    <pubDate>' . date(DATE_RSS, strtotime($p['date'] . ' 06:00:00')) . "</pubDate>\n";
    echo '    <description>' . la_h($p['description']) . "</description>\n";
    echo "  </item>\n";
}
echo "</channel>\n</rss>\n";
