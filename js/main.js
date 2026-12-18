const year = document.querySelector("#year");
if (year) {
  year.textContent = new Date().getFullYear();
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

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function enableRidgeMotion(image) {
  const area = image.parentElement;
  if (!area) return;

  let group;
  let vertices = [];
  let frame;
  let lastTime;
  let release;

  function animate(time) {
    const elapsed = Math.max(0, Math.min(64, time - lastTime));
    const rise = 1 - Math.exp(-elapsed / 85);
    const fall = 1 - Math.exp(-elapsed / 155);
    lastTime = time;
    let moving = false;

    for (const vertex of vertices) {
      const { point, rest, lift } = vertex;
      const delta = rest - lift - point.y;
      if (delta === 0) continue;
      if (Math.abs(delta) < 0.15 || reducedMotion.matches) {
        point.y = rest - lift;
      } else {
        point.y += delta * (lift ? rise : fall);
        moving = true;
      }
    }
    frame = moving ? requestAnimationFrame(animate) : null;
  }

  function start() {
    if (frame) return;
    lastTime = performance.now();
    frame = requestAnimationFrame(animate);
  }

  function settle() {
    clearTimeout(release);
    if (!vertices.length) return;
    for (const vertex of vertices) vertex.lift = 0;
    start();
  }

  function liftRidges(event) {
    if (reducedMotion.matches || !event.isPrimary) return;
    const bounds = image.getBoundingClientRect();
    if (!bounds.width) return;
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    if (y > bounds.height) return settle();

    const curves = image.contentDocument?.querySelector("g");
    const matrix = curves?.getScreenCTM();
    if (!matrix || !matrix.d) return;
    if (curves !== group) {
      group = curves;
      // The two end points close the white fill below each ridge.
      vertices = Array.from(group.querySelectorAll("polyline")).flatMap((line) =>
        Array.from(line.points).slice(1, -1).map((point) => ({ point, rest: point.y, lift: 0 }))
      );
    }

    // Measure in screen pixels so the mirrored right side and the mobile strip respond alike.
    const radius = Math.min(110, bounds.height * 0.52, bounds.width * 0.48);
    for (const vertex of vertices) {
      const dx = matrix.a * vertex.point.x + matrix.e - x;
      const dy = matrix.d * vertex.rest + matrix.f - y;
      const weight = Math.max(0, 1 - (dx * dx + dy * dy) / (radius * radius));
      vertex.lift = (radius * 0.15 / matrix.d) * weight * weight;
    }
    start();
    if (event.pointerType === "touch") {
      clearTimeout(release);
      release = setTimeout(settle, 260);
    }
  }

  area.addEventListener("pointermove", liftRidges);
  area.addEventListener("pointerdown", liftRidges);
  area.addEventListener("pointerleave", (event) => {
    if (event.pointerType !== "touch") settle();
  });
  area.addEventListener("pointercancel", settle);
  window.addEventListener("resize", settle);
  window.addEventListener("blur", settle);
  reducedMotion.addEventListener("change", settle);
}

document.querySelectorAll(".terrain object").forEach(enableRidgeMotion);
