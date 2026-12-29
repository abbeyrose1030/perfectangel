import { useAudio } from "../audio/AudioProvider";

export function MusicControls({ compact = false }: { compact?: boolean }) {
  const { track, missing, muted, volume, setVolume } = useAudio();

  return (
    <div className={`music-controls ${compact ? "is-compact" : ""}`}>
      <p className="music-missing">{missing ? "This song file is missing" : track.title}</p>
      <label className="volume-wrap">
        <span className="sr-only">Volume</span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={volume}
          onChange={(event) => setVolume(Number(event.target.value))}
          aria-label="Volume"
        />
      </label>
      {muted ? <p className="music-off">music off</p> : null}
    </div>
  );
}
