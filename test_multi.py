#!/usr/bin/env python3
"""マルチ版のHTTPレベル検証: 参加・位置同期・リーダー権限・定員。"""
import json
import sys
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

print(f"\n{ok} passed, {fail} failed")
sys.exit(1 if fail else 0)
