"""Loopback development server. Never expose this trusted demo to the internet."""

import json
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Lock
from uuid import uuid4

ROOT = Path(__file__).resolve().parent
PUBLIC = ROOT / "public"
CLIPS = ROOT / "clips"
WRITE_LOCK = Lock()
FORMATS = {
    "video/mp4": (".mp4", 4, b"ftyp"),
    "video/webm": (".webm", 0, b"\x1aE\xdf\xa3"),
}


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(PUBLIC), **kwargs)

    def reply(self, payload):
        body = json.dumps(payload).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path == "/api/clips":
            return self.reply(
                [
                    "/media/" + f.name
                    for f in CLIPS.iterdir()
                    if f.suffix in {".mp4", ".webm"}
                ]
            )
        if self.path.startswith("/media/"):
            file = CLIPS / Path(self.path).name
            if file.suffix not in {".mp4", ".webm"} or not file.is_file():
                return self.send_error(404)
            self.directory = str(CLIPS)
            self.path = "/" + file.name
        return super().do_GET()

    def do_POST(self):
        if self.path != "/api/clips" or self.headers.get("X-Grass") != "1":
            return self.send_error(403)
        kind = self.headers.get_content_type()
        if kind not in FORMATS:
            return self.send_error(415)
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            return self.send_error(400)
        if not 16 <= length <= 20000000:
            return self.send_error(413)
        suffix, offset, signature = FORMATS[kind]
        data = self.rfile.read(length)
        if len(data) != length or not data.startswith(signature, offset):
            return self.send_error(415)
        with WRITE_LOCK:
            if len(list(CLIPS.iterdir())) >= 50:
                return self.send_error(507)
            path = CLIPS / (uuid4().hex + suffix)
            tmp = path.with_suffix(".tmp")
            tmp.write_bytes(data)
            tmp.replace(path)
        self.reply("/media/" + path.name)


if __name__ == "__main__":
    CLIPS.mkdir(exist_ok=True)
    ThreadingHTTPServer(("127.0.0.1", 8080), Handler).serve_forever()
