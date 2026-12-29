export type Track = {
  id: string;
  title: string;
  src: string;
};

export const TRACKS: Track[] = [
  { id: "walkable-city", title: "song 1", src: "/audio/walkable-city.mp3" },
  { id: "jk-unless", title: "song 2", src: "/audio/jk-unless.mp3" },
  { id: "x-ray-vision", title: "song 3", src: "/audio/x-ray-vision.mp3" },
];

export const DEFAULT_TRACK_ID = TRACKS[0].id;
