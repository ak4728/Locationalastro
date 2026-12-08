"""Builds site.zip: exactly the files that belong in the web root.

    python tools/package.py

Sources, tests and node_modules are left out. Run tools/build-blog.js first.
"""
import os
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILES = [
    '.htaccess', 'index.html', 'map.html', 'locational-astrology.html', 'sitemap.php',
    'robots.txt', 'llms.txt', 'site.webmanifest', 'browserconfig.xml', 'favicon.ico',
    'googleb5d379ff84439f56.html',
]
DIRS = ['css', 'js', 'vendor', 'blog', 'images']

os.chdir(ROOT)
count = 0
with zipfile.ZipFile('site.zip', 'w', zipfile.ZIP_DEFLATED) as z:
    for name in FILES:
        z.write(name, name)
        count += 1
    for d in DIRS:
        for folder, _, names in os.walk(d):
            for name in names:
                path = '/'.join(os.path.join(folder, name).split(os.sep))
                z.write(path, path)
                count += 1

print(count, 'files,', os.path.getsize('site.zip'), 'bytes -> site.zip')
