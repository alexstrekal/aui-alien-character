import { useRef } from "react";
import { useEyeTracking } from "../hooks/useEyeTracking";
import "../styles/CharacterEyes.css";

const BASE_RX = 14;
const BASE_RY = 19;

type CharacterEyesProps = {
  className?: string;
};

export default function CharacterEyes({ className = "" }: CharacterEyesProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { leftOffset, rightOffset, focusIntensity, giantIntensity, expression } =
    useEyeTracking(containerRef);

  const isBlinking = expression === "blink";
  const isSquinting = expression === "squint";
  const isWide = expression === "wide";

  const rx =
    (isWide ? BASE_RX * 1.08 : BASE_RX) +
    focusIntensity * 0.7 +
    giantIntensity * 4.5;
  const ry =
    (isSquinting ? BASE_RY * 0.45 : isWide ? BASE_RY * 1.06 : BASE_RY) +
    focusIntensity * 0.9 +
    giantIntensity * 6;

  return (
    <div
      ref={containerRef}
      className={`character-eyes ${className}`}
      data-node-id="1815:7727"
      aria-hidden="true"
    >
      <svg
        className="character-eyes__svg"
        viewBox="0 0 212 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g
          className={`character-eyes__eye character-eyes__eye--left ${isBlinking ? "character-eyes__eye--blink" : ""} ${giantIntensity > 0.45 ? "character-eyes__eye--giant" : ""}`}
          filter="url(#eye-glow-left)"
        >
          <ellipse
            cx={72 + leftOffset.x}
            cy={60 + leftOffset.y}
            rx={rx}
            ry={ry}
            fill="white"
          />
        </g>
        <g
          className={`character-eyes__eye character-eyes__eye--right ${isBlinking ? "character-eyes__eye--blink" : ""} ${giantIntensity > 0.45 ? "character-eyes__eye--giant" : ""}`}
          filter="url(#eye-glow-right)"
        >
          <ellipse
            cx={140 + rightOffset.x}
            cy={60 + rightOffset.y}
            rx={rx}
            ry={ry}
            fill="white"
          />
        </g>
        <defs>
          <filter
            id="eye-glow-left"
            x="44"
            y="27"
            width="56"
            height="66"
            filterUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
          >
            <feFlood floodOpacity="0" result="BackgroundImageFix" />
            <feColorMatrix
              in="SourceAlpha"
              type="matrix"
              values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
              result="hardAlpha"
            />
            <feMorphology
              radius="2"
              operator="dilate"
              in="SourceAlpha"
              result="effect1_dropShadow"
            />
            <feOffset />
            <feGaussianBlur stdDeviation="6" />
            <feComposite in2="hardAlpha" operator="out" />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0.964706 0 0 0 0 0.937255 0 0 0 0 0.901961 0 0 0 0.7 0"
            />
            <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow" />
            <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow" result="shape" />
          </filter>
          <filter
            id="eye-glow-right"
            x="112"
            y="27"
            width="56"
            height="66"
            filterUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
          >
            <feFlood floodOpacity="0" result="BackgroundImageFix" />
            <feColorMatrix
              in="SourceAlpha"
              type="matrix"
              values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
              result="hardAlpha"
            />
            <feMorphology
              radius="2"
              operator="dilate"
              in="SourceAlpha"
              result="effect1_dropShadow"
            />
            <feOffset />
            <feGaussianBlur stdDeviation="6" />
            <feComposite in2="hardAlpha" operator="out" />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0.964706 0 0 0 0 0.937255 0 0 0 0 0.901961 0 0 0 0.7 0"
            />
            <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow" />
            <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow" result="shape" />
          </filter>
        </defs>
      </svg>
    </div>
  );
}
