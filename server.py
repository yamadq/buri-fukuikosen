#!/usr/bin/env python3
"""リアル災ハザ マルチ版サーバー (Python標準ライブラリのみ)

ゲームファイルの配信と、1〜4人ルームの状態・イベント同期を行う。
進行イベント (start / doing / route / mapGo など) はリーダーだけが送れる。
"""
import base64
import json
import mimetypes
import os
import random
import string
import threading
import time
import uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

ROOT = os.path.dirname(os.path.abspath(__file__))
PORT = int(os.environ.get("PORT", "8780"))
MAX_PLAYERS = 4
PLAYER_TIMEOUT = 30  # 秒。これ以上通信がないプレイヤーは退出扱い
ROOM_TIMEOUT = 3600

# リーダーだけが送れる進行イベント
LEADER_EVENTS = {
    "start", "doing", "quake", "scramble", "leaveWrong", "toMap",
    "route", "mapGo", "arrive", "townDead", "townTimeout", "toShelter",
    "shelterDone", "finish", "overSync", "cardChoice",
}
# 誰でも送れるイベント
OPEN_EVENTS = {"ready", "chat"}

rooms = {}
lock = threading.Lock()


def now():
    return time.time()


def clean_room(room):
    t = now()
    room["players"] = {
        pid: p for pid, p in room["players"].items()
        if t - p["seen"] < PLAYER_TIMEOUT
    }
    if room["players"] and room["leader"] not in room["players"]:
        # リーダーがいなくなったら一番古い参加者が引き継ぐ
        room["leader"] = min(room["players"].values(), key=lambda p: p["joined"])["id"]


def snapshot(room, since=0):
    return {
        "room": room["code"],
        "leader": room["leader"],
        "players": [
            {
                "id": p["id"], "name": p["name"], "color": p["color"],
                "state": p["state"],
            }
            for p in sorted(room["players"].values(), key=lambda p: p["joined"])
        ],
        "shared": room["shared"],
        "events": [e for e in room["events"] if e["seq"] > since],
        "seq": room["seq"],
    }


def new_code():
    while True:
        code = "".join(random.choices(string.ascii_uppercase + string.digits, k=4))
        if code not in rooms:
            return code


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, *args):
        pass

    def send_json(self, obj, status=200):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def read_json(self):
        n = int(self.headers.get("Content-Length") or 0)
        if n <= 0 or n > 65536:
            return {}
        try:
            return json.loads(self.rfile.read(n).decode("utf-8"))
        except Exception:
            return {}

    def do_GET(self):
        path = urlparse(self.path).path
        if path == "/api/health":
            with lock:
                return self.send_json({"ok": True, "rooms": len(rooms)})
        if path == "/":
            path = "/index.html"
        # 静的ファイル配信 (ROOT の外は出さない)
        full = os.path.normpath(os.path.join(ROOT, path.lstrip("/")))
        if not full.startswith(ROOT):
            return self.send_json({"error": "not found"}, 404)
        if os.path.isfile(full):
            with open(full, "rb") as f:
                body = f.read()
        elif os.path.isfile(full + ".b64"):
            # 画像をテキストで保管する配布形態にも対応する
            with open(full + ".b64", "rb") as f:
                body = base64.b64decode(f.read())
        else:
            return self.send_json({"error": "not found"}, 404)
        ctype = mimetypes.guess_type(full)[0] or "application/octet-stream"
        if ctype.startswith("text/") or ctype in ("application/javascript",):
            ctype += "; charset=utf-8"
        self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        if full.endswith((".html", ".js", ".css")):
            self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        path = urlparse(self.path).path
        data = self.read_json()
        with lock:
            # 古い部屋の掃除
            t = now()
            for code in list(rooms):
                clean_room(rooms[code])
                if not rooms[code]["players"] and t - rooms[code]["created"] > 60:
                    del rooms[code]
                elif t - rooms[code]["created"] > ROOM_TIMEOUT and not rooms[code]["players"]:
                    del rooms[code]

            if path == "/api/join":
                name = str(data.get("name") or "プレイヤー")[:10]
                code = str(data.get("room") or "").strip().upper()[:8]
                if code:
                    room = rooms.get(code)
                    if room is None:
                        return self.send_json({"error": "部屋が見つかりません"}, 404)
                    if len(room["players"]) >= MAX_PLAYERS:
                        return self.send_json({"error": "部屋がいっぱいです (最大4人)"}, 409)
                else:
                    code = new_code()
                    room = {
                        "code": code, "players": {}, "leader": None,
                        "events": [], "seq": 0, "shared": {}, "created": t,
                    }
                    rooms[code] = room
                pid = uuid.uuid4().hex[:12]
                color = len(room["players"]) % MAX_PLAYERS
                room["players"][pid] = {
                    "id": pid, "name": name, "color": color,
                    "joined": t, "seen": t, "state": {},
                }
                if not room["leader"]:
                    room["leader"] = pid
                snap = snapshot(room)
                snap["playerId"] = pid
                snap["isLeader"] = room["leader"] == pid
                return self.send_json(snap)

            room = rooms.get(str(data.get("room") or "").strip().upper())
            if room is None:
                return self.send_json({"error": "部屋が見つかりません"}, 404)
            pid = data.get("playerId")
            player = room["players"].get(pid)
            if player is None:
                return self.send_json({"error": "プレイヤーが見つかりません"}, 404)
            player["seen"] = t

            if path == "/api/state":
                st = data.get("state") or {}
                if isinstance(st, dict) and len(json.dumps(st)) < 8192:
                    player["state"] = st
                    if st.get("name"):
                        player["name"] = str(st["name"])[:10]
                return self.send_json(snapshot(room, int(data.get("since") or 0)))

            if path == "/api/event":
                etype = str(data.get("type") or "")
                if etype in LEADER_EVENTS and room["leader"] != pid:
                    return self.send_json(
                        {"error": "進行操作はリーダーだけができます"}, 403)
                if etype not in LEADER_EVENTS and etype not in OPEN_EVENTS:
                    return self.send_json({"error": "不明なイベントです"}, 400)
                room["seq"] += 1
                ev = {
                    "seq": room["seq"], "type": etype,
                    "from": pid, "data": data.get("data") or {},
                }
                room["events"].append(ev)
                room["events"] = room["events"][-200:]
                if etype == "route":
                    room["shared"]["routePath"] = (data.get("data") or {}).get("path")
                if etype == "start":
                    room["shared"]["started"] = True
                return self.send_json({"ok": True, "seq": room["seq"]})

            if path == "/api/leave":
                room["players"].pop(pid, None)
                clean_room(room)
                return self.send_json({"ok": True})

            return self.send_json({"error": "not found"}, 404)


if __name__ == "__main__":
    server = ThreadingHTTPServer(("0.0.0.0", PORT), Handler)
    print(f"real-sai-haza multi server on :{PORT}", flush=True)
    server.serve_forever()
