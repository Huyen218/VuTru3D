import { useEffect } from "react";
import gsap from "gsap";

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Hero({ ready = true }) {
  // Chữ hiện lần lượt sau khi màn hình loading kết thúc (hiệu ứng duy nhất khi vào trang)
  useEffect(() => {
    if (!ready || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".hero-content > *",
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1.2,
          stagger: 0.12,
          ease: "power3.out",
          delay: 0.2,
          clearProps: "opacity,transform",
        }
      );
    });
    return () => ctx.revert();
  }, [ready]);

  // Khi cuộn xuống, khối chữ trôi lên và mờ dần như lật sang trang
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.to(".hero-content", {
        yPercent: -18,
        opacity: 0,
        ease: "none",
        scrollTrigger: {
          trigger: "#home",
          start: "top top",
          end: "bottom 35%",
          scrub: true,
        },
      });
    });
    return () => ctx.revert();
  }, []);

  return (
    <section id="home" className="hero section">
      <div className="hero-content">
        <h1>
          Vượt ra ngoài
          <br />
          vũ trụ.
        </h1>

        <p>
          Cuộn xuống để bay qua từng hành tinh, tinh vân và hố đen,
          rồi xem bạn sẽ bao nhiêu tuổi ở một nơi khác.
        </p>

        <a href="#solar" className="primary-button">
          Bắt đầu hành trình
        </a>

        <div className="scroll-hint">
          <span className="scroll-line"></span>
          Cuộn để khám phá
        </div>
      </div>
    </section>
  );
}
