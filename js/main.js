const year = document.querySelector("#year");
if (year) {
  year.textContent = new Date().getFullYear();
}

const sections = [...document.querySelectorAll(".section-nav a")].map((link) => ({
  link,
  target: document.getElementById(link.hash.slice(1))
})).filter(({ target }) => target);

if (sections.length) {
  let current = sections.find(({ link }) => link.hasAttribute("aria-current"));

  function updateSection() {
    const threshold = Math.max(96, Math.min(innerHeight * 0.25, 240));
    const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 1;
    let active = sections[0];
    for (const section of sections) {
      const top = section.target.getBoundingClientRect().top;
      if (top <= threshold || atEnd) active = section;
      // On tall screens, several links can scroll to the same end position.
      if (atEnd && section.link.hash === location.hash && top >= 0) break;
    }
    if (!location.hash && scrollY <= 0) active = sections[0];
    if (active === current) return;
    current?.link.removeAttribute("aria-current");
    active.link.setAttribute("aria-current", "location");
    current = active;
  }

  updateSection();
  window.addEventListener("scroll", updateSection, { passive: true });
  window.addEventListener("resize", updateSection);
  window.addEventListener("hashchange", updateSection);
}

const viewer = document.querySelector(".figure-viewer");
const figure = viewer?.querySelector("img");
const caption = viewer?.querySelector("#figure-title");

if (viewer?.showModal && figure && caption) {
  document.querySelectorAll("[data-figure]").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      figure.alt = link.dataset.figure;
      figure.src = link.href;
      caption.textContent = link.closest("article")?.querySelector("h3")?.textContent || "Figure";
      viewer.showModal();
    });
  });

  viewer.addEventListener("click", (event) => {
    if (event.target === viewer) viewer.close();
  });
}

function connectJourney(stop, journey, reducedMotion) {
  const vehicle = journey.querySelector(".vehicle");
  const flight = journey.querySelector(".flight");
  if (!vehicle || !flight) return;

  const mode = stop.dataset.transport;
  vehicle.setAttribute("href", "/images/places.svg#" + mode);
  stop.append(journey);
  let frame;

  function fadeOut() {
    journey.classList.remove("active");
  }

  function travel(event) {
    if (event.pointerType === "touch") return;
    // Re-entering mid-fade restores the moving vehicle without restarting it.
    const hidden = getComputedStyle(journey).visibility === "hidden";
    journey.classList.add("active");
    if (!hidden) return;
    cancelAnimationFrame(frame);
    journey.classList.remove("arrived");

    const byRail = mode === "train";
    const duration = byRail ? 1500 : 1800;
    const distance = byRail ? journey.viewBox.baseVal.height : flight.getTotalLength();
    const inset = byRail ? 35 : 20;

    function position(progress) {
      const offset = inset + (distance - 2 * inset) * progress;
      if (byRail) {
        vehicle.setAttribute("transform", `translate(32 ${offset})`);
        return;
      }
      const point = flight.getPointAtLength(offset);
      const next = flight.getPointAtLength(offset + 1);
      const angle = Math.atan2(point.x - next.x, next.y - point.y) * 180 / Math.PI;
      vehicle.setAttribute("transform", `translate(${point.x} ${point.y}) rotate(${angle})`);
    }

    if (reducedMotion.matches) {
      position(0.5);
      return;
    }

    const start = performance.now();
    function advance(now) {
      const t = Math.min(1, (now - start) / duration);
      position(t * t * (3 - 2 * t));
      if (t < 1) {
        frame = requestAnimationFrame(advance);
      } else {
        journey.classList.add("arrived");
      }
    }
    advance(start);
  }

  stop.addEventListener("pointerenter", travel);
  stop.addEventListener("pointerleave", fadeOut);
  stop.addEventListener("pointercancel", fadeOut);
  reducedMotion.addEventListener("change", () => {
    cancelAnimationFrame(frame);
    fadeOut();
  });
}

const places = document.querySelector(".places");
const route = places?.querySelector(".journey");
if (route) {
  route.remove();
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  // Each route can fade independently while the next city starts its trip.
  places.querySelectorAll("[data-transport]").forEach((stop) => {
    connectJourney(stop, route.cloneNode(true), reducedMotion);
  });
}
