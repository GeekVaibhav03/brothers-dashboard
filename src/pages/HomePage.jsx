import TaskPill from "../components/TaskPill";

export default function HomePage({ todayPts, myWeek, myRank, rankTotal, days, streak, tasks, doneToday, busyTask, onLog, onHold, onAdd }) {
  const maxDay = Math.max(1, ...days.map((d) => d.v));
  const peakIdx = days.reduce((best, d, i, a) => (d.v > a[best].v ? i : best), 0);
  const avg = days.reduce((s, d) => s + Math.max(d.v, 0), 0) / 7;

  return (
    <>
      <div className="stats2">
        <div className="card glow">
          <h3>Today</h3>
          <div>
            <div className="big">{todayPts}</div>
            <div className="sub" style={{ color: "#e9dcc0" }}>points</div>
          </div>
        </div>
        <div className="card">
          <h3>This week</h3>
          <div>
            <div className="big">{myWeek}</div>
            <span className="pill" style={{ marginTop: 8 }}>Rank {myRank} of {rankTotal}</span>
          </div>
          <div className="sub">{streak} day streak</div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16, minHeight: 0, gap: 14 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
          <h3>Last 7 days</h3>
          {days[peakIdx].v > 0 && <span className="pill">Peak: {days[peakIdx].label}</span>}
        </div>
        <div className="chart">
          <div className="avg" style={{ bottom: `${22 + (avg / maxDay) * 74}px` }} />
          {days.map((d, i) => (
            <div className="col" key={i}>
              <span className="val">{d.v}</span>
              <div
                className={`bar ${i === peakIdx && d.v > 0 ? "peak" : ""}`}
                style={{ height: `${Math.max(6, (Math.max(d.v, 0) / maxDay) * 74)}px` }}
                title={`${d.v} points`}
              />
              <span className="day">{d.label}</span>
            </div>
          ))}
        </div>
      </div>

      <section className="panel">
        <div className="homehead">
          <div>
            <h2>Your tasks</h2>
            <div className="sub">Tap to log once a day. Press and hold to edit or remove.</div>
          </div>
          <button className="btn" onClick={onAdd}>+ Add new task</button>
        </div>
        {tasks.length === 0 && <p className="sub">No tasks yet. Use "Add new task" to create your first one.</p>}
        <div className="tasks">
          {tasks.map((t) => (
            <TaskPill key={t.id} t={t} busy={busyTask === t.id} done={doneToday.has(t.id)} onLog={onLog} onHold={onHold} />
          ))}
        </div>
      </section>
    </>
  );
}
