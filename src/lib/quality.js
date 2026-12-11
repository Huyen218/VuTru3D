import { createContext, useContext } from "react";

// Hai mức chất lượng:
//  "high": đầy đủ hiệu ứng
//  "low" : ít hạt hơn, độ phân giải thấp hơn, tắt làm mờ nền (backdrop-filter)
// Mức ban đầu đoán theo thiết bị; nếu thực tế bị giật, SpaceScene tự hạ xuống "low".
export function detectTier() {
  if (typeof window === "undefined") return "high";
  const nav = window.navigator;
  const cores = nav.hardwareConcurrency || 8;
  const memory = nav.deviceMemory || 8; // chỉ Chrome có; không có thì coi như đủ
  const phone = Math.min(window.screen.width, window.screen.height) < 700;
  const touch = window.matchMedia("(pointer: coarse)").matches;
  const saveData = nav.connection?.saveData === true;
  return phone || touch || cores <= 4 || memory <= 4 || saveData ? "low" : "high";
}

export const QualityContext = createContext("high");
export const useQuality = () => useContext(QualityContext);

// Hệ số số lượng hạt theo mức chất lượng
export const particleFactor = (tier) => (tier === "low" ? 0.45 : 1);
