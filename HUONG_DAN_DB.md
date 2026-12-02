# Chạy demo với dữ liệu từ PostgreSQL/PostGIS

## 1. Chuẩn bị (một lần)
1. Cài PostgreSQL + PostGIS (xem mục 3.1 báo cáo).
2. Tạo CSDL (pgAdmin hoặc psql):  `CREATE DATABASE gis_db WITH ENCODING='UTF8';`
3. Kết nối vào `gis_db`, chạy file `db/init_pois.sql` (tạo bảng `pois`, chỉ mục GiST, nạp 41 điểm).
   Hoặc: `psql -U postgres -d gis_db -f db/init_pois.sql`
4. Cài thư viện Python:  `pip install psycopg2-binary`

## 2. Chạy
PowerShell, trong thư mục demo:
```
$env:PGPASSWORD="mat_khau_postgres_cua_ban"
python server.py
```
(Nếu cần: `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER`.)
Mở http://localhost:8000 (hoặc 8001 nếu 8000 bận; cổng 8080 dành cho GeoServer).

## 3. Kiểm tra đã nạp từ DB
- Mở http://localhost:8000/api/pois -> thấy JSON 41 điểm.
- F12 -> Console -> thấy dòng "Đã nạp 41 POI từ PostgreSQL/PostGIS".
- Nếu DB lỗi, app tự dùng data.js và Console báo "dùng dữ liệu cục bộ".

## Đã đổi những gì so với demo cũ
- `server.py`: thêm /api/pois và /api/buffer (đọc PostGIS, ST_DWithin).
- `js/app.js`: `init()` thành async, thêm `loadPois()` và `findPoisInBuffer()`; vùng đệm gọi PostGIS.
- `db/init_pois.sql`: mới, sinh tự động từ data.js.
- Không đổi: index.html, style.css, config.js, gis-utils.js, data.js (giữ làm dữ liệu dự phòng và GIS_CATEGORIES).
