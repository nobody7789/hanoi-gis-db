/**
 * CẤU HÌNH BẢN ĐỒ GIS HÀ NỘI (MAP CONFIGURATION)
 * Sử dụng 3 lớp bản đồ từ Esri ArcGIS Online: Giao thông, Dark mode, và Ảnh vệ tinh
 * Hoàn toàn miễn phí, không yêu cầu API key, độ ổn định và chi tiết cao.
 */

const MAP_CONFIG = {
  // Tọa độ trung tâm thủ đô Hà Nội (Khu vực Hồ Hoàn Kiếm / Ba Đình)
  center: [21.028511, 105.854167],
  defaultZoom: 14,
  minZoom: 10,
  maxZoom: 19,

  // Giới hạn không gian địa lý Hà Nội (Bounding Box)
  maxBounds: [
    [20.80, 105.50], // Tây Nam
    [21.30, 106.10]  // Đông Bắc
  ],

  // 3 lớp bản đồ nền chính (Base Layers)
  baseLayers: {
    "esri_streets": {
      name: "Bản đồ Giao Thông",
      url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
      attribution: 'Tiles &copy; Esri &mdash; World Street Map',
      maxZoom: 19
    },
    "esri_dark": {
      name: "Bản đồ Đêm (Dark Mode)",
      url: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
      attribution: 'Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ',
      maxZoom: 16
    },
    "esri_satellite": {
      name: "Ảnh Vệ Tinh",
      url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community',
      maxZoom: 18
    }
  }
};


/**
 * CẤU HÌNH GEOSERVER (WMS) - theo báo cáo mục 3.3.2 và 3.4.1
 * Workspace: webgis | Store: postgis_store | Layers: roads, buildings, points
 * Nếu GeoServer chưa chạy, các lớp WMS sẽ không hiện nhưng phần còn lại của app vẫn hoạt động.
 */
const GEOSERVER_CONFIG = {
  enabled: true,
  wmsUrl: "/geoserver/webgis/wms",   // đi qua proxy của server.py -> không cần CORS
  layers: [
    { id: "roads",     name: "Mạng lưới đường giao thông", layer: "webgis:roads",     visible: true  },
    { id: "buildings", name: "Công trình kiến trúc",       layer: "webgis:buildings", visible: false, minZoom: 15 },
    { id: "points",    name: "Điểm tiện ích / Địa danh (OSM)", layer: "webgis:points", visible: false, minZoom: 14 }
  ]
};
