// Các trận mưa sao băng lặp lại hằng năm (theo lịch của International Meteor Organization).
// peak / start / end: [tháng, ngày] — ngày cực đại có thể lệch khoảng ±1 ngày mỗi năm.
// zhr: số sao băng tối đa mỗi giờ khi trời rất tối và quang.
// parent: { kind: "comet" | "asteroid", name } — thiên thể để lại mảnh vụn
export const showers = [
  { id: "quadrantids", peak: [1, 3], start: [12, 28], end: [1, 12], zhr: 110, radiant: "bootes", parent: { kind: "asteroid", name: "2003 EH1" } },
  { id: "lyrids", peak: [4, 22], start: [4, 14], end: [4, 30], zhr: 18, radiant: "lyra", parent: { kind: "comet", name: "C/1861 G1 (Thatcher)" } },
  { id: "etaAquariids", peak: [5, 6], start: [4, 19], end: [5, 28], zhr: 50, radiant: "aquarius", parent: { kind: "comet", name: "1P/Halley" } },
  { id: "deltaAquariids", peak: [7, 30], start: [7, 12], end: [8, 23], zhr: 25, radiant: "aquarius", parent: null },
  { id: "perseids", peak: [8, 12], start: [7, 17], end: [8, 24], zhr: 100, radiant: "perseus", parent: { kind: "comet", name: "109P/Swift–Tuttle" } },
  { id: "orionids", peak: [10, 21], start: [10, 2], end: [11, 7], zhr: 20, radiant: "orion", parent: { kind: "comet", name: "1P/Halley" } },
  { id: "leonids", peak: [11, 17], start: [11, 6], end: [11, 30], zhr: 15, radiant: "leo", parent: { kind: "comet", name: "55P/Tempel–Tuttle" } },
  { id: "geminids", peak: [12, 14], start: [12, 4], end: [12, 20], zhr: 150, radiant: "gemini", parent: { kind: "asteroid", name: "3200 Phaethon" } },
  { id: "ursids", peak: [12, 22], start: [12, 17], end: [12, 26], zhr: 10, radiant: "ursaMinor", parent: { kind: "comet", name: "8P/Tuttle" } },
];
