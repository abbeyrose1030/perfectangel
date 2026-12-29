import { useEffect, useMemo, useState } from "react";

type Idea = {
  id: string;
  title: string;
  notes: string;
  type: string;
  status: string;
};

const SAMPLE: Idea[] = [
  {
    id: "1",
    title: "Walkable City chorus visual",
    notes: "Glass streets, morning water, a quiet crowd moving like light.",
    type: "visual",
    status: "spark",
  },
  {
    id: "2",
    title: "Outfit stills in pearl plastic",
    notes: "Silver headphones, aqua sky, no costume fairy wings.",
    type: "photo",
    status: "developing",
  },
];

const IDEAS_KEY = "perfect-angel-phase1-ideas";

function readIdeas(): Idea[] {
  try {
    const raw = localStorage.getItem(IDEAS_KEY);
    if (!raw) return SAMPLE;
    const parsed = JSON.parse(raw) as Idea[];
    return Array.isArray(parsed) && parsed.length ? parsed : SAMPLE;
  } catch {
    return SAMPLE;
  }
}

export function IdeasScreen() {
  const [draft, setDraft] = useState("");
  const [ideas, setIdeas] = useState<Idea[]>(readIdeas);
  const [query, setQuery] = useState("");

  useEffect(() => {
    localStorage.setItem(IDEAS_KEY, JSON.stringify(ideas));
  }, [ideas]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ideas;
    return ideas.filter(
      (idea) =>
        idea.title.toLowerCase().includes(q) || idea.notes.toLowerCase().includes(q),
    );
  }, [ideas, query]);

  const save = () => {
    const title = draft.trim();
    if (!title) return;
    setIdeas((current) => [
      {
        id: String(Date.now()),
        title,
        notes: "Saved on this device for the Phase 1 preview.",
        type: "other",
        status: "spark",
      },
      ...current,
    ]);
    setDraft("");
  };

  return (
    <div className="inner-screen">
      <div className="inner-heading">
        <p className="lcd-kicker">ideas</p>
        <h1>Capture a spark</h1>
      </div>
      <form
        className="capture-bar"
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
      >
        <label className="sr-only" htmlFor="idea-draft">
          New idea
        </label>
        <input
          id="idea-draft"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Open, type, saved."
        />
        <button type="submit" className="hw-btn primary">
          Save
        </button>
      </form>
      <label className="search-bar">
        <span className="sr-only">Search ideas</span>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search ideas"
        />
      </label>
      <ul className="idea-list">
        {visible.map((idea) => (
          <li key={idea.id} className="glass-card">
            <div className="idea-meta">
              <span>{idea.type}</span>
              <span>{idea.status}</span>
            </div>
            <h2>{idea.title}</h2>
            <p>{idea.notes}</p>
          </li>
        ))}
      </ul>
      <p className="phase-note">
        Phase 1 preview: ideas stay in this browser only. Login and sync come next.
      </p>
    </div>
  );
}
