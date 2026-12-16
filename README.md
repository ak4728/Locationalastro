# LocationalAstro

A free astrocartography (locational astrology) map with a guided story mode and a blog. Live at <https://locationalastro.com>.

Enter a birth date, time and place. The site draws where each planet was rising (AC), setting (DC), overhead (MC) and underfoot (IC) at that moment, then walks through the lines chapter by chapter, flying the map to the cities each line passes.

## Layout

| Path | What it is |
|------|------------|
| `index.html` | Home page and birth form |
| `map.html` | The map: Story, Lines and Places tabs |
| `locational-astrology.html` | Learn page |
| `js/astro.js` | Calculation engine (no DOM; also runs in Node) |
| `js/map.js`, `js/home.js`, `js/geo.js` | Page logic and place search |
| `js/i18n.js` | English and Turkish strings |
| `js/cities.js` | The hand-kept list of well-known cities: the map dots, and the names, Turkish names and `tier` (1 world city, 2 well known, 3 the rest) that win over GeoNames for the same city |
| `js/world-cities.js` | Generated: every city and town above 15,000 people (about 23,000), with Turkish names and a `tier` (for places not in `cities.js`: 3 large cities, 4 other cities, 5 towns). The map loads it after the page is up; `LAstro.placesNearLine` and `LAstro.pickPlaces` in `js/astro.js` find the places near a line and choose up to three cities for it |
| `css/site.css` | All styles |
| `vendor/` | Leaflet, Astronomy Engine, tz-lookup (copied from `node_modules`) |
| `content/blog/` | Blog sources: `posts.json` and one HTML fragment per post |
| `content/blog/tr/` | Turkish translations: one fragment per post, and a `posts.json` with the translated titles and descriptions |
| `tools/build-blog.js` | Builds `blog/_data/` from `content/blog/` |
| `tools/build-cities.js` | Rebuilds `js/world-cities.js` from the GeoNames `cities15000` table, `js/cities.js` and `tools/place-names.js` (country names, Turkish city names, spelling fixes) |
| `tools/build-pages.js` | Regenerates the FAQ blocks, structured data and per-planet section of `index.html` and `locational-astrology.html` from `js/i18n.js` |
| `blog/*.php`, `sitemap.php` | Serve posts, index, feed and sitemap according to publish dates |
| `tests/engine_test.js` | Engine tests |

## How the map is calculated

- Sun to Pluto come from [Astronomy Engine](https://github.com/cosinekitty/astronomy), rotated from J2000 to the true equator of date so they can be combined with Greenwich apparent sidereal time.
- Chiron is integrated with Astronomy Engine's gravity simulator from JPL Horizons state vectors stored every ten years (1900 to 2060).
- The North Node and Lilith are the mean points.
- Lines are "in mundo": the overhead and underfoot lines are meridians; the rising and setting lines solve `cos H = -tan(lat) tan(dec)` at each latitude.
- Birth clock time is converted to UTC using `tz-lookup` (coordinates to IANA zone) and the browser's `Intl` time zone database, so historical daylight saving is applied. A manual UTC offset can be supplied.

## Development

```bash
npm install
node tests/engine_test.js      # engine checks
node tools/build-pages.js      # after editing FAQ or line texts in js/i18n.js
node tools/build-lines.js      # rebuild /lines/ and /where-should-i-live/ after editing content/lines or content/guides
node tools/build-cities.js path/to/cities15000.txt   # after editing js/cities.js or tools/place-names.js; the table is cities15000.zip from download.geonames.org (CC BY 4.0), not kept in the repo; run build-lines.js afterwards
node tools/build-blog.js       # rebuild blog pages after editing content/blog
python -m http.server 8000     # static preview (blog index needs PHP)
```

The home, map and learn pages are static. The blog needs PHP because posts are scheduled.

## Blog scheduling

Each post in `content/blog/posts.json` has a `date`. The server shows a post, lists it on the index, and adds it to the feed and sitemap only once that date has arrived (US Eastern time). Before then its URL returns 404. Nothing needs to run on the publish date.

To add or reschedule a post: edit `posts.json` (and add `content/blog/<slug>.html` for a new one), run `node tools/build-blog.js`, and deploy.

The blog has a Turkish edition at `/tr/blog/`, served by the same PHP files. A post appears there when `content/blog/tr/<slug>.html` exists and `content/blog/tr/posts.json` has its title and description; the date, slug and glyphs come from the English `posts.json`, so both editions publish on the same day and link to each other with `hreflang`.

To preview scheduled posts on the live site, open `/blog/?preview=KEY` (or `/tr/blog/?preview=KEY`), where `KEY` is the value in `blog/_preview-key.php`. That file is created at deploy time and is not committed.

## Deploying

The site is hosted on Hostinger shared hosting. Deploy the following as the web root: `.htaccess`, `*.html`, `sitemap.php`, `robots.txt`, `llms.txt`, `site.webmanifest`, `browserconfig.xml`, `favicon.ico`, `googleb5d379ff84439f56.html`, and the `css/`, `js/`, `vendor/`, `images/` and `blog/` directories. Sources, tests and `node_modules` are not deployed.

## Notes

Astrology is a symbolic tradition without scientific support. The astronomy here is exact; the interpretations are offered for reflection.
