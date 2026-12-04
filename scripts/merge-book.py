# 合并 book-dist/pdf/*.pdf 为整本书，并按章节打书签。
# 文件命名：0000-cover.pdf（封面）、0001-toc.pdf（目录）、0000.pdf..（正文，seq 与 meta.json 对齐）
# 输出：exports/easy-ai-study-v1.0.pdf
import json
import os
import re
from pypdf import PdfReader, PdfWriter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'book-dist', 'pdf')
VERSION = os.environ.get('BOOK_VERSION', 'v1.0')
OUT = os.path.join(ROOT, 'exports', f'easy-ai-study-{VERSION}.pdf')
meta = json.load(open(os.path.join(ROOT, 'book-dist', 'meta.json')))

cover = os.path.join(SRC, '0000-cover.pdf')
toc = os.path.join(SRC, '0001-toc.pdf')
pages = sorted(f for f in os.listdir(SRC) if re.fullmatch(r'\d{4}\.pdf', f))

writer = PdfWriter()
page_index = 0
chapter_starts = []  # (页序，章节目录名)
seen_dirs = set()

def add(path):
    global page_index
    reader = PdfReader(path)
    for pg in reader.pages:
        writer.add_page(pg)
    page_index += len(reader.pages)

if os.path.exists(cover):
    add(cover)
if os.path.exists(toc):
    add(toc)

for name in pages:
    entry = next((p for p in meta['pages'] if str(p['seq']) == name[:-4]), None)
    if entry and entry['dir'] not in seen_dirs:
        seen_dirs.add(entry['dir'])
        chapter_starts.append((page_index, entry['dir']))
    add(os.path.join(SRC, name))

writer.add_outline_item('封面', 0)
writer.add_outline_item('目录', 1)
for idx, d in chapter_starts:
    writer.add_outline_item(d, idx)

writer.add_metadata({
    '/Title': 'Easy AI Study — 给小白的图解 AI 全书',
    '/Author': 'axdlee',
    '/Subject': '从零开始的图解 AI 学习手册',
    '/Creator': 'easy-ai-study book pipeline',
})
os.makedirs(os.path.dirname(OUT), exist_ok=True)
with open(OUT, 'wb') as f:
    writer.write(f)
print(f'合并 {page_index} 页 → {OUT}')
print(f'章节书签 {len(chapter_starts)} 个')
