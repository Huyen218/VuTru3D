import { useCallback, useEffect, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

import Navbar from "./components/Navbar";
import ProgressRail from "./components/ProgressRail";
import SpaceScene from "./components/SpaceScene";
import Loader from "./components/Loader";
import SoundToggle from "./components/SoundToggle";

import Hero from "./sections/Hero";
import SolarSystem from "./sections/SolarSystem";
import Explorer from "./sections/Explorer";
import YouInSpace from "./sections/YouInSpace";
import SizeScale from "./sections/SizeScale";
import DeepSpace from "./sections/DeepSpace";
import Sky from "./sections/Sky";
import Quiz from "./sections/Quiz";
import Ending from "./sections/Ending";

import { chapters } from "./data/chapters";
import { planets } from "./data/planets";
import { story } from "./store";
import { detectTier } from "./lib/quality";
import { setLenis, scrollToElement, scrollToPlanet } from "./lib/smoothScroll";

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [chapter, setChapter] = useState(0);
  const [ready, setReady] = useState(false);
  const [tier, setTier] = useState(detectTier);
  const handleReady = useCallback(() => setReady(true), []);

  // Chế độ "low": tắt các hiệu ứng làm mờ nền (tốn GPU) bằng CSS
  useEffect(() => {
    document.documentElement.classList.toggle("low-quality", tier === "low");
  }, [tier]);

  // Khóa cuộn trong lúc đang tải
  useEffect(() => {
    document.documentElement.style.overflow = ready ? "" : "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [ready]);

  // 1) Cuộn mượt có quán tính (Lenis) nối với ScrollTrigger
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.95 });
    setLenis(lenis);
    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  // Bấm link #anchor -> cuộn mượt tới section
  useEffect(() => {
    const onClick = (event) => {
      const link = event.target.closest?.('a[href^="#"]');
      if (!link) return;
      const hash = link.getAttribute("href");
      const target = hash.length > 1 ? document.querySelector(hash) : null;
      if (hash.length > 1 && !target) return;
      event.preventDefault();
      scrollToElement(target);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  // 2) Ghi tiến độ cuộn vào store để cảnh 3D đọc, + xác định chương hiện tại
  useEffect(() => {
    const triggers = [];
    const track = (key, trigger, start, end) =>
      triggers.push(
        ScrollTrigger.create({
          trigger,
          start,
          end,
          onUpdate: (self) => (story[key] = self.progress),
          onRefresh: (self) => (story[key] = self.progress),
        })
      );

    track("intro", "#solar", "top bottom", "top top");
    track("enter", "#explorer", "top bottom", "top top");
    track("journey", "#explorer", "top top", "bottom bottom");
    track("sEnter", "#scale", "top bottom", "top top");
    track("scale", "#scale", "top top", "bottom bottom");
    track("exit", "#deep-space", "top bottom", "top top");
    track("deep", "#deep-space", "top top", "bottom bottom");
    track("ending", "#ending", "top bottom", "top top");
    triggers.push(
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => (story.total = self.progress),
        onRefresh: (self) => (story.total = self.progress),
      })
    );

    chapters.forEach((c, i) =>
      triggers.push(
        ScrollTrigger.create({
          trigger: `#${c.id}`,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (self) => self.isActive && setChapter(i),
        })
      )
    );

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    return () => {
      window.removeEventListener("load", refresh);
      triggers.forEach((t) => t.kill());
    };
  }, []);

  // 3) Hiệu ứng hiện dần khi cuộn tới ([data-reveal]) và chữ số chương trôi chậm ([data-parallax])
  useEffect(() => {
    // Người dùng bật "giảm chuyển động": bỏ các hiệu ứng trang trí, nội dung hiện sẵn
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray("[data-reveal]").forEach((el) => {
        gsap.fromTo(
          el,
          { autoAlpha: 0, y: 46 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 1.1,
            ease: "power3.out",
            delay: Number(el.dataset.revealDelay || 0),
            scrollTrigger: {
              trigger: el,
              start: "top 88%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });

      gsap.utils.toArray("[data-parallax]").forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: 18 },
          {
            yPercent: -28,
            ease: "none",
            scrollTrigger: {
              trigger: el.parentElement,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      });
    });
    return () => ctx.revert();
  }, []);

  return (
    <main>
      <Loader onDone={handleReady} />
      <SpaceScene
        onSelectPlanet={(i) => scrollToPlanet(i, planets.length)}
        tier={tier}
        onTierChange={setTier}
        ready={ready}
      />
      <div className="vignette" aria-hidden="true" />

      <Navbar active={chapter} />
      <ProgressRail active={chapter} />
      <SoundToggle />

      <div className="page-content">
        <Hero ready={ready} />
        <SolarSystem />
        <Explorer />
        <YouInSpace />
        <SizeScale />
        <DeepSpace />
        <Sky />
        <Quiz />
        <Ending />
      </div>
    </main>
  );
}
