/* =========================================================
   main.js - page-wide behaviour
   - Icons and missing-photo fallbacks
   - Dark / light theme switch (circle reveal)
   - Card nav (GSAP height + staggered cards)
   - Hero intro, 3D rolodex cube, typing text
   - Scroll effects: progress bar, heading reveals, parallax
   - Magnetic buttons, FAQ accordion, back-to-top
   ========================================================= */

const root = document.documentElement;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const hasGSAP = typeof window.gsap !== "undefined";

if (hasGSAP && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

// ---------- Icons ----------
Icons.render(document);

// ---------- Photo fallback: shows a gradient + icon if a photo is missing ----------
function attachFallback(img) {
  const showFallback = () => {
    if (img.dataset.failed) return;
    img.dataset.failed = "true";
    img.style.display = "none";
    const box = document.createElement("div");
    box.className = "img-fallback";
    box.innerHTML = Icons.svg(img.dataset.fallbackIcon || "image");
    img.parentElement.appendChild(box);
  };
  img.addEventListener("error", showFallback);
  if (img.complete && img.naturalWidth === 0) showFallback();
}

document.querySelectorAll("img[data-fallback-icon]").forEach(attachFallback);
window.attachFallback = attachFallback;

// =========================================================
// THEME (light = beach day, dark = cinematic night)
// =========================================================
const themeBtn = document.getElementById("themeToggle");

function applyTheme(theme) {
  root.setAttribute("data-theme", theme);
  themeBtn.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
  try { localStorage.setItem("wellspace-theme", theme); } catch (e) {}
  document.dispatchEvent(new CustomEvent("themechange", { detail: theme }));
}

applyTheme(root.getAttribute("data-theme") || "light");

themeBtn.addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";

  // Fallback for browsers without the View Transitions API
  if (!document.startViewTransition || reduceMotion) {
    applyTheme(next);
    return;
  }

  // New theme grows out of the button as a circle
  const rect = themeBtn.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

  const transition = document.startViewTransition(() => applyTheme(next));
  transition.ready.then(() => {
    root.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 750, easing: "cubic-bezier(0.22, 1, 0.36, 1)", pseudoElement: "::view-transition-new(root)" }
    );
  });
});

// =========================================================
// CARD NAV
// =========================================================
const nav = document.getElementById("cardNav");
const navToggle = document.getElementById("navToggle");
const navCards = document.getElementById("navCards");
const cards = navCards.querySelectorAll(".nav-card");
const NAV_HEIGHT = 64;
let navOpen = false;
let navTimeline = null;

// Measure how tall the open menu needs to be
function openHeight() {
  const saved = [navCards.style.visibility, navCards.style.position, navCards.style.height];
  navCards.style.visibility = "visible";
  navCards.style.position = "static";
  navCards.style.height = "auto";
  const contentHeight = navCards.scrollHeight;
  [navCards.style.visibility, navCards.style.position, navCards.style.height] = saved;
  return NAV_HEIGHT + contentHeight;
}

function buildNavTimeline() {
  if (!hasGSAP) return null;
  gsap.set(nav, { height: NAV_HEIGHT });
  gsap.set(cards, { y: 30, opacity: 0 });

  const tl = gsap.timeline({ paused: true });
  tl.to(nav, { height: openHeight, duration: 0.5, ease: "power3.out" });
  tl.to(cards, { y: 0, opacity: 1, duration: 0.4, ease: "power3.out", stagger: 0.08 }, "-=0.2");
  return tl;
}

navTimeline = buildNavTimeline();

function setNav(open) {
  if (open === navOpen) return;
  navOpen = open;
  navToggle.setAttribute("aria-expanded", open);
  navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  navCards.setAttribute("aria-hidden", !open);

  if (!navTimeline) {
    nav.classList.toggle("open", open);
    nav.style.height = open ? openHeight() + "px" : NAV_HEIGHT + "px";
    cards.forEach((c) => (c.style.opacity = open ? 1 : 0));
    return;
  }

  if (open) {
    nav.classList.add("open");
    navTimeline.invalidate().play();
  } else {
    navTimeline.eventCallback("onReverseComplete", () => nav.classList.remove("open"));
    navTimeline.reverse();
  }
}

navToggle.addEventListener("click", () => setNav(!navOpen));
navCards.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setNav(false)));
document.addEventListener("click", (e) => { if (navOpen && !nav.contains(e.target)) setNav(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setNav(false); });

window.addEventListener("resize", () => {
  if (navOpen && hasGSAP) gsap.to(nav, { height: openHeight(), duration: 0.3 });
});

// Current section name in the nav (rolls up when it changes)
const navSection = document.getElementById("navSection");
let currentLabel = "Home";

function setSectionLabel(text) {
  if (text === currentLabel) return;
  currentLabel = text;
  const next = document.createElement("span");
  next.textContent = text;
  if (!hasGSAP || reduceMotion) {
    navSection.replaceChildren(next);
    return;
  }
  // If a previous change is still animating, finish it straight away
  gsap.killTweensOf(navSection.children);
  const old = navSection.lastElementChild;
  navSection.replaceChildren(old);
  gsap.set(old, { yPercent: 0 });
  navSection.appendChild(next);
  gsap.fromTo(next, { yPercent: 0 }, { yPercent: -100, duration: 0.45, ease: "power3.out" });
  gsap.to(old, { yPercent: -100, duration: 0.45, ease: "power3.out", onComplete: () => { old.remove(); gsap.set(next, { yPercent: 0 }); } });
}

const sectionObserver = new IntersectionObserver(
  (entries) => entries.forEach((entry) => { if (entry.isIntersecting) setSectionLabel(entry.target.dataset.label); }),
  { rootMargin: "-45% 0px -50% 0px" }
);
document.querySelectorAll("main section[data-label]").forEach((s) => sectionObserver.observe(s));

// =========================================================
// SCROLL: progress bar, nav style over hero, back-to-top
// =========================================================
const progressBar = document.getElementById("scrollProgress");
const backToTop = document.getElementById("backToTop");
const hero = document.getElementById("home");

function onScroll() {
  const max = root.scrollHeight - innerHeight;
  progressBar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  nav.classList.toggle("on-hero", scrollY < hero.offsetHeight - 120);
  backToTop.classList.toggle("show", scrollY > innerHeight);
}

window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// =========================================================
// HERO: intro, big text parallax, rolodex cube, typing
// =========================================================
if (hasGSAP && !reduceMotion) {
  // Let GSAP own the centring transform so scaling stays centred on resize
  gsap.set(".hero-bigtext", { xPercent: -50, yPercent: -50, x: 0, y: 0 });

  const intro = gsap.timeline({ delay: 0.15 });
  intro.from(".hero-title .line > span", { yPercent: 110, duration: 1.1, ease: "power4.out", stagger: 0.12 });
  intro.from(".hero-copy .eyebrow, .hero-text, .typing-line, .hero-buttons", { y: 30, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.1 }, "-=0.8");
  intro.from(".cube-scene", { opacity: 0, scale: 0.85, rotateY: -25, duration: 1.4, ease: "power3.out" }, "-=1.1");
  intro.from(".hero-bigtext", { opacity: 0, scale: 0.92, duration: 1.6, ease: "power2.out" }, 0);

  // The background word grows and fades as you scroll away
  gsap.fromTo(".hero-bigtext", { scale: 1, opacity: 1 }, {
    scale: 1.25,
    opacity: 0,
    ease: "none",
    immediateRender: false,
    scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true }
  });

  gsap.to(".hero-grid", {
    yPercent: 18,
    opacity: 0.2,
    ease: "none",
    scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true }
  });
}

// Rolodex: the cube turns one face at a time
const cube = document.getElementById("cube");
if (hasGSAP && cube && !reduceMotion) {
  const spin = gsap.timeline({ repeat: -1, repeatDelay: 0 });
  for (let i = 1; i <= 4; i++) {
    spin.to(cube, { rotationX: 90 * i, duration: 1.1, ease: "power3.inOut" }, "+=1.8");
  }
  // Seamless loop: 360deg looks the same as 0deg
  spin.eventCallback("onRepeat", () => gsap.set(cube, { rotationX: 0 }));

  const scene = cube.parentElement;
  scene.addEventListener("mouseenter", () => spin.pause());
  scene.addEventListener("mouseleave", () => spin.resume());

  // Tilt slightly towards the mouse
  const tiltY = gsap.quickTo(scene, "rotationY", { duration: 0.8, ease: "power3.out" });
  hero.addEventListener("pointermove", (e) => {
    const x = e.clientX / innerWidth - 0.5;
    tiltY(x * 16);
  });
}

// Typing line
const typingEl = document.getElementById("typing");
const phrases = [
  "talk to a counsellor.",
  "book a tutoring session.",
  "join a study skills workshop.",
  "take a breathing break.",
  "meet people at a club."
];
let phraseIndex = 0;
let charIndex = 0;
let deleting = false;

function typeLoop() {
  const phrase = phrases[phraseIndex];
  typingEl.textContent = phrase.slice(0, charIndex);

  if (!deleting && charIndex < phrase.length) {
    charIndex++;
    setTimeout(typeLoop, 65);
  } else if (!deleting) {
    deleting = true;
    setTimeout(typeLoop, 1800);
  } else if (charIndex > 0) {
    charIndex--;
    setTimeout(typeLoop, 30);
  } else {
    deleting = false;
    phraseIndex = (phraseIndex + 1) % phrases.length;
    setTimeout(typeLoop, 350);
  }
}

typeLoop();

// =========================================================
// HEADINGS: word-by-word reveal on scroll
// =========================================================
document.querySelectorAll(".split-reveal").forEach((heading) => {
  const words = heading.textContent.trim().split(/\s+/);
  heading.innerHTML = words.map((w) => `<span class="w"><span class="wi">${w}</span></span>`).join(" ");

  if (!hasGSAP || reduceMotion) return;
  gsap.from(heading.querySelectorAll(".wi"), {
    yPercent: 110,
    rotate: 4,
    duration: 1,
    ease: "power4.out",
    stagger: 0.07,
    scrollTrigger: { trigger: heading, start: "top 85%", once: true }
  });
});

// Simple fade-up for cards and FAQ items
if (hasGSAP && !reduceMotion) {
  ScrollTrigger.batch(".reveal", {
    start: "top 88%",
    once: true,
    onEnter: (batch) => gsap.from(batch, { y: 40, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.1, clearProps: "transform,opacity" })
  });

  gsap.from(".urgent-box", {
    x: -40, opacity: 0, duration: 0.9, ease: "power3.out",
    scrollTrigger: { trigger: ".urgent-box", start: "top 88%", once: true }
  });

  gsap.from(".footer-giant", {
    yPercent: 40, opacity: 0, duration: 1.4, ease: "power3.out",
    scrollTrigger: { trigger: ".site-footer", start: "top 75%", once: true }
  });
}

// =========================================================
// MAGNETIC BUTTONS (follow the cursor a little)
// =========================================================
if (hasGSAP && !reduceMotion && window.matchMedia("(hover: hover)").matches) {
  document.querySelectorAll(".magnetic").forEach((el) => {
    const moveX = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" });
    const moveY = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });

    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      moveX((e.clientX - (r.left + r.width / 2)) * 0.25);
      moveY((e.clientY - (r.top + r.height / 2)) * 0.35);
    });
    el.addEventListener("pointerleave", () => { moveX(0); moveY(0); });
  });
}

// =========================================================
// FAQ ACCORDION (one open at a time)
// =========================================================
const faqItems = document.querySelectorAll(".faq-item");

function setFaq(item, open) {
  const answer = item.querySelector(".faq-answer");
  item.classList.toggle("open", open);
  item.querySelector(".faq-question").setAttribute("aria-expanded", open);
  if (hasGSAP) {
    gsap.to(answer, { height: open ? "auto" : 0, duration: 0.5, ease: "power3.inOut" });
  } else {
    answer.style.height = open ? "auto" : "0";
  }
}

faqItems.forEach((item) => {
  item.querySelector(".faq-question").addEventListener("click", () => {
    const willOpen = !item.classList.contains("open");
    faqItems.forEach((other) => { if (other !== item && other.classList.contains("open")) setFaq(other, false); });
    setFaq(item, willOpen);
  });
});

// =========================================================
// VIDEOS: pause background videos that are off screen
// =========================================================
const videoObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    const video = entry.target;
    if (entry.isIntersecting) {
      const play = video.play();
      if (play) play.catch(() => {});
    } else {
      video.pause();
    }
  });
});
document.querySelectorAll(".bg-video").forEach((v) => videoObserver.observe(v));

// =========================================================
// FOOTER: make the giant word exactly as wide as the page
// =========================================================
const giant = document.querySelector(".footer-giant");

function fitGiant() {
  const word = giant.querySelector("span");
  giant.style.fontSize = "100px";
  const ratio = giant.clientWidth / word.offsetWidth;
  giant.style.fontSize = Math.floor(100 * ratio * 0.96) + "px";
}

fitGiant();
if (document.fonts) document.fonts.ready.then(fitGiant);
window.addEventListener("resize", fitGiant);

// Footer year
document.getElementById("year").textContent = new Date().getFullYear();

// Re-measure scroll animations once every image and font has loaded
window.addEventListener("load", () => {
  if (hasGSAP && window.ScrollTrigger) ScrollTrigger.refresh();
});
