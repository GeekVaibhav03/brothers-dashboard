import { useEffect, useState } from "react";

export default function TaskModal({ task, categories, onSave, onRemove, onClose }) {
  const [name, setName] = useState(task?.name || "");
  const [category, setCategory] = useState(task?.category || categories[0]);
  const [points, setPoints] = useState(task?.points ?? 10);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);

  useEffect(() => {
    const h = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);

  async function submit() {
    const pts = parseInt(points, 10);
    if (!name.trim() || Number.isNaN(pts)) return setError("Enter a task name and a whole number for points.");
    setBusy(true);
    const err = await onSave({ name: name.trim(), category, points: pts });
    setBusy(false);
    if (err) setError(err);
  }

  async function remove() {
    if (!confirm) return setConfirm(true);
    setBusy(true);
    const err = await onRemove();
    setBusy(false);
    if (err) setError(err);
  }

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={task ? "Edit task" : "Add new task"} onClick={(e) => e.stopPropagation()}>
        <h2 style={{ marginBottom: 16 }}>{task ? "Edit task" : "Add new task"}</h2>
        <label htmlFor="tname">Task name</label>
        <input id="tname" autoFocus placeholder="e.g. Workout 60 min, or 10k steps" value={name} onChange={(e) => setName(e.target.value)} />
        <div className="mrow">
          <div>
            <label htmlFor="tcat">Category</label>
            <select id="tcat" value={category} onChange={(e) => setCategory(e.target.value)}>
              {categories.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="tpts">Points</label>
            <input id="tpts" type="number" value={points} onChange={(e) => setPoints(e.target.value)} />
          </div>
        </div>
        {error && <div className="err">{error}</div>}
        {confirm && <div className="sub" style={{ marginBottom: 8 }}>Past logs stay in the history. Tap again to confirm.</div>}
        <div className="actions">
          {task && <button className="btn danger" onClick={remove} disabled={busy}>{confirm ? "Confirm remove" : "Remove"}</button>}
          <button className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn" onClick={submit} disabled={busy}>{task ? "Save" : "Add task"}</button>
        </div>
      </div>
    </div>
  );
}
