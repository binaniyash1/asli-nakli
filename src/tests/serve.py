import http.server, os, sys
ROOT, FONTS = sys.argv[1], sys.argv[2]
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, p):
        if p.startswith('/__fonts/'): return os.path.join(FONTS, os.path.basename(p))
        return super().translate_path(p)
    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*'); super().end_headers()
    def log_message(self, *a): pass
os.chdir(ROOT); http.server.ThreadingHTTPServer(('127.0.0.1', 8765), H).serve_forever()
