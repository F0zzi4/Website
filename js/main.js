import { initI18n } from "./i18n.js";
import { initBackgroundCanvas } from "./canvas.js";

document.documentElement.classList.add("js-ready");

// 1. Initialize IT / EN Translations
initI18n();

// 2. Initialize Interactive 3D Scroll-Driven Canvas
const bgController = initBackgroundCanvas();

const motionBtn = document.getElementById("motion-toggle");
if (motionBtn) {
  const syncMotionButton = (paused) => {
    motionBtn.classList.toggle("is-paused", paused);
    motionBtn.setAttribute(
      "aria-label",
      paused ? "Play background motion" : "Pause background motion"
    );
  };

  syncMotionButton(bgController.isPaused());

  motionBtn.addEventListener("click", () => {
    const nextPaused = !bgController.isPaused();
    bgController.setPaused(nextPaused);
    syncMotionButton(nextPaused);
  });
}

// 3. Fallback Scroll Progress Bar for browsers without CSS scroll-driven animations
const progressEl = document.getElementById("scroll-progress");
if (progressEl && !CSS.supports("animation-timeline", "scroll()")) {
  const updateProgress = () => {
    const scrollable = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
    const ratio = Math.min(1, Math.max(0, window.scrollY / scrollable));
    progressEl.style.transform = `scaleX(${ratio})`;
  };
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();
}

// 4. Reveal Elements on Scroll
const revealTargets = document.querySelectorAll(".scroll-reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
  );

  revealTargets.forEach((el) => observer.observe(el));
} else {
  revealTargets.forEach((el) => el.classList.add("is-visible"));
}

// 5. Subtle Magnetic Hover on Primary & Social Buttons (fine pointer + no reduced motion)
const canAnimateMagnetic =
  window.matchMedia("(pointer: fine)").matches &&
  window.matchMedia("(prefers-reduced-motion: no-preference)").matches;

if (canAnimateMagnetic) {
  document.querySelectorAll(".magnetic").forEach((btn) => {
    btn.addEventListener("pointermove", (e) => {
      const rect = btn.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.2;
      btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
    });

    btn.addEventListener("pointerleave", () => {
      btn.style.transform = "";
    });
  });
}
