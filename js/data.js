/**
 * DỮ LIỆU ĐỊA DANH KHÔNG GIAN HÀ NỘI (GIS POI DATASET)
 * Hệ quy chiếu: WGS84 (EPSG:4326) - [Vĩ độ (Lat), Kinh độ (Lng)]
 * Các đối tượng điểm (Point Features) kèm bảng thuộc tính (Attribute Table)
 */

const HANOI_POIS = [
  // ================= QUÁN ĂN & CÀ PHÊ =================
  {
    id: "res_01",
    name: "Phở Gia Truyền Bát Đàn",
    category: "restaurant",
    categoryName: "Quán Ăn & Cà Phê",
    lat: 21.035412,
    lng: 105.847835,
    address: "49 Bát Đàn, Cửa Đông, Hoàn Kiếm, Hà Nội",
    description: "Quán phở bò truyền thống nổi tiếng lâu đời bậc nhất phố cổ Hà Nội với nước dùng trong veo, ngọt thanh tự nhiên từ xương bò.",
    openingHours: "06:00 - 10:00 & 18:00 - 20:30",
    rating: 4.6,
    tags: ["phở", "bò", "truyền thống", "bát đàn", "phố cổ", "hoàn kiếm"]
  },
  {
    id: "res_02",
    name: "Phở Thìn Lò Đúc",
    category: "restaurant",
    categoryName: "Quán Ăn & Cà Phê",
    lat: 21.018520,
    lng: 105.857912,
    address: "13 Lò Đúc, Phạm Đình Hổ, Hai Bà Trưng, Hà Nội",
    description: "Nổi tiếng với món phở bò tái lăn đậm đà xào lăn cùng hành hoa ngập bát, thương hiệu vang danh quốc tế.",
    openingHours: "06:00 - 20:30",
    rating: 4.4,
    tags: ["phở thìn", "tái lăn", "lò đúc", "hai bà trưng"]
  },
  {
    id: "res_03",
    name: "Bún Chả Hương Liên (Bún Chả Obama)",
    category: "restaurant",
    categoryName: "Quán Ăn & Cà Phê",
    lat: 21.016834,
    lng: 105.853819,
    address: "24 Lê Văn Hưu, Phan Chu Trinh, Hai Bà Trưng, Hà Nội",
    description: "Nơi cựu Tổng thống Mỹ Barack Obama cùng đầu bếp Anthony Bourdain từng ghé thăm thưởng thức bún chả và nem hải sản năm 2016.",
    openingHours: "08:00 - 20:30",
    rating: 4.5,
    tags: ["bún chả", "obama", "hương liên", "lê văn hưu"]
  },
  {
    id: "res_04",
    name: "Cà Phê Trứng Giảng",
    category: "restaurant",
    categoryName: "Quán Ăn & Cà Phê",
    lat: 21.033512,
    lng: 105.853924,
    address: "39 Nguyễn Hữu Huân, Lý Thái Tổ, Hoàn Kiếm, Hà Nội",
    description: "Quán cà phê khai sinh ra món cà phê trứng trứ danh Hà thành từ năm 1946 do cụ Nguyễn Văn Giảng sáng tạo.",
    openingHours: "07:00 - 22:00",
    rating: 4.7,
    tags: ["cà phê", "cafe trứng", "giảng", "hoàn kiếm"]
  },
  {
    id: "res_05",
    name: "Chả Cá Lã Vọng",
    category: "restaurant",
    categoryName: "Quán Ăn & Cà Phê",
    lat: 21.035845,
    lng: 105.848912,
    address: "14 Chả Cá, Hàng Đào, Hoàn Kiếm, Hà Nội",
    description: "Món ăn di sản với cá lăng nướng vàng ươm, đảo cùng thì là hành hoa trên chảo mỡ sôi xèo xèo, ăn kèm bún và mắm tôm.",
    openingHours: "11:00 - 14:00 & 17:00 - 21:00",
    rating: 4.3,
    tags: ["chả cá", "lã vọng", "ẩm thực hà nội", "phố chả cá"]
  },
  {
    id: "res_06",
    name: "Bánh Mì 25",
    category: "restaurant",
    categoryName: "Quán Ăn & Cà Phê",
    lat: 21.035541,
    lng: 105.849615,
    address: "25 Hàng Cá, Hàng Đào, Hoàn Kiếm, Hà Nội",
    description: "Tiệm bánh mì giòn tan được đông đảo khách du lịch trong và ngoài nước yêu thích với nhân pate xá xíu thơm lừng.",
    openingHours: "07:00 - 21:00",
    rating: 4.8,
    tags: ["bánh mì", "bánh mì 25", "hàng cá", "hoàn kiếm"]
  },
  {
    id: "res_07",
    name: "Kem Tràng Tiền",
    category: "restaurant",
    categoryName: "Quán Ăn & Cà Phê",
    lat: 21.024921,
    lng: 105.855231,
    address: "35 Tràng Tiền, Tràng Tiền, Hoàn Kiếm, Hà Nội",
    description: "Thương hiệu kem truyền thống từ năm 1958 gắn liền với ký ức người dân thủ đô: kem que cốm, đậu xanh, ốc quế.",
    openingHours: "08:00 - 22:30",
    rating: 4.6,
    tags: ["kem", "tràng tiền", "hồ gươm", "tráng miệng"]
  },
  {
    id: "res_08",
    name: "Quán Ăn Ngon Phan Bội Châu",
    category: "restaurant",
    categoryName: "Quán Ăn & Cà Phê",
    lat: 21.024621,
    lng: 105.844318,
    address: "18 Phan Bội Châu, Cửa Nam, Hoàn Kiếm, Hà Nội",
    description: "Không gian biệt thự Pháp cổ tái hiện khu chợ ẩm thực truyền thống 3 miền với hàng trăm món ngon hấp dẫn.",
    openingHours: "07:00 - 22:00",
    rating: 4.5,
    tags: ["ẩm thực 3 miền", "quán ăn ngon", "phan bội châu"]
  },
  {
    id: "res_09",
    name: "Phở Cuốn Hương Mai Ngũ Xã",
    category: "restaurant",
    categoryName: "Quán Ăn & Cà Phê",
    lat: 21.045612,
    lng: 105.839812,
    address: "25 Ngũ Xã, Trúc Bạch, Ba Đình, Hà Nội",
    description: "Làng nghề ẩm thực Ngũ Xã bên hồ Trúc Bạch trứ danh với món phở cuốn thịt bò rau thơm và phở chiên phồng giòn rụm.",
    openingHours: "09:00 - 22:00",
    rating: 4.4,
    tags: ["phở cuốn", "hương mai", "ngũ xã", "trúc bạch", "ba đình"]
  },
  {
    id: "res_10",
    name: "Bún Đậu Cây Bàng Đại La",
    category: "restaurant",
    categoryName: "Quán Ăn & Cà Phê",
    lat: 20.998412,
    lng: 105.847514,
    address: "129 Đại La, Trương Định, Hai Bà Trưng, Hà Nội",
    description: "Mẹt bún đậu mắm tôm nóng hổi với đậu rán giòn mơ béo bùi, chả cốm dẻo thơm, dồi sụn nướng hấp dẫn.",
    openingHours: "10:00 - 15:00",
    rating: 4.5,
    tags: ["bún đậu", "đại la", "mắm tôm", "chả cốm"]
  },
  {
    id: "res_11",
    name: "Bún Bò Huế Thu Sương Cầu Giấy",
    category: "restaurant",
    categoryName: "Quán Ăn & Cà Phê",
    lat: 21.031520,
    lng: 105.789210,
    address: "107 Trần Thái Tông, Dịch Vọng Hậu, Cầu Giấy, Hà Nội",
    description: "Quán bún bò Huế đậm đà chuẩn vị miền Trung, sợi bún to, chả cua, thịt bắp bò mềm ngọt nước xương hầm thơm ngậy.",
    openingHours: "06:30 - 21:30",
    rating: 4.4,
    tags: ["bún bò huế", "cầu giấy", "trần thái tông"]
  },
  {
    id: "res_12",
    name: "Lẩu Nướng Gật Gù Cầu Giấy",
    category: "restaurant",
    categoryName: "Quán Ăn & Cà Phê",
    lat: 21.039210,
    lng: 105.798120,
    address: "72 Nguyễn Khánh Toàn, Quan Hoa, Cầu Giấy, Hà Nội",
    description: "Địa điểm tụ họp sinh viên và giới trẻ với đa dạng món lẩu thái chua cay, thịt bò nướng than hoa thơm lừng.",
    openingHours: "16:00 - 23:30",
    rating: 4.3,
    tags: ["lẩu", "nướng", "cầu giấy", "nguyễn khánh toàn"]
  },

  // ================= CÂY XĂNG (GAS STATIONS) =================
  {
    id: "gas_01",
    name: "Cây xăng Petrolimex Số 01 - Cửa Nam",
    category: "gas_station",
    categoryName: "Cây Xăng / Nhiên Liệu",
    lat: 21.029815,
    lng: 105.842718,
    address: "01 Nguyễn Thái Học, Cửa Nam, Hoàn Kiếm, Hà Nội",
    description: "Trạm xăng trung tâm thủ đô phục vụ xăng RON 95-V, E5 RON 92, dầu Diesel. Chấp nhận thanh toán thẻ ngân hàng, ví VNPAY/MoMo.",
    openingHours: "Mở cửa 24/7",
    rating: 4.6,
    tags: ["xăng", "petrolimex", "cửa nam", "nguyễn thái học", "24/7"]
  },
  {
    id: "gas_02",
    name: "Cây xăng Petrolimex Số 19 - Trần Hưng Đạo",
    category: "gas_station",
    categoryName: "Cây Xăng / Nhiên Liệu",
    lat: 21.022345,
    lng: 105.859612,
    address: "09 Trần Hưng Đạo, Phan Chu Trinh, Hoàn Kiếm, Hà Nội",
    description: "Trạm cấp phát nhiên liệu tiêu chuẩn chất lượng cao, vị trí gần Bệnh viện 108 và Nhà hát Lớn.",
    openingHours: "Mở cửa 24/7",
    rating: 4.5,
    tags: ["xăng", "petrolimex", "trần hưng đạo", "hoàn kiếm"]
  },
  {
    id: "gas_03",
    name: "Cây xăng Petrolimex Số 31 - Láng Hạ",
    category: "gas_station",
    categoryName: "Cây Xăng / Nhiên Liệu",
    lat: 21.016312,
    lng: 105.815234,
    address: "105 Láng Hạ, Đống Đa, Hà Nội",
    description: "Trạm xăng lớn trên trục đường huyết mạch Láng Hạ - Giảng Võ, trang bị trụ bơm điện tử hiện đại và hệ thống PCCC an toàn.",
    openingHours: "Mở cửa 24/7",
    rating: 4.4,
    tags: ["xăng", "petrolimex", "láng hạ", "đống đa"]
  },
  {
    id: "gas_04",
    name: "Cây xăng Petrolimex Số 45 - Giải Phóng",
    category: "gas_station",
    categoryName: "Cây Xăng / Nhiên Liệu",
    lat: 21.003120,
    lng: 105.841512,
    address: "Ngã tư Vọng, Đường Giải Phóng, Đồng Tâm, Hai Bà Trưng, Hà Nội",
    description: "Trạm xăng cửa ngõ phía nam Hà Nội, gần Bệnh viện Bạch Mai và các trường Đại học Bách Khoa, Kinh Tế.",
    openingHours: "Mở cửa 24/7",
    rating: 4.3,
    tags: ["xăng", "petrolimex", "giải phóng", "ngã tư vọng", "hai bà trưng"]
  },
  {
    id: "gas_05",
    name: "Cây xăng Petrolimex Số 24 - Hoàng Hoa Thám",
    category: "gas_station",
    categoryName: "Cây Xăng / Nhiên Liệu",
    lat: 21.039645,
    lng: 105.823412,
    address: "249 Hoàng Hoa Thám, Liễu Giai, Ba Đình, Hà Nội",
    description: "Cung cấp đầy đủ các loại xăng sinh học E5, RON 95 và dầu DO, vị trí thuận tiện ven đường Hoàng Hoa Thám giáp Hồ Tây.",
    openingHours: "05:00 - 23:00",
    rating: 4.4,
    tags: ["xăng", "petrolimex", "hoàng hoa thám", "ba đình"]
  },
  {
    id: "gas_06",
    name: "Cây xăng Petrolimex Số 11 - Cầu Giấy",
    category: "gas_station",
    categoryName: "Cây Xăng / Nhiên Liệu",
    lat: 21.036521,
    lng: 105.787612,
    address: "171 Xuân Thủy, Dịch Vọng Hậu, Cầu Giấy, Hà Nội",
    description: "Nằm đối diện Đại học Quốc Gia Hà Nội và Đại học Sư Phạm, lượng xe tiếp nhiên liệu đông đảo, thanh toán QR nhanh chóng.",
    openingHours: "Mở cửa 24/7",
    rating: 4.5,
    tags: ["xăng", "petrolimex", "xuân thủy", "cầu giấy", "đh quốc gia"]
  },
  {
    id: "gas_07",
    name: "Cây xăng PVOIL Nguyễn Trãi",
    category: "gas_station",
    categoryName: "Cây Xăng / Nhiên Liệu",
    lat: 20.994212,
    lng: 105.803512,
    address: "493 Nguyễn Trãi, Thanh Xuân Nam, Thanh Xuân, Hà Nội",
    description: "Trạm xăng dầu Tổng công ty Dầu Việt Nam PVOIL hỗ trợ thanh toán PVOIL Easy, chất lượng xăng đạt chuẩn khí thải Euro 5.",
    openingHours: "Mở cửa 24/7",
    rating: 4.4,
    tags: ["xăng", "pvoil", "nguyễn trãi", "thanh xuân"]
  },
  {
    id: "gas_08",
    name: "Cây xăng PVOIL Thái Thịnh",
    category: "gas_station",
    categoryName: "Cây Xăng / Nhiên Liệu",
    lat: 21.011823,
    lng: 105.819745,
    address: "Số 02 Thái Thịnh, Thịnh Quang, Đống Đa, Hà Nội",
    description: "Điểm tiếp nhiên liệu ngã ba Thái Thịnh - Tây Sơn, có dịch vụ thay dầu nhớt xe máy và ô tô chuyên nghiệp.",
    openingHours: "05:30 - 23:00",
    rating: 4.3,
    tags: ["xăng", "pvoil", "thái thịnh", "tây sơn", "đống đa"]
  },
  {
    id: "gas_09",
    name: "Cây xăng Petrolimex Võ Chí Công",
    category: "gas_station",
    categoryName: "Cây Xăng / Nhiên Liệu",
    lat: 21.056212,
    lng: 105.808912,
    address: "Đường Võ Chí Công, Xuân La, Tây Hồ, Hà Nội",
    description: "Trạm xăng hiện đại trên trục cao tốc hướng thẳng ra Cầu Nhật Tân và Sân bay Nội Bài, bãi đỗ rộng rãi.",
    openingHours: "Mở cửa 24/7",
    rating: 4.7,
    tags: ["xăng", "petrolimex", "võ chí công", "tây hồ", "nhật tân"]
  },
  {
    id: "gas_10",
    name: "Cây xăng Petrolimex Kim Liên",
    category: "gas_station",
    categoryName: "Cây Xăng / Nhiên Liệu",
    lat: 21.008912,
    lng: 105.836812,
    address: "Phố Đào Duy Anh, Phương Mai, Đống Đa, Hà Nội",
    description: "Trạm xăng phục vụ khu dân cư Kim Liên - Trung Tự, giao thông thông thoáng, nhân viên phục vụ tận tình.",
    openingHours: "05:00 - 22:30",
    rating: 4.5,
    tags: ["xăng", "petrolimex", "kim liên", "đào duy anh", "đống đa"]
  },

  // ================= DANH LAM THẮNG CẢNH & DI TÍCH =================
  {
    id: "land_01",
    name: "Hồ Hoàn Kiếm & Tháp Rùa",
    category: "landmark",
    categoryName: "Địa Danh & Thắng Cảnh",
    lat: 21.028712,
    lng: 105.852412,
    address: "Trung tâm Quận Hoàn Kiếm, Hà Nội",
    description: "Trái tim của Thủ đô ngàn năm văn hiến, gắn liền với truyền thuyết vua Lê Lợi trả gươm báu cho Rùa Thần, Đền Ngọc Sơn và Cầu Thê Húc.",
    openingHours: "Mở cửa tự do cả ngày",
    rating: 4.9,
    tags: ["hồ gươm", "hoàn kiếm", "tháp rùa", "đền ngọc sơn", "di tích"]
  },
  {
    id: "land_02",
    name: "Lăng Chủ tịch Hồ Chí Minh & Quảng trường Ba Đình",
    category: "landmark",
    categoryName: "Địa Danh & Thắng Cảnh",
    lat: 21.036812,
    lng: 105.834612,
    address: "02 Hùng Vương, Điện Bàn, Ba Đình, Hà Nội",
    description: "Nơi an nghỉ vĩnh hằng của Chủ tịch Hồ Chí Minh, bên cạnh là Quảng trường Ba Đình lịch sử nơi Bác đọc Tuyên ngôn Độc lập năm 1945.",
    openingHours: "07:30 - 10:30 (Trừ thứ 2 & thứ 6)",
    rating: 4.9,
    tags: ["lăng bác", "ba đình", "hồ chí minh", "quảng trường", "di tích lịch sử"]
  },
  {
    id: "land_03",
    name: "Văn Miếu - Quốc Tử Giám",
    category: "landmark",
    categoryName: "Địa Danh & Thắng Cảnh",
    lat: 21.027512,
    lng: 105.835512,
    address: "58 Quốc Tử Giám, Văn Miếu, Đống Đa, Hà Nội",
    description: "Trường đại học đầu tiên của Việt Nam xây dựng năm 1070 dưới triều vua Lý Thánh Tông, nơi lưu giữ 82 bia tiến sĩ vinh danh hiền tài.",
    openingHours: "08:00 - 17:00",
    rating: 4.8,
    tags: ["văn miếu", "quốc tử giám", "đại học", "bia tiến sĩ", "đống đa"]
  },
  {
    id: "land_04",
    name: "Hoàng Thành Thăng Long",
    category: "landmark",
    categoryName: "Địa Danh & Thắng Cảnh",
    lat: 21.034512,
    lng: 105.840212,
    address: "19C Hoàng Diệu, Điện Bàn, Ba Đình, Hà Nội",
    description: "Di sản Văn hóa Thế giới được UNESCO công nhận, quần thể di tích gắn với lịch sử kinh thành Thăng Long qua nhiều triều đại Lý, Trần, Lê.",
    openingHours: "08:00 - 17:00",
    rating: 4.8,
    tags: ["hoàng thành", "thăng long", "unesco", "di sản", "ba đình"]
  },
  {
    id: "land_05",
    name: "Cầu Long Biên",
    category: "landmark",
    categoryName: "Địa Danh & Thắng Cảnh",
    lat: 21.043512,
    lng: 105.856612,
    address: "Bắc qua sông Hồng, nối Hoàn Kiếm và Long Biên, Hà Nội",
    description: "Cây cầu thép lịch sử hơn 120 năm tuổi do Pháp xây dựng (1898-1902), biểu tượng của sự kiên cường và chứng nhân lịch sử thủ đô.",
    openingHours: "Lưu thông tự do",
    rating: 4.7,
    tags: ["cầu long biên", "sông hồng", "lịch sử", "hoàn kiếm", "long biên"]
  },
  {
    id: "land_06",
    name: "Nhà hát Lớn Hà Nội",
    category: "landmark",
    categoryName: "Địa Danh & Thắng Cảnh",
    lat: 21.024512,
    lng: 105.857612,
    address: "01 Tràng Tiền, Phan Chu Trinh, Hoàn Kiếm, Hà Nội",
    description: "Công trình kiến trúc Tân cổ điển Pháp tuyệt mỹ mô phỏng Nhà hát Opéra Garnier Paris, trung tâm nghệ thuật giao hưởng biểu diễn.",
    openingHours: "Theo lịch biểu diễn",
    rating: 4.8,
    tags: ["nhà hát lớn", "tràng tiền", "kiến trúc pháp", "hoàn kiếm"]
  },
  {
    id: "land_07",
    name: "Chùa Trấn Quốc (Hồ Tây)",
    category: "landmark",
    categoryName: "Địa Danh & Thắng Cảnh",
    lat: 21.047812,
    lng: 105.836812,
    address: "Đường Thanh Niên, Yên Phụ, Tây Hồ, Hà Nội",
    description: "Ngôi chùa cổ nhất thủ đô với niên đại hơn 1500 năm, nằm trên hòn đảo xanh ngát giữa làn nước biếc Hồ Tây và hồ Trúc Bạch.",
    openingHours: "07:30 - 17:30",
    rating: 4.7,
    tags: ["chùa trấn quốc", "hồ tây", "chùa cổ", "đường thanh niên", "tây hồ"]
  },
  {
    id: "land_08",
    name: "Di tích Lịch sử Nhà tù Hỏa Lò",
    category: "landmark",
    categoryName: "Địa Danh & Thắng Cảnh",
    lat: 21.025312,
    lng: 105.846512,
    address: "01 Hỏa Lò, Trần Hưng Đạo, Hoàn Kiếm, Hà Nội",
    description: "Di tích lịch sử cách mạng nổi tiếng với các tour trải nghiệm đêm xúc động, nơi từng giam giữ các chiến sĩ yêu nước và phi công Mỹ.",
    openingHours: "08:00 - 17:00",
    rating: 4.9,
    tags: ["nhà tù hỏa lò", "di tích", "hỏa lò", "hoàn kiếm"]
  },
  {
    id: "land_09",
    name: "Nhà thờ Lớn Hà Nội (St. Joseph's Cathedral)",
    category: "landmark",
    categoryName: "Địa Danh & Thắng Cảnh",
    lat: 21.028812,
    lng: 105.849512,
    address: "40 Nhà Chung, Hàng Trống, Hoàn Kiếm, Hà Nội",
    description: "Công trình kiến trúc Gothic phục hưng khánh thành năm 1886, trung tâm sinh hoạt tôn giáo và điểm check-in văn hóa quen thuộc.",
    openingHours: "08:00 - 11:30 & 14:00 - 18:00",
    rating: 4.7,
    tags: ["nhà thờ lớn", "kiến trúc gothic", "nhà chung", "hoàn kiếm"]
  },

  // ================= BỆNH VIỆN & CƠ SỞ Y TẾ =================
  {
    id: "hosp_01",
    name: "Bệnh viện Bạch Mai",
    category: "hospital",
    categoryName: "Bệnh Viện & Y Tế",
    lat: 21.002812,
    lng: 105.840812,
    address: "78 Giải Phóng, Phương Mai, Đống Đa, Hà Nội",
    description: "Bệnh viện đa khoa hạng đặc biệt tuyến cuối lớn nhất miền Bắc, trung tâm cấp cứu A9 và điều trị hồi sức tích cực hàng đầu.",
    openingHours: "Cấp cứu 24/7",
    rating: 4.5,
    tags: ["bệnh viện", "bạch mai", "giải phóng", "đặc biệt", "cấp cứu"]
  },
  {
    id: "hosp_02",
    name: "Bệnh viện Hữu nghị Việt Đức",
    category: "hospital",
    categoryName: "Bệnh Viện & Y Tế",
    lat: 21.027912,
    lng: 105.848812,
    address: "40 Tràng Thi, Hàng Bông, Hoàn Kiếm, Hà Nội",
    description: "Trung tâm phẫu thuật ngoại khoa và ghép tạng hàng đầu Việt Nam với đội ngũ giáo sư, bác sĩ ngoại khoa danh tiếng.",
    openingHours: "Cấp cứu 24/7",
    rating: 4.6,
    tags: ["bệnh viện", "việt đức", "ngoại khoa", "tràng thi", "hoàn kiếm"]
  },
  {
    id: "hosp_03",
    name: "Bệnh viện Trung ương Quân đội 108",
    category: "hospital",
    categoryName: "Bệnh Viện & Y Tế",
    lat: 21.019412,
    lng: 105.861512,
    address: "01 Trần Hưng Đạo, Bạch Đằng, Hai Bà Trưng, Hà Nội",
    description: "Bệnh viện đa khoa, chuyên khoa sâu hạng đặc biệt trực thuộc Bộ Quốc phòng với cơ sở vật chất tòa nhà thông minh hiện đại.",
    openingHours: "Cấp cứu 24/7",
    rating: 4.7,
    tags: ["bệnh viện 108", "quân đội", "trần hưng đạo", "hai bà trưng"]
  },
  {
    id: "hosp_04",
    name: "Bệnh viện Nhi Trung ương",
    category: "hospital",
    categoryName: "Bệnh Viện & Y Tế",
    lat: 21.024512,
    lng: 105.807812,
    address: "18/879 La Thành, Láng Thượng, Đống Đa, Hà Nội",
    description: "Bệnh viện chuyên khoa Nhi tuyến cuối hàng đầu cả nước chuyên chăm sóc, điều trị và phẫu thuật nhi khoa kỹ thuật cao.",
    openingHours: "Cấp cứu 24/7",
    rating: 4.6,
    tags: ["bệnh viện nhi", "nhi trung ương", "đê la thành", "đống đa"]
  },
  {
    id: "hosp_05",
    name: "Bệnh viện Đại học Y Hà Nội",
    category: "hospital",
    categoryName: "Bệnh Viện & Y Tế",
    lat: 21.005312,
    lng: 105.831512,
    address: "01 Tôn Thất Tùng, Kim Liên, Đống Đa, Hà Nội",
    description: "Mô hình viện - trường kết hợp điều trị hiện đại, thân thiện, ứng dụng công nghệ chẩn đoán hình ảnh và nội soi tiên tiến.",
    openingHours: "07:00 - 17:00 & Cấp cứu 24/7",
    rating: 4.6,
    tags: ["đại học y", "tôn thất tùng", "đống đa", "bác sĩ"]
  },

  // ================= TRƯỜNG ĐẠI HỌC =================
  {
    id: "uni_01",
    name: "Đại học Bách Khoa Hà Nội",
    category: "university",
    categoryName: "Trường Đại Học",
    lat: 21.004912,
    lng: 105.843312,
    address: "01 Đại Cồ Việt, Bách Khoa, Hai Bà Trưng, Hà Nội",
    description: "Đại học kỹ thuật hàng đầu Việt Nam thành lập năm 1956, cái nôi đào tạo kỹ sư công nghệ thông tin và khoa học kỹ thuật.",
    openingHours: "07:00 - 18:00",
    rating: 4.8,
    tags: ["bách khoa", "hust", "đại cồ việt", "kỹ thuật"]
  },
  {
    id: "uni_02",
    name: "Đại học Quốc gia Hà Nội (VNU)",
    category: "university",
    categoryName: "Trường Đại Học",
    lat: 21.037212,
    lng: 105.782512,
    address: "144 Xuân Thủy, Dịch Vọng Hậu, Cầu Giấy, Hà Nội",
    description: "Trung tâm đào tạo đại học và nghiên cứu khoa học đa ngành chất lượng cao hàng đầu cả nước.",
    openingHours: "07:30 - 17:30",
    rating: 4.8,
    tags: ["đhqg", "vnu", "xuân thủy", "cầu giấy"]
  },
  {
    id: "uni_03",
    name: "Đại học Kinh tế Quốc dân (NEU)",
    category: "university",
    categoryName: "Trường Đại Học",
    lat: 21.000212,
    lng: 105.842512,
    address: "207 Giải Phóng, Đồng Tâm, Hai Bà Trưng, Hà Nội",
    description: "Trường đại học trọng điểm quốc gia về kinh tế, quản lý và quản trị kinh doanh với Tòa nhà Thế kỷ ấn tượng.",
    openingHours: "07:00 - 18:00",
    rating: 4.8,
    tags: ["neu", "kinh tế quốc dân", "giải phóng"]
  },
  {
    id: "uni_04",
    name: "Đại học Ngoại thương (FTU)",
    category: "university",
    categoryName: "Trường Đại Học",
    lat: 21.024012,
    lng: 105.805512,
    address: "91 Chùa Láng, Láng Thượng, Đống Đa, Hà Nội",
    description: "Trường đại học danh tiếng đào tạo tài năng kinh tế đối ngoại, kinh doanh quốc tế và thương mại điện tử.",
    openingHours: "07:30 - 17:30",
    rating: 4.8,
    tags: ["ngoại thương", "ftu", "chùa láng", "đống đa"]
  },
  {
    id: "uni_05",
    name: "Đại học Sư phạm Hà Nội (HNUE)",
    category: "university",
    categoryName: "Trường Đại Học",
    lat: 21.037112,
    lng: 105.783612,
    address: "136 Xuân Thủy, Dịch Vọng Hậu, Cầu Giấy, Hà Nội",
    description: "Trường đại học trọng điểm về đào tạo giáo viên, giảng viên và nghiên cứu khoa học giáo dục hàng đầu cả nước.",
    openingHours: "07:30 - 17:30",
    rating: 4.7,
    tags: ["sư phạm", "hnue", "xuân thủy", "cầu giấy"]
  }
];

// Định nghĩa phân loại lớp dữ liệu GIS
const GIS_CATEGORIES = {
  restaurant: {
    id: "restaurant",
    name: "Quán Ăn & Cà Phê",
    color: "#EA580C", // Cam đậm
    bgColor: "#FFEDD5",
    iconName: "utensils",
    markerSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="20" height="20"><path d="M18.06 22.99h1.66c.84 0 1.53-.64 1.63-1.48L23 5.05h-5V1c0-.55-.45-1-1-1s-1 .45-1 1v4.05h-2.12c-.52 0-.96.38-1.03.9L12.06 18c-.06.49.12.98.48 1.34.36.36.85.56 1.35.56h4.17v3.09zm-8.8-19.16C9.26 1.6 7.42 0 5.23 0 3.03 0 1.2 1.61 1.2 3.83c0 1.83 1.22 3.37 2.87 3.73v14.43c0 .55.45 1 1 1s1-.45 1-1V7.56c1.65-.36 2.87-1.9 2.19-3.73z"/></svg>`
  },
  gas_station: {
    id: "gas_station",
    name: "Cây Xăng / Nhiên Liệu",
    color: "#059669", // Xanh ngọc lục bảo
    bgColor: "#D1FAE5",
    iconName: "gas-pump",
    markerSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="20" height="20"><path d="M19.77 7.23l.01-.01-3.72-3.72L15 4.56l2.11 2.11c-.94.36-1.61 1.27-1.61 2.33v10.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5V11h1v6.5c0 1.93-1.57 3.5-3.5 3.5h-1c-.28 0-.5-.22-.5-.5V3c0-1.1-.9-2-2-2H4C2.9 1 2 1.9 2 3v18c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2v-1.5h1.5c2.48 0 4.5-2.02 4.5-4.5V9.41c0-.86-.35-1.65-.93-2.18zM12 10H4V4h8v6z"/></svg>`
  },
  landmark: {
    id: "landmark",
    name: "Địa Danh & Thắng Cảnh",
    color: "#D97706", // Vàng hổ phách
    bgColor: "#FEF3C7",
    iconName: "landmark",
    markerSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="20" height="20"><path d="M12 2L1 7.5V9h22V7.5L12 2zM3 10v9h3v-9H3zm6 0v9h3v-9H9zm6 0v9h3v-9h-3zm6 0v9h3v-9h-3zM1 20v2h22v-2H1z"/></svg>`
  },
  hospital: {
    id: "hospital",
    name: "Bệnh Viện & Y Tế",
    color: "#DC2626", // Đỏ cờ
    bgColor: "#FEE2E2",
    iconName: "hospital",
    markerSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="20" height="20"><path d="M19 3H5c-1.1 0-1.99.9-1.99 2L3 19c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-1 11h-4v4h-4v-4H6v-4h4V6h4v4h4v4z"/></svg>`
  },
  university: {
    id: "university",
    name: "Trường Đại Học",
    color: "#2563EB", // Xanh dương
    bgColor: "#DBEAFE",
    iconName: "graduation-cap",
    markerSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="20" height="20"><path d="M12 3L1 9l11 6 9-4.91V17h2V9L12 3zM5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82z"/></svg>`
  }
};
