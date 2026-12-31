"""Run before publishing to refresh the journey and its asset URLs."""
from hashlib import sha256
from pathlib import Path
import re

root = Path(__file__).resolve().parent

def version(path):
    return sha256(path.read_bytes()).hexdigest()[:12]

def asset(match):
    path = match[1]
    return f'{path}?v={version(root / path)}'

wardrobe = root / 'outfit.html'
wardrobe.write_text(re.sub(r'(?<=")([\w./-]+\.js)(?:\?v=[a-f0-9]+)?(?=")', asset, wardrobe.read_text()))
page = root / 'trip.html'
page.write_text(re.sub(r'(?<=")([\w./-]+\.(?:css|js))(?:\?v=[a-f0-9]+)?(?=")', asset, page.read_text()))
url = 'trip.html?journey&v=' + version(page)
for path in (root / 'journey.html', root / 'raid.html', root.parents[1] / 'index.html'):
    path.write_text(re.sub(r'trip\.html\?journey(?:&v=[a-f0-9]+)?', url, path.read_text()))
print(url)
