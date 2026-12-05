"""141 分数复算：实测 8 条记忆的余弦分，核对页面榜单与 Quiz4 说法。"""
import json, math, os, urllib.request

BASE = os.getenv("OLLAMA_EMBED_URL", "http://localhost:11434/api")
MEMORIES = [
    {"id": 1, "time": "2024-11-02", "text": "用户对芒果过敏"},
    {"id": 2, "time": "2024-11-15", "text": "用户家里有一个 3 岁的女儿"},
    {"id": 3, "time": "2024-12-01", "text": "用户住在杭州，公司在家附近"},
    {"id": 4, "time": "2024-12-20", "text": "用户喜欢徒步，周末常去西湖群山"},
    {"id": 5, "time": "2025-01-10", "text": "用户的预算敏感，喜欢比价"},
    {"id": 6, "time": "2025-02-14", "text": "用户上周买过一箱脐橙，评价不错"},
    {"id": 7, "time": "2025-03-05", "text": "用户不吃辣，肠胃不太好"},
    {"id": 8, "time": "2025-04-01", "text": "用户的美团会员快到期了"},
]
def embed(text):
    req = urllib.request.Request(f"{BASE}/embeddings",
        data=json.dumps({"model": os.getenv("BOOK_EMBED_MODEL", "nomic-embed-text"), "prompt": text}).encode(),
        headers={"Content-Type": "application/json"})
    return json.load(urllib.request.urlopen(req))["embedding"]
def cos(a, b):
    dot = sum(x*y for x, y in zip(a, b))
    na = math.sqrt(sum(x*x for x in a)); nb = math.sqrt(sum(x*x for x in b))
    return dot/(na*nb) if na and nb else 0.0

MEM_EMB = [(m, embed(m["text"])) for m in MEMORIES]
EXPANSIONS = {"娃": ["女儿", "孩子"], "玩": ["常去", "徒步"]}
def kw_hit(query, text):
    for w, alts in EXPANSIONS.items():
        if w in query and any(a in text for a in [w] + alts):
            return True
    return False

def show(query, k=3, bonus=None):
    qe = embed(query)
    rows = []
    for m, e in MEM_EMB:
        s = cos(qe, e)
        hit = kw_hit(query, m["text"])
        if bonus is not None and hit:
            s += bonus
        rows.append((m["text"], round(cos(qe, e), 3), hit, round(s, 3)))
    rows.sort(key=lambda r: r[3], reverse=True)
    print(f"\nQ: {query}" + (f"   (混合, bonus={bonus})" if bonus else "   (纯向量)"))
    for i, (t, raw, hit, fin) in enumerate(rows[:k], 1):
        mark = " ←kw" if hit else ""
        print(f"  {i}. 原始{raw}  最终{fin}{mark}  {t}")
    return rows

show("晚饭吃什么好？")
show("周末带娃去哪玩？")
show("送长辈什么礼物合适？")
rows = show("周末带娃去哪玩？", bonus=0.25)

print("\n===== 核对页面 Quiz4 的说法 =====")
raw_by = {t: raw for t, raw, _, _ in rows}
fin_by = {t: fin for t, _, _, fin in rows}
for t in ["用户喜欢徒步，周末常去西湖群山", "用户家里有一个 3 岁的女儿", "用户对芒果过敏"]:
    print(f"  {t}: 原始={raw_by[t]}  加分后={fin_by[t]}")

print("\n===== 全部分数的实际区间 =====")
allraw = sorted({raw for _, raw, _, _ in rows})
print(f"  带娃提问 8 条原始分区间: {min(allraw)} ~ {max(allraw)}")
print(f"  页面写「全部挤在 0.6～0.84」→ 实际最小 {min(allraw)}")
