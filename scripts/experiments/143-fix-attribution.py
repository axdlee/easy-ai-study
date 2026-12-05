"""143 修复归属拆解：三组对照，把 FIXED 的功劳分给「新记录 / 状态标记 / 择新规则」。"""
import os
from openai import OpenAI

KEY = os.environ["OPENAI_API_KEY"]
C = OpenAI(api_key=KEY, base_url=os.getenv("OPENAI_BASE_URL"))
Q = "这周末帮我安排一个半天的城市漫游，越近越好"

CASES = [
    ("A 只有旧项 + [已过期] 标记（无新项、无规则）",
     "用户记忆：\n- (2024-03-10) [已过期] 用户住在北京，海淀区\n请结合记忆回答。"),
    ("B 只有新项（无旧项、无标记、无规则）",
     "用户记忆：\n- (2026-11-28) 用户上个月搬到了上海，现在住浦东\n请结合记忆回答。"),
    ("C 旧项+新项 + 择新规则（无状态标记）",
     "用户记忆（冲突时只信最新）：\n"
     "- (2024-03-10) 用户住在北京，海淀区\n"
     "- (2026-11-28) 用户上个月搬到了上海，现在住浦东\n请结合记忆回答。"),
    ("D 本页原 FIXED：三样全上",
     "用户记忆（按置信度排序，冲突时只信最新）：\n"
     "- (2024-03-10) [已过期] 用户住在北京，海淀区\n"
     "- (2026-11-28) [当前有效] 用户上个月搬到了上海，现在住浦东\n请结合记忆回答。"),
]

for name, sys in CASES:
    a = C.chat.completions.create(
        model=os.getenv("BOOK_MODEL", "gpt-4o-mini"), temperature=0.3,
        messages=[{"role": "system", "content": sys},
                  {"role": "user",   "content": Q}]
    ).choices[0].message.content.strip()
    print(f"═══ {name} ═══")
    print(a[:230])
    print()
