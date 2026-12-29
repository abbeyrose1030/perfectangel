import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { DEFAULT_TRACK_ID, TRACKS, type Track } from "./tracks";

const STORAGE_KEY = "perfect-angel-music";
const DEFAULT_VOLUME = 0.2;
const FADE_MS = 2000;

type StoredMusic = {
  volume: number;
  muted: boolean;
  trackId: string;
};

type AudioContextValue = {
  tracks: Track[];
  track: Track;
  ready: boolean;
  missing: boolean;
  playing: boolean;
  muted: boolean;
  volume: number;
  startFromGesture: () => Promise<void>;
  togglePlay: () => void;
  toggleMute: () => void;
  setVolume: (value: number) => void;
  setTrackId: (id: string) => void;
  nextTrack: () => void;
  setMusicOn: (on: boolean) => void;
};

const AudioCtx = createContext<AudioContextValue | null>(null);

function trackById(id: string) {
  return TRACKS.find((track) => track.id === id) ?? TRACKS[0];
}

function readStored(): StoredMusic {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { volume: DEFAULT_VOLUME, muted: false, trackId: DEFAULT_TRACK_ID };
    const parsed = JSON.parse(raw) as Partial<StoredMusic>;
    return {
      volume:
        typeof parsed.volume === "number"
          ? Math.min(1, Math.max(0, parsed.volume))
          : DEFAULT_VOLUME,
      muted: Boolean(parsed.muted),
      trackId: typeof parsed.trackId === "string" ? parsed.trackId : DEFAULT_TRACK_ID,
    };
  } catch {
    return { volume: DEFAULT_VOLUME, muted: false, trackId: DEFAULT_TRACK_ID };
  }
}

function writeStored(value: StoredMusic) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
}

export function AudioProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRef = useRef<number | null>(null);
  const startedRef = useRef(false);
  const stored = useMemo(() => readStored(), []);

  const [trackId, setTrackIdState] = useState(trackById(stored.trackId).id);
  const [ready, setReady] = useState(false);
  const [missing, setMissing] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(stored.muted);
  const [volume, setVolumeState] = useState(stored.volume);

  const track = trackById(trackId);

  const applyOutput = useCallback((nextVolume: number, nextMuted: boolean) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = nextMuted;
    audio.volume = nextMuted ? 0 : nextVolume;
  }, []);

  const stopFade = useCallback(() => {
    if (fadeRef.current !== null) {
      window.clearInterval(fadeRef.current);
      fadeRef.current = null;
    }
  }, []);

  const fadeTo = useCallback(
    (target: number) => {
      const audio = audioRef.current;
      if (!audio) return;
      stopFade();
      const start = audio.volume;
      const startedAt = performance.now();
      fadeRef.current = window.setInterval(() => {
        const t = Math.min(1, (performance.now() - startedAt) / FADE_MS);
        audio.volume = start + (target - start) * t;
        if (t >= 1) stopFade();
      }, 40);
    },
    [stopFade],
  );

  useEffect(() => {
    document.querySelectorAll("audio[data-perfect-angel-theme]").forEach((node) => {
      node.remove();
    });
    const audio = new Audio(track.src);
    audio.loop = true;
    audio.preload = "auto";
    audio.setAttribute("playsinline", "true");
    audio.setAttribute("hidden", "true");
    audio.dataset.perfectAngelTheme = "true";
    document.body.appendChild(audio);
    audioRef.current = audio;

    const onCanPlay = () => {
      setReady(true);
      setMissing(false);
    };
    const onError = () => {
      setMissing(true);
      setReady(false);
      setPlaying(false);
    };
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);

    audio.addEventListener("canplay", onCanPlay);
    audio.addEventListener("error", onError);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.load();

    if (startedRef.current) {
      audio.muted = muted;
      audio.volume = muted ? 0 : volume;
      void audio.play().catch(() => setPlaying(false));
    }

    return () => {
      stopFade();
      audio.pause();
      audio.removeEventListener("canplay", onCanPlay);
      audio.removeEventListener("error", onError);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.remove();
      audioRef.current = null;
    };
  }, [stopFade, track.src]);

  useEffect(() => {
    writeStored({ volume, muted, trackId });
    if (!startedRef.current) return;
    applyOutput(volume, muted);
  }, [applyOutput, muted, trackId, volume]);

  useEffect(() => {
    const onVisibility = () => {
      const audio = audioRef.current;
      if (!audio || missing) return;
      if (document.hidden) {
        audio.pause();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [missing]);

  const startFromGesture = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || missing) {
      startedRef.current = true;
      return;
    }
    startedRef.current = true;
    audio.muted = muted;
    audio.volume = 0;
    try {
      await audio.play();
      if (!muted) fadeTo(volume);
    } catch {
      setPlaying(false);
    }
  }, [fadeTo, missing, muted, volume]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || missing) return;
    if (audio.paused) {
      applyOutput(volume, muted);
      void audio.play();
    } else {
      audio.pause();
    }
  }, [applyOutput, missing, muted, volume]);

  const toggleMute = useCallback(() => {
    setMuted((current) => !current);
  }, []);

  const setVolume = useCallback((value: number) => {
    const next = Math.min(1, Math.max(0, value));
    setVolumeState(next);
  }, []);

  const setTrackId = useCallback((id: string) => {
    setTrackIdState(trackById(id).id);
  }, []);

  const nextTrack = useCallback(() => {
    setTrackIdState((current) => {
      const index = TRACKS.findIndex((item) => item.id === current);
      return TRACKS[(index + 1) % TRACKS.length].id;
    });
  }, []);

  const setMusicOn = useCallback((on: boolean) => {
    setMuted(!on);
  }, []);

  const value = useMemo(
    () => ({
      tracks: TRACKS,
      track,
      ready,
      missing,
      playing,
      muted,
      volume,
      startFromGesture,
      togglePlay,
      toggleMute,
      setVolume,
      setTrackId,
      nextTrack,
      setMusicOn,
    }),
    [
      missing,
      muted,
      nextTrack,
      playing,
      ready,
      setMusicOn,
      setTrackId,
      setVolume,
      startFromGesture,
      toggleMute,
      togglePlay,
      track,
      volume,
    ],
  );

  return <AudioCtx.Provider value={value}>{children}</AudioCtx.Provider>;
}

export function useAudio() {
  const ctx = useContext(AudioCtx);
  if (!ctx) throw new Error("useAudio must be used within AudioProvider");
  return ctx;
}
