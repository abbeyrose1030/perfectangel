import { useEffect, useRef, useState } from "react";

const SCRIPT_SRC = "https://assets.pinterest.com/js/pinit.js";

declare global {
  interface Window {
    PinUtils?: { build: () => void };
  }
}

function loadPinterestScript() {
  if (window.PinUtils) return Promise.resolve();

  const existing = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_SRC}"]`);
  if (existing) {
    return new Promise<void>((resolve, reject) => {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("Pinterest script failed")), {
        once: true,
      });
    });
  }

  return new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Pinterest script failed"));
    document.body.appendChild(script);
  });
}

export function PinterestBoard({ url }: { url: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    let cancelled = false;
    const wrap = wrapRef.current;
    if (!wrap) return;

    setStatus("loading");
    wrap.replaceChildren();

    const width = Math.max(130, Math.floor(wrap.clientWidth || 320));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.setAttribute("data-pin-do", "embedBoard");
    anchor.setAttribute("data-pin-board-width", String(width));
    anchor.setAttribute("data-pin-scale-height", "520");
    anchor.setAttribute("data-pin-scale-width", "92");
    wrap.appendChild(anchor);

    const started = Date.now();
    const watch = window.setInterval(() => {
      if (cancelled) return;
      const built = wrap.querySelector("span, iframe, [data-pin-href], .PIN_EMBED");
      if (built && wrap.querySelector("a[data-pin-do='embedBoard']") == null) {
        setStatus("ready");
        window.clearInterval(watch);
      } else if (Date.now() - started > 9000) {
        setStatus("error");
        window.clearInterval(watch);
      }
    }, 250);

    void loadPinterestScript()
      .then(() => {
        if (cancelled) return;
        window.PinUtils?.build();
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });

    return () => {
      cancelled = true;
      window.clearInterval(watch);
    };
  }, [url]);

  return (
    <div className="pinterest-board">
      {status === "loading" ? <p className="phase-note">Loading pins from Pinterest…</p> : null}
      {status === "error" ? (
        <div className="glass-card">
          <p>The pins did not load. The board needs to be public, and the link should be the board page.</p>
          <a className="hw-btn primary pinterest-open" href={url} target="_blank" rel="noreferrer">
            Open in Pinterest
          </a>
        </div>
      ) : null}
      <div ref={wrapRef} className="pinterest-embed" hidden={status === "error"} />
    </div>
  );
}
