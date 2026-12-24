export default function RankList({ rows, me, color }) {
  const max = Math.max(1, ...rows.map((r) => Math.abs(r.pts)));
  return (
    <ol className="board">
      {rows.map((r) => {
        const rank = rows.findIndex((x) => x.pts === r.pts) + 1; // ties share a rank
        return (
          <li key={r.id} className={`row ${rank === 1 && r.pts > 0 ? "lead" : ""}`} style={{ "--c": color || "#f5a524" }}>
            <span className="rank">{rank}</span>
            <span style={{ minWidth: 0 }}>
              <div className="name">{r.name}{r.id === me ? " (you)" : ""}</div>
              <span className="track"><span className="fill" style={{ width: `${(Math.abs(r.pts) / max) * 100}%` }} /></span>
            </span>
            <span className="pts"><b>{r.pts}</b><div className="sub">points</div></span>
          </li>
        );
      })}
    </ol>
  );
}
