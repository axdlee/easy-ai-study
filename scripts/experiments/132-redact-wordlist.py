"""132 脱敏修复验证：接入业务词表 + 正则边界守卫实测。"""
import re

TICKET = """工单 #T-8849
客户：王慧敏，手机 13857261904，身份证 330106199203124429，
结算账户 6225 8801 3392 4456，工单登记邮箱 wanghm@juzhen-biotech.cn
问题描述：上周五采购的 LIMS 系统（部署在 10.20.8.31，走的是
核心机房 A 区网关）导入样本批次后界面报错 500，影响三楼质检线。
另：采购对接人张先生催得急，他手机 15988420731，直接打过去说
用的是李总给的特殊折扣码 JUZHEN-VIP2024，系统提示无效。
"""

PATTERNS = [
    (r"(?<!\d)\d{17}[\dXx](?!\d)", "[身份证号]", "18 位身份证"),
    (r"(?<!\d)\d{4} ?\d{4} ?\d{4} ?\d{4}(?!\d)", "[银行卡号]", "16-19 位卡号"),
    (r"(?<!\d)1[3-9]\d{9}(?!\d)", "[手机号]", "11 位手机号"),
    (r"sk-[A-Za-z0-9]{16,}", "[API密钥]", "sk- 开头密钥"),
    (r"\b\d{1,3}(\.\d{1,3}){3}\b", "[内网地址]", "IPv4"),
    (r"[\w.+-]+@[\w-]+\.[\w.]+", "[邮箱]", "邮箱地址"),
]

# 第二筛：业务词表（正则不认识、但很值钱的东西）
BUSINESS_TERMS = [
    (r"JUZHEN-[A-Za-z0-9]+", "[折扣码]"),
    (r"核心机房\s*[A-Z]?\s*区", "[机房位置]"),
    (r"夜莺计划", "[项目代号]"),
    (r"(?<=用的是)[\u4e00-\u9fa5]{1,3}(?=给的)", "[姓名]"),   # 「李总给的」
]

def redact(text):
    hits = []
    for pat, repl, label in PATTERNS:
        found = re.findall(pat, text)
        if found:
            hits.append(f"{label}×{len(found)}")
            text = re.sub(pat, repl, text)
    text = re.sub(r"客户：[\u4e00-\u9fa5]{2,3}", "客户：[姓名]", text)
    text = re.sub(r"(对接人)[\u4e00-\u9fa5]{1,3}(?=先生|女士|总)", r"\1[姓名]", text)
    # 第二筛：业务词表兜底
    for pat, repl in BUSINESS_TERMS:
        if re.search(pat, text):
            hits.append(f"{repl}×{len(re.findall(pat, text))}")
            text = re.sub(pat, repl, text)
    return text, hits

masked, hits = redact(TICKET)
print("== 脱敏命中：", "、".join(hits))
print()
print("== 脱敏后（真正发给模型的版本）：")
print(masked.strip())
print()
print("===== 断言 =====")
for must_gone in ["JUZHEN", "核心机房", "李总", "王慧敏", "张先生", "13857261904",
                  "330106199203124429", "10.20.8.31", "wanghm@"]:
    ok = must_gone not in masked
    print(f"  {'✓' if ok else '✗ 泄漏'}  {must_gone}: {'已摘除' if ok else '仍在输出里'}")

print("\n===== 正则边界守卫实测 =====")
ID = "330106199203124429"
PHONE = "13857261904"
NO_GUARD = r"1[3-9]\d{9}"
GUARD = r"(?<!\d)1[3-9]\d{9}(?!\d)"
print(f"  无边界 {NO_GUARD} 匹配身份证 → {re.findall(NO_GUARD, ID)}  ← 咬出中段")
print(f"  带边界 {GUARD} 匹配身份证 → {re.findall(GUARD, ID)}")
print(f"  带边界 {GUARD} 匹配真手机号 → {re.findall(GUARD, PHONE)}  ← 真号仍抓得到")
