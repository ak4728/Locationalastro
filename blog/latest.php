<?php
// JSON list of the newest published posts, used by the home page.
// /blog/latest.php?lang=tr returns the Turkish edition.
require __DIR__ . '/_lib.php';

$out = array();
foreach (array_slice(array_reverse(la_live_posts()), 0, 3) as $p) {
    $out[] = array(
        'url' => la_post_url($p),
        'title' => $p['title'],
        'description' => $p['description'],
        'sign' => $p['sign'],
        'glyph' => $p['glyph'],
        'date' => $p['date'],
        'date_label' => $p['date_label'],
    );
}

header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: public, max-age=600');
echo json_encode($out, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
