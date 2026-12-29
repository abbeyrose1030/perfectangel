import { useEffect, useState } from "react";

type LogoLoopProps = {
  size?: "header" | "home" | "lock";
};

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function needsWebpFallback() {
  const ua = navigator.userAgent;
  const iOS =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const safari = /Safari/.test(ua) && !/Chrome|Chromium|CriOS|Edg|Firefox|FxiOS/.test(ua);
  return iOS || safari;
}

export function LogoLoop({ size = "home" }: LogoLoopProps) {
  const [reduceMotion, setReduceMotion] = useState(false);
  const [useWebp, setUseWebp] = useState(false);

  useEffect(() => {
    setReduceMotion(prefersReducedMotion());
    setUseWebp(needsWebpFallback());
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduceMotion(media.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  if (reduceMotion) {
    return (
      <img
        className={`logo-loop is-${size}`}
        src="/brand/logo-poster.png"
        alt="Perfect Angel"
      />
    );
  }

  if (useWebp) {
    return (
      <img
        className={`logo-loop is-${size}`}
        src="/brand/logo-loop.webp"
        alt="Perfect Angel"
      />
    );
  }

  return (
    <video
      className={`logo-loop is-${size}`}
      autoPlay
      muted
      loop
      playsInline
      poster="/brand/logo-poster.png"
      aria-label="Perfect Angel"
    >
      <source src="/brand/logo-loop.webm" type="video/webm" />
    </video>
  );
}
