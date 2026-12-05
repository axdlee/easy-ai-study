"""013 三处疑点实测：429 归因过满 / model 子串误判 / insufficient_quota 排序理由。"""
RULES = [
    ("insufficient_quota", "余额不足", ["充值"]),
    ("401", "身份不对", ["查 .env"]),
    ("429", "太挤了", ["等 30 秒"]),
    ("timeout", "超时", ["重试"]),
    ("connection", "连不上", ["查网络"]),
    ("modulenotfound", "缺库", ["pip install 引号里那个包名"]),
    ("model", "模型名不对", ["抄文档"]),
]
def translate(t):
    t = t.lower()
    for k, d, a in RULES:
        if k in t:
            return k, d
    return None, "陌生报错"

print("=== 1 页面声称的排序理由：quota 样本里含 401？ ===")
S = "Error code: 400 - insufficient_quota: You have exceeded your quota"
print("  含 '401' ?", "401" in S.lower())
print("  含 '400' ?", "400" in S.lower(), "（400 根本不是 RULES 里的规则）")
print("  含 '429' ?", "429" in S.lower())
print()

print("=== 2 真实情况：很多服务商把欠费也报成 429 ===")
S2 = ("Error code: 429 - {'error': {'message': 'You exceeded your current quota, "
      "please check your plan and billing details.', 'type': 'insufficient_quota'}}")
print("  样本:", S2[:70], "...")
print("  命中规则:", translate(S2))
print()

print("=== 3 model 子串误判实测 ===")
for s in [
    "openai.RateLimitError: Rate limit reached for model gpt-5o-mini on tokens per min (TPM)",
    "openai.RateLimitError: Rate limit reached for gpt-5o-mini in organization org-x on requests per min (RPM)",
    "TypeError: __init__() got an unexpected keyword argument 'model'",
    "Error code: 404 - The model 'gpt-5o-mini' does not exist",
]:
    print(f"  {str(translate(s)[0]):<20} <- {s[:78]}")
print()

print("=== 4 dotenv 包名 ===")
print("  报错原文: ModuleNotFoundError: No module named 'dotenv'")
print("  页面给的行动: pip install 报错引号里那个包名 -> pip install dotenv")
print("  实际要装的   : pip install python-dotenv")
