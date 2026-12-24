import { useState } from "react";
import { inDateRange } from "../lib/dates";

const MAX_ROWS = 100;

export default function ActivityPage({ profiles, logs, taskById, me }) {
  const [who, setWho] = useState("all");
  const [from, setFrom] = useState(""); // "YYYY-MM-DD", empty = no limit
  const [to, setTo] = useState("");

  const nameOf = (id) => profiles.find((p) => p.id === id)?.name || "Someone";
  const activity = logs.filter((l) => (who === "all" || l.user_id === who) && inDateRange(l, from, to));
  const total = activity.reduce((s, l) => s + l.points, 0);
  const filtered = who !== "all" || from || to;

  function clear() {
    setWho("all");
    setFrom("");
    setTo("");
  }

  return (
    <section className="panel">
      <div className="filters">
        <div className="field">
          <label htmlFor="who">Person</label>
          <select id="who" value={who} onChange={(e) => setWho(e.target.value)}>
            <option value="all">Everyone</option>
            {profiles.map((p) => (
              <option key={p.id} value={p.id}>{p.name}{p.id === me ? " (you)" : ""}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="from">From</label>
          <input id="from" type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="to">To</label>
          <input id="to" type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} />
        </div>
        {filtered && <button className="btn ghost" onClick={clear}>Clear</button>}
      </div>

      <p className="sub" style={{ marginTop: 0 }}>{activity.length} entries, {total} points</p>
      <ul className="feed">
        {activity.slice(0, MAX_ROWS).map((l) => (
          <li key={l.id}>
            <span>
              <b>{nameOf(l.user_id)}</b>: {taskById[l.task_id]?.name || "Task"}
              <div className="sub">
                {new Date(l.created_at).toLocaleString(undefined, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}
              </div>
            </span>
            <span className={`badge ${l.points < 0 ? "neg" : "pos"}`}>{l.points > 0 ? "+" : ""}{l.points}</span>
          </li>
        ))}
        {activity.length === 0 && <li className="sub">Nothing logged for these filters.</li>}
      </ul>
      {activity.length > MAX_ROWS && <p className="sub">Showing the latest {MAX_ROWS} of {activity.length}.</p>}
    </section>
  );
}
