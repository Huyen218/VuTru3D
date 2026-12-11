// 4 "trang" Deep Space (khớp với DEEP_POSES trong components/DeepSpace3D.jsx).
// `align` = phía đặt khối chữ; thiên thể 3D nằm ở phía đối diện.
export const deepPages = [
  {
    id: "intro",
    accent: "#9a8cff",
    align: "left",
    title: "Vũ trụ sâu thẳm",
    text: "Rời khỏi những hành tinh quen thuộc để bước vào thế giới của tinh vân, thiên hà và những hiện tượng bí ẩn nhất vũ trụ.",
  },
  {
    id: "nebula",
    accent: "#ff7ccb",
    align: "left",
    title: "Tinh vân",
    sub: "Nơi các ngôi sao ra đời",
    text: "Những đám mây khổng lồ gồm khí và bụi vũ trụ. Dưới tác động của lực hấp dẫn, chúng co lại và hình thành những ngôi sao mới.",
    stats: [
      { value: "Tinh vân Orion", label: "Ví dụ" },
      { value: "~1.350 năm ánh sáng", label: "Cách Trái Đất" },
      { value: "~24 năm ánh sáng", label: "Bề ngang" },
    ],
  },
  {
    id: "galaxy",
    accent: "#8fa4ff",
    align: "right",
    title: "Thiên hà",
    sub: "Những hòn đảo của vũ trụ",
    text: "Thiên hà là hệ thống khổng lồ gồm sao, khí, bụi và vật chất tối, được liên kết với nhau bởi lực hấp dẫn.",
    stats: [
      { value: "Dải Ngân Hà", label: "Ví dụ" },
      { value: "~100.000 năm ánh sáng", label: "Bề ngang" },
      { value: "Hàng trăm tỷ", label: "Số ngôi sao" },
    ],
  },
  {
    id: "blackhole",
    accent: "#ff9a52",
    align: "left",
    title: "Hố đen",
    sub: "Ranh giới không thể quay lại",
    text: "Hố đen là vùng không-thời gian có lực hấp dẫn cực mạnh. Qua chân trời sự kiện, ánh sáng cũng không thể thoát ra.",
    stats: [
      { value: "Sagittarius A*", label: "Ví dụ" },
      { value: "~26.000 năm ánh sáng", label: "Cách Trái Đất" },
      { value: "~4 triệu Mặt Trời", label: "Khối lượng" },
    ],
    extra: (
      <a href="#ending" className="deep-continue">
        Tiếp tục hành trình
      </a>
    ),
  },
];
