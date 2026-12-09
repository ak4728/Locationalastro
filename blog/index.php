<?php
// Blog index: published posts (newest first) and the titles still to come.
require __DIR__ . '/_lib.php';

$preview = la_is_preview();
$live = array_reverse(la_live_posts());
$scheduled = la_scheduled_posts();

header('Content-Type: text/html; charset=UTF-8');
header($preview ? 'Cache-Control: no-store' : 'Cache-Control: public, max-age=600');

$head = la_chrome('head');
if ($preview) {
    header('X-Robots-Tag: noindex');
    $head = str_replace('content="index, follow"', 'content="noindex"', $head);
}
echo $head;

function la_card($p, $preview, $scheduled) {
    $html = '<a class="post-card" href="' . la_h(la_post_url($p, $preview && $scheduled)) . '">';
    $html .= '<span class="sign" aria-hidden="true">' . la_h($p['glyph']) . '</span>';
    $html .= '<span class="meta">' . la_h($p['sign']) . ' &middot; ' . ($scheduled ? 'Scheduled ' : '') . la_h($p['date_label']) . '</span>';
    $html .= '<h3>' . la_h($p['title']) . '</h3><p>' . la_h($p['description']) . '</p></a>';
    return $html;
}
?>
<?php if ($preview): ?>
    <div class="preview-flag">Preview mode: scheduled posts are visible to you only.</div>
<?php endif; ?>
    <main>
        <section class="sky hero">
            <div class="wrap">
                <p class="eyebrow">The blog</p>
                <h1 style="max-width:16ch">Locational astrology, sign by sign</h1>
                <p class="lede">A twelve-part series, one sign of the zodiac each Monday. Not horoscopes: each takes a sign's ruling planet and asks what its lines on your map are actually good for, and how you would check.</p>
            </div>
        </section>

        <section class="section">
            <div class="wrap">
<?php if (count($live) === 0): ?>
                <p class="lede">The first post is on its way.</p>
<?php else: ?>
                <div class="posts">
<?php foreach ($live as $p): ?>
                    <?php echo la_card($p, $preview, false); ?>

<?php endforeach; ?>
                </div>
<?php endif; ?>

<?php if ($preview && count($scheduled) > 0): ?>
                <h2 style="margin-top:3rem">Scheduled</h2>
                <div class="posts">
<?php foreach ($scheduled as $p): ?>
                    <?php echo la_card($p, true, true); ?>

<?php endforeach; ?>
                </div>
<?php elseif (count($scheduled) > 0): ?>
                <div class="upcoming">
                    <p class="eyebrow">Coming up, one each Monday</p>
                    <ul>
<?php foreach ($scheduled as $p): ?>
                        <li><?php echo la_h($p['glyph'] . ' ' . $p['title']); ?><span><?php echo la_h($p['date_label']); ?></span></li>
<?php endforeach; ?>
                    </ul>
                </div>
<?php endif; ?>
            </div>
        </section>

        <section class="section alt cta-band">
            <div class="wrap">
                <h2>Read it on your own map</h2>
                <p class="lede">Every post ends with something to look up. It takes about twenty seconds to draw yours.</p>
                <p><a class="btn btn-primary" href="/#create">Create map</a></p>
            </div>
        </section>
    </main>
<?php echo la_chrome('foot'); la_indexnow_new_posts(); ?>
