"""Bundle the journey and its wardrobe for offline play without a web server."""
from pathlib import Path
import json
import re
import sys

root = Path(__file__).resolve().parent

def inline(page):
    html = (root / page).read_text()
    def script(match):
        js = (root / match[1].split('?')[0]).read_text().replace('</script', r'<\/script')
        return '<script>' + js + '</script>'
    return re.sub(r'<script src="([^"]+)"></script>', script, html)

game = inline('trip.html')
game = re.sub(r'<link rel="stylesheet" href="trip\.css(?:\?v=[a-f0-9]+)?">', lambda _:
                    '<style>' + (root / 'trip.css').read_text() + '</style>', game)
game = game.replace('new URLSearchParams(location.search)', "new URLSearchParams(location.search || '?journey')")
wardrobe = json.dumps(inline('outfit.html'), ensure_ascii=False).replace('<', r'\u003c')
game += """<script>
const wardrobePage = new Blob([%s], {type:'text/html;charset=utf-8'})
document.querySelector('a[href="outfit.html"]').href = URL.createObjectURL(wardrobePage)
</script>""" % wardrobe
Path(sys.argv[1] if len(sys.argv)>1 else 'salt-road-mobile.html').write_text(game)
