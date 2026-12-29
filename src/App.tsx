import { useEffect, useMemo, useState } from "react";
import { AudioProvider, useAudio } from "./audio/AudioProvider";
import { ClickWheel } from "./components/ClickWheel";
import { LogoLoop } from "./components/LogoLoop";
import { MusicControls } from "./components/MusicControls";
import { IdeasScreen } from "./screens/IdeasScreen";
import { MoodBoardScreen } from "./screens/MoodBoardScreen";
import { SoonScreen } from "./screens/SoonScreen";

type Stage = "sleep" | "boot" | "awake";
type Screen = "home" | "ideas" | "mood" | "chat" | "settings";

const MENU: { id: Exclude<Screen, "home">; label: string; hint: string }[] = [
  { id: "ideas", label: "Ideas", hint: "Capture a spark" },
  { id: "mood", label: "Mood Board", hint: "Collect the world" },
  { id: "chat", label: "Angel Chat", hint: "Think out loud" },
  { id: "settings", label: "Settings", hint: "Music and more" },
];

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function PlayerApp() {
  const { startFromGesture, playing, missing, muted, track } = useAudio();
  const [stage, setStage] = useState<Stage>("sleep");
  const [screen, setScreen] = useState<Screen>("home");
  const [selected, setSelected] = useState(0);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (stage !== "boot") return;
    const delay = prefersReducedMotion() ? 200 : 2400;
    const timer = window.setTimeout(() => setStage("awake"), delay);
    return () => window.clearTimeout(timer);
  }, [stage]);

  const timeLabel = useMemo(
    () =>
      now.toLocaleTimeString([], {
        hour: "numeric",
        minute: "2-digit",
      }),
    [now],
  );

  const wake = async () => {
    await startFromGesture();
    setStage(prefersReducedMotion() ? "awake" : "boot");
  };

  const openSelected = () => {
    setScreen(MENU[selected].id);
  };

  const inner = screen !== "home";

  return (
    <div className={`app-shell ${inner ? "is-inner" : ""} ${stage}`}>
      <div className="world-bg" aria-hidden="true">
        <div className="sky-wash" />
        <div className="bokeh bokeh-a" />
        <div className="bokeh bokeh-b" />
        <div className="bokeh bokeh-c" />
        <div className="flare" />
        <div className="droplet d1" />
        <div className="droplet d2" />
        <div className="droplet d3" />
      </div>

      <div className={`device ${inner ? "is-slim" : ""}`}>
        <div className="device-shine" aria-hidden="true" />
        <header className="device-top">
          <LogoLoop size="header" />
          <img className="wordmark" src="/brand/wordmark.png" alt="Perfect Angel" />
          {stage === "awake" && inner ? (
            <button type="button" className="hw-btn menu-chip" onClick={() => setScreen("home")}>
              Menu
            </button>
          ) : null}
        </header>

        <section className={`lcd ${stage === "sleep" ? "is-asleep" : ""} ${stage === "boot" ? "is-booting" : ""}`}>
          <div className="lcd-glass" aria-hidden="true" />
          <div className="lcd-world" aria-hidden="true">
            <div className="lcd-sun" />
            <div className="lcd-city" />
            <div className="lcd-water" />
          </div>
          {stage === "sleep" ? (
            <div className="sleep-screen">
              <LogoLoop size="lock" />
              <img className="lock-wordmark" src="/brand/wordmark.png" alt="Perfect Angel" />
              <button type="button" className="power-btn" onClick={() => void wake()}>
                <span className="power-glyph" aria-hidden="true" />
                Power
              </button>
            </div>
          ) : null}

          {stage === "boot" ? (
            <div className="boot-screen">
              <LogoLoop size="lock" />
              <p className="lcd-kicker">perfect angel</p>
            </div>
          ) : null}

          {stage === "awake" && screen === "home" ? (
            <div className="home-screen">
              <div className="lcd-status">
                <span>{timeLabel}</span>
                <span>{missing ? "no track" : muted ? "muted" : playing ? "playing" : "paused"}</span>
              </div>
              <LogoLoop size="home" />
              <p className="lcd-kicker">{track.title}</p>
              <ul className="player-menu">
                {MENU.map((item, index) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={index === selected ? "is-selected" : ""}
                      onClick={() => {
                        setSelected(index);
                        setScreen(item.id);
                      }}
                    >
                      <span>{item.label}</span>
                      <small>{item.hint}</small>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {stage === "awake" && screen === "ideas" ? <IdeasScreen /> : null}
          {stage === "awake" && screen === "mood" ? <MoodBoardScreen /> : null}
          {stage === "awake" && screen === "chat" ? (
            <SoonScreen title="Angel Chat" copy="The ChatGPT handoff arrives in a later phase." />
          ) : null}
          {stage === "awake" && screen === "settings" ? (
            <SoonScreen title="Settings" copy="Choose a song below. The rest of Settings comes later." />
          ) : null}
        </section>

        {stage === "awake" ? (
          <>
            <MusicControls compact={inner} />
            {!inner ? (
              <ClickWheel
                onPrev={() => setSelected((value) => (value + MENU.length - 1) % MENU.length)}
                onNext={() => setSelected((value) => (value + 1) % MENU.length)}
                onSelect={openSelected}
                onMenu={() => setScreen("home")}
              />
            ) : null}
          </>
        ) : null}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AudioProvider>
      <PlayerApp />
    </AudioProvider>
  );
}
