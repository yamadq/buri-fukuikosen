#!/usr/bin/env python3
"""リアル災ハザ サーバー (Python標準ライブラリのみ)

ゲームファイルの配信だけを行う。
"""
import base64
import mimetypes
import os
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

ROOT = os.path.dirname(os.path.abspath(__file__))
PORT = int(os.environ.get("PORT", "8780"))


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, *args):
        pass

    def do_GET(self):
        path = urlparse(self.path).path
        if path == "/":
            path = "/index.html"
        # 静的ファイル配信 (ROOT の外は出さない)
        full = os.path.normpath(os.path.join(ROOT, path.lstrip("/")))
        if not full.startswith(ROOT):
            return self.send_error(404)
        if os.path.isfile(full):
            with open(full, "rb") as f:
                body = f.read()
        elif os.path.isfile(full + ".b64"):
            # 画像をテキストで保管する配布形態にも対応する
            with open(full + ".b64", "rb") as f:
                body = base64.b64decode(f.read())
        else:
            return self.send_error(404)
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


if __name__ == "__main__":
    server = ThreadingHTTPServer(("0.0.0.0", PORT), Handler)
    print(f"real-sai-haza server on :{PORT}", flush=True)
    server.serve_forever()
