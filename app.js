(() => {
  const LEFT_EYE = { x: 72, y: 60 };
  const RIGHT_EYE = { x: 140, y: 60 };
  const MAX_OFFSET = 7;
  const LERP = 0.14;
  const INTENSITY_LERP = 0.1;
  const CENTER_PULL_RADIUS = 150;
  const GIANT_EYES_RADIUS = 36;
  const MAX_INWARD_SHIFT = 9;
  const BASE_RX = 14;
  const BASE_RY = 19;
  const POPUP_ANIM_MS = 520;

  const stageEl = document.querySelector(".main-page__stage");
  const eyesEl = document.getElementById("eyes");
  const leftEyeEl = document.getElementById("eye-left");
  const rightEyeEl = document.getElementById("eye-right");
  const leftEllipse = document.getElementById("eye-left-ellipse");
  const rightEllipse = document.getElementById("eye-right-ellipse");
  const musicEyesEl = document.getElementById("music-eyes");
  const musicLeftEyeEl = document.getElementById("music-eye-left");
  const musicRightEyeEl = document.getElementById("music-eye-right");
  const musicLeftEllipse = document.getElementById("music-eye-left-ellipse");
  const musicRightEllipse = document.getElementById("music-eye-right-ellipse");
  const actorEl = document.getElementById("actor");
  const playBtn = document.getElementById("play-btn");
  const musicBtn = document.getElementById("music-btn");
  const musicPopup = document.getElementById("music-popup");
  const musicClose = document.getElementById("music-close");
  const musicDancer = document.getElementById("music-dancer");
  const menuBtn = document.getElementById("menu-btn");
  const menuPopup = document.getElementById("menu-popup");
  const menuClose = document.getElementById("menu-close");
  const danceButtons = Array.from(document.querySelectorAll("[data-dance]")).filter(
    (el) => el.classList.contains("menu-popup__link"),
  );

  const mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  const lookAt = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  const mainEyes = {
    offset: { x: 0, y: 0 },
    target: { x: 0, y: 0 },
    focus: 0,
    giant: 0,
    isTracking: true,
  };
  const twinEyes = {
    offset: { x: 0, y: 0 },
    target: { x: 0, y: 0 },
    focus: 0,
    giant: 0,
    isTracking: true,
  };
  let expression = "normal";
  let isDancing = false;
  let selectedDance = "moonwalk";
  let isMusicOpen = false;
  let isMusicAnimating = false;
  let isMenuOpen = false;
  let isMenuAnimating = false;

  actorEl.dataset.dance = selectedDance;
  musicDancer.dataset.dance = selectedDance;

  function lerp(current, next, factor) {
    return current + (next - current) * factor;
  }

  function clamp01(value) {
    return Math.min(1, Math.max(0, value));
  }

  function smoothstep(value) {
    const t = clamp01(value);
    return t * t * (3 - 2 * t);
  }

  function clampOffset(x, y, max) {
    const distance = Math.hypot(x, y);
    if (distance <= max || distance === 0) return { x, y };
    const scale = max / distance;
    return { x: x * scale, y: y * scale };
  }

  function randomLookTarget() {
    const angle = Math.random() * Math.PI * 2;
    const radius = 4 + Math.random() * MAX_OFFSET;
    return {
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius,
    };
  }

  function updateLookAt() {
    if (isMusicOpen) {
      const rect = musicPopup.getBoundingClientRect();
      lookAt.x = rect.left + rect.width * 0.42;
      lookAt.y = rect.top + rect.height * 0.55;
      return;
    }
    if (isMenuOpen) {
      const rect = menuPopup.getBoundingClientRect();
      lookAt.x = rect.left + rect.width * 0.55;
      lookAt.y = rect.top + rect.height * 0.45;
      return;
    }
    lookAt.x = mouse.x;
    lookAt.y = mouse.y;
  }

  function gazeFromPoint(eyesContainer, pointX, pointY) {
    const rect = eyesContainer.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const dx = pointX - centerX;
    const dy = pointY - centerY;
    const distance = Math.hypot(dx, dy) || 1;
    const strength = Math.min(1, distance / 420);

    return clampOffset(
      (dx / distance) * MAX_OFFSET * strength,
      (dy / distance) * MAX_OFFSET * strength,
      MAX_OFFSET,
    );
  }

  function focusFromPoint(eyesContainer, pointX, pointY) {
    const rect = eyesContainer.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      return { focus: 0, giant: 0 };
    }
    const localX = ((pointX - rect.left) / rect.width) * 212;
    const localY = ((pointY - rect.top) / rect.height) * 120;
    const centerX = (LEFT_EYE.x + RIGHT_EYE.x) / 2;
    const centerY = (LEFT_EYE.y + RIGHT_EYE.y) / 2;
    const distanceToCenter = Math.hypot(localX - centerX, localY - centerY);
    return {
      focus: smoothstep(1 - distanceToCenter / CENTER_PULL_RADIUS),
      giant: smoothstep(1 - distanceToCenter / GIANT_EYES_RADIUS) ** 1.6,
    };
  }

  function renderEyePair(state, els, pointX, pointY, allowFocus) {
    if (state.isTracking) {
      const gaze = gazeFromPoint(els.container, pointX, pointY);
      state.target.x = gaze.x;
      state.target.y = gaze.y;
    }

    state.offset.x = lerp(state.offset.x, state.target.x, LERP);
    state.offset.y = lerp(state.offset.y, state.target.y, LERP);

    const intensity = allowFocus
      ? focusFromPoint(els.container, pointX, pointY)
      : { focus: 0, giant: 0 };
    state.focus = lerp(state.focus, intensity.focus, INTENSITY_LERP);
    state.giant = lerp(state.giant, intensity.giant, INTENSITY_LERP);

    const wobble = expression === "wide" ? 0.2 : 0;
    const inwardShift = state.focus * MAX_INWARD_SHIFT;
    const verticalLift = state.giant * -0.4;

    els.leftEllipse.setAttribute(
      "cx",
      String(LEFT_EYE.x + state.offset.x + wobble + inwardShift),
    );
    els.leftEllipse.setAttribute(
      "cy",
      String(LEFT_EYE.y + state.offset.y + verticalLift),
    );
    els.rightEllipse.setAttribute(
      "cx",
      String(RIGHT_EYE.x + state.offset.x - wobble - inwardShift),
    );
    els.rightEllipse.setAttribute(
      "cy",
      String(RIGHT_EYE.y + state.offset.y + verticalLift),
    );

    const isWide = expression === "wide";
    const isSquinting = expression === "squint";
    const rx = (isWide ? BASE_RX * 1.08 : BASE_RX) + state.focus * 0.7 + state.giant * 4.5;
    const ry =
      (isSquinting ? BASE_RY * 0.45 : isWide ? BASE_RY * 1.06 : BASE_RY) +
      state.focus * 0.9 +
      state.giant * 6;

    els.leftEllipse.setAttribute("rx", String(rx));
    els.leftEllipse.setAttribute("ry", String(ry));
    els.rightEllipse.setAttribute("rx", String(rx));
    els.rightEllipse.setAttribute("ry", String(ry));

    const isGiant = state.giant > 0.45;
    els.leftEye.classList.toggle("character-eyes__eye--giant", isGiant);
    els.rightEye.classList.toggle("character-eyes__eye--giant", isGiant);
  }

  function setExpression(next) {
    expression = next;
    const blinking = next === "blink";
    leftEyeEl.classList.toggle("character-eyes__eye--blink", blinking);
    rightEyeEl.classList.toggle("character-eyes__eye--blink", blinking);
    musicLeftEyeEl.classList.toggle("character-eyes__eye--blink", blinking);
    musicRightEyeEl.classList.toggle("character-eyes__eye--blink", blinking);
  }

  function setDanceStyle(style) {
    selectedDance = style;
    actorEl.dataset.dance = style;
    musicDancer.dataset.dance = style;

    danceButtons.forEach((btn) => {
      btn.classList.toggle("is-selected", btn.dataset.dance === style);
    });
  }

  function startDance(style = selectedDance) {
    setDanceStyle(style);
    isDancing = true;
    actorEl.classList.add("main-page__actor--dancing");
    playBtn.classList.add("main-page__play--active");
    playBtn.textContent = "Stop Dance";
  }

  function stopDance() {
    isDancing = false;
    actorEl.classList.remove("main-page__actor--dancing");
    playBtn.classList.remove("main-page__play--active");
    playBtn.textContent = "Play Now";
  }

  function tick() {
    updateLookAt();

    renderEyePair(
      mainEyes,
      {
        container: eyesEl,
        leftEye: leftEyeEl,
        rightEye: rightEyeEl,
        leftEllipse,
        rightEllipse,
      },
      lookAt.x,
      lookAt.y,
      !isMusicOpen && !isMenuOpen,
    );

    if (isMusicOpen) {
      renderEyePair(
        twinEyes,
        {
          container: musicEyesEl,
          leftEye: musicLeftEyeEl,
          rightEye: musicRightEyeEl,
          leftEllipse: musicLeftEllipse,
          rightEllipse: musicRightEllipse,
        },
        mouse.x,
        mouse.y,
        true,
      );
    }

    requestAnimationFrame(tick);
  }

  function scheduleBlink() {
    const delay = 2500 + Math.random() * 4500;
    setTimeout(() => {
      setExpression("blink");
      setTimeout(() => {
        setExpression("normal");
        scheduleBlink();
      }, 140);
    }, delay);
  }

  function scheduleExpression() {
    const delay = 6000 + Math.random() * 8000;
    setTimeout(() => {
      const roll = Math.random();
      if (roll < 0.35 && !isMusicOpen && !isMenuOpen) {
        mainEyes.isTracking = false;
        const lookAway = randomLookTarget();
        mainEyes.target.x = lookAway.x;
        mainEyes.target.y = lookAway.y;
        setTimeout(() => {
          mainEyes.isTracking = true;
        }, 900 + Math.random() * 700);
      } else if (roll < 0.6) {
        setExpression("squint");
        setTimeout(() => setExpression("normal"), 700);
      } else {
        setExpression("wide");
        setTimeout(() => setExpression("normal"), 500);
      }
      scheduleExpression();
    }, delay);
  }

  function openMusicPopup() {
    if (isMusicOpen || isMusicAnimating) return;
    if (isMenuOpen) closeMenuPopup(true);
    isMusicAnimating = true;
    isMusicOpen = true;

    musicPopup.hidden = false;
    musicPopup.classList.remove("is-open", "is-closing");
    void musicPopup.offsetWidth;

    requestAnimationFrame(() => {
      musicPopup.classList.add("is-open");
      stageEl.classList.add("is-music-open");
      musicBtn.setAttribute("aria-expanded", "true");
    });

    setTimeout(() => {
      isMusicAnimating = false;
      musicClose.focus();
    }, POPUP_ANIM_MS);
  }

  function closeMusicPopup(silent = false) {
    if (!isMusicOpen || isMusicAnimating) return;
    isMusicAnimating = true;
    isMusicOpen = false;

    musicPopup.classList.add("is-closing");
    musicPopup.classList.remove("is-open");
    stageEl.classList.remove("is-music-open");
    musicBtn.setAttribute("aria-expanded", "false");

    setTimeout(() => {
      musicPopup.classList.remove("is-closing");
      musicPopup.hidden = true;
      isMusicAnimating = false;
      if (!silent) musicBtn.focus();
    }, POPUP_ANIM_MS);
  }

  function openMenuPopup() {
    if (isMenuOpen || isMenuAnimating) return;
    if (isMusicOpen) closeMusicPopup(true);
    isMenuAnimating = true;
    isMenuOpen = true;

    menuPopup.hidden = false;
    menuPopup.classList.remove("is-open", "is-closing");
    void menuPopup.offsetWidth;

    requestAnimationFrame(() => {
      menuPopup.classList.add("is-open");
      stageEl.classList.add("is-menu-open");
      menuBtn.setAttribute("aria-expanded", "true");
    });

    setTimeout(() => {
      isMenuAnimating = false;
      menuClose.focus();
    }, POPUP_ANIM_MS);
  }

  function closeMenuPopup(silent = false) {
    if (!isMenuOpen || isMenuAnimating) return;
    isMenuAnimating = true;
    isMenuOpen = false;

    menuPopup.classList.add("is-closing");
    menuPopup.classList.remove("is-open");
    stageEl.classList.remove("is-menu-open");
    menuBtn.setAttribute("aria-expanded", "false");

    setTimeout(() => {
      menuPopup.classList.remove("is-closing");
      menuPopup.hidden = true;
      isMenuAnimating = false;
      if (!silent) menuBtn.focus();
    }, POPUP_ANIM_MS);
  }

  window.addEventListener("mousemove", (event) => {
    mouse.x = event.clientX;
    mouse.y = event.clientY;
  });

  window.addEventListener(
    "touchmove",
    (event) => {
      const touch = event.touches[0];
      if (!touch) return;
      mouse.x = touch.clientX;
      mouse.y = touch.clientY;
    },
    { passive: true },
  );

  window.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (isMusicOpen) closeMusicPopup();
    else if (isMenuOpen) closeMenuPopup();
  });

  playBtn.addEventListener("click", () => {
    if (isDancing) stopDance();
    else startDance(selectedDance);
  });

  danceButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      startDance(btn.dataset.dance);
    });
  });

  musicBtn.addEventListener("click", openMusicPopup);
  musicClose.addEventListener("click", () => closeMusicPopup());
  menuBtn.addEventListener("click", openMenuPopup);
  menuClose.addEventListener("click", () => closeMenuPopup());

  scheduleBlink();
  scheduleExpression();
  requestAnimationFrame(tick);
})();
