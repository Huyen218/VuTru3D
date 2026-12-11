// 3 "trang" so sánh kích thước (khớp với SCALE_POSES trong components/ScaleCompare3D.jsx).
// Chữ nằm trong i18n: scale.<id>.title / sub / text / s1l, s1v ...
const items = [
  { id: "earth", accent: "#4d9fff" },
  { id: "jupiter", accent: "#d6a477" },
  { id: "sun", accent: "#ffb457" },
];

export const buildScalePages = (t) =>
  items.map(({ id, accent }) => ({
    id,
    accent,
    layout: "bottom",
    title: t(`scale.${id}.title`),
    sub: t(`scale.${id}.sub`),
    text: t(`scale.${id}.text`),
    stats: [1, 2, 3].map((n) => ({ label: t(`scale.${id}.s${n}l`), value: t(`scale.${id}.s${n}v`) })),
  }));
