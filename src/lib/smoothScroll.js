let lenis = null;

export function setLenis(instance) {
  lenis = instance;
}

export function scrollToY(y) {
  const distance = Math.abs(y - window.scrollY);
  const duration = Math.min(4, Math.max(1.4, (distance / window.innerHeight) * 0.35));
  if (lenis) lenis.scrollTo(y, { duration });
  else window.scrollTo({ top: y, behavior: "smooth" });
}

export function scrollToElement(el) {
  scrollToY(el ? el.getBoundingClientRect().top + window.scrollY : 0);
}

// Cuộn tới giữa "trang" thứ i của một section dạng PagedStage.
export function scrollToPage(sectionId, i, n) {
  const el = document.getElementById(sectionId);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY;
  const range = el.offsetHeight - window.innerHeight;
  scrollToY(top + range * ((i + 0.3) / n));
}

export const scrollToPlanet = (i, n) => scrollToPage("explorer", i, n);
