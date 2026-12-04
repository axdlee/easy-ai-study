# 从 book-dist/content/*.html + meta.json 打包 EPUB 3。
# 图片：按引用从 docs/public/images 拷入包内；重写绝对路径为包内相对路径；剥掉 <script>。
# 输出：exports/easy-ai-study-v1.0.epub
import json
import os
import re
import shutil
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'book-dist', 'content')
IMGS = os.path.join(ROOT, 'docs', 'public', 'images')
VERSION = os.environ.get('BOOK_VERSION', 'v1.0')
OUT = os.path.join(ROOT, 'exports', f'easy-ai-study-{VERSION}.epub')
meta = json.load(open(os.path.join(ROOT, 'book-dist', 'meta.json')))

CSS = '''body { font-family: "PingFang SC", "Hiragino Sans GB", sans-serif; line-height: 1.7; margin: 1em; }
h1 { font-size: 1.5em; border-bottom: 2px solid #8b6fc9; padding-bottom: .3em; }
h2 { font-size: 1.25em; margin-top: 1.6em; }
pre { background: #f6f2ec; padding: .8em; border-radius: 6px; overflow-x: auto; font-size: .85em; }
code { font-family: Menlo, monospace; font-size: .9em; }
img { max-width: 100%; height: auto; }
table { border-collapse: collapse; } td, th { border: 1px solid #ccc; padding: .35em .6em; }
blockquote { border-left: 4px solid #cbb8e6; margin: 1em 0; padding: .2em 1em; color: #555; }'''

def page_xhtml(title, body):
    return f'''<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="zh-CN">
<head><meta charset="utf-8"/><title>{title}</title><link rel="stylesheet" type="text/css" href="../style.css"/></head>
<body>{body}</body>
</html>'''

def clean_body(raw):
    # 剥脚本；SMIL 动画保留首帧观感；图片路径改包内相对
    raw = re.sub(r'<script\b[^>]*>.*?</script>', '', raw, flags=re.S)
    raw = raw.replace('/easy-ai-study/images/', '../images/')
    return raw

pages = []
used_images = {}   # 相对名 -> docs/public 内绝对路径
for p in meta['pages']:
    name = f"{p['file'].replace('.md', '')}.html"
    path = os.path.join(SRC, name)
    if not os.path.exists(path):
        continue
    raw = open(path, encoding='utf-8').read()
    for m in re.finditer(r'src="/easy-ai-study/images/([^"]+)"', raw):
        rel = m.group(1)
        disk = os.path.join(IMGS, rel)
        if os.path.exists(disk):
            used_images[rel] = disk
    pages.append(p)

manifest, spine, nav_lis, ncx = [], [], [], []
id_n = 0
for p in pages:
    id_n += 1
    pid = f'p{id_n:03d}'
    raw = open(os.path.join(SRC, f"{p['file'].replace('.md', '')}.html"), encoding='utf-8').read()
    xhtml = page_xhtml(p['title'], clean_body(raw))
    manifest.append(f'<item id="{pid}" href="text/{pid}.xhtml" media-type="application/xhtml+xml"/>')
    spine.append(f'<itemref idref="{pid}"/>')
    nav_lis.append(f'<li><a href="text/{pid}.xhtml">{p["title"]}</a></li>')
    ncx.append((pid, p['title']))

img_manifest = []
for i, (rel, disk) in enumerate(sorted(used_images.items())):
    iid = f'i{i:03d}'
    ext = rel.rsplit('.', 1)[-1].lower()
    mt = {'webp': 'image/webp', 'png': 'image/png', 'jpg': 'image/jpeg', 'jpeg': 'image/jpeg', 'gif': 'image/gif', 'svg': 'image/svg+xml'}.get(ext, 'application/octet-stream')
    img_manifest.append(f'<item id="{iid}" href="images/{rel}" media-type="{mt}"/>')

opf = f'''<?xml version="1.0" encoding="utf-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="bookid" xml:lang="zh-CN">
<metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
<dc:identifier id="bookid">urn:uuid:easy-ai-study-v1</dc:identifier>
<dc:title>Easy AI Study — 给小白的图解 AI 全书</dc:title>
<dc:creator>axdlee</dc:creator>
<dc:language>zh-CN</dc:language>
<meta property="dcterms:modified">{meta['generatedAt']}</meta>
</metadata>
<manifest>
<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>
<item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>
<item id="css" href="style.css" media-type="text/css"/>
{''.join(img_manifest)}
{''.join(manifest)}
</manifest>
<spine toc="ncx">{''.join(spine)}</spine>
</package>'''

nav = f'''<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="zh-CN">
<head><meta charset="utf-8"/><title>目录</title></head>
<body><nav epub:type="toc" id="toc"><h1>目录</h1><ol>{''.join(nav_lis)}</ol></nav></body>
</html>'''

ncx_doc = '''<?xml version="1.0" encoding="utf-8"?>
<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1">
<head><meta name="dtb:uid" content="urn:uuid:easy-ai-study-v1"/></head>
<docTitle><text>Easy AI Study</text></docTitle>
<navMap>''' + ''.join(
    f'<navPoint id="np{k}" playOrder="{k+1}"><navLabel><text>{t}</text></navLabel><content src="text/{pid}.xhtml"/></navPoint>'
    for k, (pid, t) in enumerate(ncx)) + '</navMap></ncx>'

os.makedirs(os.path.dirname(OUT), exist_ok=True)
if os.path.exists(OUT):
    os.remove(OUT)
with zipfile.ZipFile(OUT, 'w') as z:
    z.writestr('mimetype', 'application/epub+zip', compress_type=zipfile.ZIP_STORED)
    z.writestr('META-INF/container.xml', '''<?xml version="1.0"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
<rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles>
</container>''')
    z.writestr('OEBPS/content.opf', opf)
    z.writestr('OEBPS/nav.xhtml', nav)
    z.writestr('OEBPS/toc.ncx', ncx_doc)
    z.writestr('OEBPS/style.css', CSS)
    for rel, disk in used_images.items():
        z.write(disk, f'OEBPS/images/{rel}')
    for k, (pid, t) in enumerate(ncx):
        raw = open(os.path.join(SRC, f"{pages[k]['file'].replace('.md', '')}.html"), encoding='utf-8').read()
        z.writestr(f'OEBPS/text/{pid}.xhtml', page_xhtml(t, clean_body(raw)))
size = os.path.getsize(OUT) / 1024 / 1024
print(f'EPUB 完成：{len(pages)} 页、{len(used_images)} 张图、{size:.1f} MB → {OUT}')
