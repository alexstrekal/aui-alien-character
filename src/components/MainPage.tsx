import { useState } from "react";
import CharacterEyes from "./CharacterEyes";
import "../styles/MainPage.css";

export default function MainPage() {
  const [isDancing, setIsDancing] = useState(false);

  return (
    <main className="main-page" data-node-id="1815:7634">
      <div className="main-page__stage">
        <div className="main-page__bg" data-node-id="1815:7716">
          <img src="/assets/bg.png" alt="" className="main-page__bg-image" />
        </div>

        <div className="main-page__logo" data-node-id="1815:7635">
          <img src="/assets/logo.svg" alt="AUI" />
        </div>

        <div
          className={`main-page__character ${isDancing ? "main-page__character--dancing" : ""}`}
          data-node-id="1815:7673"
        >
          <img src="/assets/character.png" alt="Alien character" />
        </div>

        <CharacterEyes
          className={`main-page__eyes ${isDancing ? "main-page__eyes--dancing" : ""}`}
        />

        <button type="button" className="main-page__icon-btn main-page__menu" aria-label="Menu" data-node-id="1815:7650">
          <span className="main-page__hamburger" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        </button>

        <button type="button" className="main-page__icon-btn main-page__music" aria-label="Music" data-node-id="1815:7651">
          <img src="/assets/music.svg" alt="" />
        </button>

        <p className="main-page__title" data-node-id="1815:7703">
          Alien Character
        </p>

        <button
          type="button"
          className={`main-page__play ${isDancing ? "main-page__play--active" : ""}`}
          data-node-id="1815:7705"
          onClick={() => setIsDancing((current) => !current)}
        >
          {isDancing ? "Stop Dance" : "Play Now"}
        </button>
      </div>
    </main>
  );
}
