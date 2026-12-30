// 4 "trang" Deep Space (khớp với DEEP_POSES trong components/DeepSpace3D.jsx).
// `align` = phía đặt khối chữ; thiên thể 3D nằm ở phía đối diện.
// Chữ nằm trong i18n: deep.<id>.title / sub / text / s1l, s1v ...
const withStats = (t, id) => [1, 2, 3].map((n) => ({ label: t(`deep.${id}.s${n}l`), value: t(`deep.${id}.s${n}v`) }));

export const buildDeepPages = (t) => [
  {
    id: "intro",
    accent: "#9a8cff",
    align: "left",
    title: t("deep.intro.title"),
    text: t("deep.intro.text"),
  },
  {
    id: "nebula",
    accent: "#ff7ccb",
    align: "left",
    title: t("deep.nebula.title"),
    sub: t("deep.nebula.sub"),
    text: t("deep.nebula.text"),
    stats: withStats(t, "nebula"),
  },
  {
    id: "galaxy",
    accent: "#8fa4ff",
    align: "right",
    title: t("deep.galaxy.title"),
    sub: t("deep.galaxy.sub"),
    text: t("deep.galaxy.text"),
    stats: withStats(t, "galaxy"),
  },
  {
    id: "blackhole",
    accent: "#ff9a52",
    align: "left",
    title: t("deep.blackhole.title"),
    sub: t("deep.blackhole.sub"),
    text: t("deep.blackhole.text"),
    stats: withStats(t, "blackhole"),
    extra: (
      <a href="#ending" className="deep-continue">
        {t("deep.continue")}
      </a>
    ),
  },
];
