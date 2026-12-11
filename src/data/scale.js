// 3 "trang" so sánh kích thước (khớp với SCALE_POSES trong components/ScaleCompare3D.jsx)
export const scalePages = [
  {
    id: "earth",
    accent: "#4d9fff",
    layout: "bottom",
    title: "Trái Đất",
    sub: "Mốc để so sánh",
    text: "Hãy bắt đầu từ ngôi nhà của chúng ta. Đường kính chưa tới 13.000 km: nhỏ bé, nhưng là nơi duy nhất được biết đến có sự sống.",
    stats: [
      { value: "12.742 km", label: "Đường kính" },
      { value: "Gấp 1 lần", label: "So với Trái Đất" },
      { value: "71%", label: "Bề mặt phủ nước" },
    ],
  },
  {
    id: "jupiter",
    accent: "#d6a477",
    layout: "bottom",
    title: "Sao Mộc",
    sub: "Gấp 11 lần Trái Đất",
    text: "Chỉ riêng Vết Đỏ Lớn đã đủ rộng để chứa cả Trái Đất. Sao Mộc rộng hơn Trái Đất hơn 11 lần.",
    stats: [
      { value: "139.820 km", label: "Đường kính" },
      { value: "Gấp 11,2 lần", label: "So với Trái Đất" },
      { value: "~1.300", label: "Số Trái Đất xếp vừa" },
    ],
  },
  {
    id: "sun",
    accent: "#ffb457",
    layout: "bottom",
    title: "Mặt Trời",
    sub: "Gấp 109 lần Trái Đất",
    text: "Có thể xếp hơn một triệu Trái Đất vào bên trong Mặt Trời. Vậy mà nó chỉ là một ngôi sao cỡ trung bình.",
    stats: [
      { value: "1.391.000 km", label: "Đường kính" },
      { value: "Gấp 109 lần", label: "So với Trái Đất" },
      { value: "~1,3 triệu", label: "Số Trái Đất xếp vừa" },
    ],
  },
];
