import { useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { pageFloat } from "../store";
import { scrollToPage } from "../lib/smoothScroll";
import { playWhoosh } from "../lib/audio";

const pad = (n) => String(n).padStart(2, "0");

// Section cao N "trang". Phần khung bên trong được ghim (sticky) lại;
// mỗi khi cuộn qua một trang, cảnh 3D chuyển sang vật thể kế tiếp và chữ đổi trang.
// Cảnh 3D tương ứng được điều khiển trong SpaceScene.jsx (cùng số trang).
//
// page = { id, accent, title, sub?, text, stats?, fact?, align?, layout?, extra? }
export default function PagedStage({ id, className = "", numeral, pages, hint, onActive, visited }) {
  const n = pages.length;
  const [active, setActive] = useState(0);
  const [shown, setShown] = useState(false);
  const fillRef = useRef(null);
  const firstRender = useRef(true);

  // Báo ra ngoài trang nào đang được xem (chỉ khi khung đã hiện), ví dụ để ghi nhận hành tinh đã ghé
  useEffect(() => {
    if (shown && onActive) onActive(pages[active]);
  }, [shown, active, pages, onActive]);

  // Tiếng whoosh mỗi khi sang trang khác
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    playWhoosh();
  }, [active]);

  useEffect(() => {
    const trigger = ScrollTrigger.create({
      trigger: `#${id}`,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        setActive(Math.round(pageFloat(self.progress, n)));
        if (fillRef.current) {
          fillRef.current.style.transform = `scaleX(${self.progress})`;
        }
      },
    });

    // Chỉ hiện "trang chữ" khi section đã trượt lên gần hết, tránh chồng lên chương trước
    const reveal = ScrollTrigger.create({
      trigger: `#${id}`,
      start: "top 40%",
      end: "bottom 60%",
      onToggle: (self) => setShown(self.isActive),
    });

    return () => {
      trigger.kill();
      reveal.kill();
    };
  }, [id, n]);

  return (
    <section id={id} className={`explorer ${className}`} style={{ "--pages": n }}>
      <div className={`explorer-sticky ${shown ? "is-shown" : ""}`}>
        <div className="chapter-numeral is-center" aria-hidden="true">{numeral}</div>

        {pages.map((page, i) => {
          const align = page.align ?? (i % 2 === 0 ? "left" : "right");
          return (
            <article
              key={page.id}
              className={[
                "planet-page",
                align === "left" ? "is-left" : "is-right",
                page.layout === "bottom" ? "is-bottom" : "",
                i === active ? "is-active" : "",
              ].join(" ")}
              style={{ "--accent": page.accent }}
              aria-hidden={i !== active}
            >
              <h2>
                {page.title}
                {page.sub && <em>{page.sub}</em>}
              </h2>

              <p>{page.text}</p>

              {page.stats && (
                <div className="planet-stats">
                  {page.stats.map((stat) => (
                    <div key={stat.label}>
                      <strong>{stat.value}</strong>
                      <small>{stat.label}</small>
                    </div>
                  ))}
                </div>
              )}

              {page.fact && <blockquote className="planet-fact">{page.fact}</blockquote>}
              {page.extra}
            </article>
          );
        })}

        <div className="explorer-foot">
          <div className="explorer-counter">
            <strong>{pad(active + 1)}</strong>
            <span> / {pad(n)}</span>
          </div>

          <div className="explorer-bookmarks">
            {pages.map((page, i) => (
              <button
                key={page.id}
                type="button"
                className={[i === active ? "is-active" : "", visited?.includes(page.id) ? "is-visited" : ""].join(" ")}
                onClick={() => scrollToPage(id, i, n)}
                aria-label={page.title}
                title={page.title}
              >
                {i + 1}
              </button>
            ))}
          </div>

          <div className="explorer-bar" aria-hidden="true">
            <span ref={fillRef} />
          </div>

          <div className="explorer-hint">{hint}</div>
        </div>
      </div>
    </section>
  );
}
