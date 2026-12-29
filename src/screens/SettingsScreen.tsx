import { useAudio } from "../audio/AudioProvider";
import { BackButton } from "../components/BackButton";
import { THEMES, useTheme } from "../theme/ThemeProvider";

export function SettingsScreen({ onBack }: { onBack: () => void }) {
  const { muted, setMusicOn } = useAudio();
  const { theme, setTheme } = useTheme();
  const musicOn = !muted;

  return (
    <div className="inner-screen">
      <div className="inner-heading">
        <h1>Settings</h1>
      </div>

      <section className="glass-card settings-block">
        <h2>Music</h2>
        <button
          type="button"
          className={`toggle-switch ${musicOn ? "is-on" : ""}`}
          role="switch"
          aria-checked={musicOn}
          onClick={() => setMusicOn(!musicOn)}
        >
          <span>Music</span>
          <span className="toggle-knob" aria-hidden="true" />
        </button>
      </section>

      <section className="glass-card settings-block">
        <h2>Color scheme</h2>
        <div className="scheme-list">
          {THEMES.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`hw-btn scheme-btn ${theme === item.id ? "primary is-selected" : ""}`}
              onClick={() => setTheme(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </section>
      <BackButton onBack={onBack} />
    </div>
  );
}
