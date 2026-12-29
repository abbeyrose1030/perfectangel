import { useEffect, useState } from "react";
import { BackButton } from "../components/BackButton";

const JOURNAL_KEY = "perfect-angel-journal";

function readJournal() {
  try {
    return localStorage.getItem(JOURNAL_KEY) ?? "";
  } catch {
    return "";
  }
}

export function IdeasScreen({ onBack }: { onBack: () => void }) {
  const [entry, setEntry] = useState(readJournal);
  const today = new Date().toLocaleDateString([], {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  useEffect(() => {
    localStorage.setItem(JOURNAL_KEY, entry);
  }, [entry]);

  return (
    <div className="inner-screen diary-screen">
      <div className="inner-heading">
        <h1>Diary</h1>
      </div>
      <article className="diary-page">
        <p className="diary-date">{today}</p>
        <label className="sr-only" htmlFor="diary-entry">
          Diary entry
        </label>
        <textarea
          id="diary-entry"
          value={entry}
          onChange={(event) => setEntry(event.target.value)}
          placeholder="Write on the lines..."
          spellCheck
        />
      </article>
      <BackButton onBack={onBack} />
    </div>
  );
}
