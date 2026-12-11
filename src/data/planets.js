// Một nơi duy nhất chứa dữ liệu hành tinh: thông số 3D + nội dung hiển thị.
const basePlanets = [
  {
    id: "mercury", name: "MERCURY", vi: "Sao Thủy", color: "#b5b5b5",
    texture: "/textures/mercury.webp", size: 0.16, distance: 2, orbitSpeed: 0.8, rotationSpeed: 0.3, orbitAngle: 0,
    description: "Hành tinh gần Mặt Trời nhất. Sao Thủy có bề mặt đầy miệng núi lửa và nhiệt độ thay đổi rất lớn giữa ngày và đêm.",
    fromSun: "57,9 triệu km", diameter: "4.879 km", year: "88 ngày",
    fact: "Một ngày Mặt Trời trên Sao Thủy dài khoảng 176 ngày Trái Đất — dài hơn cả một năm của nó.",
  },
  {
    id: "venus", name: "VENUS", vi: "Sao Kim", color: "#d8a76b",
    texture: "/textures/venus.webp", size: 0.28, distance: 2.9, orbitSpeed: 0.55, rotationSpeed: -0.1, orbitAngle: 0.9,
    description: "Sao Kim sở hữu bầu khí quyển dày đặc, chủ yếu là carbon dioxide và là hành tinh nóng nhất trong hệ Mặt Trời.",
    fromSun: "108,2 triệu km", diameter: "12.104 km", year: "225 ngày",
    fact: "Sao Kim tự quay ngược chiều so với hầu hết các hành tinh, nên ở đó Mặt Trời mọc ở phía tây.",
  },
  {
    id: "earth", name: "EARTH", vi: "Trái Đất", color: "#4d9fff",
    texture: "/textures/earth_planet.webp", moon: true, size: 0.3, distance: 3.9, orbitSpeed: 0.4, rotationSpeed: 0.8, orbitAngle: 2,
    description: "Ngôi nhà của chúng ta, nơi duy nhất hiện được biết đến có sự sống. Trái Đất sở hữu đại dương, khí quyển và hệ sinh thái phong phú.",
    fromSun: "149,6 triệu km", diameter: "12.742 km", year: "365 ngày",
    fact: "Khoảng 71% bề mặt Trái Đất được bao phủ bởi nước.",
  },
  {
    id: "mars", name: "MARS", vi: "Sao Hỏa", color: "#e36d4b",
    texture: "/textures/mars.webp", size: 0.23, distance: 4.9, orbitSpeed: 0.32, rotationSpeed: 0.75, orbitAngle: 3,
    description: "Hành tinh đỏ với những sa mạc rộng lớn, núi lửa khổng lồ và dấu tích cho thấy nước từng tồn tại trên bề mặt.",
    fromSun: "227,9 triệu km", diameter: "6.779 km", year: "687 ngày",
    fact: "Olympus Mons trên Sao Hỏa cao khoảng 22 km — ngọn núi lửa lớn nhất hệ Mặt Trời.",
  },
  {
    id: "jupiter", name: "JUPITER", vi: "Sao Mộc", color: "#d6a477",
    texture: "/textures/jupiter.webp", size: 0.72, distance: 6.6, orbitSpeed: 0.18, rotationSpeed: 1, orbitAngle: 4,
    description: "Hành tinh lớn nhất hệ Mặt Trời, nổi bật với các dải mây khổng lồ và Vết Đỏ Lớn – một cơn bão tồn tại lâu dài.",
    fromSun: "778,6 triệu km", diameter: "139.820 km", year: "11,86 năm",
    fact: "Khối lượng của Sao Mộc lớn hơn tổng khối lượng của tất cả các hành tinh còn lại cộng lại.",
  },
  {
    id: "saturn", name: "SATURN", vi: "Sao Thổ", color: "#d6bd91", ring: true,
    texture: "/textures/saturn.webp", size: 0.62, distance: 8.5, orbitSpeed: 0.12, rotationSpeed: 0.85, orbitAngle: 5,
    description: "Nổi tiếng với hệ thống vành đai tuyệt đẹp được tạo thành từ vô số hạt băng, đá và bụi.",
    fromSun: "1,43 tỷ km", diameter: "116.460 km", year: "29,4 năm",
    fact: "Sao Thổ nhẹ hơn nước về khối lượng riêng — nếu có một đại dương đủ lớn, nó sẽ nổi.",
  },
  {
    id: "uranus", name: "URANUS", vi: "Sao Thiên Vương", color: "#77d8df",
    texture: "/textures/uranus.webp", size: 0.4, distance: 10.3, orbitSpeed: 0.08, rotationSpeed: 0.55, orbitAngle: 1.5,
    description: "Một hành tinh băng khổng lồ có màu xanh lục lam. Trục quay nghiêng rất lớn khiến nó có chuyển động đặc biệt.",
    fromSun: "2,87 tỷ km", diameter: "50.724 km", year: "84 năm",
    fact: "Trục quay nghiêng khoảng 98° khiến Sao Thiên Vương trông như đang lăn quanh Mặt Trời.",
  },
  {
    id: "neptune", name: "NEPTUNE", vi: "Sao Hải Vương", color: "#4779e8",
    texture: "/textures/neptune.webp", size: 0.39, distance: 12, orbitSpeed: 0.06, rotationSpeed: 0.5, orbitAngle: 2.8,
    description: "Hành tinh xa Mặt Trời nhất, có màu xanh đậm và những luồng gió cực mạnh trong khí quyển.",
    fromSun: "4,50 tỷ km", diameter: "49.244 km", year: "164,8 năm",
    fact: "Gió trên Sao Hải Vương có thể vượt 2.000 km/h — nhanh nhất trong hệ Mặt Trời.",
  },
];

// Số liệu dùng để tính toán:
//  periodDays: độ dài một năm (ngày Trái Đất)
//  distanceKm: khoảng cách trung bình tới Mặt Trời
//  gravity   : trọng lực bề mặt so với Trái Đất (với hành tinh khí: tại mức áp suất 1 bar)
const physics = {
  mercury: { periodDays: 87.97, distanceKm: 57.9e6, gravity: 0.378 },
  venus: { periodDays: 224.7, distanceKm: 108.2e6, gravity: 0.907 },
  earth: { periodDays: 365.256, distanceKm: 149.6e6, gravity: 1 },
  mars: { periodDays: 686.98, distanceKm: 227.9e6, gravity: 0.377 },
  jupiter: { periodDays: 4332.6, distanceKm: 778.6e6, gravity: 2.528 },
  saturn: { periodDays: 10759.2, distanceKm: 1433.5e6, gravity: 1.065 },
  uranus: { periodDays: 30688.5, distanceKm: 2872.5e6, gravity: 0.886 },
  neptune: { periodDays: 60182, distanceKm: 4495.1e6, gravity: 1.137 },
};

export const planets = basePlanets.map((planet) => ({ ...planet, ...physics[planet.id] }));
export const MOON = { id: "moon", name: "MOON", vi: "Mặt Trăng", color: "#c8ccd6", gravity: 0.1654 };
