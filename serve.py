"""
Servidor estático para SPA (React Router).
Sirve siempre index.html para rutas que no sean archivos reales.
"""
import http.server
import os

DIST = os.path.join(os.path.dirname(__file__), "frontend", "dist")

class SPAHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIST, **kwargs)

    def do_GET(self):
        # Si el path tiene extensión (archivo real), servir normal
        path = self.translate_path(self.path)
        if os.path.exists(path) and os.path.isfile(path):
            super().do_GET()
        else:
            # Cualquier ruta SPA -> index.html
            self.path = "/index.html"
            super().do_GET()

    def log_message(self, format, *args):
        pass  # silencio

if __name__ == "__main__":
    import socketserver
    PORT = 5173
    with socketserver.TCPServer(("127.0.0.1", PORT), SPAHandler) as httpd:
        print(f"SPA server en http://localhost:{PORT}")
        httpd.serve_forever()
