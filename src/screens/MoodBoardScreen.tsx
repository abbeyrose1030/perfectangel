import { useEffect, useState } from "react";

const JOURNAL_KEY = "perfect-angel-journal";

function readJournal() {
  try {
    return localStorage.getItem(JOURNAL_KEY) ?? "";
  } catch {
    return "";
  }
}

export function MoodBoardScreen() {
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
        <p className="lcd-kicker">mood board</p>
        <h1>Dear diary</h1>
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
    </div>
  );
}
