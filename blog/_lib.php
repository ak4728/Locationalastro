<?php
// Shared helpers for the blog.
//
// Pages are prebuilt by tools/build-blog.js into blog/_data. PHP's only job is
// scheduling: a post is served once its publish date has arrived (US Eastern
// time), and is a 404 before that.

date_default_timezone_set('America/New_York');

// Nothing here may be stored by a server-side cache, or a post would stay
// hidden (or a 404 would stick) after its publish date.
header('X-LiteSpeed-Cache-Control: no-cache');

function la_h($s) {
    return htmlspecialchars((string) $s, ENT_QUOTES, 'UTF-8');
}

function la_today() {
    return date('Y-m-d');
}

// All posts, oldest publish date first.
function la_all_posts() {
    static $posts = null;
    if ($posts === null) {
        $raw = @file_get_contents(__DIR__ . '/_data/posts.json');
        $posts = $raw ? json_decode($raw, true) : array();
        if (!is_array($posts)) {
            $posts = array();
        }
    }
    return $posts;
}

function la_is_live($post) {
    return isset($post['date']) && $post['date'] <= la_today();
}

// Posts whose publish date has arrived, oldest first.
function la_live_posts() {
    return array_values(array_filter(la_all_posts(), 'la_is_live'));
}

// Posts still waiting for their date, soonest first.
function la_scheduled_posts() {
    $out = array();
    foreach (la_all_posts() as $p) {
        if (!la_is_live($p)) {
            $out[] = $p;
        }
    }
    return $out;
}

// Owner preview: /blog/?preview=KEY shows scheduled posts too. The key lives in
// blog/_preview-key.php, which is created at deploy time and is not in git.
function la_preview_key() {
    static $key = null;
    if ($key === null) {
        $file = __DIR__ . '/_preview-key.php';
        $key = is_file($file) ? include $file : '';
        if (!is_string($key)) {
            $key = '';
        }
    }
    return $key;
}

function la_is_preview() {
    $key = la_preview_key();
    return $key !== '' && isset($_GET['preview']) && is_string($_GET['preview']) && hash_equals($key, $_GET['preview']);
}

function la_post_url($post, $preview = false) {
    return '/blog/' . $post['slug'] . ($preview ? '?preview=' . rawurlencode(la_preview_key()) : '');
}

function la_chrome($name) {
    $html = @file_get_contents(__DIR__ . '/_data/' . $name . '.html');
    return $html === false ? '' : $html;
}

function la_not_found() {
    http_response_code(404);
    header('Content-Type: text/html; charset=UTF-8');
    header('Cache-Control: no-store');
    $head = la_chrome('head');
    $head = str_replace('content="index, follow"', 'content="noindex"', $head);
    $head = preg_replace('~<title>.*?</title>~s', '<title>Page not found | LocationalAstro</title>', $head, 1);
    echo $head;
    echo '<main><section class="sky hero"><div class="wrap"><p class="eyebrow">404</p><h1>Nothing here yet</h1>'
        . '<p class="lede">That page does not exist, or has not been published yet.</p>'
        . '<p style="margin-top:1.8rem"><a class="btn btn-primary" href="/blog/">Go to the blog</a></p></div></section></main>';
    echo la_chrome('foot');
    exit;
}

// IndexNow (Bing and other participating search engines). The key is public by
// design: it is also served at /<key>.txt to prove ownership of the site.
define('LA_INDEXNOW_KEY', '8097ffe0f9eb3b6de42fe32cc32c70db');

// Announces each post once, the first time it is seen live. A marker file per
// post keeps it to a single request; if markers cannot be written, nothing is
// sent. Called at the end of the sitemap and the blog index, which crawlers
// and readers fetch regularly, so a scheduled post is announced on its day.
function la_indexnow_new_posts() {
    try {
        if (!function_exists('curl_init')) {
            return;
        }
        $dir = __DIR__ . '/_data/pinged';
        if (!is_dir($dir) && !@mkdir($dir, 0755, true)) {
            return;
        }
        if (!is_writable($dir)) {
            return;
        }
        $urls = array();
        foreach (la_live_posts() as $p) {
            if (!isset($p['slug']) || !preg_match('/^[a-z0-9-]+$/', $p['slug'])) {
                continue;
            }
            $mark = $dir . '/' . $p['slug'];
            if (!is_file($mark) && @file_put_contents($mark, la_today()) !== false) {
                $urls[] = 'https://locationalastro.com/blog/' . $p['slug'];
            }
        }
        if (count($urls) === 0) {
            return;
        }
        $urls[] = 'https://locationalastro.com/blog/';
        $body = json_encode(array(
            'host' => 'locationalastro.com',
            'key' => LA_INDEXNOW_KEY,
            'keyLocation' => 'https://locationalastro.com/' . LA_INDEXNOW_KEY . '.txt',
            'urlList' => $urls,
        ));
        $ch = curl_init('https://api.indexnow.org/indexnow');
        curl_setopt_array($ch, array(
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => $body,
            CURLOPT_HTTPHEADER => array('Content-Type: application/json; charset=utf-8'),
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CONNECTTIMEOUT => 2,
            CURLOPT_TIMEOUT => 3,
        ));
        @curl_exec($ch);
    } catch (Throwable $e) {
        // Announcing a post must never break the page that triggered it.
    }
}
