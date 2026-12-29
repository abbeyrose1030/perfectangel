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

type WebkitWindow = Window & { webkitAudioContext?: typeof AudioContext };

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

function audioContextConstructor() {
  return window.AudioContext || (window as WebkitWindow).webkitAudioContext;
}

export function AudioProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRef = useRef<number | null>(null);
  const startedRef = useRef(false);
  const webAudioRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const stored = useMemo(() => readStored(), []);

  const [trackId, setTrackIdState] = useState(trackById(stored.trackId).id);
  const [ready, setReady] = useState(false);
  const [missing, setMissing] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(stored.muted);
  const [volume, setVolumeState] = useState(stored.volume);

  const track = trackById(trackId);

  const connectGraph = useCallback((audio: HTMLAudioElement) => {
    const Ctor = audioContextConstructor();
    if (!Ctor) return;
    if (!webAudioRef.current || !gainRef.current) {
      const ctx = new Ctor();
      const gain = ctx.createGain();
      gain.connect(ctx.destination);
      webAudioRef.current = ctx;
      gainRef.current = gain;
    }
    if (audio.dataset.perfectAngelGraph === "true") return;
    try {
      sourceRef.current?.disconnect();
    } catch {
      // The previous source may already be disconnected.
    }
    const source = webAudioRef.current.createMediaElementSource(audio);
    source.connect(gainRef.current);
    sourceRef.current = source;
    audio.dataset.perfectAngelGraph = "true";
  }, []);

  const resumeGraph = useCallback(async () => {
    const ctx = webAudioRef.current;
    if (ctx && ctx.state === "suspended") {
      try {
        await ctx.resume();
      } catch {
        // Playback can still fall back to the media element volume.
      }
    }
  }, []);

  const writeLevel = useCallback((level: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    if (gainRef.current) {
      audio.volume = 1;
      gainRef.current.gain.value = level;
      return;
    }
    audio.volume = level;
  }, []);

  const applyOutput = useCallback(
    (nextVolume: number, nextMuted: boolean) => {
      const audio = audioRef.current;
      if (!audio) return;
      audio.muted = nextMuted;
      writeLevel(nextMuted ? 0 : nextVolume);
    },
    [writeLevel],
  );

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
      const start = gainRef.current ? gainRef.current.gain.value : audio.volume;
      const startedAt = performance.now();
      fadeRef.current = window.setInterval(() => {
        const t = Math.min(1, (performance.now() - startedAt) / FADE_MS);
        writeLevel(start + (target - start) * t);
        if (t >= 1) stopFade();
      }, 40);
    },
    [stopFade, writeLevel],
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
    connectGraph(audio);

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
      applyOutput(volume, muted);
      void resumeGraph().then(() => audio.play().catch(() => setPlaying(false)));
    }

    return () => {
      stopFade();
      audio.pause();
      audio.removeEventListener("canplay", onCanPlay);
      audio.removeEventListener("error", onError);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      try {
        sourceRef.current?.disconnect();
      } catch {
        // Ignore disconnect errors during teardown.
      }
      sourceRef.current = null;
      audio.remove();
      audioRef.current = null;
    };
  }, [applyOutput, connectGraph, resumeGraph, stopFade, track.src]);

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
    connectGraph(audio);
    await resumeGraph();
    audio.muted = muted;
    writeLevel(0);
    try {
      await audio.play();
      if (!muted) fadeTo(volume);
    } catch {
      setPlaying(false);
    }
  }, [connectGraph, fadeTo, missing, muted, resumeGraph, volume, writeLevel]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || missing) return;
    if (audio.paused) {
      applyOutput(volume, muted);
      void resumeGraph().then(() => audio.play().catch(() => setPlaying(false)));
    } else {
      audio.pause();
    }
  }, [applyOutput, missing, muted, resumeGraph, volume]);

  const toggleMute = useCallback(() => {
    setMuted((current) => !current);
  }, []);

  const setVolume = useCallback(
    (value: number) => {
      const next = Math.min(1, Math.max(0, value));
      stopFade();
      setVolumeState(next);
      if (startedRef.current) applyOutput(next, muted);
    },
    [applyOutput, muted, stopFade],
  );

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
