import { useEffect } from "react";
import { VIEWS } from "../lib/constants";

export default function SideMenu({ open, view, onSelect, onClose, onSignOut }) {
  useEffect(() => {
    if (!open) return;
    const h = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <>
      <div className="scrim" onClick={onClose} />
      <nav className="drawer" aria-label="Main menu">
        <div className="brand" style={{ padding: "4px 8px 18px" }}>
          <div className="logo">B</div>
          <b>Brothers Dashboard</b>
        </div>
        {VIEWS.map((v) => (
          <button
            key={v.key}
            className={`nav ${view === v.key ? "on" : ""}`}
            aria-current={view === v.key ? "page" : undefined}
            onClick={() => onSelect(v.key)}
          >
            {v.label}
          </button>
        ))}
        <div style={{ marginTop: "auto", padding: "0 6px" }}>
          <button className="btn ghost" style={{ width: "100%" }} onClick={onSignOut}>Sign out</button>
        </div>
      </nav>
    </>
  );
}
