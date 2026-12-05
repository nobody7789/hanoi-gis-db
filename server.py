#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
HANOI GIS DEMO - LOCAL HTTP SERVER + API đọc dữ liệu từ PostgreSQL/PostGIS

Vẫn phục vụ file tĩnh như bản cũ, và thêm 2 API:
  GET /api/pois                          -> toàn bộ POI (JSON)
  GET /api/buffer?lat=..&lng=..&radius=  -> POI trong bán kính (mét), dùng ST_DWithin

Cấu hình kết nối bằng biến môi trường (không ghi mật khẩu trong code):
  PGHOST (mặc định localhost)   PGPORT (5432)   PGDATABASE (gis_db)
  PGUSER (postgres)             PGPASSWORD (bắt buộc)
Nếu không kết nối được DB, API trả về 503 và app.js tự dùng dữ liệu cục bộ trong data.js.
"""

import http.server
import socketserver
import webbrowser
import json
import os
import sys
import urllib.request
import urllib.error
from urllib.parse import urlparse, parse_qs

PORT = 8000   # GeoServer dùng 8080 nên demo dùng 8000

# Địa chỉ GeoServer. Trình duyệt chỉ gọi /geoserver/... trên cổng của demo, server.py chuyển tiếp sang đây,
# nên cùng một nguồn (same-origin) và KHÔNG cần bật CORS trong GeoServer.
GEOSERVER_URL = os.environ.get("GEOSERVER_URL", "http://localhost:8080").rstrip("/")

DB_CONFIG = {
    "host": os.environ.get("PGHOST", "localhost"),
    "port": int(os.environ.get("PGPORT", "5432")),
    "dbname": os.environ.get("PGDATABASE", "gis_db"),
    "user": os.environ.get("PGUSER", "postgres"),
    "password": os.environ.get("PGPASSWORD", ""),
}

# Cột trả về, đặt tên khớp với các thuộc tính mà app.js đang dùng (poi.lat, poi.lng, poi.openingHours...)
POI_COLUMNS = """
    id, name, category,
    category_name AS "categoryName",
    address, description,
    opening_hours AS "openingHours",
    rating::float AS rating,
    tags,
    ST_Y(geom) AS lat,
    ST_X(geom) AS lng
"""


def query_db(sql, params=None):
    """Mở kết nối, chạy truy vấn, trả về list[dict]."""
    import psycopg2  # import muộn để server vẫn chạy được khi chưa cài psycopg2
    import psycopg2.extras

    conn = psycopg2.connect(connect_timeout=3, **DB_CONFIG)
    try:
        with conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor) as cur:
            cur.execute(sql, params)
            return [dict(r) for r in cur.fetchall()]
    finally:
        conn.close()


class GisRequestHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # Không cache để cập nhật code JS/CSS ngay lập tức
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate")
        super().end_headers()

    def send_json(self, data, status=200):
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/pois":
            return self.api_pois()
        if parsed.path == "/api/buffer":
            return self.api_buffer(parse_qs(parsed.query))
        if parsed.path.startswith("/geoserver/"):
            return self.proxy_geoserver()
        return super().do_GET()

    def proxy_geoserver(self):
        """Chuyển tiếp yêu cầu GET /geoserver/... sang GeoServer (WMS GetMap, GetFeatureInfo...)."""
        target = GEOSERVER_URL + self.path          # chỉ gọi tới GeoServer đã cấu hình, không tới địa chỉ khác
        try:
            req = urllib.request.Request(target, headers={"Accept": self.headers.get("Accept", "*/*")})
            with urllib.request.urlopen(req, timeout=60) as resp:
                body = resp.read()
                self.send_response(resp.status)
                self.send_header("Content-Type", resp.headers.get("Content-Type", "application/octet-stream"))
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)
        except urllib.error.HTTPError as e:
            body = e.read()
            self.send_response(e.code)
            self.send_header("Content-Type", e.headers.get("Content-Type", "text/plain"))
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        except (BrokenPipeError, ConnectionResetError):
            pass  # trình duyệt đã hủy tải ô bản đồ (do kéo/zoom nhanh), bỏ qua
        except Exception as e:
            print(f"[PROXY] Không gọi được GeoServer ({GEOSERVER_URL}): {e}")
            self.send_json({"error": "GeoServer không khả dụng", "detail": str(e)}, 502)

    def api_pois(self):
        try:
            rows = query_db(f"SELECT {POI_COLUMNS} FROM public.pois ORDER BY id")
            self.send_json(rows)
        except Exception as e:
            print(f"[API] /api/pois lỗi: {e}")
            self.send_json({"error": "Không đọc được CSDL", "detail": str(e)}, 503)

    def api_buffer(self, qs):
        try:
            lat = float(qs["lat"][0])
            lng = float(qs["lng"][0])
            radius = float(qs.get("radius", ["1000"])[0])
        except (KeyError, ValueError):
            return self.send_json({"error": "Thiếu hoặc sai tham số lat, lng, radius"}, 400)

        # Giới hạn bán kính hợp lý để tránh truy vấn bất thường
        radius = max(1.0, min(radius, 50000.0))

        # Lưu ý: ST_MakePoint nhận (lng, lat) - ngược với Leaflet [lat, lng]
        sql = f"""
            SELECT {POI_COLUMNS},
                   ST_Distance(geom::geography, c.g) AS "distanceFromCenter"
            FROM public.pois,
                 (SELECT ST_SetSRID(ST_MakePoint(%(lng)s, %(lat)s), 4326)::geography AS g) AS c
            WHERE ST_DWithin(geom::geography, c.g, %(r)s)
            ORDER BY "distanceFromCenter"
        """
        try:
            rows = query_db(sql, {"lng": lng, "lat": lat, "r": radius})
            self.send_json(rows)
        except Exception as e:
            print(f"[API] /api/buffer lỗi: {e}")
            self.send_json({"error": "Không đọc được CSDL", "detail": str(e)}, 503)


class ThreadingServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
    allow_reuse_address = True
    daemon_threads = True


def serve(port):
    with ThreadingServer(("", port), GisRequestHandler) as httpd:
        url = f"http://localhost:{port}"
        print("=" * 65)
        print("   HỆ THỐNG THÔNG TIN KHÔNG GIAN (GIS) - DEMO BẢN ĐỒ HÀ NỘI")
        print("=" * 65)
        print(f"🚀 Máy chủ GIS đang chạy tại: {url}")
        print(f"🗺️  GeoServer (qua /geoserver/): {GEOSERVER_URL}")
        print(f"🗄️  CSDL: {DB_CONFIG['dbname']}@{DB_CONFIG['host']}:{DB_CONFIG['port']} (user {DB_CONFIG['user']})")
        if not DB_CONFIG["password"]:
            print("⚠️  Chưa đặt biến môi trường PGPASSWORD -> sẽ dùng dữ liệu cục bộ nếu kết nối DB thất bại.")
        print("🛑 Nhấn Ctrl + C để dừng máy chủ.")
        print("=" * 65)
        webbrowser.open(url)
        httpd.serve_forever()


def run_server():
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    try:
        serve(PORT)
    except OSError as e:
        if e.errno in (98, 10048):
            alt_port = 8001
            print(f"⚠️ Cổng {PORT} đang bận, chuyển sang cổng {alt_port}...")
            serve(alt_port)
        else:
            raise
    except KeyboardInterrupt:
        print("\n👋 Đã dừng máy chủ GIS. Tạm biệt!")
        sys.exit(0)


if __name__ == "__main__":
    try:
        run_server()
    except KeyboardInterrupt:
        print("\n👋 Đã dừng máy chủ GIS. Tạm biệt!")