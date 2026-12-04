# 合并 book-dist/pdf/*.pdf 为整本书，并按章节打书签。
# 输入：book-dist/pdf/（0000 封面、0001 目录、0002.. 正文）、book-dist/meta.json
# 输出：exports/easy-ai-study-v1.0.pdf
import json
import os
from pypdf import PdfReader, PdfWriter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'book-dist', 'pdf')
OUT = os.path.join(ROOT, 'exports', 'easy-ai-study-v1.0.pdf')
meta = json.load(open(os.path.join(ROOT, 'book-dist', 'meta.json')))

writer = PdfWriter()
page_index = 0
chapter_starts = []  # (页序，章节目录名)
seen_dirs = set()
for name in sorted(os.listdir(SRC)):
    if not name.endswith('.pdf'):
        continue
    reader = PdfReader(os.path.join(SRC, name))
    for pg in reader.pages:
        writer.add_page(pg)
    if name.startswith('0002'):
        pass  # 正文从 0002 起；下面按 seq 对齐章节
    # 找该文件对应的 meta 页，确定章节起点
    seq = name[:-4]
    entry = next((p for p in meta['pages'] if str(p['seq']) == seq), None)
    if entry and entry['dir'] not in seen_dirs:
        seen_dirs.add(entry['dir'])
        chapter_starts.append((page_index, entry['dir']))
    page_index += len(reader.pages)

# 顶层书签：封面 / 目录 / 各章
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
print(f'章节书签 {len(chapter_starts)} 个：', [d for _, d in chapter_starts])
