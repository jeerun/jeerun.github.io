(() => {
  const sensor = document.querySelector(".sensor-demo");
  if (sensor) {
    const slider = sensor.querySelector("input");
    const presets = sensor.querySelectorAll("[data-level]");
    const points = [...sensor.querySelectorAll("[data-mean]")];
    const result = sensor.querySelector(".meter-result");
    const [low, high] = points.map((point) => Number(point.dataset.mean));

    function classify() {
      const threshold = slider.valueAsNumber;
      sensor.querySelector(".meter-head b").textContent = threshold;
      sensor.querySelector(".meter").style.setProperty("--fill", (100 * threshold) / slider.max + "%");
      for (const button of presets) {
        button.setAttribute("aria-pressed", String(button.dataset.level === slider.value));
      }
      for (const point of points) {
        const above = Number(point.dataset.mean) >= threshold;
        point.classList.toggle("high", above);
        point.querySelector("em").textContent = above ? "High" : "Low";
      }
      const separated = low < threshold && threshold <= high;
      const gap = Math.min(threshold - low, high - threshold);
      result.toggleAttribute("data-together", !separated);
      result.querySelector("strong").textContent = separated
        ? "Means separated"
        : threshold <= low
          ? "Both high"
          : "Both low";
      result.querySelector("span").textContent = separated
        ? gap + (gap === 1 ? " count" : " counts") + " to the nearer mean."
        : threshold <= low
          ? "Raise the threshold above " + low + "."
          : "Lower the threshold to " + high + " or less.";
      slider.setAttribute("aria-valuetext", threshold + " ADC counts");
    }
    for (const button of presets) {
      button.addEventListener("click", () => {
        slider.value = button.dataset.level;
        classify();
      });
    }
    slider.addEventListener("input", classify);
    slider.hidden = sensor.querySelector(".bench-modes").hidden = false;
    classify();
  }

  const optics = document.querySelector(".optic-demo");
  if (!optics) return;
  const buttons = [...optics.querySelectorAll("[data-frame]")];
  const caption = optics.querySelector(".optic-caption");
  const labels = optics.querySelector(".optic-labels");
  const image = optics.querySelector("img");
  const video = optics.querySelector("video");
  const timeline = optics.querySelector(".optic-timeline");
  const play = optics.querySelector(".optic-play");
  const slider = optics.querySelector("input");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const fps = 30;
  const [first, apart, last] = buttons.map((button) => Number(button.dataset.frame));
  const views = [
    {
      image: "assembled",
      text: "The housing clips to the glasses. A mount holds the lenses in front of the OLED.",
    },
    { image: "exploded", text: caption.textContent.trim() },
    {
      image: "path",
      text: "Light from the OLED passes through both lenses. The angled reflector directs it towards the runner’s eye.",
    },
  ];
  const source = (name) => new URL("coora-optics-" + name, image.src).href;
  const viewFor = (n) => (n < apart / 2 ? 0 : n <= apart ? 1 : 2);
  let frame = apart;
  let currentView = 1;
  let animation;
  let ready = false;
  let paused = false;

  function stop() {
    cancelAnimationFrame(animation);
    animation = undefined;
    play.classList.remove("playing");
    play.setAttribute("aria-label", "Play sequence");
  }

  // Seek one frame at a time. If decoding lags, skip directly to the newest request.
  function seek() {
    if (!ready || video.seeking) return;
    const target = (frame + 0.25) / fps;
    if (Math.abs(video.currentTime - target) > 0.5 / fps) video.currentTime = target;
    else video.hidden = false;
  }

  function display(n) {
    frame = n;
    const view = viewFor(frame);
    const { image: name, text } = views[view];
    if (view !== currentView) {
      caption.textContent = text;
      image.alt = text;
      currentView = view;
    }
    labels.hidden = frame < apart - 2;
    for (const button of buttons) {
      button.setAttribute("aria-pressed", String(Number(button.dataset.frame) === frame));
    }
    slider.value = frame;
    slider.style.setProperty("--fill", (100 * frame) / last + "%");
    slider.setAttribute(
      "aria-valuetext",
      buttons[view].textContent + ", " + Math.round((100 * frame) / last) + "%",
    );
    if (ready) {
      seek();
    } else {
      image.src = source(name + ".webp");
    }
  }

  function move(to, replay = false) {
    stop();
    paused = false;
    if (!ready || reduced.matches || frame === to) {
      display(to);
      return;
    }
    const from = frame;
    const duration = replay ? (1000 * (to - from)) / fps : Math.min(1350, Math.abs(to - from) * 17);
    const start = performance.now();
    play.classList.add("playing");
    play.setAttribute("aria-label", "Pause sequence");
    function advance(now) {
      const fraction = Math.max(0, Math.min(1, (now - start) / duration));
      const next = Math.round(from + (to - from) * fraction);
      if (next !== frame) display(next);
      if (fraction < 1) animation = requestAnimationFrame(advance);
      else stop();
    }
    animation = requestAnimationFrame(advance);
  }

  function pause() {
    if (!animation) return;
    stop();
    paused = true;
    play.setAttribute("aria-label", "Resume sequence");
  }

  for (const button of buttons) {
    button.addEventListener("click", () => move(Number(button.dataset.frame)));
  }
  slider.addEventListener("input", () => {
    stop();
    display(slider.valueAsNumber);
    paused = frame > first && frame < last;
    if (paused) play.setAttribute("aria-label", "Resume sequence");
  });
  play.addEventListener("click", () => {
    if (animation) return pause();
    if (!paused || frame === last) display(first);
    move(last, true);
  });

  function useStills() {
    stop();
    ready = paused = false;
    timeline.hidden = video.hidden = true;
    display(Number(buttons[viewFor(frame)].dataset.frame));
  }
  function loadMotion() {
    if (reduced.matches || !video.canPlayType("video/mp4") || navigator.connection?.saveData) return;
    if (video.readyState >= 2) {
      ready = true;
      timeline.hidden = false;
      seek();
    } else if (!video.hasAttribute("src")) {
      video.preload = "auto";
      video.src = source("motion.mp4");
    }
  }
  video.addEventListener("error", useStills);
  video.addEventListener("loadeddata", loadMotion);
  video.addEventListener("seeked", seek);
  reduced.addEventListener("change", () => (reduced.matches ? useStills() : loadMotion()));
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pause();
  });
  optics.querySelector(".bench-modes").hidden = false;
  display(frame);
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) loadMotion();
      else pause();
    });
    observer.observe(optics);
  } else {
    loadMotion();
  }
})();
