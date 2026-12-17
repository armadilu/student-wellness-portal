/* =========================================================
   academic.js - Academic support (FR04)
   1. Sticky horizontal gallery: the section locks while the
      cards slide sideways (GSAP ScrollTrigger, desktop only).
   2. Glowing edge cards: a colourful edge glow follows the
      direction of the pointer and gets stronger near the edge.
   ========================================================= */

(function () {
  const section = document.getElementById("academic");
  const track = document.getElementById("hTrack");
  const progress = document.getElementById("hProgress");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------------------------------------------------------
  // 1. Pinned horizontal scroll
  // ---------------------------------------------------------
  function scrollDistance() {
    return Math.max(0, track.scrollWidth - document.documentElement.clientWidth);
  }

  function initHorizontal() {
    if (typeof gsap === "undefined" || !window.ScrollTrigger || reduce) return;

    const mm = gsap.matchMedia();

    // Only pin on wider screens. Phones get a native swipe row instead (see CSS).
    mm.add("(min-width: 900px)", () => {
      const tween = gsap.to(track, {
        x: () => -scrollDistance(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => "+=" + scrollDistance(),
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          refreshPriority: 1,
          invalidateOnRefresh: true, // recalculates widths after resize
          onUpdate: (self) => { progress.style.transform = `scaleX(${self.progress})`; }
        }
      });

      // Cards drift in slightly as they arrive
      track.querySelectorAll(".glow-card, .h-end-card").forEach((card) => {
        gsap.from(card, {
          y: 60,
          rotate: 2,
          opacity: 0.4,
          ease: "power2.out",
          scrollTrigger: {
            trigger: card,
            containerAnimation: tween,
            start: "left 95%",
            end: "left 55%",
            scrub: true
          }
        });
      });

      return () => tween.kill();
    });

    // Triggers further down the page were created before this pin existed,
    // so put them back in page order and re-measure them.
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
  }

  // Safety check: wait until the track has a real width before ScrollTrigger
  // measures it (fonts and images can change the width after the page loads).
  function initWhenReady(attempt = 0) {
    if (track.scrollWidth > 0 && track.getBoundingClientRect().width > 0) {
      requestAnimationFrame(() => requestAnimationFrame(initHorizontal));
    } else if (attempt < 30) {
      setTimeout(() => initWhenReady(attempt + 1), 50);
    }
  }

  const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
  fontsReady.then(() => initWhenReady());

  // When photos finish loading the card sizes are final, so re-measure
  let refreshTimer;
  track.querySelectorAll("img").forEach((img) => {
    if (img.complete) return;
    img.addEventListener("load", () => {
      clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => window.ScrollTrigger && ScrollTrigger.refresh(), 150);
    });
  });

  // ---------------------------------------------------------
  // 2. Glowing edge cards
  // ---------------------------------------------------------
  const clamp = (v, min = 0, max = 100) => Math.min(Math.max(v, min), max);
  const round = (v) => Math.round(v * 1000) / 1000;

  // 0 at the centre of the card, 1 at the edge
  function closenessToEdge(w, h, x, y) {
    const cx = w / 2;
    const cy = h / 2;
    const dx = x - cx;
    const dy = y - cy;
    const kx = dx !== 0 ? cx / Math.abs(dx) : Infinity;
    const ky = dy !== 0 ? cy / Math.abs(dy) : Infinity;
    return clamp(1 / Math.min(kx, ky), 0, 1);
  }

  function angleFromCentre(dx, dy) {
    if (dx === 0 && dy === 0) return 0;
    let deg = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
    return deg < 0 ? deg + 360 : deg;
  }

  function updateGlow(card, clientX, clientY) {
    const rect = card.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const edge = closenessToEdge(rect.width, rect.height, x, y);
    const angle = angleFromCentre(x - rect.width / 2, y - rect.height / 2);

    card.style.setProperty("--pointer-x", `${round(clamp((100 / rect.width) * x))}%`);
    card.style.setProperty("--pointer-y", `${round(clamp((100 / rect.height) * y))}%`);
    card.style.setProperty("--pointer-deg", `${round(angle)}deg`);
    card.style.setProperty("--pointer-d", `${round(edge * 100)}`);
  }

  const glowCards = document.querySelectorAll(".glow-card");

  glowCards.forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      card.classList.remove("animating");
      updateGlow(card, e.clientX, e.clientY);
    });
  });

  // Intro: the glow sweeps once around the first card when it appears
  function playIntro(card) {
    if (reduce) return;
    card.classList.add("animating");
    const start = performance.now();
    const fromDeg = 110;
    const toDeg = 465;
    const easeOut = (t) => 1 - Math.pow(1 - t, 3);
    const easeIn = (t) => t * t * t;

    function frame(now) {
      if (!card.classList.contains("animating")) return;
      const t = now - start;

      if (t < 500) card.style.setProperty("--pointer-d", `${easeOut(t / 500) * 100}`);
      if (t < 1500) {
        card.style.setProperty("--pointer-deg", `${(toDeg - fromDeg) * (easeIn(t / 1500) * 0.5) + fromDeg}deg`);
      } else if (t < 3750) {
        card.style.setProperty("--pointer-deg", `${(toDeg - fromDeg) * (0.5 + easeOut((t - 1500) / 2250) * 0.5) + fromDeg}deg`);
      }
      if (t > 2500 && t < 4000) card.style.setProperty("--pointer-d", `${(1 - easeIn((t - 2500) / 1500)) * 100}`);

      if (t < 4000) requestAnimationFrame(frame);
      else card.classList.remove("animating");
    }

    requestAnimationFrame(frame);
  }

  if (glowCards[0]) {
    const introObserver = new IntersectionObserver((entries, obs) => {
      if (entries[0].isIntersecting) {
        playIntro(glowCards[0]);
        obs.disconnect();
      }
    }, { threshold: 0.6 });
    introObserver.observe(glowCards[0]);
  }
})();
