/**
 * CÁC HÀM TIỆN ÍCH VÀ THUẬT TOÁN GIS (GIS UTILITIES & SPATIAL ALGORITHMS)
 * Bao gồm:
 * 1. Tính khoảng cách trắc địa đại số cầu (Haversine Formula)
 * 2. Phân tích vùng đệm không gian (Buffer Spatial Query)
 * 3. Định tuyến đường thực tế (OSRM Real-world Network Routing & Simulation)
 * 4. Định dạng tọa độ GIS (DD sang DMS)
 */

const GisUtils = {
  // Bán kính trung bình của Trái Đất theo chuẩn WGS84 (mét)
  EARTH_RADIUS_METERS: 6371000,

  /**
   * Tính khoảng cách đường chim bay giữa 2 điểm tọa độ (Haversine Formula)
   * @param {number} lat1 Vĩ độ điểm 1
   * @param {number} lon1 Kinh độ điểm 1
   * @param {number} lat2 Vĩ độ điểm 2
   * @param {number} lon2 Kinh độ điểm 2
   * @returns {number} Khoảng cách tính bằng mét
   */
  haversineDistance(lat1, lon1, lat2, lon2) {
    const toRad = angle => (angle * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return this.EARTH_RADIUS_METERS * c;
  },

  /**
   * Định dạng khoảng cách sang chuỗi đọc thân thiện (m hoặc km)
   */
  formatDistance(meters) {
    if (meters < 1000) {
      return `${Math.round(meters)} m`;
    }
    return `${(meters / 1000).toFixed(2)} km`;
  },

  /**
   * Định dạng thời gian di chuyển (phút / giờ)
   */
  formatDuration(seconds) {
    const minutes = Math.round(seconds / 60);
    if (minutes < 60) {
      return `${minutes} phút`;
    }
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${h} giờ ${m} phút`;
  },

  /**
   * Chuyển đổi tọa độ thập phân (Decimal Degrees) sang Độ-Phút-Giây (DMS)
   */
  toDMS(decimal, isLat) {
    const direction = isLat
      ? (decimal >= 0 ? "B (N)" : "N (S)")
      : (decimal >= 0 ? "Đ (E)" : "T (W)");
    const absolute = Math.abs(decimal);
    const degrees = Math.floor(absolute);
    const minutesNotTruncated = (absolute - degrees) * 60;
    const minutes = Math.floor(minutesNotTruncated);
    const seconds = Math.floor((minutesNotTruncated - minutes) * 60);
    return `${degrees}°${minutes}'${seconds}" ${direction}`;
  },

  /**
   * Phân tích vùng đệm (Buffer Analysis):
   * Lọc tất cả các POI nằm trong bán kính radiusMeters từ tâm (centerLat, centerLng)
   */
  filterByBuffer(centerLat, centerLng, radiusMeters, poiList) {
    const results = [];
    for (const poi of poiList) {
      const dist = this.haversineDistance(centerLat, centerLng, poi.lat, poi.lng);
      if (dist <= radiusMeters) {
        results.push({
          ...poi,
          distanceFromCenter: dist
        });
      }
    }
    // Sắp xếp các điểm gần tâm nhất lên đầu
    return results.sort((a, b) => a.distanceFromCenter - b.distanceFromCenter);
  },

  /**
   * Gọi dịch vụ định tuyến OSRM để tìm đường thực tế trên mạng lưới giao thông Hà Nội
   */
  async fetchOsrmRoute(startCoord, endCoord, profile = "driving") {
    // startCoord: [lat, lng], endCoord: [lat, lng]
    // OSRM yêu cầu định dạng: {lng},{lat};{lng},{lat}
    const url = `https://router.project-osrm.org/route/v1/${profile}/${startCoord[1]},${startCoord[0]};${endCoord[1]},${endCoord[0]}?overview=full&geometries=geojson&steps=true&annotations=true`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000); // 6s timeout

    try {
      const response = await fetch(url, { signal: controller.signal });
      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`Lỗi kết nối OSRM: ${response.status}`);
      }

      const data = await response.json();
      if (data.code !== "Ok" || !data.routes || data.routes.length === 0) {
        throw new Error("Không tìm thấy tuyến đường hợp lệ từ dịch vụ định tuyến.");
      }

      const route = data.routes[0];
      // Chuyển đổi GeoJSON [lng, lat] thành Leaflet [lat, lng]
      const coordinates = route.geometry.coordinates.map(coord => [coord[1], coord[0]]);

      const steps = [];
      if (route.legs && route.legs[0] && route.legs[0].steps) {
        route.legs[0].steps.forEach((step, idx) => {
          let instruction = step.maneuver.type;
          const modifier = step.maneuver.modifier ? ` (${step.maneuver.modifier})` : "";
          const street = step.name || "Đoạn đường không tên";

          if (step.maneuver.type === "depart") {
            instruction = `Bắt đầu xuất phát trên ${street}`;
          } else if (step.maneuver.type === "turn") {
            const viModifier = {
              "left": "rẽ trái vào",
              "right": "rẽ phải vào",
              "sharp left": "rẽ gắt sang trái vào",
              "sharp right": "rẽ gắt sang phải vào",
              "slight left": "chếch sang trái vào",
              "slight right": "chếch sang phải vào",
              "straight": "tiếp tục đi thẳng trên"
            }[step.maneuver.modifier] || "rẽ vào";
            instruction = `Tại ngã rẽ, ${viModifier} ${street}`;
          } else if (step.maneuver.type === "arrive") {
            instruction = `Bạn đã đến điểm đích!`;
          } else {
            instruction = `Đi theo ${street}${modifier}`;
          }

          steps.push({
            instruction: instruction,
            distance: step.distance,
            duration: step.duration,
            location: [step.maneuver.location[1], step.maneuver.location[0]]
          });
        });
      }

      return {
        success: true,
        source: "OSRM Live Network",
        distance: route.distance, // mét
        duration: route.duration, // giây
        coordinates: coordinates,
        steps: steps
      };
    } catch (err) {
      clearTimeout(timeoutId);
      console.warn("OSRM không khả dụng hoặc bị chặn sandbox. Chuyển sang thuật toán nội suy đường phố Hà Nội:", err);
      // Fallback: Tạo lộ trình nội suy thông minh mô phỏng các trục đường chính Hà Nội
      return this.generateSimulatedRoute(startCoord, endCoord, profile);
    }
  },

  /**
   * Tạo tuyến đường mô phỏng đường phố thực tế khi ngoại tuyến hoặc không có mạng
   */
  generateSimulatedRoute(startCoord, endCoord, profile = "driving") {
    const lat1 = startCoord[0], lon1 = startCoord[1];
    const lat2 = endCoord[0], lon2 = endCoord[1];
    const directDist = this.haversineDistance(lat1, lon1, lat2, lon2);

    // Hệ số khúc khuỷu của mạng lưới đường phố đô thị Hà Nội (~ 1.35x đường chim bay)
    const urbanTortuosity = 1.35;
    const roadDist = directDist * urbanTortuosity;

    // Tốc độ di chuyển ước tính (km/h)
    const speedKmh = profile === "walking" ? 4.5 : 28; // Xe máy/ô tô nội đô ~ 28 km/h
    const durationSeconds = (roadDist / (speedKmh * 1000 / 3600));

    // Tạo các điểm bẻ góc đường phố giả lập (Grid-like Manhattan / Hanoi street curve)
    const numPoints = Math.max(5, Math.min(25, Math.floor(roadDist / 300)));
    const coordinates = [startCoord];

    for (let i = 1; i < numPoints; i++) {
      const t = i / numPoints;
      // Thêm độ lệch vuông góc nhẹ để mô phỏng hình dạng ngõ phố
      const perpAngle = Math.sin(t * Math.PI) * 0.0018 * ((i % 2 === 0) ? 1 : -0.8);
      const intermediateLat = lat1 + (lat2 - lat1) * t + perpAngle * 0.6;
      const intermediateLng = lon1 + (lon2 - lon1) * t + perpAngle;
      coordinates.push([intermediateLat, intermediateLng]);
    }
    coordinates.push(endCoord);

    const steps = [
      { instruction: "Xuất phát từ điểm hẹn, di chuyển vào tuyến đường chính", distance: roadDist * 0.2, duration: durationSeconds * 0.2 },
      { instruction: "Đi thẳng qua ngã tư đèn tín hiệu giao thông", distance: roadDist * 0.5, duration: durationSeconds * 0.5 },
      { instruction: "Chếch sang hướng tiếp cận khu vực đích đến", distance: roadDist * 0.25, duration: durationSeconds * 0.25 },
      { instruction: "Bạn đã đến vị trí cần tìm trên bản đồ Hà Nội", distance: roadDist * 0.05, duration: durationSeconds * 0.05 }
    ];

    return {
      success: true,
      source: "Mô hình mạng lưới nội bộ (GIS Fallback Engine)",
      distance: roadDist,
      duration: durationSeconds,
      coordinates: coordinates,
      steps: steps
    };
  }
};
