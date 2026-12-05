HỆ THỐNG THÔNG TIN KHÔNG GIAN (GIS) - DEMO BẢN ĐỒ HÀ NỘI
Phân Tích Mạng Lưới, Định Tuyến Đường Đi Ngắn Nhất & Quản Lý Dữ Liệu Không Gian POI
📌 1. Giới Thiệu Về Hệ Thống Thông Tin Không Gian (GIS)

Hệ thống Thông tin Không gian (Geographic Information System - GIS) là một hệ thống tích hợp công nghệ bao gồm phần cứng, phần mềm, dữ liệu không gian, nhân lực và quy trình nhằm:

Thu thập (Capture): Số hóa, định vị GPS, ảnh vệ tinh, bản đồ viễn thám.
Lưu trữ & Quản lý (Store & Manage): Cấu trúc dữ liệu Vector, Raster, Spatial Database (PostGIS, GeoJSON).
Thao tác & Xử lý (Manipulate): Chuyển đổi hệ quy chiếu (CRS), chỉnh sửa hình học topology.
Phân tích (Analyze): Phân tích vùng đệm (Buffer), phân tích mạng lưới (Network Analysis - Shortest Path), chồng xếp lớp (Overlay), bản đồ nhiệt (Heatmap).
Hiển thị trực quan (Visualize): Bản đồ tương tác đa lớp (WebGIS), bảng thuộc tính, biểu đồ thống kê.
🗺️ 2. Các Khái Niệm Cốt Lõi Được Minh Họa Trong Demo
2.1. Mô Hình Dữ Liệu Không Gian (Spatial Data Models)
Dữ liệu Vector (Vector Data):
Point (Điểm): Cặp tọa độ $(x, y) = (\text{Lng}, \text{Lat})$ đại diện cho vị trí các Quán ăn, Cây xăng, Bệnh viện, Trường đại học, Địa danh di tích.
Polyline (Đường/Tuyến): Chuỗi các tọa độ nối tiếp nhau đại diện cho mạng lưới đường phố và Tuyến đường ngắn nhất tìm được.
Polygon (Vùng): Vòng tròn khép kín đại diện cho Vùng đệm (Buffer Area) phục vụ tìm kiếm lân cận.
Dữ liệu Raster (Raster Data):
Các lớp bản đồ nền dạng lưới ô điểm ảnh (Map Tiles): OpenStreetMap, CartoDB Light/Dark, Ảnh vệ tinh Esri World Imagery.
2.2. Hệ Quy Chiếu Tọa Độ (Coordinate Reference System - CRS)
WGS84 (EPSG:4326): Hệ tọa độ trắc địa toàn cầu sử dụng ellipsoid WGS84, đơn vị là độ thập phân (Decimal Degrees) $[Lat, Lng]$. Đây là hệ tọa độ chuẩn lưu trữ trong file js/data.js.
Web Mercator (EPSG:3857): Hệ tọa độ chiếu phẳng dạng hình trụ hình học, đơn vị mét, chuẩn hiển thị trên các ứng dụng Web GIS (Leaflet, Google Maps, OpenStreetMap).
Hệ tọa độ quốc gia Việt Nam (VN-2000): Sử dụng phép chiếu UTM/Transverse Mercator với kinh tuyến trục địa phương (Hà Nội: $105^\circ00'$ múi 3° hoặc $105^\circ45'$).
2.3. Bảng Thuộc Tính Phi Không Gian (Attribute Table)

Mỗi đối tượng địa lý (Feature) có liên kết chặt chẽ giữa:

$$\text{Đối tượng không gian (Hình học Geometry)} \longleftrightarrow \text{Bảng thuộc tính (Attributes)}$$

Ví dụ đối với cây xăng:

Tên: Petrolimex Cửa Nam
Phân loại: Cây xăng / Nhiên liệu
Địa chỉ: 01 Nguyễn Thái Học, Hoàn Kiếm, Hà Nội
Tọa độ: 21.0298°N, 105.8427°E
Thời gian hoạt động: 24/7
2.4. Tính Quãng Đường & Tìm Đường Ngắn Nhất (Network Analysis)
Khoảng cách đường chim bay (Haversine Formula): Tính khoảng cách trắc địa trên mặt cầu Trái Đất bán kính $R = 6,371\text{ km}$:
$$d = 2R \arcsin\left(\sqrt{\sin^2\left(\frac{\Delta \phi}{2}\right) + \cos(\phi_1)\cos(\phi_2)\sin^2\left(\frac{\Delta \lambda}{2}\right)}\right)$$
Khoảng cách mạng lưới giao thông thực tế (Network Distance): Quãng đường di chuyển theo đường giao thông thực tế thường lớn hơn khoảng cách đường chim bay từ $1.25 \times$ đến $1.4 \times$ do tính chất mạng lưới đường phố đô thị và các ngã rẽ.
Thuật toán Dijkstra (Shortest Path Routing): Mạng lưới giao thông được mô hình hóa thành đồ thị có hướng/vô hướng $G = (V, E, W)$:
$V$: Tập hợp các nút giao thông (Intersections / Junctions).
$E$: Tập hợp các cung đường nối (Road Segments).
$W$: Trọng số (chiều dài mét hoặc thời gian di chuyển giây).
Thuật toán Dijkstra duyệt tìm đường đi ngắn nhất với độ phức tạp $O((|V| + |E|) \log |V|)$ bằng kỹ thuật nới lỏng cạnh (Edge Relaxation):
$$\text{Nếu } d[u] + w(u, v) < d[v] \implies d[v] = d[u] + w(u, v)$$
2.5. Phân Tích Vùng Đệm (Buffer Analysis)

Xác định vùng không gian xung quanh một đối tượng hình học với khoảng cách cố định $r$:

$$\text{Buffer}(P, r) = \{ x \in \mathbb{R}^2 \mid \text{dist}(P, x) \le r \}$$

Ứng dụng: "Tìm tất cả các cây xăng và quán ăn nằm trong bán kính 1km từ vị trí hiện tại".

🚀 3. Cấu Trúc Dự Án
d:\HTTTKG\Demo/
├── index.html           # Giao diện chính GIS Web Application
├── server.py            # Local Web Server Python
├── start.bat            # File khởi chạy nhanh 1 click trên Windows
├── README.md            # Tài liệu lý thuyết GIS & Hướng dẫn sử dụng
├── css/
│   └── style.css        # Giao diện chuyên nghiệp, responsive, hiện đại
├── db/
│   └── init_pois.sql    # Tạo bảng PostGIS `pois` và nạp 41 địa danh
└── js/
    ├── config.js        # Cấu hình bản đồ Hà Nội, Base layers Esri (Giao thông, Dark, Vệ tinh)
    ├── data.js          # Dữ liệu dự phòng 41 địa danh Hà Nội (Quán ăn, Cây xăng, Thắng cảnh, BV, ĐH)
    ├── gis-utils.js     # Các hàm tính toán không gian: Haversine, Buffer, OSRM Routing
    └── app.js           # Điều phối Leaflet map, sự kiện, routing và animation
💻 4. Hướng Dẫn Chạy Demo
Cách 1: Click chạy nhanh bằng file start.bat (Khuyên dùng)
Nhấp đúp chuột vào file start.bat trong thư mục d:\HTTTKG\Demo.
Chương trình sẽ tự động khởi động server và mở ứng dụng trên trình duyệt web mặc định.
Cách 2: Chạy bằng Python Server

Mở terminal PowerShell trong thư mục d:\HTTTKG\Demo và gõ:

bash
python server.py

Sau đó mở trình duyệt truy cập: http://localhost:8000

Cách 3: Mở trực tiếp bằng trình duyệt

Nhấp đúp chuột vào file index.html để mở trực tiếp trong Google Chrome, Microsoft Edge, Firefox hoặc Safari.

Cách này chỉ dùng dữ liệu cục bộ trong js/data.js, không có dữ liệu từ PostGIS và các lớp WMS của GeoServer.

🎯 5. Các Tính Năng Nổi Bật Trong Demo
Bản đồ trực quan tương tác:
Di chuyển, phóng to, thu nhỏ mượt mà.
Thước đo tỷ lệ (Scale bar) và hiển thị tọa độ chuột thời gian thực (WGS84 Lat/Lng và DMS).
Chuyển đổi 4 lớp bản đồ nền (Đường phố, Bản đồ sáng, Bản đồ đêm, Ảnh vệ tinh).
Ký hiệu biểu tượng địa danh chuyên nghiệp:
🍽️ Quán ăn & Cà phê: Phở Bát Đàn, Phở Thìn, Bún chả Hương Liên (Obama), Cà phê trứng Giảng, Chả cá Lã Vọng, Bánh mì 25, Kem Tràng Tiền...
⛽ Cây xăng: Petrolimex Cửa Nam, Trần Hưng Đạo, Láng Hạ, Giải Phóng, PVOIL Nguyễn Trãi, Thái Thịnh...
🏛️ Danh lam thắng cảnh: Hồ Hoàn Kiếm (Tháp Rùa), Lăng Bác, Văn Miếu, Hoàng thành Thăng Long, Cầu Long Biên, Nhà hát Lớn, Chùa Trấn Quốc...
🏥 Bệnh viện: Bạch Mai, Việt Đức, 108, Nhi Trung ương, ĐH Y Hà Nội...
🎓 Trường đại học: ĐH Bách Khoa, ĐH Quốc Gia, ĐH Kinh tế Quốc dân, ĐH Ngoại Thương, ĐH Sư Phạm...
Tìm đường ngắn nhất & Mô phỏng xe chạy:
Chọn điểm đi và điểm đến từ danh mục hoặc click trực tiếp lên bản đồ.
Tự động tính toán tổng chiều dài (km), thời gian di chuyển dự kiến (phút), và các bước rẽ cụ thể.
Nút "Mô Phỏng Xe Chạy" cho phép quan sát biểu tượng xe máy di chuyển sống động dọc lộ trình.
Công cụ Phân tích Không gian nâng cao:
Vùng đệm (Buffer): Quét bán kính 300m - 3000m để thống kê mật độ quán ăn, cây xăng xung quanh.
Thước đo khoảng cách (Distance Measure): Đo khoảng cách đường chim bay cộng dồn giữa các điểm click chuột.
🗄️ 6. Dữ Liệu Từ PostgreSQL/PostGIS Và GeoServer

Quy trình dữ liệu: BBBike → QGIS → PostgreSQL/PostGIS → GeoServer (WMS) → Leaflet.

POI (41 điểm): lưu trong bảng public.pois (chạy db/init_pois.sql trong database gis_db). server.py đọc bảng này qua /api/pois; vùng đệm (Buffer) truy vấn bằng ST_DWithin qua /api/buffer. Nếu không kết nối được CSDL, ứng dụng tự dùng dữ liệu dự phòng trong js/data.js.
Lớp OSM (roads, buildings, points): nạp vào PostGIS, công bố bằng GeoServer (workspace webgis), hiển thị dạng WMS. server.py chuyển tiếp /geoserver/... sang GeoServer nên không cần bật CORS.
Chạy với CSDL
Cài thư viện: pip install psycopg2-binary
Bật PostgreSQL và GeoServer (cổng 8080).
Đặt mật khẩu bằng biến môi trường (không ghi trong code) rồi chạy server:
powershell
$env:PGPASSWORD="mat_khau_postgres"
python server.py
Mở http://localhost:8000.

Biến cấu hình tùy chọn: PGHOST, PGPORT, PGDATABASE, PGUSER, GEOSERVER_URL.