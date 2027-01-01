/* =========================================================
   resources.js - Wellbeing resources (FR02, FR03)
   Data layer: the resources array below.
   Photos are free images from Unsplash (unsplash.com/license).
   Shows the resources as a masonry photo gallery that
   re-arranges itself (GSAP) when students search or filter.
   ========================================================= */

const resources = [
  {
    title: "Counselling Service",
    category: "mental",
    description: "Free, confidential one-to-one sessions with a qualified counsellor.",
    info: "Building A, Room 104 · Sun - Thu",
    keywords: "anxiety stress depression talk feelings counsellor",
    image: "https://images.unsplash.com/photo-1573497491208-6b1acb260507?auto=format&fit=crop&w=1000&q=75",
    icon: "message-circle-heart",
    ratio: 1.3
  },
  {
    title: "Stress & Exam Anxiety Workshop",
    category: "mental",
    description: "Practical ways to manage pressure before and during exams.",
    info: "Every Monday, 14:00 · Online",
    keywords: "stress exam anxiety pressure calm",
    image: "https://images.unsplash.com/photo-1516534775068-ba3e7458af70?auto=format&fit=crop&w=1000&q=75",
    icon: "notebook-pen",
    ratio: 1.0
  },
  {
    title: "Mindfulness Sessions",
    category: "mental",
    description: "Short guided breathing and mindfulness sessions to help you reset.",
    info: "Wednesdays, 12:30 · Quiet Room",
    keywords: "mindfulness breathing relax meditation calm",
    image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1000&q=75",
    icon: "flower-2",
    ratio: 1.45
  },
  {
    title: "Campus Health Clinic",
    category: "physical",
    description: "See a nurse or doctor for general health concerns and advice.",
    info: "Medical Centre · Open daily",
    keywords: "doctor nurse health clinic sick",
    image: "https://images.unsplash.com/photo-1584432810601-6c7f27d2362b?auto=format&fit=crop&w=1000&q=75",
    icon: "stethoscope",
    ratio: 1.05
  },
  {
    title: "Sleep Better Guide",
    category: "physical",
    description: "Tips to build a healthy sleep routine during busy study weeks.",
    info: "Online guide · Available anytime",
    keywords: "sleep tired rest routine energy",
    image: "https://images.unsplash.com/photo-1564019472231-4586c552dc27?auto=format&fit=crop&w=1000&q=75",
    icon: "moon-star",
    ratio: 1.25
  },
  {
    title: "Sports & Fitness Centre",
    category: "physical",
    description: "Gym, classes and sports clubs to stay active and reduce stress.",
    info: "Sports Hall · 07:00 - 22:00",
    keywords: "gym fitness exercise sport active",
    image: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1000&q=75",
    icon: "dumbbell",
    ratio: 1.1
  },
  {
    title: "Student Finance Advice",
    category: "financial",
    description: "Help with budgeting, fees, scholarships and money worries.",
    info: "Student Services Desk · By appointment",
    keywords: "money budget fees scholarship finance",
    image: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1000&q=75",
    icon: "piggy-bank",
    ratio: 1.35
  },
  {
    title: "Hardship Support Fund",
    category: "financial",
    description: "Short-term financial help for students facing unexpected costs.",
    info: "Apply through Student Services",
    keywords: "money hardship emergency fund costs",
    image: "https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&w=1000&q=75",
    icon: "hand-coins",
    ratio: 1.0
  },
  {
    title: "Peer Support Groups",
    category: "social",
    description: "Meet other students in friendly, student-led support groups.",
    info: "Thursdays, 16:00 · Student Lounge",
    keywords: "friends lonely social group peers",
    image: "https://images.unsplash.com/photo-1543269865-cbf427effbad?auto=format&fit=crop&w=1000&q=75",
    icon: "users",
    ratio: 1.2
  },
  {
    title: "Clubs & Societies",
    category: "social",
    description: "Join a club to make friends and feel part of campus life.",
    info: "Student Union · Year-round",
    keywords: "clubs societies friends hobbies social",
    image: "https://images.unsplash.com/photo-1625283518288-00362afc8663?auto=format&fit=crop&w=1000&q=75",
    icon: "sparkles",
    ratio: 1.4
  }
];

// Display name, icon and fallback colours for each category
const categories = {
  mental:    { name: "Mental health",   icon: "brain",       colors: ["#0e7490", "#6366f1"] },
  physical:  { name: "Physical health", icon: "heart-pulse", colors: ["#f97316", "#ec4899"] },
  financial: { name: "Financial",       icon: "wallet",      colors: ["#ca8a04", "#0d9488"] },
  social:    { name: "Social",          icon: "users",       colors: ["#7c3aed", "#06b6d4"] }
};

const grid = document.getElementById("resourceGrid");
const searchInput = document.getElementById("resourceSearch");
const filterButtons = document.querySelectorAll(".filter-btn");
const noResults = document.getElementById("noResults");
const resultCount = document.getElementById("resultCount");

const GAP = 20;
let activeCategory = "all";
let hasEntered = false;   // the first time the gallery scrolls into view
const motionOK = typeof gsap !== "undefined" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- Build one card for each resource ----------
const items = resources.map((res) => {
  const cat = categories[res.category];
  const el = document.createElement("article");
  el.className = "m-item";
  el.tabIndex = 0;
  el.style.setProperty("--fb-1", cat.colors[0]);
  el.style.setProperty("--fb-2", cat.colors[1]);
  el.innerHTML = `
    <div class="m-media">
      <img src="${res.image}" alt="${res.title}" loading="lazy" data-fallback-icon="${res.icon}">
    </div>
    <div class="m-tint"></div>
    <div class="m-info">
      <span class="m-tag">${Icons.svg(cat.icon)}${cat.name}</span>
      <h3>${res.title}</h3>
      <div class="m-more"><div>
        <p>${res.description}</p>
        <p class="m-meta">${Icons.svg("map-pin")}${res.info}</p>
      </div></div>
    </div>`;
  grid.appendChild(el);
  window.attachFallback(el.querySelector("img"));
  return { data: res, el, visible: true };
});

// ---------- Masonry layout ----------
function columnCount(width) {
  if (width >= 1100) return 4;
  if (width >= 760) return 3;
  if (width >= 480) return 2;
  return 1;
}

function layout(animate = true) {
  const width = grid.clientWidth;
  if (!width) return;

  const cols = columnCount(width);
  const colWidth = (width - GAP * (cols - 1)) / cols;
  const colHeights = new Array(cols).fill(0);
  let shown = 0;

  items.forEach((item) => {
    if (!item.visible) {
      item.el.style.pointerEvents = "none";
      item.el.tabIndex = -1;
      if (motionOK) {
        gsap.to(item.el, { opacity: 0, scale: 0.85, filter: "blur(10px)", duration: 0.4, ease: "power2.in", overwrite: "auto" });
      } else {
        item.el.style.opacity = 0;
      }
      return;
    }

    // Put the card in the shortest column
    const col = colHeights.indexOf(Math.min(...colHeights));
    const x = col * (colWidth + GAP);
    const y = colHeights[col];
    const h = Math.max(colWidth * item.data.ratio, 260);
    colHeights[col] += h + GAP;
    item.el.style.pointerEvents = "";
    item.el.tabIndex = 0;

    const target = { x, y, width: colWidth, height: h };

    if (!motionOK) {
      Object.assign(item.el.style, { transform: `translate(${x}px, ${y}px)`, width: colWidth + "px", height: h + "px", opacity: 1 });
    } else if (!hasEntered) {
      gsap.set(item.el, target);        // waits hidden until the section is on screen
    } else if (!animate) {
      gsap.set(item.el, { ...target, opacity: 1, scale: 1, filter: "blur(0px)" });
    } else {
      gsap.to(item.el, { ...target, opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.7, ease: "power3.out", delay: shown * 0.03, overwrite: "auto" });
    }
    shown++;
  });

  grid.style.height = Math.max(...colHeights, 0) + "px";
  noResults.hidden = shown > 0;
  resultCount.textContent = `${shown} of ${items.length} resources`;
}

// ---------- Cinematic entrance: blur to focus, rising from below ----------
function enter() {
  if (hasEntered) return;
  hasEntered = true;
  const visible = items.filter((i) => i.visible).map((i) => i.el);
  gsap.fromTo(
    visible,
    { opacity: 0, yPercent: 35, filter: "blur(20px)" },
    { opacity: 1, yPercent: 0, filter: "blur(0px)", duration: 1.2, ease: "power3.out", stagger: 0.08 }
  );
}

// ---------- Hover: shrink slightly ----------
if (motionOK) {
  items.forEach(({ el }) => {
    el.addEventListener("mouseenter", () => gsap.to(el, { scale: 0.97, duration: 0.4, ease: "power2.out" }));
    el.addEventListener("mouseleave", () => gsap.to(el, { scale: 1, duration: 0.4, ease: "power2.out" }));
  });
}

// ---------- Search + category filter ----------
/**
 * Show only the resources that match the active category and the search box.
 * The matching rule itself is matchesResource() in validation.js.
 */
function filterResources() {
  const text = searchInput.value;

  items.forEach((item) => {
    item.visible = window.WellSpaceRules.matchesResource(item.data, activeCategory, text);
  });

  layout(true);
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    button.classList.add("active");
    activeCategory = button.dataset.category;
    filterResources();
  });
});

let searchTimer;
searchInput.addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(filterResources, 120);
});

// Peer review fix: on a phone the keyboard covered the results, so the search
// felt like it wasn't updating. Pressing Search/Enter now closes the keyboard
// and scrolls the results into view.
searchInput.addEventListener("keydown", (event) => {
  if (event.key !== "Enter") return;
  event.preventDefault();
  filterResources();
  searchInput.blur();
  resultCount.scrollIntoView({ behavior: "smooth", block: "start" });
});
// ---------- Start ----------
layout(false);

// Re-arrange when the page width changes
let lastWidth = grid.clientWidth;
new ResizeObserver(() => {
  if (grid.clientWidth === lastWidth) return;
  lastWidth = grid.clientWidth;
  layout(false);
}).observe(grid);

if (motionOK && window.ScrollTrigger) {
  ScrollTrigger.create({ trigger: grid, start: "top 85%", once: true, onEnter: enter });
} else if (motionOK) {
  enter();
}
