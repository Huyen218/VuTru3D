import { useEffect, useState } from "react";
import { useProgress } from "@react-three/drei";
import { useLang } from "../i18n/context";

// Màn hình chờ: theo dõi tiến độ tải texture, xong thì mờ dần rồi gỡ khỏi DOM.
export default function Loader({ onDone }) {
  const { progress } = useProgress();
  const { t } = useLang();
  const [finished, setFinished] = useState(false);
  const [gone, setGone] = useState(false);

  // Hoàn tất khi tải đủ 100%, hoặc sau 12 giây để không bao giờ bị kẹt
  useEffect(() => {
    if (progress >= 100) {
      const t = setTimeout(() => setFinished(true), 450);
      return () => clearTimeout(t);
    }
  }, [progress]);

  useEffect(() => {
    const t = setTimeout(() => setFinished(true), 12000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!finished) return;
    onDone?.();
    const t = setTimeout(() => setGone(true), 1100);
    return () => clearTimeout(t);
  }, [finished, onDone]);

  if (gone) return null;

  return (
    <div className={`loader ${finished ? "is-done" : ""}`} role="status" aria-live="polite">
      <div className="loader-orbit" aria-hidden="true">
        <span className="loader-core" />
        <span className="loader-ring loader-ring-1" />
        <span className="loader-ring loader-ring-2" />
      </div>
      <div className="loader-title">{t("brand")}</div>
      <div className="loader-bar" aria-hidden="true">
        <span style={{ transform: `scaleX(${Math.min(progress, 100) / 100})` }} />
      </div>
      <div className="loader-text">
        {t("loader.text")} {Math.round(progress)}%
      </div>
    </div>
  );
}
