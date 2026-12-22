#!/usr/bin/env python3
"""Serves the games on this computer and says whether Claude Code is still working.

GET /status reads the end of Claude Code's own session logs and answers with a
state and a time per recent session. It never returns any text from them, and
listens on this computer only.
"""
import hashlib
import json
import os
import sys
import time
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote

HERE = Path(__file__).resolve().parent
LOGS = Path(os.environ.get("CLAUDE_CONFIG_DIR") or Path.home() / ".claude") / "projects"
RECENT = 60 * 60  # A log untouched for longer says nothing about now.
CHUNK = 256 * 1024
MAX_TAIL = 16 * 1024 * 1024
ASKS = {"AskUserQuestion", "ExitPlanMode"}
seen = {}


def state_of(row):
    """working, ready, waiting or idle; None when the row does not tell."""
    if row.get("isSidechain") or row.get("isMeta"):
        return None
    message = row.get("message")
    if not isinstance(message, dict):
        return None
    content = message.get("content")
    blocks = [b for b in content if isinstance(b, dict)] if isinstance(content, list) else []
    if row.get("type") == "assistant":
        if any(b.get("type") == "tool_use" and b.get("name") in ASKS for b in blocks):
            return "waiting"
        return "working" if message.get("stop_reason") in (None, "tool_use", "pause_turn") else "ready"
    if row.get("type") == "user":
        text = content if isinstance(content, str) else "".join(str(b.get("text", "")) for b in blocks)
        if text.startswith("[Request interrupted"):
            return "idle"
        # A command the app answers by itself starts no reply.
        if text.startswith(("<local-command", "<command-name", "<command-message")):
            return None
        return "working"
    return None


def last_state(path, size):
    """Reads back from the end until a row tells the state."""
    with path.open("rb") as log:
        length = min(CHUNK, size)
        while True:
            log.seek(size - length)
            lines = log.read(length).split(b"\n")
            # The first line is cut unless the whole file was read.
            for line in reversed(lines if length == size else lines[1:]):
                try:
                    row = json.loads(line)
                except ValueError:
                    continue
                state = state_of(row) if isinstance(row, dict) else None
                if state:
                    return state
            if length == size or length >= MAX_TAIL:
                return "idle"
            length = min(length * 4, size)


def sessions():
    now, found = time.time(), []
    for path in LOGS.glob("*/*.jsonl"):
        try:
            stat = path.stat()
            if now - stat.st_mtime > RECENT:
                continue
            key = (stat.st_mtime_ns, stat.st_size)
            if seen.get(path, (None,))[0] != key:
                seen[path] = (key, last_state(path, stat.st_size))
        except OSError:
            continue
        name = hashlib.sha256(path.stem.encode()).hexdigest()[:12]
        found.append({"id": name, "state": seen[path][1]})
    return found


class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.is_allowed():
            if self.path.split("?")[0] == "/status":
                return self.send_status()
            super().do_GET()

    def do_HEAD(self):
        if self.is_allowed():
            super().do_HEAD()

    def is_allowed(self):
        # Another site's page can point its own name here: only local names pass.
        host = (self.headers.get("Host") or "").rsplit(":", 1)[0]
        if host in ("localhost", "127.0.0.1") and "/." not in unquote(self.path):
            return True
        self.send_error(403)
        return False

    def send_status(self):
        body = json.dumps({"sessions": sessions()}).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def log_message(self, *args):
        pass


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 4827
    print(f"Side Game: http://localhost:{port}", flush=True)
    try:
        ThreadingHTTPServer(("127.0.0.1", port), partial(Handler, directory=str(HERE))).serve_forever()
    except KeyboardInterrupt:
        pass
