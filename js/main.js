const year = document.querySelector("#year");
if (year) {
  year.textContent = new Date().getFullYear();
}

const navigation = document.querySelector(".site-nav");
if (navigation) {
  const sections = [...navigation.querySelectorAll("a")].map((link) => ({
    link,
    section: document.querySelector(link.hash)
  })).filter(({ section }) => section);
  let activeLink;

  function updateNavigation() {
    const top = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
    const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 1;
    let current = sections.findLast(({ section }) => section.getBoundingClientRect().top <= top + 1);
    if (atEnd) {
      // The last two headings can share a scroll position on tall screens.
      current = sections.find(({ link, section }) =>
        link.hash === location.hash && section.getBoundingClientRect().top >= top - 1
      ) || sections.at(-1);
    }
    const link = (current || sections[0])?.link;
    if (!link || link === activeLink) return;
    activeLink?.removeAttribute("aria-current");
    link.setAttribute("aria-current", "location");
    activeLink = link;
  }

  window.addEventListener("scroll", updateNavigation, { passive: true });
  window.addEventListener("resize", updateNavigation);
  window.addEventListener("hashchange", updateNavigation);
  updateNavigation();
}

function positionPlane(path, plane, progress) {
  const offset = 18 + (path.getTotalLength() - 36) * progress;
  const point = path.getPointAtLength(offset);
  const next = path.getPointAtLength(offset + 1);
  const angle = Math.atan2(point.x - next.x, next.y - point.y) * 180 / Math.PI;
  plane.setAttribute("transform", `translate(${point.x} ${point.y}) rotate(${angle})`);
}

function ease(t) {
  t = Math.min(1, Math.max(0, t));
  return t * t * (3 - 2 * t);
}

function bindJourney(origin, target, journey, reducedMotion, duration, prepare) {
  let frame;

  function fadeOut() {
    cancelAnimationFrame(frame);
    journey.classList.remove("active");
    target.classList.remove("destination");
  }

  function travel(event) {
    if (event.pointerType === "touch") return;
    cancelAnimationFrame(frame);
    const { position, still = 0.5 } = prepare();
    journey.classList.remove("arrived");
    journey.classList.add("active");
    if (reducedMotion.matches) {
      position(still);
      target.classList.add("destination");
      return;
    }

    const start = performance.now();
    function advance(now) {
      const progress = ease((now - start) / duration);
      position(progress);
      if (progress < 1) {
        frame = requestAnimationFrame(advance);
      } else {
        journey.classList.add("arrived");
        target.classList.add("destination");
      }
    }
    advance(start);
  }

  origin.addEventListener("pointerenter", travel);
  origin.addEventListener("pointerleave", fadeOut);
  origin.addEventListener("pointercancel", fadeOut);
  reducedMotion.addEventListener("change", fadeOut);
}

function connectExchange(places, reducedMotion) {
  const xian = places.querySelector('[data-city="xian"]');
  const irvine = places.querySelector('[data-city="irvine"]');
  const trip = places.querySelector(".round-trip");
  const path = trip?.querySelector(".flight");
  const plane = trip?.querySelector(".vehicle");
  if (!xian || !irvine || !path || !plane) return;

  // Reuse one arc. The return flight starts only when Irvine is hovered.
  for (const [from, to] of [[xian, irvine], [irvine, xian]]) {
    bindJourney(from, to, trip, reducedMotion, 1100, () => {
      trip.classList.toggle("returning", from === irvine);
      return { position: (progress) => positionPlane(path, plane, progress) };
    });
  }
}

function connectJourney(stop, destination, mode, journey, reducedMotion) {
  const origin = stop.querySelector(".place-button");
  const target = destination.querySelector(".place-button");
  const vehicle = journey.querySelector(".vehicle");
  const flight = journey.querySelector(".flight");
  const rail = journey.querySelector(".rail");
  const route = journey.querySelector(".route");
  const arrival = journey.querySelector(".arrival");
  if (!origin || !target || !route || !vehicle || !flight || !rail || !arrival) return;

  const byRail = mode === "train";
  const landing = destination.querySelector(".landing");
  const duration = byRail ? 1500 : 1800;
  if (byRail) flight.remove();
  else rail.remove();
  if (landing) route.id = "connecting-train";
  journey.dataset.mode = mode;
  vehicle.setAttribute("href", "/images/places.svg#" + mode);
  stop.append(journey);

  bindJourney(origin, target, journey, reducedMotion, duration, () => {
    const from = stop.getBoundingClientRect();
    const to = destination.getBoundingClientRect();
    const gap = to.top + to.height / 2 - from.top - from.height / 2;
    const acrossColumns = landing && to.left >= from.right;
    const pixels = acrossColumns ? to.height : Math.abs(gap);
    journey.style.height = pixels + "px";
    const height = pixels * 64 / journey.getBoundingClientRect().width;
    const viewBox = `0 0 64 ${height}`;
    journey.setAttribute("viewBox", viewBox);
    if (landing) landing.setAttribute("viewBox", viewBox);
    arrival.setAttribute("cy", height - 4);
    if (!byRail) {
      flight.setAttribute("d", `M32 4C60 ${0.3 * height} 4 ${0.7 * height} 32 ${height - 4}`);
    }

    function position(progress) {
      if (byRail) {
        vehicle.setAttribute("transform", `translate(32 ${35 + (height - 70) * progress})`);
      } else {
        positionPlane(flight, vehicle, progress);
      }
    }

    return { position, still: acrossColumns ? 0.25 : 0.5 };
  });
}

const places = document.querySelector(".places");
const route = places?.querySelector(":scope > .journey");
if (route) {
  route.remove();
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  connectExchange(places, reducedMotion);
  const stops = [...places.querySelectorAll("li")];
  stops.forEach((stop, index) => {
    const mode = stop.dataset.train ? "train" : "plane";
    const city = stop.dataset[mode];
    if (!city) return;
    // Find the next stay, so the Xi’an train ends at the second Wuhan.
    const destination = stops.slice(index + 1).find((row) =>
      row.querySelector(".place-button")?.dataset.city === city
    );
    if (destination) connectJourney(stop, destination, mode, route.cloneNode(true), reducedMotion);
  });
}

// Each row gives the pin and the nearest edge of its label in the map's
// 1200 × 492 coordinate system. Regions use representative points.
const visitedPlaces = [
  ["Sichuan", 110, 235, 88, 211],
  ["Chongqing", 133.5, 253.8, 93, 240],
  ["Lijiang", 94.7, 264.2, 71, 262],
  ["Dali", 91.6, 271.9, 66, 284],
  ["Kunming", 103.1, 277.8, 82, 309],
  ["Nanchang", 179.2, 267.4, 218, 312],
  ["Guangzhou", 154, 299.2, 218, 336],
  ["Zhongshan", 153.3, 303, 218, 360, 9],
  ["Hainan", 126.1, 320.1, 149, 351],
  ["Seoul", 251, 221.7, 309, 200],
  ["Bangkok", 62.5, 344.7, 112, 383],
  ["Koh Tao", 48.9, 366.4, 74, 414],
  ["Alaska", 644.5, 85.2, 611, 55],
  ["San Francisco", 794.3, 238.2, 766, 211],
  ["Los Angeles", 818.5, 259.2, 772, 238, 12],
  ["San Diego", 825.3, 266.9, 795, 311, 10],
  ["Yellowstone", 845.4, 188.6, 875, 185],
  ["Grand Teton", 845.3, 197, 875, 211],
  ["Tampa", 1008.9, 274, 979, 305],
  ["Orlando", 1013.3, 269.6, 1051, 307],
  ["Cancún", 999.4, 319, 1051, 333],
  ["Tulum", 998, 325.3, 1051, 357]
];

function addVisitedPlaces(group, interactive = true) {
  const position = (value) => `${value / 12}cqw`;
  return visitedPlaces.map(([name, x, y, labelX, labelY, inset]) => {
    const marker = document.createElement(interactive ? "button" : "span");
    if (interactive) marker.type = "button";
    marker.style.setProperty("--x", position(x));
    marker.style.setProperty("--y", position(y));
    marker.style.setProperty("--label-x", position(labelX));
    marker.style.setProperty("--label-y", position(labelY));
    marker.style.setProperty("--length", position(Math.hypot(labelX - x, labelY - y)));
    marker.style.setProperty("--angle", `${Math.atan2(labelY - y, labelX - x)}rad`);
    // Offset closely spaced rings along their label lines so each stays visible.
    if (inset) marker.style.setProperty("--ring-shift", position(inset));
    if (labelX < x) marker.style.setProperty("--align", "-100%");
    marker.textContent = name;
    group.append(marker);
    return marker;
  });
}

function setupMapPreview(cities, openMap) {
  const preview = document.querySelector(".map-preview");
  const chart = preview?.querySelector(".pacific-chart");
  const visits = preview?.querySelector(".map-visits");
  if (!chart || !visits) return;

  // The entire preview is one button, with non-interactive labels.
  for (const city of cities) {
    const pin = document.createElement("span");
    pin.className = "map-city";
    pin.dataset.city = city.dataset.city;
    const label = document.createElement("span");
    label.textContent = city.textContent;
    pin.append(label);
    chart.append(pin);
  }
  addVisitedPlaces(visits, false);

  preview.addEventListener("click", () => openMap());
}

function setupTravelMap(places, dialog) {
  const timeline = dialog.querySelector(".map-stops");
  const cities = dialog.querySelectorAll(".map-city");
  const group = dialog.querySelector(".map-visits");
  if (!timeline || !cities.length || !group) return;

  const visits = addVisitedPlaces(group);
  for (const visit of visits) {
    visit.addEventListener("click", () => select(visit));
  }

  const stops = [...places.querySelectorAll(".place-button")].map((source) => {
    const stop = source.cloneNode(true);
    stop.querySelector("svg")?.remove();
    stop.removeAttribute("aria-haspopup");
    stop.removeAttribute("aria-controls");
    timeline.append(stop);
    stop.addEventListener("click", () => select(stop));
    source.addEventListener("click", () => openMap(stop));
    return stop;
  });

  function select(selected) {
    for (const button of [...stops, ...visits]) {
      button.setAttribute("aria-pressed", String(button === selected));
    }
    for (const city of cities) {
      city.setAttribute("aria-pressed", String(city.dataset.city === selected?.dataset.city));
    }
  }

  function openMap(stop) {
    select(stop);
    dialog.showModal();
    dialog.scrollTop = 0;
  }

  setupMapPreview(cities, openMap);

  for (const city of cities) {
    // A repeated city shares one pin. Click it again to cycle through its dates.
    const periods = stops.filter((stop) => stop.dataset.city === city.dataset.city);
    if (!periods.length) continue;
    city.addEventListener("click", () => {
      const current = periods.findIndex((stop) => stop.getAttribute("aria-pressed") === "true");
      select(periods[(current + 1) % periods.length]);
    });
  }

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
}

const travelMap = document.querySelector("#travel-map");
if (places && travelMap?.showModal) setupTravelMap(places, travelMap);
