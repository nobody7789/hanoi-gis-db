/**
 * ỨNG DỤNG BẢN ĐỒ GIS HÀ NỘI (GIS HANOI WEB APPLICATION)
 * Điều khiển bản đồ, hiển thị POI, định tuyến đường đi ngắn nhất,
 * mô phỏng thuật toán Dijkstra và phân tích vùng đệm không gian.
 */

class HanoiGisApp {
  constructor() {
    this.map = null;
    this.baseLayers = {};
    this.currentBaseLayer = null;

    // Các layer group của Leaflet
    this.poiLayers = {
      restaurant: L.layerGroup(),
      gas_station: L.layerGroup(),
      landmark: L.layerGroup(),
      hospital: L.layerGroup(),
      university: L.layerGroup()
    };
    this.routeLayer = L.layerGroup();
    this.bufferLayer = L.layerGroup();
    this.measureLayer = L.layerGroup();

    // Dữ liệu và trạng thái
    this.pois = [];                 // sẽ được nạp từ CSDL (hoặc data.js nếu CSDL không khả dụng)
    this.dataSource = "local";      // "postgis" | "local"
    this.bufferRequestId = 0;       // chống kết quả buffer cũ ghi đè kết quả mới
    this.wmsLayers = {};            // các lớp WMS từ GeoServer
    this.markersMap = new Map(); // id -> L.marker
    this.activeTab = "layers";

    // Trạng thái tìm đường
    this.routingState = {
      startCoord: null,
      endCoord: null,
      startName: "",
      endName: "",
      startMarker: null,
      endMarker: null,
      routePolyline: null,
      routePoints: [],
      currentRouteData: null,
      pickingMode: null, // 'start' | 'end' | null
      profile: "driving" // 'driving' | 'walking'
    };

    // Trạng thái mô phỏng xe chạy
    this.simState = {
      animating: false,
      timerId: null,
      index: 0,
      marker: null,
      speed: 1 // hệ số tốc độ
    };

    // Trạng thái vùng đệm Buffer
    this.bufferState = {
      active: false,
      center: null,
      radius: 1000, // mét
      circle: null,
      centerMarker: null
    };

    // Trạng thái thước đo khoảng cách
    this.measureState = {
      active: false,
      points: [],
      markers: [],
      line: null,
      totalDistance: 0
    };
  }

  /**
   * Khởi chạy ứng dụng
   */
  async init() {
    this.initMap();
    this.initBaseLayers();
    this.initWmsLayers();
    await this.loadPois();
    this.renderPoiMarkers();
    this.renderPoiList();
    this.populateSelectDropdowns();
    this.bindEvents();
    this.updateStats();
    console.log("✅ Hanoi GIS App initialized successfully!");
  }

  /**
   * Nạp dữ liệu POI từ PostgreSQL/PostGIS qua API của server.py.
   * Nếu API không khả dụng (chưa bật DB, mở file index.html trực tiếp...) thì dùng HANOI_POIS trong data.js.
   */
  async loadPois() {
    try {
      const res = await fetch("/api/pois", { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!Array.isArray(data) || data.length === 0) throw new Error("CSDL không có dữ liệu");
      this.pois = data;
      this.dataSource = "postgis";
      console.log(`🗄️ Đã nạp ${data.length} POI từ PostgreSQL/PostGIS`);
    } catch (err) {
      console.warn("Không nạp được từ CSDL, dùng dữ liệu cục bộ (data.js):", err);
      this.pois = HANOI_POIS;
      this.dataSource = "local";
    }
  }

  /**
   * Tìm POI trong bán kính: ưu tiên truy vấn PostGIS (ST_DWithin), lỗi thì tính phía trình duyệt.
   */
  async findPoisInBuffer(lat, lng, radius) {
    if (this.dataSource === "postgis") {
      try {
        const res = await fetch(`/api/buffer?lat=${lat}&lng=${lng}&radius=${radius}`, { cache: "no-store" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return await res.json();
      } catch (err) {
        console.warn("Truy vấn buffer qua PostGIS lỗi, tính phía trình duyệt:", err);
      }
    }
    return GisUtils.filterByBuffer(lat, lng, radius, this.pois);
  }

  /**
   * Khởi tạo bản đồ Leaflet
   */
  initMap() {
    this.map = L.map("map", {
      center: MAP_CONFIG.center,
      zoom: MAP_CONFIG.defaultZoom,
      minZoom: MAP_CONFIG.minZoom,
      maxZoom: MAP_CONFIG.maxZoom,
      zoomControl: false
    });

    // Thêm thanh điều khiển zoom ở góc phải trên
    L.control.zoom({ position: "topright" }).addTo(this.map);

    // Thêm thước tỉ lệ bản đồ (Scale Control) ở góc trái dưới
    L.control.scale({ imperial: false, metric: true, position: "bottomleft" }).addTo(this.map);

    // Thêm tất cả các Layer Groups vào bản đồ
    Object.values(this.poiLayers).forEach(layer => layer.addTo(this.map));
    this.routeLayer.addTo(this.map);
    this.bufferLayer.addTo(this.map);
    this.measureLayer.addTo(this.map);

    // Theo dõi tọa độ con trỏ chuột thời gian thực (WGS84)
    this.map.on("mousemove", e => {
      const { lat, lng } = e.latlng;
      const coordEl = document.getElementById("cursor-coords");
      if (coordEl) {
        coordEl.innerHTML = `<span><strong>Lat:</strong> ${lat.toFixed(5)}°N</span> | <span><strong>Lng:</strong> ${lng.toFixed(5)}°E</span> | <span><small>(${GisUtils.toDMS(lat, true)}, ${GisUtils.toDMS(lng, false)})</small></span>`;
      }
    });

    // Xử lý sự kiện click trên bản đồ
    this.map.on("click", e => this.handleMapClick(e));
  }

  /**
   * Khởi tạo các lớp bản đồ nền (Raster Base Layers)
   */
  initBaseLayers() {
    for (const key in MAP_CONFIG.baseLayers) {
      const cfg = MAP_CONFIG.baseLayers[key];
      this.baseLayers[key] = L.tileLayer(cfg.url, {
        attribution: cfg.attribution,
        maxZoom: cfg.maxZoom,
        subdomains: cfg.subdomains || 'abc'
      });
    }

    // Mặc định dùng Bản đồ Giao thông Esri
    this.currentBaseLayer = this.baseLayers["esri_streets"] || Object.values(this.baseLayers)[0];
    this.currentBaseLayer.addTo(this.map);
  }

  /**
   * Thêm các lớp chuyên đề WMS từ GeoServer (roads, buildings, points) và bảng bật/tắt lớp.
   */
  initWmsLayers() {
    if (typeof GEOSERVER_CONFIG === "undefined" || !GEOSERVER_CONFIG.enabled) return;

    const overlays = {};
    GEOSERVER_CONFIG.layers.forEach(cfg => {
      const layer = L.tileLayer.wms(GEOSERVER_CONFIG.wmsUrl, {
        layers: cfg.layer,
        format: "image/png",
        transparent: true,
        version: "1.1.1",
        minZoom: cfg.minZoom || 0,   // lớp nặng (nhà, điểm) chỉ vẽ khi phóng to đủ mức
        attribution: "Dữ liệu OSM - GeoServer/PostGIS"
      });
      this.wmsLayers[cfg.id] = layer;
      overlays[cfg.name] = layer;
      if (cfg.visible) layer.addTo(this.map);
    });

    // Layer Control đặt góc phải dưới để không đè lên nút zoom
    L.control.layers(null, overlays, { collapsed: true, position: "bottomright" }).addTo(this.map);
  }

  /**
   * WMS GetFeatureInfo: lấy thuộc tính của đối tượng WMS tại điểm click (WMS 1.1.1).
   */
  async queryWmsFeatureInfo(e) {
    if (typeof GEOSERVER_CONFIG === "undefined" || !GEOSERVER_CONFIG.enabled) return;

    // Chỉ truy vấn các lớp WMS đang bật
    const active = GEOSERVER_CONFIG.layers
      .filter(cfg => this.wmsLayers[cfg.id] && this.map.hasLayer(this.wmsLayers[cfg.id]) && this.map.getZoom() >= (cfg.minZoom || 0))
      .map(cfg => cfg.layer);
    if (active.length === 0) return;

    const size = this.map.getSize();
    const b = this.map.getBounds();
    const params = new URLSearchParams({
      SERVICE: "WMS", VERSION: "1.1.1", REQUEST: "GetFeatureInfo",
      LAYERS: active.join(","), QUERY_LAYERS: active.join(","),
      SRS: "EPSG:4326",
      BBOX: [b.getWest(), b.getSouth(), b.getEast(), b.getNorth()].join(","),
      WIDTH: size.x, HEIGHT: size.y,
      X: Math.round(e.containerPoint.x), Y: Math.round(e.containerPoint.y),
      INFO_FORMAT: "application/json", FEATURE_COUNT: 5
    });

    const esc = v => String(v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

    try {
      const res = await fetch(`${GEOSERVER_CONFIG.wmsUrl}?${params.toString()}`);
      if (!res.ok) throw new Error(`GeoServer trả về ${res.status}`);
      const data = await res.json();
      if (!data.features || data.features.length === 0) return;

      let html = '<div style="max-height:200px;overflow-y:auto;">';
      data.features.forEach((f, i) => {
        const p = f.properties || {};
        html += `<b>Đối tượng ${i + 1}:</b><br/>`;
        html += `<b>Tên:</b> ${esc(p.name || "Không có tên")}<br/>`;
        html += `<b>Loại:</b> ${esc(p.type || p.highway || p.building || p.amenity || "Chưa xác định")}<br/>`;
        if (p.osm_id) html += `<b>Mã OSM:</b> ${esc(p.osm_id)}<br/>`;
        html += '<hr style="margin:5px 0;"/>';
      });
      html += "</div>";
      L.popup().setLatLng(e.latlng).setContent(html).openOn(this.map);
    } catch (err) {
      console.warn("Không thực hiện được GetFeatureInfo (GeoServer chưa chạy?):", err);
    }
  }

  /**
   * Đổi lớp bản đồ nền
   */
  switchBaseLayer(layerKey) {
    if (this.baseLayers[layerKey]) {
      this.map.removeLayer(this.currentBaseLayer);
      this.currentBaseLayer = this.baseLayers[layerKey];
      this.currentBaseLayer.addTo(this.map);
    }
  }

  /**
   * Tạo biểu tượng Marker tùy chỉnh bằng SVG chuyên nghiệp
   */
  createPoiIcon(poi) {
    const cat = GIS_CATEGORIES[poi.category] || GIS_CATEGORIES.landmark;
    const html = `
      <div class="custom-poi-marker ${poi.category}" style="--marker-color: ${cat.color};">
        <div class="marker-pin">
          <div class="marker-icon-inner">
            ${cat.markerSvg}
          </div>
        </div>
        <div class="marker-pulse"></div>
      </div>
    `;
    return L.divIcon({
      html: html,
      className: "poi-icon-wrapper",
      iconSize: [36, 46],
      iconAnchor: [18, 44],
      popupAnchor: [0, -42]
    });
  }

  /**
   * Vẽ toàn bộ các điểm POI lên các lớp dữ liệu bản đồ tương ứng
   */
  renderPoiMarkers() {
    this.pois.forEach(poi => {
      const icon = this.createPoiIcon(poi);
      const marker = L.marker([poi.lat, poi.lng], { icon: icon });

      // Nội dung Popup thuộc tính GIS
      const cat = GIS_CATEGORIES[poi.category];
      const popupHtml = `
        <div class="gis-popup">
          <div class="gis-popup-header" style="background-color: ${cat.color}; color: #fff;">
            <div class="gis-popup-badge">${cat.name}</div>
            <h3 class="gis-popup-title">${poi.name}</h3>
          </div>
          <div class="gis-popup-body">
            <p class="gis-popup-address"><i class="fa-solid fa-location-dot"></i> ${poi.address}</p>
            <p class="gis-popup-desc">${poi.description}</p>
            <div class="gis-popup-meta">
              <span><i class="fa-solid fa-clock"></i> ${poi.openingHours}</span>
              <span><i class="fa-solid fa-star" style="color: #f59e0b;"></i> ${poi.rating}/5.0</span>
            </div>
            <div class="gis-popup-coords">
              <small><strong>WGS84:</strong> ${poi.lat.toFixed(6)}, ${poi.lng.toFixed(6)}</small><br/>
              <small><strong>DMS:</strong> ${GisUtils.toDMS(poi.lat, true)}, ${GisUtils.toDMS(poi.lng, false)}</small>
            </div>
            <div class="gis-popup-actions">
              <button class="btn-popup btn-set-start" onclick="window.app.setRoutePoint('start', ${poi.lat}, ${poi.lng}, '${poi.name}')">
                <i class="fa-solid fa-play"></i> Chọn Điểm Đi (A)
              </button>
              <button class="btn-popup btn-set-end" onclick="window.app.setRoutePoint('end', ${poi.lat}, ${poi.lng}, '${poi.name}')">
                <i class="fa-solid fa-flag-checkered"></i> Chọn Điểm Đến (B)
              </button>
            </div>
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml, { maxWidth: 320, className: "custom-leaflet-popup" });
      marker.bindTooltip(`<strong>${poi.name}</strong><br/><small>${cat.name}</small>`, {
        direction: "top",
        offset: [0, -40]
      });

      if (this.poiLayers[poi.category]) {
        this.poiLayers[poi.category].addLayer(marker);
      }
      this.markersMap.set(poi.id, marker);
    });
  }

  /**
   * Hiển thị danh sách thẻ POI trên Sidebar
   */
  renderPoiList(filterCat = "all", searchQuery = "") {
    const container = document.getElementById("poi-list-container");
    if (!container) return;

    let filtered = this.pois;
    if (filterCat !== "all") {
      filtered = filtered.filter(p => p.category === filterCat);
    }
    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.address.toLowerCase().includes(q) ||
        p.tags.some(t => t.toLowerCase().includes(q))
      );
    }

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <i class="fa-solid fa-search"></i>
          <p>Không tìm thấy địa điểm nào phù hợp với bộ lọc hiện tại.</p>
        </div>
      `;
      return;
    }

    let html = "";
    filtered.forEach(poi => {
      const cat = GIS_CATEGORIES[poi.category];
      html += `
        <div class="poi-card" onclick="window.app.zoomToPoi('${poi.id}')">
          <div class="poi-card-icon" style="background-color: ${cat.bgColor}; color: ${cat.color};">
            ${cat.markerSvg}
          </div>
          <div class="poi-card-content">
            <div class="poi-card-header">
              <span class="poi-badge" style="color: ${cat.color}; background-color: ${cat.bgColor};">${cat.name}</span>
              <span class="poi-rating"><i class="fa-solid fa-star"></i> ${poi.rating}</span>
            </div>
            <h4 class="poi-card-name">${poi.name}</h4>
            <p class="poi-card-address"><i class="fa-solid fa-location-dot"></i> ${poi.address}</p>
            <div class="poi-card-footer">
              <span class="poi-card-coords">${poi.lat.toFixed(4)}, ${poi.lng.toFixed(4)}</span>
              <div class="poi-card-actions">
                <button title="Chọn làm điểm đi" onclick="event.stopPropagation(); window.app.setRoutePoint('start', ${poi.lat}, ${poi.lng}, '${poi.name}')">
                  <i class="fa-solid fa-play"></i> Đi
                </button>
                <button title="Chọn làm điểm đến" onclick="event.stopPropagation(); window.app.setRoutePoint('end', ${poi.lat}, ${poi.lng}, '${poi.name}')">
                  <i class="fa-solid fa-flag-checkered"></i> Đến
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
    });

    container.innerHTML = html;
  }

  /**
   * Bay tới và mở popup của một POI
   */
  zoomToPoi(poiId) {
    const poi = this.pois.find(p => p.id === poiId);
    const marker = this.markersMap.get(poiId);
    if (poi && marker) {
      this.map.flyTo([poi.lat, poi.lng], 16, { duration: 1.2 });
      setTimeout(() => {
        marker.openPopup();
      }, 1200);
    }
  }

  /**
   * Cập nhật danh sách điểm trong dropdown chọn điểm đi - điểm đến
   */
  populateSelectDropdowns() {
    const startSelect = document.getElementById("select-route-start");
    const endSelect = document.getElementById("select-route-end");
    if (!startSelect || !endSelect) return;

    let options = `<option value="">-- Chọn một địa danh trên bản đồ --</option>`;
    options += `<option value="custom" disabled>[ Hoặc bấm nút 'Chọn trên bản đồ' bên dưới ]</option>`;

    // Nhóm theo category
    for (const catKey in GIS_CATEGORIES) {
      const cat = GIS_CATEGORIES[catKey];
      const list = this.pois.filter(p => p.category === catKey);
      if (list.length > 0) {
        options += `<optgroup label="${cat.name}">`;
        list.forEach(p => {
          options += `<option value="${p.id}" data-lat="${p.lat}" data-lng="${p.lng}">${p.name}</option>`;
        });
        options += `</optgroup>`;
      }
    }

    startSelect.innerHTML = options;
    endSelect.innerHTML = options;

    // Đặt mặc định 2 điểm thú vị
    startSelect.value = "res_01"; // Phở Bát Đàn
    endSelect.value = "gas_01";   // Cây xăng Cửa Nam
    this.handleSelectPoiChange("start");
    this.handleSelectPoiChange("end");
  }

  /**
   * Xử lý khi người dùng chọn POI từ dropdown
   */
  handleSelectPoiChange(type) {
    const select = document.getElementById(type === "start" ? "select-route-start" : "select-route-end");
    if (!select || !select.value) return;

    const poi = this.pois.find(p => p.id === select.value);
    if (poi) {
      this.setRoutePoint(type, poi.lat, poi.lng, poi.name, false);
    }
  }

  /**
   * Thiết lập điểm đi hoặc điểm đến cho chức năng tìm đường
   */
  setRoutePoint(type, lat, lng, name, syncDropdown = true) {
    const coord = [lat, lng];

    if (type === "start") {
      this.routingState.startCoord = coord;
      this.routingState.startName = name || `Vị trí (${lat.toFixed(4)}, ${lng.toFixed(4)})`;

      if (this.routingState.startMarker) {
        this.routeLayer.removeLayer(this.routingState.startMarker);
      }

      // Tạo icon Start (Xanh lá cây)
      const startIcon = L.divIcon({
        className: "custom-route-pin pin-start",
        html: `<div class="route-pin-badge bg-green"><i class="fa-solid fa-play"></i> A</div>`,
        iconSize: [32, 40],
        iconAnchor: [16, 38]
      });

      this.routingState.startMarker = L.marker(coord, { icon: startIcon, draggable: true })
        .bindPopup(`<strong>Điểm Xuất Phát (A):</strong><br/>${this.routingState.startName}<br/><small>Có thể kéo thả điểm này</small>`);
      this.routingState.startMarker.on("dragend", e => {
        const newPos = e.target.getLatLng();
        this.setRoutePoint("start", newPos.lat, newPos.lng, "Tọa độ tùy chọn", false);
        this.calculateRoute();
      });

      this.routeLayer.addLayer(this.routingState.startMarker);

      const labelEl = document.getElementById("start-point-label");
      if (labelEl) labelEl.textContent = this.routingState.startName;

      if (syncDropdown) {
        const select = document.getElementById("select-route-start");
        const poi = this.pois.find(p => Math.abs(p.lat - lat) < 0.0001 && Math.abs(p.lng - lng) < 0.0001);
        if (poi && select) select.value = poi.id;
      }
    } else {
      this.routingState.endCoord = coord;
      this.routingState.endName = name || `Vị trí (${lat.toFixed(4)}, ${lng.toFixed(4)})`;

      if (this.routingState.endMarker) {
        this.routeLayer.removeLayer(this.routingState.endMarker);
      }

      // Tạo icon End (Đỏ cờ)
      const endIcon = L.divIcon({
        className: "custom-route-pin pin-end",
        html: `<div class="route-pin-badge bg-red"><i class="fa-solid fa-flag-checkered"></i> B</div>`,
        iconSize: [32, 40],
        iconAnchor: [16, 38]
      });

      this.routingState.endMarker = L.marker(coord, { icon: endIcon, draggable: true })
        .bindPopup(`<strong>Điểm Đích (B):</strong><br/>${this.routingState.endName}<br/><small>Có thể kéo thả điểm này</small>`);
      this.routingState.endMarker.on("dragend", e => {
        const newPos = e.target.getLatLng();
        this.setRoutePoint("end", newPos.lat, newPos.lng, "Tọa độ tùy chọn", false);
        this.calculateRoute();
      });

      this.routeLayer.addLayer(this.routingState.endMarker);

      const labelEl = document.getElementById("end-point-label");
      if (labelEl) labelEl.textContent = this.routingState.endName;

      if (syncDropdown) {
        const select = document.getElementById("select-route-end");
        const poi = this.pois.find(p => Math.abs(p.lat - lat) < 0.0001 && Math.abs(p.lng - lng) < 0.0001);
        if (poi && select) select.value = poi.id;
      }
    }

    // Tự động chuyển tab sang tab Định tuyến nếu đang ở tab khác
    if (this.activeTab !== "routing") {
      this.switchTab("routing");
    }
  }

  /**
   * Bật chế độ chọn điểm trực tiếp trên bản đồ
   */
  startPickingPoint(type) {
    this.routingState.pickingMode = type;
    const btn = document.getElementById(type === "start" ? "btn-pick-start" : "btn-pick-end");
    if (btn) {
      btn.classList.add("active-picking");
      btn.innerHTML = `<i class="fa-solid fa-hand-pointer fa-beat"></i> Click bản đồ...`;
    }
  }

  /**
   * Xử lý click trên bản đồ
   */
  handleMapClick(e) {
    const { lat, lng } = e.latlng;

    // 1. Nếu đang chọn điểm đi/đến
    if (this.routingState.pickingMode) {
      const mode = this.routingState.pickingMode;
      this.routingState.pickingMode = null;

      const btn = document.getElementById(mode === "start" ? "btn-pick-start" : "btn-pick-end");
      if (btn) {
        btn.classList.remove("active-picking");
        btn.innerHTML = mode === "start"
          ? `<i class="fa-solid fa-location-crosshairs"></i> Chọn trên map`
          : `<i class="fa-solid fa-location-crosshairs"></i> Chọn trên map`;
      }

      this.setRoutePoint(mode, lat, lng, `Tọa độ (${lat.toFixed(4)}, ${lng.toFixed(4)})`, false);
      return;
    }

    // 2. Nếu đang bật công cụ Thước đo khoảng cách
    if (this.measureState.active) {
      this.addMeasurePoint(lat, lng);
      return;
    }

    // 3. Nếu đang bật công cụ Vùng đệm Buffer
    if (this.bufferState.active) {
      this.setBufferCenter(lat, lng);
      return;
    }

    // 4. Không có công cụ nào đang bật -> truy vấn thuộc tính lớp WMS tại điểm click
    this.queryWmsFeatureInfo(e);
  }

  /**
   * TÍNH QUÃNG ĐƯỜNG & TÌM ĐƯỜNG ĐI NGẮN NHẤT (ROUTING ENGINE)
   */
  async calculateRoute() {
    const { startCoord, endCoord, profile } = this.routingState;
    if (!startCoord || !endCoord) {
      alert("Vui lòng chọn đầy đủ Điểm Xuất Phát (A) và Điểm Đích (B)!");
      return;
    }

    const calcBtn = document.getElementById("btn-calc-route");
    if (calcBtn) {
      calcBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Đang tính toán lộ trình...`;
      calcBtn.disabled = true;
    }

    // Dừng mô phỏng xe chạy cũ nếu có
    this.stopSimulation();

    try {
      // Gọi module GisUtils (hỗ trợ OSRM Live + Fallback tự động)
      const routeData = await GisUtils.fetchOsrmRoute(startCoord, endCoord, profile);
      this.routingState.currentRouteData = routeData;
      this.routingState.routePoints = routeData.coordinates;

      // Xóa tuyến đường cũ
      if (this.routingState.routePolyline) {
        this.routeLayer.removeLayer(this.routingState.routePolyline);
      }

      // Vẽ tuyến đường mới với hiệu ứng đường cao tốc chuyên nghiệp
      this.routingState.routePolyline = L.polyline(routeData.coordinates, {
        color: profile === "walking" ? "#10b981" : "#2563eb",
        weight: 6,
        opacity: 0.85,
        lineCap: "round",
        lineJoin: "round",
        dashArray: profile === "walking" ? "8, 12" : null
      });

      this.routeLayer.addLayer(this.routingState.routePolyline);

      // Fit bản đồ bao trọn cả lộ trình
      this.map.fitBounds(this.routingState.routePolyline.getBounds(), {
        padding: [50, 50],
        maxZoom: 16
      });

      // Hiển thị kết quả định tuyến chi tiết
      this.renderRouteResult(routeData);

    } catch (err) {
      alert("Có lỗi khi tính toán đường đi: " + err.message);
    } finally {
      if (calcBtn) {
        calcBtn.innerHTML = `<i class="fa-solid fa-route"></i> Tìm Đường Ngắn Nhất`;
        calcBtn.disabled = false;
      }
    }
  }

  /**
   * Hiển thị bảng tóm tắt kết quả tìm đường
   */
  renderRouteResult(routeData) {
    const container = document.getElementById("route-result-container");
    if (!container) return;

    container.style.display = "block";

    const distFormatted = GisUtils.formatDistance(routeData.distance);
    const timeFormatted = GisUtils.formatDuration(routeData.duration);
    const speed = ((routeData.distance / routeData.duration) * 3.6).toFixed(1);

    // Tính khoảng cách đường chim bay để so sánh với khoảng cách đường bộ thực tế (GIS Analysis)
    const directDist = GisUtils.haversineDistance(
      this.routingState.startCoord[0], this.routingState.startCoord[1],
      this.routingState.endCoord[0], this.routingState.endCoord[1]
    );
    const directFormatted = GisUtils.formatDistance(directDist);
    const detourRatio = (routeData.distance / directDist).toFixed(2);

    let stepsHtml = "";
    routeData.steps.forEach((step, idx) => {
      stepsHtml += `
        <div class="turn-step">
          <div class="step-num">${idx + 1}</div>
          <div class="step-info">
            <p class="step-instruction">${step.instruction}</p>
            <span class="step-meta">${GisUtils.formatDistance(step.distance)} ~ ${Math.round(step.duration)}s</span>
          </div>
        </div>
      `;
    });

    container.innerHTML = `
      <div class="route-summary-box">
        <div class="route-summary-header">
          <span class="badge-source"><i class="fa-solid fa-network-wired"></i> ${routeData.source}</span>
          <span class="badge-mode"><i class="fa-solid ${this.routingState.profile === 'walking' ? 'fa-person-walking' : 'fa-motorcycle'}"></i> ${this.routingState.profile === 'walking' ? 'Đi bộ' : 'Xe máy / Ô tô'}</span>
        </div>
        <div class="route-metrics-grid">
          <div class="metric-card">
            <span class="metric-label">Tổng quãng đường</span>
            <span class="metric-val text-blue">${distFormatted}</span>
          </div>
          <div class="metric-card">
            <span class="metric-label">Thời gian dự kiến</span>
            <span class="metric-val text-green">${timeFormatted}</span>
          </div>
          <div class="metric-card">
            <span class="metric-label">Đường chim bay</span>
            <span class="metric-val text-gray">${directFormatted}</span>
          </div>
          <div class="metric-card">
            <span class="metric-label">Hệ số uốn lượn</span>
            <span class="metric-val text-amber">${detourRatio}x</span>
          </div>
        </div>

        <div class="route-sim-controls">
          <button id="btn-start-sim" class="btn-action-sim" onclick="window.app.startSimulation()">
            <i class="fa-solid fa-play"></i> Mô Phỏng Xe Chạy
          </button>
          <button id="btn-stop-sim" class="btn-action-sim btn-outline" onclick="window.app.stopSimulation()" style="display:none;">
            <i class="fa-solid fa-stop"></i> Dừng
          </button>
        </div>

        <div class="route-steps-accordion">
          <div class="accordion-title" onclick="this.nextElementSibling.classList.toggle('collapsed')">
            <span><i class="fa-solid fa-list-ol"></i> Chi tiết chỉ đường (${routeData.steps.length} bước)</span>
            <i class="fa-solid fa-chevron-down"></i>
          </div>
          <div class="route-steps-list">
            ${stepsHtml}
          </div>
        </div>
      </div>
    `;
  }

  /**
   * Đảo ngược điểm Đi và Điểm Đến
   */
  swapRoutePoints() {
    const tempCoord = this.routingState.startCoord;
    const tempName = this.routingState.startName;

    this.routingState.startCoord = this.routingState.endCoord;
    this.routingState.startName = this.routingState.endName;

    this.routingState.endCoord = tempCoord;
    this.routingState.endName = tempName;

    if (this.routingState.startCoord) {
      this.setRoutePoint("start", this.routingState.startCoord[0], this.routingState.startCoord[1], this.routingState.startName);
    }
    if (this.routingState.endCoord) {
      this.setRoutePoint("end", this.routingState.endCoord[0], this.routingState.endCoord[1], this.routingState.endName);
    }

    if (this.routingState.startCoord && this.routingState.endCoord) {
      this.calculateRoute();
    }
  }

  /**
   * Mô phỏng xe chạy dọc tuyến đường (Vehicle Animation Simulation)
   */
  startSimulation() {
    const points = this.routingState.routePoints;
    if (!points || points.length === 0) return;

    this.stopSimulation();
    this.simState.animating = true;
    this.simState.index = 0;

    const startBtn = document.getElementById("btn-start-sim");
    const stopBtn = document.getElementById("btn-stop-sim");
    if (startBtn) startBtn.style.display = "none";
    if (stopBtn) stopBtn.style.display = "inline-flex";

    // Tạo icon xe di chuyển
    const vehicleIcon = L.divIcon({
      className: "vehicle-marker-icon",
      html: `
        <div class="vehicle-marker">
          <div class="vehicle-bubble"><i class="fa-solid fa-motorcycle"></i></div>
          <div class="vehicle-ripple"></div>
        </div>
      `,
      iconSize: [36, 36],
      iconAnchor: [18, 18]
    });

    this.simState.marker = L.marker(points[0], { icon: vehicleIcon, zIndexOffset: 1000 });
    this.routeLayer.addLayer(this.simState.marker);

    const stepInterval = 120; // 120ms mỗi chặng
    this.simState.timerId = setInterval(() => {
      this.simState.index++;
      if (this.simState.index >= points.length) {
        this.stopSimulation();
        alert("🎉 Chúc mừng! Phương tiện đã hoàn thành lộ trình di chuyển.");
        return;
      }

      const currentCoord = points[this.simState.index];
      this.simState.marker.setLatLng(currentCoord);
    }, stepInterval);
  }

  /**
   * Dừng mô phỏng xe chạy
   */
  stopSimulation() {
    if (this.simState.timerId) {
      clearInterval(this.simState.timerId);
      this.simState.timerId = null;
    }
    if (this.simState.marker) {
      this.routeLayer.removeLayer(this.simState.marker);
      this.simState.marker = null;
    }
    this.simState.animating = false;

    const startBtn = document.getElementById("btn-start-sim");
    const stopBtn = document.getElementById("btn-stop-sim");
    if (startBtn) startBtn.style.display = "inline-flex";
    if (stopBtn) stopBtn.style.display = "none";
  }

  /**
   * ========================================================
   * PHÂN TÍCH VÙNG ĐỆM KHÔNG GIAN (SPATIAL BUFFER ANALYSIS)
   * ========================================================
   */
  toggleBufferTool(enable) {
    this.bufferState.active = enable;
    if (!enable) {
      this.bufferLayer.clearLayers();
      const resContainer = document.getElementById("buffer-results-container");
      if (resContainer) resContainer.style.display = "none";
    }
  }

  setBufferCenter(lat, lng) {
    this.bufferState.center = [lat, lng];
    this.updateBufferVisualization();
  }

  updateBufferVisualization() {
    if (!this.bufferState.center) return;
    const [lat, lng] = this.bufferState.center;
    const radius = this.bufferState.radius;

    this.bufferLayer.clearLayers();

    // 1. Vẽ vòng tròn Buffer
    this.bufferState.circle = L.circle([lat, lng], {
      radius: radius,
      color: "#8b5cf6",
      fillColor: "#a78bfa",
      fillOpacity: 0.25,
      weight: 2,
      dashArray: "6, 6"
    });
    this.bufferLayer.addLayer(this.bufferState.circle);

    // 2. Vẽ marker tâm Buffer
    const centerIcon = L.divIcon({
      className: "buffer-center-pin",
      html: `<div class="buffer-pin-pulse"><i class="fa-solid fa-crosshairs"></i></div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 14]
    });
    this.bufferState.centerMarker = L.marker([lat, lng], { icon: centerIcon })
      .bindPopup(`<strong>Tâm Vùng Đệm (Buffer Center)</strong><br/>Bán kính: ${GisUtils.formatDistance(radius)}`);
    this.bufferLayer.addLayer(this.bufferState.centerMarker);

    // 3. Thực hiện truy vấn lọc không gian (Spatial Intersection)
    const requestId = ++this.bufferRequestId;
    this.findPoisInBuffer(lat, lng, radius).then(insidePois => {
      if (requestId !== this.bufferRequestId) return; // đã có yêu cầu mới hơn
      this.renderBufferResults(insidePois, radius);
    });
  }

  renderBufferResults(insidePois, radius) {
    const resContainer = document.getElementById("buffer-results-container");
    if (!resContainer) return;

    resContainer.style.display = "block";

    // Phân tích đếm số lượng theo chuyên đề
    const counts = { restaurant: 0, gas_station: 0, landmark: 0, hospital: 0, university: 0 };
    insidePois.forEach(p => {
      if (counts[p.category] !== undefined) counts[p.category]++;
    });

    let itemsHtml = "";
    insidePois.forEach(p => {
      const cat = GIS_CATEGORIES[p.category];
      itemsHtml += `
        <div class="buffer-poi-item" onclick="window.app.zoomToPoi('${p.id}')">
          <span class="buffer-poi-dist">${GisUtils.formatDistance(p.distanceFromCenter)}</span>
          <div class="buffer-poi-info">
            <strong>${p.name}</strong>
            <small style="color: ${cat.color};">${cat.name}</small>
          </div>
        </div>
      `;
    });

    resContainer.innerHTML = `
      <div class="buffer-summary-card">
        <h4><i class="fa-solid fa-chart-pie"></i> Thống Kê Trong Bán Kính ${GisUtils.formatDistance(radius)}</h4>
        <p>Tìm thấy tổng cộng <strong>${insidePois.length}</strong> địa danh:</p>
        <div class="buffer-stat-badges">
          <span class="badge-cat" style="background: #ffedd5; color: #ea580c;"><i class="fa-solid fa-utensils"></i> ${counts.restaurant} Quán ăn</span>
          <span class="badge-cat" style="background: #d1fae5; color: #059669;"><i class="fa-solid fa-gas-pump"></i> ${counts.gas_station} Cây xăng</span>
          <span class="badge-cat" style="background: #fef3c7; color: #d97706;"><i class="fa-solid fa-landmark"></i> ${counts.landmark} Thắng cảnh</span>
          <span class="badge-cat" style="background: #fee2e2; color: #dc2626;"><i class="fa-solid fa-hospital"></i> ${counts.hospital} Y tế</span>
          <span class="badge-cat" style="background: #dbeafe; color: #2563eb;"><i class="fa-solid fa-graduation-cap"></i> ${counts.university} ĐH</span>
        </div>
        <div class="buffer-items-scroll">
          ${itemsHtml || '<p class="empty-note">Không có địa điểm nào trong bán kính này.</p>'}
        </div>
      </div>
    `;
  }

  /**
   * ========================================================
   * CÔNG CỤ THƯỚC ĐO KHOẢNG CÁCH (DISTANCE MEASURE TOOL)
   * ========================================================
   */
  toggleMeasureTool(enable) {
    this.measureState.active = enable;
    if (!enable) {
      this.clearMeasure();
    }
  }

  addMeasurePoint(lat, lng) {
    const point = [lat, lng];
    this.measureState.points.push(point);

    // Marker tại điểm đo
    const marker = L.circleMarker(point, {
      radius: 6,
      fillColor: "#e11d48",
      color: "#ffffff",
      weight: 2,
      fillOpacity: 1
    });
    this.measureLayer.addLayer(marker);
    this.measureState.markers.push(marker);

    // Nếu có từ 2 điểm trở lên, tính khoảng cách cộng dồn
    if (this.measureState.points.length > 1) {
      if (this.measureState.line) {
        this.measureLayer.removeLayer(this.measureState.line);
      }

      this.measureState.line = L.polyline(this.measureState.points, {
        color: "#e11d48",
        weight: 4,
        dashArray: "6, 8"
      });
      this.measureLayer.addLayer(this.measureState.line);

      // Tính tổng khoảng cách theo công thức Haversine
      let totalDist = 0;
      for (let i = 0; i < this.measureState.points.length - 1; i++) {
        const p1 = this.measureState.points[i];
        const p2 = this.measureState.points[i + 1];
        totalDist += GisUtils.haversineDistance(p1[0], p1[1], p2[0], p2[1]);
      }
      this.measureState.totalDistance = totalDist;

      const labelEl = document.getElementById("measure-total-dist");
      if (labelEl) labelEl.textContent = GisUtils.formatDistance(totalDist);
    }
  }

  clearMeasure() {
    this.measureLayer.clearLayers();
    this.measureState.points = [];
    this.measureState.markers = [];
    this.measureState.line = null;
    this.measureState.totalDistance = 0;
    const labelEl = document.getElementById("measure-total-dist");
    if (labelEl) labelEl.textContent = "0 m";
  }

  /**
   * Chuyển Tab trên Sidebar
   */
  switchTab(tabName) {
    this.activeTab = tabName;
    document.querySelectorAll(".sidebar-tab-btn").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.tab === tabName);
    });
    document.querySelectorAll(".tab-pane").forEach(pane => {
      pane.classList.toggle("active", pane.id === `tab-${tabName}`);
    });
  }

  /**
   * Cập nhật các số liệu thống kê tổng thể
   */
  updateStats() {
    const totalPoisEl = document.getElementById("stat-total-pois");
    if (totalPoisEl) totalPoisEl.textContent = this.pois.length;
  }

  /**
   * Ràng buộc các sự kiện DOM
   */
  bindEvents() {
    // 1. Chuyển Tab Sidebar
    document.querySelectorAll(".sidebar-tab-btn").forEach(btn => {
      btn.addEventListener("click", () => this.switchTab(btn.dataset.tab));
    });

    // 2. Chuyển Base Layer
    document.querySelectorAll("input[name='base-layer']").forEach(radio => {
      radio.addEventListener("change", e => this.switchBaseLayer(e.target.value));
    });

    // 3. Bật/Tắt các Layer POI
    document.querySelectorAll(".chk-poi-layer").forEach(chk => {
      chk.addEventListener("change", e => {
        const cat = e.target.dataset.cat;
        if (e.target.checked) {
          this.map.addLayer(this.poiLayers[cat]);
        } else {
          this.map.removeLayer(this.poiLayers[cat]);
        }
      });
    });

    // 4. Tìm kiếm địa điểm POI
    const searchInput = document.getElementById("poi-search-input");
    const catFilter = document.getElementById("poi-category-filter");
    if (searchInput) {
      searchInput.addEventListener("input", e => {
        this.renderPoiList(catFilter ? catFilter.value : "all", e.target.value);
      });
    }
    if (catFilter) {
      catFilter.addEventListener("change", e => {
        this.renderPoiList(e.target.value, searchInput ? searchInput.value : "");
      });
    }

    // 5. Nút Tính đường ngắn nhất
    const btnCalc = document.getElementById("btn-calc-route");
    if (btnCalc) btnCalc.addEventListener("click", () => this.calculateRoute());

    // 6. Đổi phương tiện di chuyển
    document.querySelectorAll(".btn-travel-mode").forEach(btn => {
      btn.addEventListener("click", e => {
        document.querySelectorAll(".btn-travel-mode").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        this.routingState.profile = btn.dataset.mode;
        if (this.routingState.startCoord && this.routingState.endCoord) {
          this.calculateRoute();
        }
      });
    });

    // 7. Nút đảo điểm
    const btnSwap = document.getElementById("btn-swap-route");
    if (btnSwap) btnSwap.addEventListener("click", () => this.swapRoutePoints());

    // 8. Nút chọn trên map
    const btnPickStart = document.getElementById("btn-pick-start");
    const btnPickEnd = document.getElementById("btn-pick-end");
    if (btnPickStart) btnPickStart.addEventListener("click", () => this.startPickingPoint("start"));
    if (btnPickEnd) btnPickEnd.addEventListener("click", () => this.startPickingPoint("end"));

    // 9. Dropdown đổi điểm đi / đến
    const selStart = document.getElementById("select-route-start");
    const selEnd = document.getElementById("select-route-end");
    if (selStart) selStart.addEventListener("change", () => this.handleSelectPoiChange("start"));
    if (selEnd) selEnd.addEventListener("change", () => this.handleSelectPoiChange("end"));

    // 10. Slider Bán kính Buffer
    const bufferSlider = document.getElementById("buffer-radius-slider");
    const bufferVal = document.getElementById("buffer-radius-val");
    if (bufferSlider) {
      bufferSlider.addEventListener("input", e => {
        const val = parseInt(e.target.value);
        this.bufferState.radius = val;
        if (bufferVal) bufferVal.textContent = GisUtils.formatDistance(val);
        if (this.bufferState.center) {
          this.updateBufferVisualization();
        }
      });
    }

    // 11. Bật công cụ Buffer
    const chkBuffer = document.getElementById("chk-enable-buffer");
    if (chkBuffer) {
      chkBuffer.addEventListener("change", e => {
        this.toggleBufferTool(e.target.checked);
        if (e.target.checked && !this.bufferState.center) {
          // Mặc định lấy vị trí Hồ Hoàn Kiếm làm tâm thử nghiệm
          this.setBufferCenter(21.028712, 105.852412);
        }
      });
    }

    // 12. Bật công cụ Thước đo
    const chkMeasure = document.getElementById("chk-enable-measure");
    if (chkMeasure) {
      chkMeasure.addEventListener("change", e => this.toggleMeasureTool(e.target.checked));
    }
    const btnClearMeasure = document.getElementById("btn-clear-measure");
    if (btnClearMeasure) {
      btnClearMeasure.addEventListener("click", () => this.clearMeasure());
    }
  }
}

// Khởi chạy khi tài liệu HTML sẵn sàng
document.addEventListener("DOMContentLoaded", () => {
  window.app = new HanoiGisApp();
  window.app.init();
});
