"""133 确认门修复验证 —— 证明旧版可被绕过，新版 approve 前必挂起。"""
import json

# ============ 旧版（页面现状）：pending 一旦设置，第 2 次直接执行 ============
GUARD_OLD = {"query_orders": {"confirm": False}, "refund_money": {"confirm": True}}
pending_old = None
calls_old = []
def run_tool_old(name, args):
    global pending_old
    if name not in GUARD_OLD:
        return f"[护栏·白名单] 工具 {name} 未授权，拒绝执行"
    if len(calls_old) >= 4:
        return "[护栏·预算] 拒绝执行"
    calls_old.append(name)
    if GUARD_OLD[name]["confirm"] and pending_old is None:
        pending_old = (name, args)
        return f"[确认门] {name}{args} 已挂起，等待人工确认"
    return f"订单 {args['order_id']} 已退款 ¥{args['amount']}（演示环境，未真退）"

print("===== 旧版（页面现状）=====")
print("第1次 refund_money:", run_tool_old("refund_money", {"order_id": 1001, "amount": 200}))
print("第2次 refund_money:", run_tool_old("refund_money", {"order_id": 1001, "amount": 9999}))
print("→ 旧版缺陷：没有任何 approve 入口，第 2 次直接落到底执行。\n")

# ============ 新版：approved 令牌 + approve()/reject() ============
GUARD = {"query_orders": {"confirm": False}, "send_email": {"confirm": False},
         "refund_money": {"confirm": True}}
BUDGET = 4
pending = None
calls = []
def query_orders(customer):
    return [{"order": 1001, "item": "样本盒", "status": "已发货", "amount": 200}]
def refund_money(order_id, amount):
    return f"订单 {order_id} 已退款 ¥{amount}（演示环境，未真退）"

def run_tool(name, args):
    global pending
    if name not in GUARD:
        return f"[护栏·白名单] 工具 {name} 未授权，拒绝执行"
    if len(calls) >= BUDGET:
        return f"[护栏·预算] 本轮工具调用已达上限 {BUDGET} 次，拒绝执行"
    calls.append(name)
    if GUARD[name]["confirm"]:
        # 关键：批准的是「屏幕上这一笔」，参数必须完全一致
        if pending is None:
            pending = (name, json.dumps(args, sort_keys=True))
            return (f"[确认门] {name}{args} 属高危操作，已生成执行计划并挂起，"
                    f"等待人工确认（调 approve() 才执行）")
        return (f"[确认门] {name} 仍有挂起计划未处理，"
                f"请先 approve() 或 reject() 再发起新操作")
    return globals()[name](**args)

def approve():
    """主管点头：只放行当前挂起的这一笔。"""
    global pending
    if pending is None:
        return "[确认门] 当前没有挂起的计划"
    name, args_json = pending
    pending = None
    return "[执行] " + globals()[name](**json.loads(args_json))

def reject():
    """主管否决：作废挂起的计划，什么都不执行。"""
    global pending
    if pending is None:
        return "[确认门] 当前没有挂起的计划"
    pending = None
    return "[确认门] 计划已作废，未执行任何操作"

print("===== 新版 =====")
print("1) 发起退款      :", run_tool("refund_money", {"order_id": 1001, "amount": 200}))
print("2) 未批准再发起  :", run_tool("refund_money", {"order_id": 1001, "amount": 9999}))
print("   → 仍挂起，9999 未执行 ✓")
print("3) 主管 approve():", approve())
print("4) 再发起新退款  :", run_tool("refund_money", {"order_id": 1002, "amount": 5000}))
print("5) 主管 reject() :", reject())
print("6) 拒绝后再发起  :", run_tool("refund_money", {"order_id": 1002, "amount": 5000}))
print("7) 批准这一笔    :", approve())
print("\n→ 新版行为：未 approve 前一律挂起；approve 只放行当前这一笔。")
