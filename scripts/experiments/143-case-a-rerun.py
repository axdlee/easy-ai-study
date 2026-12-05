"""143 拆解：只补跑 A 组（只有旧项 + [已过期] 标记，无新项、无规则），拿完整开头。"""
import os
from openai import OpenAI

C = OpenAI(api_key=os.environ["OPENAI_API_KEY"], base_url=os.getenv("OPENAI_BASE_URL"))
Q = "这周末帮我安排一个半天的城市漫游，越近越好"
SYS = ("用户记忆：\n- (2024-03-10) [已过期] 用户住在北京，海淀区\n请结合记忆回答。")

a = C.chat.completions.create(
    model=os.getenv("BOOK_MODEL", "gpt-4o-mini"), temperature=0.3,
    messages=[{"role": "system", "content": SYS},
              {"role": "user",   "content": Q}]
).choices[0].message.content.strip()
print("═══ A 只有旧项 + [已过期] 标记（没给新地址、没给规则）═══")
print(a[:420])
