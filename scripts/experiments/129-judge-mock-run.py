"""用假 client 跑 129 骨架，验证变量/循环/一致率逻辑，不花钱。"""
import json, sys, types

class FakeResp:
    def __init__(self, txt): self.choices = [types.SimpleNamespace(message=types.SimpleNamespace(content=txt))]

class FakeCompletions:
    def __init__(self, tag): self.tag = tag
    def create(self, model=None, temperature=None, messages=None):
        sp = next((m["content"] for m in messages if m["role"]=="system"), "")
        up = next((m["content"] for m in messages if m["role"]=="user"), "")
        if "winner" in sp:                      # pairwise
            if "客服在线" in up:
                return FakeResp(json.dumps({"winner":"tie","reason":"分不出"}))
            # 正序（A=云上）判 A；换序（A=本地）判 B  → 交叉一致
            return FakeResp(json.dumps({"winner":"A" if "云上" in up.split("[回答A]")[1].split("[回答B]")[0] else "B","reason":"x"}))
        if "score" in sp:                       # pointwise
            return FakeResp(json.dumps({"score": 1 if "参考要点" in sp else 5, "reason":"r"}))
        return FakeResp("云上" if self.tag=="cloud" else "本地")   # gen

class FakeClient:
    def __init__(self, tag): self.chat = types.SimpleNamespace(completions=FakeCompletions(tag))

def fake_openai(**kw):
    return FakeClient("local" if "11434" in str(kw.get("base_url","")) else "cloud")

# 页面里的 judge 骨架就是权威副本：从 docs/12-做产品/129-*.md 的 ```python 块现场抽取，
# 所以这里不硬编码路径，也不需要仓库里另存一份副本。
import pathlib
_page = next(pathlib.Path("docs/12-做产品").glob("129-*.md")).read_text().splitlines()
_s = next(i for i, l in enumerate(_page) if l.strip() == "```python")
_e = next(i for i, l in enumerate(_page) if l.strip() == "```" and i > _s)
src = "\n".join(_page[_s + 1:_e])
src = src.replace("from openai import OpenAI", "from mock_run import fake_openai as OpenAI")
g = {"__name__":"__main__", "fake_openai": fake_openai}
sys.modules["mock_run"] = types.ModuleType("mock_run"); sys.modules["mock_run"].fake_openai = fake_openai
exec(compile(src, "129_judge_mock", "exec"), g)
