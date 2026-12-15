// The interactions compare recorded tests and photos. The project links work without this file.
(() => {
  const tests = document.getElementById("tests");
  const get = (selector) => tests.querySelector(selector);
  const tabs = [...tests.querySelectorAll('[role="tab"]')];
  const demos = [...tests.querySelectorAll("[data-demo]")];
  const metrics = [...tests.querySelectorAll(".test-metrics div")];
  const control = get(".test-actions .primary");
  const status = get(".test-status");
  const photos = [...tests.querySelectorAll(".optics-screen img")];
  const photoButtons = [...tests.querySelectorAll(".optics-tools button")];
  const currentSteps = [0, 0, 0];
  let active = 0;

  const projects = [
    {
      slug: "loadwise-rover",
      type: "Gazebo simulation",
      question: "Can it make the turn",
      role: "I helped connect the QNX controller to the factory simulation and built the dispatch and replay views.",
      labels: ["QNX command", "Measured", "Run result"],
      steps: [
        {
          action: "Limit the speed",
          copy: "A 30 kg crate sits high and off-centre. Both runs request 3.15 m/s. Switch between the recordings to see how the carrier takes the turn.",
          alt: "Nominal run. The simulated carrier tips onto its side during the turn.",
          values: ["3.15 m/s", "2.18 m/s", "Tipped"],
          tone: "warn",
        },
        {
          action: "Reset speed",
          copy: "Same corner, same crate. At 2.64 seconds the controller approved 0.99 m/s. The carrier stayed upright and docked at 6.56 seconds.",
          alt: "Load-aware run. The carrier stays upright through the same turn and later docks.",
          values: ["0.99 m/s", "0.98 m/s", "Docked"],
          tone: "good",
        },
      ],
    },
    {
      slug: "ecg-replay-lab",
      type: "Synthetic replay",
      question: "Can you trust 98%",
      role: "I wrote the timing check and reproduced the fault in automated tests. On the same recording, checking sample IDs cut invalid pairs reaching the display from 294 to zero.",
      labels: ["Sample lag", "Valid links", "Pair status"],
      steps: [
        {
          action: "Inject fault",
          copy: "All seven packets pass their individual checks. Swap in an older wrist sample and watch what happens to the oxygen reading.",
          alt: "The synthetic 98% reading links to the expected wrist sample, number 560 at 6.720 seconds.",
          values: ["0 ms", "5 / 5", "Accepted"],
          tone: "good",
        },
        {
          action: "Restore signal",
          copy: "Still 98%. The reading points to sample #490, 840 ms behind the expected #560. The monitor keeps the pair off the display.",
          alt: "All seven packets still pass. The simulated 98% reading now links to sample 490 at 5.880 seconds. Sample 560 was expected at 6.720 seconds.",
          values: ["840 ms", "4 / 5", "Withheld"],
          tone: "warn",
        },
      ],
    },
    {
      slug: "coora",
      type: "Wearable hardware",
      question: "Can you read it",
      role: "I modelled parts and prepared the design documentation and technical poster. Our prototype came in 5 g under the limit, but the battery still pulled the glasses out of place on a run.",
      labels: ["Mass", "Limit", "Revisions"],
      steps: [
        {
          action: "See prototype",
          copy: "We clipped a tiny display to a pair of glasses. When we switched to a fixed lens, the projection went blurry. What could we change?",
          alt: "CAD model of the clip-on display attached to the temple of a pair of glasses.",
          values: ["70 g", "75 g", "7"],
        },
        {
          action: "See readout",
          copy: "The optical path was too long. In revision 1.2 we shortened the path from the display through the lenses to sharpen the image.",
          alt: "The printed revision 1.2 prototype with a lens, reflector, wired display and shortened optical path.",
          labels: ["Revision", "Lenses", "OLED"],
          values: ["1.2", "2", "64 × 32 px"],
        },
        {
          action: "Back to CAD",
          copy: "The numbers came into focus on the bench. Out on a run, bright sunlight and the movement of the glasses still made them hard to read.",
          alt: "Bench photograph showing the blue pace readout projected onto a clear reflector.",
          labels: ["Readout", "OLED", "Updates"],
          values: ["Pace", "64 × 32 px", "1 / sec"],
        },
      ],
    },
  ];

  function renderStep(index, announce = true) {
    currentSteps[active] = index;
    const project = projects[active];
    const step = project.steps[index];
    const demo = demos[active];
    demo.querySelector(".test-screen").setAttribute("aria-label", step.alt);
    [...get(".test-copy").children].forEach((line, i) =>
      line.setAttribute("aria-hidden", String(i !== index)),
    );
    control.querySelector("span").textContent = step.action;
    metrics.forEach((metric, i) => {
      metric.querySelector("dt").textContent = (step.labels || project.labels)[i];
      const value = metric.querySelector("dd");
      value.textContent = step.values[i];
      value.className = i === 2 && step.tone ? step.tone : "";
    });
    if (demo.dataset.demo === "loadwise") {
      get(".turn-screen").classList.toggle("limited", index === 1);
      get(".test-tag").textContent = index ? "Load-aware" : "Nominal";
      turn.update();
    } else if (demo.dataset.demo === "ecg") {
      get(".signal-screen").classList.toggle("fault", index === 1);
    } else {
      photos.forEach((photo, i) => {
        photo.hidden = i !== index;
        photoButtons[i].setAttribute("aria-pressed", String(i === index));
      });
    }
    if (announce) status.textContent = step.copy;
  }

  function showProject(index, focus = false) {
    active = index;
    const project = projects[index];
    if (index !== 0) turn.pause();
    tabs.forEach((tab, i) => {
      tab.setAttribute("aria-selected", String(index === i));
      tab.tabIndex = index === i ? 0 : -1;
      demos[i].hidden = index !== i;
    });
    get(".test-panel").setAttribute("aria-labelledby", tabs[index].id);
    get(".test-intro .eyebrow").textContent = "0" + (index + 1) + " / 03 · " + project.type;
    get(".test-intro h4 span").textContent = project.question;
    get(".test-copy").replaceChildren(
      ...project.steps.map(({ copy }) => {
        const line = document.createElement("span");
        line.textContent = copy;
        return line;
      }),
    );
    get(".test-credit p").textContent = project.role;
    get(".test-credit a").href = "projects/" + project.slug + ".html";
    status.textContent = "";
    renderStep(currentSteps[index], false);
    if (focus) {
      tabs[index].focus({ preventScroll: true });
      if (get(".test-head").getBoundingClientRect().top < document.querySelector(".bar").offsetHeight) {
        tabs[index].scrollIntoView({ block: "start" });
      }
      // Switching tests should not fill the visitor's Back history.
      history.replaceState(history.state, "", "#" + tabs[index].id);
    }
  }

  function followLink() {
    const index = tabs.findIndex((tab) => "#" + tab.id === location.hash);
    if (index !== -1) showProject(index);
    else if (location.hash === "#tests") showProject(0);
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => showProject(index, true));
    tab.addEventListener("keydown", (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const last = tabs.length - 1;
      const destination = {
        ArrowLeft: index === 0 ? last : index - 1,
        ArrowRight: index === last ? 0 : index + 1,
        Home: 0,
        End: last,
      }[event.key];
      if (destination === undefined) return;
      event.preventDefault();
      showProject(destination, true);
    });
  });
  control.addEventListener("click", () =>
    renderStep((currentSteps[active] + 1) % projects[active].steps.length),
  );
  get(".test-next").addEventListener("click", () => showProject((active + 1) % tabs.length, true));
  photoButtons.forEach((button, i) => button.addEventListener("click", () => renderStep(i)));

  // Frames 52–102 of the LoadWise QNX-Turn recording, 1.64–2.64 s of simulation
  // at half speed. Values in cm/s come from the per-frame receipt linked in README.
  // The zero commands in the adaptive run are recorded INFEASIBLE decisions.
  function prepareTurn() {
    const limitedCommand = [
      253, 248, 0, 0, 0, 232, 0, 0, 215, 211, 206, 0, 0, 193, 188, 0, 0, 0, 171, 0, 162, 156, 152, 151, 142,
      0, 140, 0, 127, 124, 117, 109, 109, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99,
      99,
    ];
    const limitedSpeed = [
      262, 259, 256, 250, 244, 238, 237, 231, 225, 222, 219, 215, 209, 203, 200, 197, 191, 185, 179, 177, 171,
      168, 165, 161, 158, 154, 148, 145, 139, 136, 132, 128, 122, 118, 113, 109, 106, 104, 102, 101, 100, 100,
      99, 99, 99, 99, 98, 98, 98, 98, 98,
    ];
    const nominalSpeed = [
      315, 315, 315, 315, 315, 315, 315, 315, 315, 315, 315, 315, 315, 315, 315, 315, 314, 313, 312, 312, 311,
      308, 308, 307, 306, 305, 303, 301, 299, 296, 293, 288, 283, 276, 268, 260, 251, 241, 230, 219, 209, 206,
      196, 183, 176, 173, 175, 184, 194, 201, 218,
    ];
    const tools = get(".turn-tools");
    const play = get(".turn-play");
    const slider = tools.querySelector("input");
    const video = get(".turn-screen video");
    const clock = get(".turn-time");
    const command = metrics[0].querySelector("dd");
    const measured = metrics[1].querySelector("dd");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const last = nominalSpeed.length - 1;
    const fps = 25;
    const speed = (n) => (n / 100).toFixed(2) + " m/s";
    let frame = last;
    let touched = false;
    let tick;

    function update() {
      if (active !== 0) return;
      const limited = currentSteps[0] === 1;
      command.textContent = speed(limited ? limitedCommand[frame] : 315);
      measured.textContent = speed(limited ? limitedSpeed[frame] : nominalSpeed[frame]);
      clock.textContent = (1.64 + frame * 0.02).toFixed(2) + " s";
      slider.value = String(frame);
      slider.setAttribute(
        "aria-valuetext",
        clock.textContent + ", command " + command.textContent + ", measured " + measured.textContent,
      );
      const playing = !video.paused && !video.ended;
      const label = playing ? "Pause" : frame === last ? "Replay" : "Play";
      play.setAttribute("aria-label", label + " turn at half speed");
      play.querySelector("span").textContent = label;
      play.classList.toggle("playing", playing);
    }

    function stopClock() {
      if (video.cancelVideoFrameCallback) video.cancelVideoFrameCallback(tick);
      else cancelAnimationFrame(tick);
    }
    function pause() {
      stopClock();
      video.pause();
      update();
    }
    function advance(time) {
      const now = Math.min(last, Math.floor(time * fps + 0.0001));
      if (frame !== now) {
        frame = now;
        update();
      }
      if (video.paused) return;
      // Prefer the presentation timestamp of the frame the visitor actually sees.
      tick = video.requestVideoFrameCallback
        ? video.requestVideoFrameCallback((_, metadata) => advance(metadata.mediaTime))
        : requestAnimationFrame(() => advance(video.currentTime));
    }
    function playTurn() {
      if (frame === last) video.currentTime = 0;
      video.play().catch(() => update());
    }
    function fallback() {
      // Keep the still comparison and the recorded end values on unsupported devices.
      pause();
      frame = last;
      tools.hidden = true;
      video.hidden = true;
      update();
    }
    if (video.canPlayType("video/mp4")) {
      tools.hidden = false;
      video.addEventListener("error", fallback);
      video.addEventListener("playing", () => {
        video.hidden = false;
        stopClock();
        advance(video.currentTime);
        update();
      });
      video.addEventListener("pause", update);
      video.addEventListener("ended", () => {
        frame = last;
        update();
      });
      video.addEventListener("seeked", () => {
        if (!video.error) video.hidden = false;
      });
      play.addEventListener("click", () => {
        touched = true;
        if (video.paused) playTurn();
        else pause();
      });
      slider.addEventListener("input", () => {
        touched = true;
        const selected = slider.valueAsNumber;
        pause();
        frame = selected;
        // preload="none" can leave the video idle until its first explicit seek.
        if (video.readyState === video.HAVE_NOTHING && video.preload === "none") {
          video.preload = "auto";
          video.load();
        }
        video.currentTime = (frame + 0.25) / fps;
        update();
      });
      control.addEventListener("click", () => {
        if (active === 0) touched = true;
      });
      // A short, silent first pass when the turn comes into view. Never loop.
      if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(
          ([entry]) => {
            if (!entry.isIntersecting) {
              pause();
            } else if (
              entry.intersectionRatio >= 0.7 &&
              !touched &&
              !tools.hidden &&
              !document.hidden &&
              !reduced.matches &&
              !navigator.connection?.saveData
            ) {
              touched = true;
              playTurn();
            }
          },
          { threshold: [0, 0.7] },
        );
        observer.observe(get(".turn-screen"));
      }
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) pause();
      });
      reduced.addEventListener("change", pause);
    }
    return { update, pause };
  }

  const turn = prepareTurn();
  showProject(0);
  followLink();
  window.addEventListener("hashchange", followLink);
  tests.hidden = false;
  for (const link of document.querySelectorAll(".test-link")) link.hidden = false;
})();
