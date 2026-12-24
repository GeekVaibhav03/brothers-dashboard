import { useRef } from "react";
import { colorFor } from "../lib/constants";

// Tap to log, press and hold (or right-click, or F2) to edit
export default function TaskPill({ t, busy, done, onLog, onHold }) {
  const timer = useRef(null);
  const held = useRef(false);
  const start = () => {
    held.current = false;
    timer.current = setTimeout(() => { held.current = true; onHold(t); }, 500);
  };
  const stop = () => clearTimeout(timer.current);
  return (
    <button
      className={`task ${done ? "done" : ""}`}
      style={{ "--c": colorFor(t.category) }}
      disabled={busy}
      aria-disabled={done}
      onPointerDown={start}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onContextMenu={(e) => { e.preventDefault(); stop(); onHold(t); }}
      onKeyDown={(e) => (e.key === "F2" || e.key === "ContextMenu") && onHold(t)}
      onClick={() => {
        if (held.current) { held.current = false; return; }
        if (done) return;
        onLog(t);
      }}
    >
      <span className="dot" />
      <span className="txt">
        {t.name}
        <div className="sub">{t.category}{t.user_id ? ", personal" : ""}</div>
      </span>
      <span className={`badge ${done ? "" : t.points < 0 ? "neg" : "pos"}`}>
        {done ? "✓" : `${t.points > 0 ? "+" : ""}${t.points}`}
      </span>
    </button>
  );
}
