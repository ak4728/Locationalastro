<?php
// Serves one prebuilt post at /blog/<slug> (or /tr/blog/<slug>) once its
// publish date has arrived.
require __DIR__ . '/_lib.php';

$slug = isset($_GET['slug']) && is_string($_GET['slug']) ? $_GET['slug'] : '';
if (!preg_match('/^[a-z0-9-]{1,120}$/', $slug)) {
    la_not_found();
}

$preview = la_is_preview();
$visible = $preview ? la_all_posts() : la_live_posts();

$index = -1;
foreach ($visible as $i => $p) {
    if ($p['slug'] === $slug) {
        $index = $i;
        break;
    }
}
$file = la_data_dir() . '/pages/' . $slug . '.html';
if ($index < 0 || !is_file($file)) {
    la_not_found();
}

$post = $visible[$index];
$html = file_get_contents($file);

// Older / newer links among the posts this visitor is allowed to see.
$nav = '<nav class="post-nav" aria-label="' . la_h(la_t('more_posts')) . '">';
$nav .= $index > 0
    ? '<a href="' . la_h(la_post_url($visible[$index - 1], $preview)) . '">&larr; ' . la_h($visible[$index - 1]['title']) . '</a>'
    : '<span></span>';
$nav .= $index < count($visible) - 1
    ? '<a href="' . la_h(la_post_url($visible[$index + 1], $preview)) . '" style="text-align:right">' . la_h($visible[$index + 1]['title']) . ' &rarr;</a>'
    : '<a href="' . la_base() . '/" style="text-align:right">' . la_h(la_t('all_posts')) . ' &rarr;</a>';
$nav .= '</nav>';
$html = str_replace('<!--POSTNAV-->', $nav, $html);

header('Content-Type: text/html; charset=UTF-8');
if ($preview && !la_is_live($post)) {
    header('Cache-Control: no-store');
    header('X-Robots-Tag: noindex');
    $html = str_replace('content="index, follow"', 'content="noindex"', $html);
    $html = str_replace('<!--PREVIEW-->', '<div class="preview-flag">' . la_h(sprintf(la_t('preview_post'), $post['date_label'])) . '</div>', $html);
} else {
    header('Cache-Control: public, max-age=600');
}
echo $html;
