import { useState, type FormEvent } from "react";
import { BackButton } from "../components/BackButton";
import { PinterestBoard } from "../components/PinterestBoard";
import { normalizeBoardUrl, readSavedBoardUrl, saveBoardUrl } from "../pinterest/boardUrl";

export function MoodBoardScreen({ onBack }: { onBack: () => void }) {
  const [boardUrl, setBoardUrl] = useState(readSavedBoardUrl);
  const [draft, setDraft] = useState(boardUrl);
  const [editing, setEditing] = useState(!boardUrl);
  const [error, setError] = useState("");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next = normalizeBoardUrl(draft);
    if (!next) {
      setError("Paste the public board link, like pinterest.com/name/board.");
      return;
    }
    saveBoardUrl(next);
    setBoardUrl(next);
    setDraft(next);
    setEditing(false);
    setError("");
  };

  return (
    <div className="inner-screen mood-screen">
      <div className="inner-heading">
        <h1>Mood Board</h1>
      </div>

      {boardUrl && !editing ? (
        <>
          <div className="mood-toolbar">
            <button
              type="button"
              className="hw-btn"
              onClick={() => {
                setDraft(boardUrl);
                setEditing(true);
              }}
            >
              Change board
            </button>
            <a className="hw-btn primary pinterest-open" href={boardUrl} target="_blank" rel="noreferrer">
              Open in Pinterest
            </a>
          </div>
          <PinterestBoard url={boardUrl} />
        </>
      ) : null}

      {editing ? (
        <div className="pin-prompt-layer">
          <form className="pin-prompt" onSubmit={submit}>
            <p className="lcd-kicker">pinterest</p>
            <h2>Enter URL to Pinterest board</h2>
            <p>Use a public board link. Pins refresh from Pinterest each time this opens.</p>
            <label className="sr-only" htmlFor="pinterest-board-url">
              Pinterest board URL
            </label>
            <input
              id="pinterest-board-url"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="https://www.pinterest.com/name/board/"
              inputMode="url"
              autoCapitalize="none"
              autoCorrect="off"
            />
            {error ? <p className="pin-prompt-error">{error}</p> : null}
            <div className="pin-prompt-actions">
              {boardUrl ? (
                <button type="button" className="hw-btn" onClick={() => setEditing(false)}>
                  Cancel
                </button>
              ) : null}
              <button type="submit" className="hw-btn primary">
                Load board
              </button>
            </div>
          </form>
        </div>
      ) : null}

      <BackButton onBack={onBack} />
    </div>
  );
}
