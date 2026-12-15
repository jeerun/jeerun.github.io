// Navigation and image notes enhance the links and text in the static pages.
const body = document.body;
const menuButton = document.querySelector(".menu-toggle");
const menu = document.querySelector("#menu");
const mobile = matchMedia("(max-width: 760px)");
const menuClass = "menu-open";

function setMenu(open) {
  body.classList.toggle(menuClass, open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
}

menuButton.addEventListener("click", () => {
  setMenu(!body.classList.contains(menuClass));
  if (body.classList.contains(menuClass)) menu.querySelector("a").focus({ preventScroll: true });
});
document.addEventListener("click", (event) => {
  if (!menuButton.contains(event.target)) setMenu(false);
});
document.addEventListener("focusin", (event) => {
  if (!event.target.closest(".site-header")) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && body.classList.contains(menuClass)) {
    setMenu(false);
    menuButton.focus({ preventScroll: true });
  }
});
mobile.addEventListener("change", () => setMenu(false));
body.classList.add("enhanced");
menuButton.hidden = false;

const sections = Array.from(document.querySelectorAll('#menu a[href^="#"], .outline a'), (link) => ({
  link,
  target: document.getElementById(link.hash.slice(1)),
}));
let activeLink;
function trackSection() {
  body.classList.toggle("scrolled", window.scrollY > 24);
  const bottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  const active = (
    bottom
      ? sections.at(-1)
      : sections.filter((s) => s.target.getBoundingClientRect().top <= 160).pop() || sections[0]
  )?.link;
  if (active !== activeLink) {
    activeLink?.removeAttribute("aria-current");
    active?.setAttribute("aria-current", "location");
    activeLink = active;
  }
}
trackSection();
window.addEventListener("scroll", trackSection, { passive: true });
window.addEventListener("resize", trackSection);
window.addEventListener("pageshow", trackSection);
document.querySelector("[data-year]").textContent = String(new Date().getFullYear());

const notes = document.querySelector(".annotations");
if (notes) {
  let selected;
  function selectNote(button) {
    for (const item of notes.querySelectorAll(".point")) {
      item.setAttribute("aria-expanded", String(item === button));
      document.getElementById(item.getAttribute("aria-controls")).hidden = item !== button;
    }
    selected = button;
  }
  document.addEventListener("click", (event) => {
    if (event.target.closest(".callout a")) {
      selectNote(null);
      return;
    }
    if (event.target.closest(".callout")) return;
    const button = event.target.closest(".point");
    selectNote(button === selected ? null : button);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && selected) {
      selected.focus({ preventScroll: true });
      selectNote(null);
    }
  });
  document.addEventListener("focusin", (event) => {
    if (!notes.contains(event.target)) selectNote(null);
  });
  notes.hidden = false;
}

const time = document.querySelector(".local-clock");
if (time) {
  const clock = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/Vancouver",
  });
  const updateClock = () => {
    time.textContent = clock.format(new Date()) + " PT";
  };
  updateClock();
  time.hidden = false;
  setInterval(updateClock, 30000);
}

const copy = document.querySelector(".copy");
if (copy && navigator.clipboard) {
  let timeout;
  const status = document.querySelector(".copy-note");
  const address = document.querySelector(".email-row a");
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(address.textContent);
      status.textContent = "Email copied";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(address);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = "Select Copy to copy the address";
    }
    clearTimeout(timeout);
    timeout = setTimeout(() => (status.textContent = ""), 2600);
  });
  copy.hidden = false;
}

// A direct link to the notes should also open their disclosure.
function revealNotes() {
  if (location.hash === "#notes") {
    const panel = document.querySelector("#notes details");
    if (panel) panel.open = true;
  }
}
revealNotes();
window.addEventListener("hashchange", revealNotes);
document.querySelector('.outline a[href="#notes"]')?.addEventListener("click", () => {
  const panel = document.querySelector("#notes details");
  if (panel) panel.open = true;
});

// The video is a rendered CAD movement, with the return journey in the second half.
// Keep still images and ordinary links available without playback or scripting.
const canopyLink = document.querySelector(".canopy-toggle");
if (canopyLink) {
  const figure = canopyLink.closest("figure");
  const posterLink = figure.querySelector(".enlarge");
  const poster = posterLink.querySelector("img");
  const status = figure.querySelector('[role="status"]');
  const movie = figure.querySelector("video");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const stills = [
    { url: posterLink.href, alt: poster.alt },
    {
      url: canopyLink.href,
      alt: "CAD concept with the folding windscreen and transparent roof nested behind the seat.",
    },
  ];
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = canopyLink.className;
  toggle.append(...canopyLink.childNodes);
  canopyLink.replaceWith(toggle);
  let open = false;
  let busy = false;
  let timer, frame;
  function showStill() {
    if (!busy) return;
    busy = false;
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    movie.pause();
    movie.hidden = true;
    open = !open;
    const still = stills[Number(open)];
    poster.src = still.url;
    poster.alt = still.alt;
    posterLink.href = still.url;
    posterLink.setAttribute("aria-label", "Enlarge image. " + still.alt);
    toggle.removeAttribute("aria-disabled");
    toggle.classList.toggle("is-open", open);
    toggle.querySelector("span").textContent = open ? "Close canopy" : "Open canopy";
    status.textContent = "CAD concept · Canopy " + (open ? "open" : "closed");
  }
  function monitor() {
    if (!busy) return;
    if (!open && movie.currentTime >= movie.duration / 2 - 1 / 60) showStill();
    else frame = requestAnimationFrame(monitor);
  }
  toggle.addEventListener("click", () => {
    if (busy) return;
    busy = true;
    if (reduced.matches || !movie.canPlayType("video/mp4") || movie.error) {
      showStill();
      return;
    }
    toggle.setAttribute("aria-disabled", "true");
    const destination = new Image();
    destination.src = stills[Number(!open)].url;
    timer = setTimeout(showStill, 4300);
    movie.currentTime = open ? (movie.duration || 3) / 2 : 0;
    movie
      .play()
      .then(() => {
        if (!busy) return;
        movie.hidden = false;
        monitor();
      })
      .catch(showStill);
  });
  movie.addEventListener("ended", showStill);
  movie.addEventListener("error", showStill);
  reduced.addEventListener("change", showStill);
  posterLink.addEventListener("click", showStill);
}

// Native dialogs handle focus containment, Escape and focus return.
const photos = Array.from(document.querySelectorAll("[data-zoom]"));
if (photos.length && typeof HTMLDialogElement !== "undefined" && HTMLDialogElement.prototype.showModal) {
  const viewer = document.createElement("dialog");
  viewer.className = "viewer";
  viewer.setAttribute("aria-label", "Project images");
  viewer.innerHTML = `
    <div class="viewer-head">
      <a class="viewer-full">Full image <svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 19 19 5M6 5h13v13"/></svg></a>
      <div class="viewer-controls">
        <span class="viewer-count"></span>
        <button type="button" class="previous" aria-label="Previous image">
          <svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="m14 5-7 7 7 7"/></svg>
        </button>
        <button type="button" class="following" aria-label="Next image">
          <svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="m10 5 7 7-7 7"/></svg>
        </button>
        <button type="button" class="magnify" aria-label="Zoom in">
          <svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M6.5 10h7"/><path class="vertical" d="M10 6.5v7"/></svg>
        </button>
        <button type="button" class="close" aria-label="Close image viewer" autofocus>
          <svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 5l14 14M5 19 19 5"/></svg>
        </button>
      </div>
    </div>
    <div class="viewport"><img alt=""></div>
    <p role="status"></p>`;
  body.append(viewer);
  const image = viewer.querySelector("img");
  const viewport = image.parentElement;
  const full = viewer.querySelector(".viewer-full");
  const zoomButton = viewer.querySelector(".magnify");
  const previous = viewer.querySelector(".previous");
  const next = viewer.querySelector(".following");
  const count = viewer.querySelector(".viewer-count");
  const caption = viewer.querySelector("p");
  let current;
  function showPhoto(index) {
    current = (index + photos.length) % photos.length;
    const source = photos[current];
    const fig = source.closest("figure");
    const text = fig.querySelector("figcaption [role=status]") || fig.querySelector("figcaption");
    viewport.classList.remove("zoomed");
    zoomButton.setAttribute("aria-label", "Zoom in");
    image.src = source.href;
    image.alt = source.querySelector("img").alt;
    full.href = source.href;
    caption.textContent = text.textContent.trim();
    count.textContent = current + 1 + " / " + photos.length;
  }
  function zoom(x = 0.5, y = 0.5) {
    const enlarged = viewport.classList.toggle("zoomed");
    zoomButton.setAttribute("aria-label", enlarged ? "Zoom out" : "Zoom in");
    if (enlarged) {
      viewport.scrollLeft = x * viewport.scrollWidth - viewport.clientWidth / 2;
      viewport.scrollTop = y * viewport.scrollHeight - viewport.clientHeight / 2;
    }
  }
  zoomButton.addEventListener("click", () => zoom());
  image.addEventListener("click", (event) => {
    zoom(event.offsetX / image.width, event.offsetY / image.height);
  });
  image.title = "Click to zoom in or out";
  previous.hidden = next.hidden = count.hidden = photos.length === 1;
  photos.forEach((link, i) => {
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return;
      event.preventDefault();
      showPhoto(i);
      viewer.showModal();
    });
  });
  previous.addEventListener("click", () => showPhoto(current - 1));
  next.addEventListener("click", () => showPhoto(current + 1));
  viewer.querySelector(".close").addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", (event) => {
    if (event.target === viewer || event.target === viewport) viewer.close();
  });
  viewer.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    const enlarged = viewport.classList.contains("zoomed");
    if (event.key === "ArrowLeft" && !enlarged) showPhoto(current - 1);
    if (event.key === "ArrowRight" && !enlarged) showPhoto(current + 1);
    if ((["+", "="].includes(event.key) && !enlarged) || (event.key === "-" && enlarged)) zoom();
    if (enlarged && ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) {
      event.preventDefault();
      const cycle = event.key === "ArrowRight" || event.key === "ArrowDown" ? 100 : -100;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") viewport.scrollLeft += cycle;
      else viewport.scrollTop += cycle;
    }
  });
  viewer.addEventListener("close", () => image.removeAttribute("src"));
}

// Each company illustration has one short entrance and a manual replay.
const scenes = document.querySelectorAll(".company-scene");
if (scenes.length && Element.prototype.animate) {
  const preferStill = matchMedia("(prefers-reduced-motion: reduce)");
  for (const scene of scenes) {
    const vehicle = scene.querySelector(".vehicle");
    const replay = scene.querySelector(".replay-scene");
    const plane = scene.classList.contains("air");
    const path = plane
      ? [
          { transform: "translate(-89%, 40%) rotate(9deg)" },
          { transform: "translate(-49%, 29%) rotate(4deg)", offset: 0.43 },
          { transform: "translate(0,0) rotate(0deg)" },
        ]
      : [{ transform: "translateX(47%)" }, { transform: "translateX(0)" }];
    let motion;
    function play() {
      motion?.cancel();
      motion = vehicle.animate(path, {
        duration: plane ? 2400 : 2900,
        easing: plane ? "cubic-bezier(.22,.45,.42,1)" : "cubic-bezier(.2,.56,.25,1)",
      });
      replay.querySelector("svg").animate([{ transform: "rotate(-360deg)" }, { transform: "rotate(0)" }], {
        duration: 450,
        easing: "ease-out",
      });
    }
    replay.hidden = false;
    replay.addEventListener("click", play);
    if ("IntersectionObserver" in window && !preferStill.matches) {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.intersectionRatio < 0.35) return;
          observer.disconnect();
          vehicle
            .decode()
            .then(() => {
              if (!motion && !preferStill.matches && scene.getBoundingClientRect().bottom > 0) play();
            })
            .catch(() => {
              replay.hidden = true;
            });
        },
        { threshold: 0.35 },
      );
      observer.observe(scene);
    }
    preferStill.addEventListener("change", () => motion?.cancel());
  }
}

// Follow the pointer only on devices with precise hover input.
const canTilt = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
for (const preview of document.querySelectorAll(".feature-image")) {
  const reset = () => preview.classList.remove("tracking");
  preview.addEventListener("pointermove", (event) => {
    if (!canTilt.matches || event.pointerType !== "mouse") return;
    const rect = preview.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    preview.style.setProperty("--px", x * 100 + "%");
    preview.style.setProperty("--py", y * 100 + "%");
    preview.style.setProperty("--pitch", (0.5 - y) * 7 + "deg");
    preview.style.setProperty("--yaw", (x - 0.5) * 8 + "deg");
    preview.classList.add("tracking");
  });
  preview.addEventListener("pointerleave", reset);
  preview.addEventListener("pointercancel", reset);
  canTilt.addEventListener("change", reset);
}
