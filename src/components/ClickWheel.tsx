import { useRef, type PointerEvent } from "react";

type ClickWheelProps = {
  onPrev: () => void;
  onNext: () => void;
  onSelect: () => void;
  onSkip: () => void;
  onPlayPause: () => void;
  playing: boolean;
};

function angleFromCenter(element: HTMLElement, clientX: number, clientY: number) {
  const rect = element.getBoundingClientRect();
  const x = clientX - (rect.left + rect.width / 2);
  const y = clientY - (rect.top + rect.height / 2);
  return Math.atan2(y, x);
}

export function ClickWheel({
  onPrev,
  onNext,
  onSelect,
  onSkip,
  onPlayPause,
  playing,
}: ClickWheelProps) {
  const wheelRef = useRef<HTMLDivElement>(null);
  const lastAngle = useRef<number | null>(null);
  const travel = useRef(0);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!wheelRef.current) return;
    wheelRef.current.setPointerCapture(event.pointerId);
    lastAngle.current = angleFromCenter(wheelRef.current, event.clientX, event.clientY);
    travel.current = 0;
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!wheelRef.current || lastAngle.current === null) return;
    const next = angleFromCenter(wheelRef.current, event.clientX, event.clientY);
    let delta = next - lastAngle.current;
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;
    travel.current += delta;
    lastAngle.current = next;
    const step = 0.45;
    while (travel.current > step) {
      onNext();
      travel.current -= step;
    }
    while (travel.current < -step) {
      onPrev();
      travel.current += step;
    }
  };

  const onPointerUp = () => {
    lastAngle.current = null;
    travel.current = 0;
  };

  return (
    <div className="wheel-block">
      <div
        ref={wheelRef}
        className="click-wheel"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        role="group"
        aria-label="Click wheel"
      >
        <button type="button" className="wheel-label menu" onClick={onSkip} aria-label="Next song">
          ▶▶
        </button>
        <button type="button" className="wheel-label prev" onClick={onPrev} aria-label="Previous">
          ◀︎
        </button>
        <button type="button" className="wheel-label next" onClick={onNext} aria-label="Next">
          ▶︎
        </button>
        <button
          type="button"
          className="wheel-label play"
          onClick={onPlayPause}
          aria-label={playing ? "Pause music" : "Play music"}
        >
          {playing ? "❚❚" : "▶︎"}
        </button>
        <button type="button" className="wheel-center" onClick={onSelect}>
          Select
        </button>
      </div>
      <p className="wheel-hint">Turn the wheel, or tap a menu item.</p>
    </div>
  );
}
