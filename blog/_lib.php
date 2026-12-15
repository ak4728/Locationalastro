<?php
// Shared helpers for the blog.
//
// Pages are prebuilt by tools/build-blog.js into blog/_data. PHP's only job is
// scheduling: a post is served once its publish date has arrived (US Eastern
// time), and is a 404 before that.
//
// The blog has two editions. English lives at /blog/ and reads blog/_data;
// Turkish lives at /tr/blog/ (rewritten here with lang=tr) and reads
// blog/_data/tr. Both share the publish dates.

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

// The edition being served: 'tr' for /tr/blog/, otherwise 'en'.
function la_lang() {
    return isset($_GET['lang']) && $_GET['lang'] === 'tr' ? 'tr' : 'en';
}

// URL prefix of an edition.
function la_base($lang = null) {
    return ($lang === null ? la_lang() : $lang) === 'tr' ? '/tr/blog' : '/blog';
}

function la_data_dir($lang = null) {
    return __DIR__ . '/_data' . (($lang === null ? la_lang() : $lang) === 'tr' ? '/tr' : '');
}

// Interface text for the pages PHP assembles itself.
function la_t($key) {
    static $str = array(
        'en' => array(
            'nf_title' => 'Page not found | LocationalAstro',
            'nf_h1' => 'Nothing here yet',
            'nf_lede' => 'That page does not exist, or has not been published yet.',
            'nf_btn' => 'Go to the blog',
            'home' => '/',
            'scheduled' => 'Scheduled ',
            'preview_index' => 'Preview mode: scheduled posts are visible to you only.',
            'preview_post' => 'Preview only. Scheduled to publish on %s.',
            'eyebrow' => 'The blog',
            'h1' => 'Locational astrology, sign by sign',
            'lede' => 'A twelve-part series, one sign of the zodiac each Monday. Not horoscopes: each takes a sign\'s ruling planet and asks what its lines on your map are actually good for, and how you would check.',
            'first' => 'The first post is on its way.',
            'scheduled_h2' => 'Scheduled',
            'coming' => 'Coming up, one each Monday',
            'cta_h2' => 'Read it on your own map',
            'cta_lede' => 'Every post ends with something to look up. It takes about twenty seconds to draw yours.',
            'cta_btn' => 'Create map',
            'all_posts' => 'All posts',
            'more_posts' => 'More posts',
            'feed_desc' => 'Locational astrology, sign by sign.',
        ),
        'tr' => array(
            'nf_title' => 'Sayfa bulunamadı | LocationalAstro',
            'nf_h1' => 'Burada henüz bir şey yok',
            'nf_lede' => 'Bu sayfa yok ya da henüz yayımlanmadı.',
            'nf_btn' => 'Bloga git',
            'home' => '/tr/',
            'scheduled' => 'Planlandı: ',
            'preview_index' => 'Önizleme modu: planlanmış yazıları yalnızca siz görebilirsiniz.',
            'preview_post' => 'Yalnızca önizleme. Yayım tarihi: %s.',
            'eyebrow' => 'Blog',
            'h1' => 'Burç burç konumsal astroloji',
            'lede' => 'On iki bölümlük bir dizi; her pazartesi bir burç. Burç yorumu değil: her yazı bir burcun yönetici gezegenini ele alıyor, o gezegenin haritanızdaki çizgilerinin gerçekte neye yaradığını ve bunu nasıl sınayabileceğinizi soruyor.',
            'first' => 'İlk yazı yolda.',
            'scheduled_h2' => 'Planlananlar',
            'coming' => 'Sırada, her pazartesi bir yazı',
            'cta_h2' => 'Kendi haritanızda okuyun',
            'cta_lede' => 'Her yazı, haritanızda bakabileceğiniz bir şeyle biter. Kendi haritanızı çizmek yirmi saniye kadar sürer.',
            'cta_btn' => 'Harita oluştur',
            'all_posts' => 'Tüm yazılar',
            'more_posts' => 'Diğer yazılar',
            'feed_desc' => 'Burç burç konumsal astroloji.',
        ),
    );
    return $str[la_lang()][$key];
}

// All posts of an edition, oldest publish date first.
function la_all_posts($lang = null) {
    static $cache = array();
    $lang = $lang === null ? la_lang() : $lang;
    if (!isset($cache[$lang])) {
        $raw = @file_get_contents(la_data_dir($lang) . '/posts.json');
        $posts = $raw ? json_decode($raw, true) : array();
        $cache[$lang] = is_array($posts) ? $posts : array();
    }
    return $cache[$lang];
}

function la_is_live($post) {
    return isset($post['date']) && $post['date'] <= la_today();
}

// Posts whose publish date has arrived, oldest first.
function la_live_posts($lang = null) {
    return array_values(array_filter(la_all_posts($lang), 'la_is_live'));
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

// Owner preview: /blog/?preview=KEY (or /tr/blog/?preview=KEY) shows scheduled posts too. The key lives in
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
    return la_base() . '/' . $post['slug'] . ($preview ? '?preview=' . rawurlencode(la_preview_key()) : '');
}

function la_chrome($name) {
    $html = @file_get_contents(la_data_dir() . '/' . $name . '.html');
    return $html === false ? '' : $html;
}

function la_not_found() {
    http_response_code(404);
    header('Content-Type: text/html; charset=UTF-8');
    header('Cache-Control: no-store');
    $head = la_chrome('head');
    $head = str_replace('content="index, follow"', 'content="noindex"', $head);
    $head = preg_replace('~<title>.*?</title>~s', '<title>' . la_h(la_t('nf_title')) . '</title>', $head, 1);
    // A missing page has no counterpart in the other language.
    $head = preg_replace('~\s*<link rel="alternate" hreflang="[^"]*" href="[^"]*">~', '', $head);
    echo $head;
    echo '<main><section class="sky hero"><div class="wrap"><p class="eyebrow">404</p><h1>' . la_h(la_t('nf_h1')) . '</h1>'
        . '<p class="lede">' . la_h(la_t('nf_lede')) . '</p>'
        . '<p style="margin-top:1.8rem"><a class="btn btn-primary" href="' . la_base() . '/">' . la_h(la_t('nf_btn')) . '</a></p></div></section></main>';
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
        foreach (array('en', 'tr') as $lang) {
            $new = false;
            foreach (la_live_posts($lang) as $p) {
                if (!isset($p['slug']) || !preg_match('/^[a-z0-9-]+$/', $p['slug'])) {
                    continue;
                }
                $mark = $dir . '/' . ($lang === 'en' ? '' : $lang . '.') . $p['slug'];
                if (!is_file($mark) && @file_put_contents($mark, la_today()) !== false) {
                    $urls[] = 'https://locationalastro.com' . la_base($lang) . '/' . $p['slug'];
                    $new = true;
                }
            }
            if ($new) {
                $urls[] = 'https://locationalastro.com' . la_base($lang) . '/';
            }
        }
        if (count($urls) === 0) {
            return;
        }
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
