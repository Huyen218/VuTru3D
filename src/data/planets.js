// Dữ liệu hành tinh: thông số 3D + số liệu vật lý.
// Chữ hiển thị (tên, mô tả, câu chuyện) nằm trong src/i18n/vi.js và en.js.
//  periodDays: độ dài một năm (ngày Trái Đất)
//  distanceKm: khoảng cách trung bình tới Mặt Trời
//  gravity   : trọng lực bề mặt so với Trái Đất (hành tinh khí: tại mức áp suất 1 bar)
//  diameterKm: đường kính
//  meanTempC : nhiệt độ trung bình (°C; hành tinh khí: tại mức áp suất 1 bar)
//  rotationHours: thời gian quay một vòng quanh trục (giờ)
//  moons / moonsPlus: số mặt trăng đã biết (moonsPlus = "hơn"; số này tăng khi có phát hiện mới)
//  air: "yes" nếu người thở được; solid: có bề mặt rắn để đứng
export const planets = [
  {
    id: "mercury", color: "#b5b5b5",
    texture: "/textures/mercury.webp", size: 0.16, distance: 2, orbitSpeed: 0.8, rotationSpeed: 0.3, orbitAngle: 0,
    periodDays: 87.97, distanceKm: 57900000, gravity: 0.378, diameterKm: 4879,
    meanTempC: 167, rotationHours: 1407.6, moons: 0, moonsPlus: false, air: "no", solid: true,
  },
  {
    id: "venus", color: "#d8a76b",
    texture: "/textures/venus.webp", size: 0.28, distance: 2.9, orbitSpeed: 0.55, rotationSpeed: -0.1, orbitAngle: 0.9,
    periodDays: 224.7, distanceKm: 108200000, gravity: 0.907, diameterKm: 12104,
    meanTempC: 464, rotationHours: 5832.5, moons: 0, moonsPlus: false, air: "no", solid: true,
  },
  {
    id: "earth", color: "#4d9fff", moon: true,
    texture: "/textures/earth_planet.webp", size: 0.3, distance: 3.9, orbitSpeed: 0.4, rotationSpeed: 0.8, orbitAngle: 2,
    periodDays: 365.256, distanceKm: 149600000, gravity: 1, diameterKm: 12742,
    meanTempC: 15, rotationHours: 23.93, moons: 1, moonsPlus: false, air: "yes", solid: true,
  },
  {
    id: "mars", color: "#e36d4b",
    texture: "/textures/mars.webp", size: 0.23, distance: 4.9, orbitSpeed: 0.32, rotationSpeed: 0.75, orbitAngle: 3,
    periodDays: 686.98, distanceKm: 227900000, gravity: 0.377, diameterKm: 6779,
    meanTempC: -65, rotationHours: 24.62, moons: 2, moonsPlus: false, air: "no", solid: true,
  },
  {
    id: "jupiter", color: "#d6a477",
    texture: "/textures/jupiter.webp", size: 0.72, distance: 6.6, orbitSpeed: 0.18, rotationSpeed: 1, orbitAngle: 4,
    periodDays: 4332.6, distanceKm: 778600000, gravity: 2.528, diameterKm: 139820,
    meanTempC: -110, rotationHours: 9.93, moons: 90, moonsPlus: true, air: "no", solid: false,
  },
  {
    id: "saturn", color: "#d6bd91", ring: true,
    texture: "/textures/saturn.webp", size: 0.62, distance: 8.5, orbitSpeed: 0.12, rotationSpeed: 0.85, orbitAngle: 5,
    periodDays: 10759.2, distanceKm: 1433500000, gravity: 1.065, diameterKm: 116460,
    meanTempC: -140, rotationHours: 10.66, moons: 270, moonsPlus: true, air: "no", solid: false,
  },
  {
    id: "uranus", color: "#77d8df",
    texture: "/textures/uranus.webp", size: 0.4, distance: 10.3, orbitSpeed: 0.08, rotationSpeed: 0.55, orbitAngle: 1.5,
    periodDays: 30688.5, distanceKm: 2872500000, gravity: 0.886, diameterKm: 50724,
    meanTempC: -195, rotationHours: 17.24, moons: 28, moonsPlus: false, air: "no", solid: false,
  },
  {
    id: "neptune", color: "#4779e8",
    texture: "/textures/neptune.webp", size: 0.39, distance: 12, orbitSpeed: 0.06, rotationSpeed: 0.5, orbitAngle: 2.8,
    periodDays: 60182, distanceKm: 4495100000, gravity: 1.137, diameterKm: 49244,
    meanTempC: -200, rotationHours: 16.11, moons: 16, moonsPlus: false, air: "no", solid: false,
  },
];
export const MOON = { id: "moon", color: "#c8ccd6", gravity: 0.1654 };
