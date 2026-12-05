"""158 检测器修复验证：AST 版能跑，grep -P 在 macOS 跑不通。"""
import ast, sys, textwrap

# ---- 1. 复现页面那句「返回空配置」的说法 ----
import configparser
def load_config(path):
    try:
        config = configparser.ConfigParser()
        with open(path, encoding="utf-8") as f:
            config.read_file(f)
        return config
    except:
        pass

r = load_config("不存在的文件.ini")
print(f"load_config('不存在的文件.ini') → {r!r}   （是 None，不是「空配置」）")

# ---- 2. AST 检测器 ----
def find_slop(src: str):
    """返回 (裸 except 的行号, 吞异常的 (行号, 被吞的异常名))。"""
    tree = ast.parse(src)
    bare, swallowed = [], []
    for node in ast.walk(tree):
        if not isinstance(node, ast.ExceptHandler):
            continue
        if node.type is None:
            bare.append(node.lineno)
        body = [n for n in node.body if not isinstance(n, ast.Expr)
                or not isinstance(n.value, ast.Constant)]
        if body and all(isinstance(n, (ast.Pass, ast.Continue)) for n in body):
            name = ast.unparse(node.type) if node.type else "所有异常"
            swallowed.append((node.lineno, name))
    return bare, swallowed

SAMPLES = {
    "A 裸 except + 吞": textwrap.dedent('''
        def load_config(path):
            try:
                return open(path).read()
            except:
                pass
    '''),
    "B 只吞特定异常": textwrap.dedent('''
        def load_config(path):
            try:
                return open(path).read()
            except FileNotFoundError:
                pass
    '''),
    "C 规范处理": textwrap.dedent('''
        import logging
        def load_config(path):
            try:
                return open(path).read()
            except FileNotFoundError:
                logging.warning("配置不存在，用默认值: %s", path)
                return {}
    '''),
}

print("\n===== AST 检测器结果 =====")
for k, v in SAMPLES.items():
    bare, sw = find_slop(v)
    verdict = "命中" if (bare or sw) else "干净"
    print(f"  {k}: {verdict}  裸except={bare}  吞异常={sw}")

# ---- 3. grep -P 在 macOS 不可用 ----
import subprocess
print("\n===== 页面原第二条 grep 在本机 =====")
p = subprocess.run(["/usr/bin/grep", "-P", "x", "/dev/null"],
                   capture_output=True, text=True)
print(f"  exit={p.returncode}  stderr={p.stderr.strip()}")
