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

  const eyesEl = document.getElementById("eyes");
  const leftEyeEl = document.getElementById("eye-left");
  const rightEyeEl = document.getElementById("eye-right");
  const leftEllipse = document.getElementById("eye-left-ellipse");
  const rightEllipse = document.getElementById("eye-right-ellipse");
  const characterEl = document.getElementById("character");
  const playBtn = document.getElementById("play-btn");

  const mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  const offset = { x: 0, y: 0 };
  const target = { x: 0, y: 0 };
  let focus = 0;
  let giant = 0;
  let isTracking = true;
  let expression = "normal";
  let isDancing = false;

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

  function gazeFromMouse() {
    const rect = eyesEl.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const dx = mouse.x - centerX;
    const dy = mouse.y - centerY;
    const distance = Math.hypot(dx, dy) || 1;
    const strength = Math.min(1, distance / 420);

    return clampOffset(
      (dx / distance) * MAX_OFFSET * strength,
      (dy / distance) * MAX_OFFSET * strength,
      MAX_OFFSET,
    );
  }

  function setExpression(next) {
    expression = next;
    const blinking = next === "blink";
    leftEyeEl.classList.toggle("character-eyes__eye--blink", blinking);
    rightEyeEl.classList.toggle("character-eyes__eye--blink", blinking);
  }

  function tick() {
    if (isTracking) {
      const gaze = gazeFromMouse();
      target.x = gaze.x;
      target.y = gaze.y;
    }

    offset.x = lerp(offset.x, target.x, LERP);
    offset.y = lerp(offset.y, target.y, LERP);

    const rect = eyesEl.getBoundingClientRect();
    const localX = ((mouse.x - rect.left) / rect.width) * 212;
    const localY = ((mouse.y - rect.top) / rect.height) * 120;
    const centerX = (LEFT_EYE.x + RIGHT_EYE.x) / 2;
    const centerY = (LEFT_EYE.y + RIGHT_EYE.y) / 2;
    const distanceToCenter = Math.hypot(localX - centerX, localY - centerY);

    const targetFocus = smoothstep(1 - distanceToCenter / CENTER_PULL_RADIUS);
    const targetGiant = smoothstep(1 - distanceToCenter / GIANT_EYES_RADIUS) ** 1.6;

    focus = lerp(focus, targetFocus, INTENSITY_LERP);
    giant = lerp(giant, targetGiant, INTENSITY_LERP);

    const wobble = expression === "wide" ? 0.2 : 0;
    const inwardShift = focus * MAX_INWARD_SHIFT;
    const verticalLift = giant * -0.4;

    leftEllipse.setAttribute("cx", String(LEFT_EYE.x + offset.x + wobble + inwardShift));
    leftEllipse.setAttribute("cy", String(LEFT_EYE.y + offset.y + verticalLift));
    rightEllipse.setAttribute("cx", String(RIGHT_EYE.x + offset.x - wobble - inwardShift));
    rightEllipse.setAttribute("cy", String(RIGHT_EYE.y + offset.y + verticalLift));

    const isWide = expression === "wide";
    const isSquinting = expression === "squint";
    const rx = (isWide ? BASE_RX * 1.08 : BASE_RX) + focus * 0.7 + giant * 4.5;
    const ry =
      (isSquinting ? BASE_RY * 0.45 : isWide ? BASE_RY * 1.06 : BASE_RY) +
      focus * 0.9 +
      giant * 6;

    leftEllipse.setAttribute("rx", String(rx));
    leftEllipse.setAttribute("ry", String(ry));
    rightEllipse.setAttribute("rx", String(rx));
    rightEllipse.setAttribute("ry", String(ry));

    const isGiant = giant > 0.45;
    leftEyeEl.classList.toggle("character-eyes__eye--giant", isGiant);
    rightEyeEl.classList.toggle("character-eyes__eye--giant", isGiant);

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
      if (roll < 0.35) {
        isTracking = false;
        const lookAway = randomLookTarget();
        target.x = lookAway.x;
        target.y = lookAway.y;
        setTimeout(() => {
          isTracking = true;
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

  playBtn.addEventListener("click", () => {
    isDancing = !isDancing;
    characterEl.classList.toggle("main-page__character--dancing", isDancing);
    eyesEl.classList.toggle("main-page__eyes--dancing", isDancing);
    playBtn.classList.toggle("main-page__play--active", isDancing);
    playBtn.textContent = isDancing ? "Stop Dance" : "Play Now";
  });

  scheduleBlink();
  scheduleExpression();
  requestAnimationFrame(tick);
})();
