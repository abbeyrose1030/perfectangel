import { useAudio } from "../audio/AudioProvider";

export function MusicControls({ compact = false }: { compact?: boolean }) {
  const {
    tracks,
    track,
    missing,
    playing,
    muted,
    volume,
    togglePlay,
    toggleMute,
    setVolume,
    setTrackId,
  } = useAudio();

  return (
    <div className={`music-controls ${compact ? "is-compact" : ""}`}>
      <button
        type="button"
        className="hw-btn"
        onClick={togglePlay}
        aria-label={playing ? "Pause music" : "Play music"}
      >
        {playing ? "Pause" : "Play"}
      </button>
      <button
        type="button"
        className="hw-btn"
        onClick={toggleMute}
        aria-pressed={muted}
        aria-label={muted ? "Unmute music" : "Mute music"}
      >
        {muted ? "Unmute" : "Mute"}
      </button>
      <label className="volume-wrap">
        <span className="sr-only">Volume</span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={muted ? 0 : volume}
          onChange={(event) => setVolume(Number(event.target.value))}
          aria-label="Volume"
        />
      </label>
      <label className="track-picker">
        <span className="sr-only">Song</span>
        <select
          value={track.id}
          onChange={(event) => setTrackId(event.target.value)}
          aria-label="Song"
        >
          {tracks.map((item) => (
            <option key={item.id} value={item.id}>
              {item.title}
            </option>
          ))}
        </select>
      </label>
      {missing ? (
        <p className="music-missing">This song file is missing</p>
      ) : (
        <p className="music-missing">{track.title}</p>
      )}
    </div>
  );
}
