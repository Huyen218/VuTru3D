import { useEffect, useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { chapters } from "../data/chapters";
import { useLang } from "../i18n/context";

// Thanh tiến độ ở mép trên + "mục lục" các chương ở mép phải, như số trang của quyển sách.
export default function ProgressRail({ active = 0 }) {
  const { t } = useLang();
  const barRef = useRef(null);

  useEffect(() => {
    const trigger = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        if (barRef.current) barRef.current.style.transform = `scaleX(${self.progress})`;
      },
    });
    return () => trigger.kill();
  }, []);

  return (
    <>
      <div className="read-progress" ref={barRef} aria-hidden="true" />
      <nav className="rail" aria-label={t("rail.label")}>
        {chapters.map((chapter, i) => (
          <a
            key={chapter.id}
            href={`#${chapter.id}`}
            className={`rail-item ${i === active ? "is-active" : ""}`}
          >
            <span className="rail-label">{i}. {t(`chap.${chapter.key}`)}</span>
            <span className="rail-dot" />
          </a>
        ))}
      </nav>
    </>
  );
}
