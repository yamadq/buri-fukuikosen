#!/usr/bin/env python3
"""マルチ版のHTTPレベル検証: 参加・位置同期・リーダー権限・定員・固定スロット・切断。

切断の確認はサーバーの PLAYER_TIMEOUT 秒待つ。短くするには
PLAYER_TIMEOUT=2 python3 server.py と PLAYER_TIMEOUT=2 python3 test_multi.py ... のように
両方に同じ値を渡す。
"""
import json
import os
import sys
import time
import urllib.request
import urllib.error

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8780"
ok = fail = 0


def check(name, cond):
    global ok, fail
    print(("PASS " if cond else "FAIL ") + name)
    ok, fail = ok + bool(cond), fail + (not cond)


def req(method, path, body=None):
    r = urllib.request.Request(
        BASE + path, method=method,
        data=json.dumps(body).encode() if body is not None else None,
        headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(r, timeout=10) as res:
            return res.status, res.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode("utf-8", "replace")


def post(path, body):
    s, t = req("POST", path, body)
    return s, json.loads(t) if t else {}


s, t = req("GET", "/")
check("ゲームが読み込める", s == 200 and "リアル" in t and "js/multi.js" in t)
s, t = req("GET", "/js/multi.js")
check("multi.js配信", s == 200 and "MP" in t)
s, t = req("GET", "/js/entry.js")
check("entry.js配信", s == 200 and "Entry" in t)
s, t = req("GET", "/api/health")
check("health", s == 200 and json.loads(t)["ok"])

s, a = post("/api/join", {"name": "リーダー"})
check("部屋作成+リーダー", s == 200 and a["isLeader"] and a["room"])
room = a["room"]
s, b = post("/api/join", {"room": room, "name": "フォロワー"})
check("2人目参加・非リーダー", s == 200 and not b["isLeader"])
s, _ = post("/api/join", {"room": "ZZZZ", "name": "x"})
check("存在しない部屋は404", s == 404)

# 位置同期
post("/api/state", {"room": room, "playerId": a["playerId"],
                    "state": {"name": "リーダー", "phase": "town", "x": 10, "z": 20}, "since": 0})
s, snap = post("/api/state", {"room": room, "playerId": b["playerId"],
                              "state": {"name": "フォロワー", "phase": "town", "x": 12, "z": 22}, "since": 0})
lead = [p for p in snap["players"] if p["id"] == a["playerId"]][0]
check("位置同期", lead["state"]["x"] == 10 and lead["state"]["z"] == 20)
check("参加者2人", len(snap["players"]) == 2)

# リーダー権限: ルート決めはリーダーだけ
s, _ = post("/api/event", {"room": room, "playerId": b["playerId"],
                           "type": "route", "data": {"path": [[2, 3], [2, 2]]}})
check("非リーダーのrouteは403", s == 403)
s, _ = post("/api/event", {"room": room, "playerId": b["playerId"],
                           "type": "mapGo", "data": {"path": [[2, 3]]}})
check("非リーダーのmapGoは403", s == 403)
s, ev = post("/api/event", {"room": room, "playerId": a["playerId"],
                            "type": "route", "data": {"path": [[2, 3], [2, 2], [3, 2]]}})
check("リーダーのrouteは成功", s == 200 and ev["ok"])
s, snap = post("/api/state", {"room": room, "playerId": b["playerId"],
                              "state": {}, "since": 0})
check("routeイベントが届く", any(e["type"] == "route" for e in snap["events"]))
check("shared.routePath", snap["shared"].get("routePath") == [[2, 3], [2, 2], [3, 2]])

# 定員4人
post("/api/join", {"room": room, "name": "3人目"})
post("/api/join", {"room": room, "name": "4人目"})
s, _ = post("/api/join", {"room": room, "name": "5人目"})
check("5人目は409", s == 409)

# リーダー退出で引き継ぎ
post("/api/leave", {"room": room, "playerId": a["playerId"]})
s, snap = post("/api/state", {"room": room, "playerId": b["playerId"],
                              "state": {}, "since": 0})
check("リーダー引き継ぎ", snap["leader"] == b["playerId"])
s, _ = post("/api/event", {"room": room, "playerId": b["playerId"],
                           "type": "mapGo", "data": {"path": [[2, 3]]}})
check("引き継ぎ後は進行可", s == 200)

# ---------- 固定スロット (1P〜4P) ----------
def names(snap):
    return [p["name"] if p else None for p in snap["slots"]]


s, A = post("/api/join", {"name": "A"})
room = A["room"]
s, B = post("/api/join", {"room": room, "name": "B"})
s, C = post("/api/join", {"room": room, "name": "C"})
s, D = post("/api/join", {"room": room, "name": "D"})
check("参加順に1P〜4P", [A["slot"], B["slot"], C["slot"], D["slot"]] == [0, 1, 2, 3])
s, snap = post("/api/state", {"room": room, "playerId": A["playerId"], "state": {}, "since": 0})
check("スロットは4枠", len(snap["slots"]) == 4)
check("全員そろう", names(snap) == ["A", "B", "C", "D"])
s, E = post("/api/join", {"room": room, "name": "E"})
check("5人目は参加できない", s == 409)

# 2P(B) が退出しても 3P・4P は動かない
post("/api/leave", {"room": room, "playerId": B["playerId"]})
s, snap = post("/api/state", {"room": room, "playerId": C["playerId"], "state": {}, "since": 0})
check("2P退出で2Pだけ空席", names(snap) == ["A", None, "C", "D"])
check("3Pは3Pのまま", snap["slots"][2]["id"] == C["playerId"] and snap["slots"][2]["slot"] == 2)
check("4Pは4Pのまま", snap["slots"][3]["id"] == D["playerId"] and snap["slots"][3]["slot"] == 3)

# 空席に新しい人が入る
s, F = post("/api/join", {"room": room, "name": "F"})
check("新しい人は空いた2Pへ", s == 200 and F["slot"] == 1)
s, snap = post("/api/state", {"room": room, "playerId": A["playerId"], "state": {}, "since": 0})
check("A,F,C,D の並び", names(snap) == ["A", "F", "C", "D"])

# 1P が抜けても他は動かず、リーダーは次の古い人へ
post("/api/leave", {"room": room, "playerId": A["playerId"]})
s, snap = post("/api/state", {"room": room, "playerId": C["playerId"], "state": {}, "since": 0})
check("1P退出で1Pだけ空席", names(snap) == [None, "F", "C", "D"])
check("リーダーは最古参のCへ", snap["leader"] == C["playerId"])
s, G = post("/api/join", {"room": room, "name": "G"})
check("次の人は一番小さい空き(1P)へ", G["slot"] == 0)

# 通信切断: 一定時間通信がない人は退出扱い。他の人の番号はそのまま
timeout = float(os.environ.get("PLAYER_TIMEOUT", "60"))
if timeout <= 5:
    end = time.time() + timeout + 1.5
    while time.time() < end:  # D 以外は通信を続ける
        for pl in (G, F, C):
            post("/api/state", {"room": room, "playerId": pl["playerId"], "state": {}, "since": 0})
        time.sleep(0.3)
    s, snap = post("/api/state", {"room": room, "playerId": C["playerId"], "state": {}, "since": 0})
    check("切断した4Pは空席に", names(snap) == ["G", "F", "C", None])
    s, _ = post("/api/state", {"room": room, "playerId": D["playerId"], "state": {}, "since": 0})
    check("切断した人の通信は404", s == 404)
    s, D2 = post("/api/join", {"room": room, "name": "D", "slot": 3})
    check("再接続で同じ4Pに戻れる", D2["slot"] == 3)
else:
    print("SKIP 切断テスト (PLAYER_TIMEOUT=2 で実行すると確認します)")

print(f"\n{ok} passed, {fail} failed")
sys.exit(1 if fail else 0)
