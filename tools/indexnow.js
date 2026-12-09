// Tells IndexNow (Bing and other participating engines) about every URL in the
// live sitemap. Run once after a deploy that changed pages:
//   node tools/indexnow.js
// Scheduled blog posts announce themselves; see la_indexnow_new_posts() in blog/_lib.php.
const KEY = '8097ffe0f9eb3b6de42fe32cc32c70db';
const HOST = 'locationalastro.com';

(async () => {
    const xml = await (await fetch(`https://${HOST}/sitemap.xml`)).text();
    const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
    if (!urlList.length) throw new Error('No URLs in the sitemap');
    const res = await fetch('https://api.indexnow.org/indexnow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList })
    });
    console.log(`Submitted ${urlList.length} URLs: HTTP ${res.status}`);
})().catch(e => { console.error(e.message); process.exit(1); });
