# Локальний сервер TOBRIX без кешу: http://localhost:8799 завжди показує останню версію.
import http.server, os
class SemCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, must-revalidate')
        self.send_header('Expires', '0')
        super().end_headers()
os.chdir(os.path.dirname(os.path.abspath(__file__)))
http.server.ThreadingHTTPServer(('0.0.0.0', 8799), SemCache).serve_forever()
