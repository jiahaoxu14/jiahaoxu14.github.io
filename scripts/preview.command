#!/usr/bin/env python3
"""Preview the site on this Mac without serving the entire repository."""

from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory


def main():
    root = Path(__file__).resolve().parents[1]
    with TemporaryDirectory(prefix="jiahao-preview-") as folder:
        public = Path(folder)
        (public / "docs").mkdir()
        for name in ("index.html", "404.html", "favicon.ico", "css", "cv", "images", "js", "slides", "docs/Resume_Jiahao.pdf"):
            (public / name).symlink_to(root / name)

        handler = partial(SimpleHTTPRequestHandler, directory=folder)
        with ThreadingHTTPServer(("127.0.0.1", 8000), handler) as server:
            print("Preview in ChatGPT at http://127.0.0.1:8000/", flush=True)
            print("Press Control-C to stop the preview.", flush=True)
            try:
                server.serve_forever()
            except KeyboardInterrupt:
                pass


if __name__ == "__main__":
    main()
