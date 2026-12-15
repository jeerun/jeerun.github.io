// Each turntable is a sequence of 120 independently decodable CAD views.
// Only fetch a sequence when the visitor opens that view.
(() => {
  const launch = document.querySelector(".orbit-launch");
  if (
    !launch ||
    !window.HTMLDialogElement ||
    !HTMLDialogElement.prototype.showModal ||
    !document.createElement("video").canPlayType("video/mp4")
  )
    return;

  const root = new URL(".", document.currentScript.src);
  const onCyclePage = document.body.classList.contains("study");
  const page = onCyclePage ? "#inside" : new URL("projects/electric-cycle.html", root).href;
  const svg = (path) =>
    `<svg viewBox="0 0 24 24" aria-hidden="true" class="icon" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
  const popup = document.createElement("dialog");
  popup.className = "turntable";
  popup.setAttribute("aria-labelledby", "orbit-title");
  popup.innerHTML = `
   <div class="orbit-head">
     <div>
       <p class="eyebrow">360° CAD concept</p>
       <h2 id="orbit-title">Electric Cycle</h2>
     </div>
     <div class="orbit-canopy">
       <span>View</span>
       <div class="orbit-mode" role="group" aria-label="Electric Cycle assembly view">
         <button data-mode="closed" aria-pressed="true">Closed</button>
         <button data-mode="open" aria-pressed="false">Open</button>
         <button data-mode="chassis" aria-pressed="false">Chassis</button>
       </div>
     </div>
     <button class="orbit-close" aria-label="Close 360° view" autofocus>${svg("M5 5l14 14M5 19 19 5")}</button>
   </div>
   <div class="orbit-stage">
     <video class="orbit-film" data-view="closed" preload="none" muted loop playsinline aria-hidden="true"></video>
     <video class="orbit-film" data-view="open" preload="none" muted loop playsinline aria-hidden="true"></video>
     <video class="orbit-film" data-view="chassis" preload="none" muted loop playsinline aria-hidden="true"></video>
     <div class="orbit-message" role="status"></div>
   </div>
   <div class="orbit-tools">
     <div class="orbit-hint">${svg("M3 12h18M7 8l-4 4 4 4m10-8 4 4-4 4")}Drag to rotate</div>
     <div class="orbit-angles" role="group" aria-label="Preset angles">
       <button data-pose="30">Front</button>
       <button data-pose="0">Side</button>
       <button data-pose="90">Rear</button>
     </div>
   </div>
   <div class="orbit-scrub">
     <button class="orbit-play" type="button" aria-label="Play rotation">
       ${svg("M7 4.5 19 12 7 19.5Z")}${svg("M8 5v14m8-14v14")}
     </button>
     <input type="range" min="0" max="119" step="1" value="8" aria-label="Viewing angle" aria-valuetext="24 degrees"/>
     <span class="orbit-angle" aria-hidden="true">024°</span>
     <a href="${page}" class="orbit-more">${onCyclePage ? "Original drawing" : "View project"}${svg("M5.5 18.5 18.5 5.5m-12.2 0h12.2v12.2")}</a>
   </div>`;
  document.body.append(popup);
  const stage = popup.querySelector(".orbit-stage");
  const play = popup.querySelector(".orbit-play");
  const range = popup.querySelector("input");
  const degrees = popup.querySelector(".orbit-angle");
  const message = popup.querySelector(".orbit-message");
  const modes = popup.querySelectorAll("[data-mode]");
  const poses = popup.querySelectorAll("[data-pose]");
  const films = popup.querySelectorAll(".orbit-film");
  const count = 120,
    fps = 30,
    offset = 8; // The first frame is at 24 degrees.
  const wrap = (n) => ((n % count) + count) % count;
  let angle = offset;
  let film, clockId, startDrag;
  let lastPose;
  function display(position) {
    angle = wrap(Math.round(position));
    range.value = String(angle);
    range.setAttribute("aria-valuetext", angle * 3 + " degrees");
    degrees.textContent = String(angle * 3).padStart(3, "0") + "°";
    range.style.setProperty("--filled", (angle / (count - 1)) * 100 + "%");
    const preset = Array.from(poses).find((button) => Number(button.dataset.pose) === angle);
    if (preset !== lastPose) {
      lastPose?.removeAttribute("data-current");
      preset?.setAttribute("data-current", "");
      lastPose = preset;
    }
  }
  function stop() {
    cancelAnimationFrame(clockId);
    film?.pause();
    play.setAttribute("aria-label", "Play rotation");
    play.classList.remove("playing");
  }
  function scrub(position) {
    stop();
    display(position);
    // Seek just inside each frame instead of its boundary.
    if (film.readyState >= 1) film.currentTime = (wrap(angle - offset) + 0.25) / fps;
  }
  function followFilm() {
    if (film.paused) return;
    display(Math.floor(film.currentTime * fps) + offset);
    clockId = requestAnimationFrame(followFilm);
  }
  function switchView(mode) {
    stop();
    const next = popup.querySelector('[data-view="' + mode + '"]');
    const ready = next.readyState >= 2;
    film = next;
    play.disabled = !ready;
    for (const option of modes) option.setAttribute("aria-pressed", String(option.dataset.mode === mode));
    message.textContent = ready ? "" : "Loading view…";
    if (!next.hasAttribute("src") || next.error) {
      next.muted = true;
      next.preload = "auto";
      next.src = new URL("assets/work/orbit-" + mode + ".mp4", root).href;
      next.load();
    } else {
      scrub(angle);
      if (ready && !next.seeking) reveal(next);
    }
  }
  function reveal(target) {
    if (target !== film || target.seeking || target.readyState < 2) return;
    message.textContent = "";
    play.disabled = false;
    for (const view of films) view.classList.toggle("visible", view === target);
  }
  for (const target of films) {
    target.addEventListener("loadedmetadata", () => {
      if (film === target) scrub(angle);
    });
    target.addEventListener("loadeddata", () => reveal(target));
    target.addEventListener("seeked", () => reveal(target));
    target.addEventListener("playing", () => {
      if (target !== film || !popup.open) {
        target.pause();
        return;
      }
      reveal(target);
      play.setAttribute("aria-label", "Pause rotation");
      play.classList.add("playing");
      cancelAnimationFrame(clockId);
      followFilm();
    });
    target.addEventListener("error", () => {
      if (target !== film) return;
      stop();
      play.disabled = true;
      message.textContent = "This view couldn’t load. Select a view to retry.";
      for (const view of films) view.classList.remove("visible");
    });
  }
  for (const option of modes) option.addEventListener("click", () => switchView(option.dataset.mode));
  for (const pose of poses) pose.addEventListener("click", () => scrub(Number(pose.dataset.pose)));
  play.addEventListener("click", async () => {
    if (!film.paused) {
      stop();
      return;
    }
    if (film.readyState < 2) return;
    const target = film;
    target.playbackRate = 0.65;
    try {
      await target.play();
    } catch (error) {
      if (target === film && error.name !== "AbortError")
        message.textContent = "Drag the model to change the angle.";
    }
  });
  range.addEventListener("input", () => scrub(Number(range.value)));
  popup.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      scrub(angle + (event.key === "ArrowRight" ? 1 : -1) * (event.shiftKey ? 5 : 1));
    }
  });
  stage.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    stop();
    stage.setPointerCapture(event.pointerId);
    startDrag = { id: event.pointerId, x: event.clientX, angle };
  });
  stage.addEventListener("pointermove", (event) => {
    if (!startDrag || event.pointerId !== startDrag.id) return;
    const turn = (event.clientX - startDrag.x) / stage.clientWidth;
    const next = wrap(startDrag.angle + Math.round(turn * count));
    if (next !== angle) scrub(next);
  });
  stage.addEventListener("lostpointercapture", () => {
    startDrag = null;
  });
  function openViewer(view) {
    display(offset);
    if (!popup.open) popup.showModal();
    popup.scrollTop = 0;
    switchView(view);
  }
  launch.addEventListener("click", () => {
    openViewer(document.querySelector(".canopy-toggle.is-open") ? "open" : "closed");
  });
  popup.querySelector(".orbit-close").addEventListener("click", () => popup.close());
  popup.querySelector(".orbit-more").addEventListener("click", () => popup.close());
  popup.addEventListener("click", (event) => {
    if (event.target !== popup) return;
    const box = popup.getBoundingClientRect();
    if (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    )
      popup.close();
  });
  popup.addEventListener("close", () => {
    stop();
    startDrag = null;
    for (const view of films) view.classList.remove("visible");
    if (onCyclePage && location.hash === "#chassis") history.replaceState(history.state, "", "#inside");
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  });
  launch.hidden = false;

  // The original drawing links directly to the bare frame, with the MP4 as a fallback.
  const chassis = document.getElementById("chassis");
  if (onCyclePage && chassis) {
    chassis.href = "#chassis";
    chassis.setAttribute("aria-haspopup", "dialog");
    chassis.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openViewer("chassis");
    });
    function openSharedView() {
      if (location.hash !== "#chassis") return;
      chassis.focus({ preventScroll: true });
      openViewer("chassis");
    }
    window.addEventListener("hashchange", openSharedView);
    openSharedView();
  }
})();
