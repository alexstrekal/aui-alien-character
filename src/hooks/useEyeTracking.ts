import { useEffect, useRef, useState, type RefObject } from "react";

const LEFT_EYE = { x: 72, y: 60 };
const RIGHT_EYE = { x: 140, y: 60 };
const MAX_OFFSET = 7;
const LERP = 0.14;
const INTENSITY_LERP = 0.1;
const CENTER_PULL_RADIUS = 150;
const GIANT_EYES_RADIUS = 36;
const MAX_INWARD_SHIFT = 9;

type Expression = "normal" | "blink" | "squint" | "wide";

type EyeOffset = { x: number; y: number };

type EyeState = {
  leftOffset: EyeOffset;
  rightOffset: EyeOffset;
  focusIntensity: number;
  giantIntensity: number;
};

function lerp(current: number, target: number, factor: number) {
  return current + (target - current) * factor;
}

function clampOffset(x: number, y: number, max: number): EyeOffset {
  const distance = Math.hypot(x, y);
  if (distance <= max || distance === 0) {
    return { x, y };
  }
  const scale = max / distance;
  return { x: x * scale, y: y * scale };
}

function randomLookTarget(): EyeOffset {
  const angle = Math.random() * Math.PI * 2;
  const radius = 4 + Math.random() * MAX_OFFSET;
  return {
    x: Math.cos(angle) * radius,
    y: Math.sin(angle) * radius,
  };
}

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

function smoothstep(value: number) {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
}

function gazeFromMouse(
  container: HTMLElement,
  mouseX: number,
  mouseY: number,
): EyeOffset {
  const rect = container.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;

  const dx = mouseX - centerX;
  const dy = mouseY - centerY;
  const distance = Math.hypot(dx, dy) || 1;
  const strength = Math.min(1, distance / 420);

  return clampOffset(
    (dx / distance) * MAX_OFFSET * strength,
    (dy / distance) * MAX_OFFSET * strength,
    MAX_OFFSET,
  );
}

export function useEyeTracking(containerRef: RefObject<HTMLElement | null>) {
  const mouseRef = useRef({ x: 0, y: 0 });
  const offsetRef = useRef<EyeOffset>({ x: 0, y: 0 });
  const targetRef = useRef<EyeOffset>({ x: 0, y: 0 });
  const focusRef = useRef(0);
  const giantRef = useRef(0);
  const isTrackingRef = useRef(true);
  const rafRef = useRef<number>(0);

  const [eyeState, setEyeState] = useState<EyeState>({
    leftOffset: { x: 0, y: 0 },
    rightOffset: { x: 0, y: 0 },
    focusIntensity: 0,
    giantIntensity: 0,
  });
  const [expression, setExpression] = useState<Expression>("normal");

  useEffect(() => {
    mouseRef.current = {
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
    };

    const onMouseMove = (event: MouseEvent) => {
      mouseRef.current = { x: event.clientX, y: event.clientY };
    };

    const onTouchMove = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!touch) return;
      mouseRef.current = { x: touch.clientX, y: touch.clientY };
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("touchmove", onTouchMove, { passive: true });

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, []);

  useEffect(() => {
    const tick = () => {
      const container = containerRef.current;

      if (container && isTrackingRef.current) {
        targetRef.current = gazeFromMouse(
          container,
          mouseRef.current.x,
          mouseRef.current.y,
        );
      }

      offsetRef.current = {
        x: lerp(offsetRef.current.x, targetRef.current.x, LERP),
        y: lerp(offsetRef.current.y, targetRef.current.y, LERP),
      };

      let targetFocus = 0;
      let targetGiant = 0;

      if (container) {
        const rect = container.getBoundingClientRect();
        const localX = ((mouseRef.current.x - rect.left) / rect.width) * 212;
        const localY = ((mouseRef.current.y - rect.top) / rect.height) * 120;
        const centerX = (LEFT_EYE.x + RIGHT_EYE.x) / 2;
        const centerY = (LEFT_EYE.y + RIGHT_EYE.y) / 2;
        const distanceToCenter = Math.hypot(localX - centerX, localY - centerY);

        targetFocus = smoothstep(1 - distanceToCenter / CENTER_PULL_RADIUS);
        targetGiant = smoothstep(1 - distanceToCenter / GIANT_EYES_RADIUS) ** 1.6;
      }

      focusRef.current = lerp(focusRef.current, targetFocus, INTENSITY_LERP);
      giantRef.current = lerp(giantRef.current, targetGiant, INTENSITY_LERP);

      const focusIntensity = focusRef.current;
      const giantIntensity = giantRef.current;
      const wobble = expression === "wide" ? 0.2 : 0;
      const inwardShift = focusIntensity * MAX_INWARD_SHIFT;
      const verticalLift = giantIntensity * -0.4;

      setEyeState({
        leftOffset: {
          x: offsetRef.current.x + wobble + inwardShift,
          y: offsetRef.current.y + verticalLift,
        },
        rightOffset: {
          x: offsetRef.current.x - wobble - inwardShift,
          y: offsetRef.current.y + verticalLift,
        },
        focusIntensity,
        giantIntensity,
      });

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [containerRef, expression]);

  useEffect(() => {
    let blinkTimeout: ReturnType<typeof setTimeout>;
    let expressionTimeout: ReturnType<typeof setTimeout>;
    let lookAwayTimeout: ReturnType<typeof setTimeout>;

    const scheduleBlink = () => {
      const delay = 2500 + Math.random() * 4500;
      blinkTimeout = setTimeout(() => {
        setExpression("blink");
        expressionTimeout = setTimeout(() => {
          setExpression("normal");
          scheduleBlink();
        }, 140);
      }, delay);
    };

    const scheduleExpression = () => {
      const delay = 6000 + Math.random() * 8000;
      expressionTimeout = setTimeout(() => {
        const roll = Math.random();
        if (roll < 0.35) {
          isTrackingRef.current = false;
          targetRef.current = randomLookTarget();
          lookAwayTimeout = setTimeout(() => {
            isTrackingRef.current = true;
          }, 900 + Math.random() * 700);
        } else if (roll < 0.6) {
          setExpression("squint");
          expressionTimeout = setTimeout(() => setExpression("normal"), 700);
        } else {
          setExpression("wide");
          expressionTimeout = setTimeout(() => setExpression("normal"), 500);
        }
        scheduleExpression();
      }, delay);
    };

    scheduleBlink();
    scheduleExpression();

    return () => {
      clearTimeout(blinkTimeout);
      clearTimeout(expressionTimeout);
      clearTimeout(lookAwayTimeout);
    };
  }, []);

  return { ...eyeState, expression };
}
