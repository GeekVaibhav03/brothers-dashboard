// Brothers Dashboard: single-file React app (Vite + Supabase)
// Setup: npm install @supabase/supabase-js
// .env: VITE_SUPABASE_URL=...  VITE_SUPABASE_ANON_KEY=...
// Replace src/App.jsx with this file.
import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

const CATEGORY_COLORS = {
  Fitness: "#2a9d8f",
  Study: "#3d5a80",
  Habits: "#e9a23b",
  Skill: "#b5446e",
};
const colorFor = (c) => CATEGORY_COLORS[c] || "#6b7280";

function weekStart() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); // Monday
  return d;
}

const css = `
:root{--bg:#eef1f5;--panel:#fff;--ink:#14213d;--muted:#5d6b82;--line:#d6dce6;--gold:#f2b134;--good:#1f8a5b;--bad:#c43d3d;color-scheme:light}
@media (prefers-color-scheme:dark){:root{--bg:#0f1624;--panel:#18223a;--ink:#eef1f7;--muted:#9aa8c2;--line:#2b3a5c;--good:#46c58b;--bad:#ef7a7a;color-scheme:dark}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:system-ui,-apple-system,"Segoe UI",sans-serif}
.wrap{max-width:720px;margin:0 auto;padding:16px 16px 48px}
h1,h2{font-family:Georgia,"Times New Roman",serif;margin:0}
h1{font-size:26px}h2{font-size:19px;margin-bottom:10px}
.top{display:flex;justify-content:space-between;align-items:center;margin:8px 0 16px}
.panel{background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:16px;margin-bottom:16px}
button,select,input{font:inherit;color:inherit}
button{cursor:pointer}
.btn{background:var(--ink);color:var(--bg);border:0;border-radius:8px;padding:10px 14px;font-weight:600}
.btn.ghost{background:transparent;color:var(--ink);border:1px solid var(--line)}
button:focus-visible,input:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
input{width:100%;padding:10px;border:1px solid var(--line);border-radius:8px;background:var(--bg);margin-bottom:10px}
.err{color:var(--bad);margin:8px 0}
.board{list-style:none;margin:0;padding:0}
.row{display:grid;grid-template-columns:40px 1fr auto auto;gap:10px;align-items:center;padding:12px 0;border-top:1px solid var(--line)}
.row:first-child{border-top:0}
.rank{font-family:Georgia,serif;font-size:24px;text-align:center}
.row.lead .rank{color:var(--gold)}
.name{font-weight:600}.sub{color:var(--muted);font-size:13px}
.pts{text-align:right}.pts b{font-size:20px}
.tasks{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px}
.task{display:flex;justify-content:space-between;gap:8px;text-align:left;background:var(--bg);border:1px solid var(--line);border-left:6px solid var(--c);border-radius:8px;padding:10px}
.task:disabled{opacity:.5}
.task .p{font-weight:700}.p.pos{color:var(--good)}.p.neg{color:var(--bad)}
.cat{margin-bottom:14px}.cat h3{font-size:14px;margin:0 0 6px;color:var(--muted)}
.bar{display:flex;align-items:center;gap:8px;margin:4px 0;font-size:13px}
.bar span:first-child{width:70px;flex:none}
.bar .track{flex:1;background:var(--bg);border-radius:4px;height:12px;overflow:hidden}
.bar .fill{height:100%;background:var(--c)}
.feed{list-style:none;margin:0;padding:0;font-size:14px}
.feed li{display:flex;justify-content:space-between;padding:8px 0;border-top:1px solid var(--line)}
.feed li:first-child{border-top:0}
.toast{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);background:var(--ink);color:var(--bg);padding:10px 16px;border-radius:8px}
`;

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function signIn() {
    setBusy(true);
    setError("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setError(error.message);
    setBusy(false);
  }

  return (
    <div className="wrap">
      <div className="panel" style={{ marginTop: 48 }}>
        <h1>Brothers Dashboard</h1>
        <p className="sub">Sign in with the email and password set up for you.</p>
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && signIn()}
        />
        {error && <div className="err">{error}</div>}
        <button className="btn" onClick={signIn} disabled={busy}>
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </div>
    </div>
  );
}

function NameSetup({ userId, onDone }) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  async function save() {
    if (!name.trim()) return setError("Enter the name you want on the leaderboard.");
    const { error } = await supabase.from("profiles").insert({ id: userId, name: name.trim() });
    if (error) setError(error.message);
    else onDone();
  }

  return (
    <div className="wrap">
      <div className="panel" style={{ marginTop: 48 }}>
        <h2>What should we call you?</h2>
        <input placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
        {error && <div className="err">{error}</div>}
        <button className="btn" onClick={save}>Save name</button>
      </div>
    </div>
  );
}

function Dashboard({ session }) {
  const me = session.user.id;
  const [profiles, setProfiles] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [busyTask, setBusyTask] = useState(null);

  const load = useCallback(async () => {
    const [p, t, l] = await Promise.all([
      supabase.from("profiles").select("*"),
      supabase.from("tasks").select("*").order("category").order("name"),
      supabase.from("logs").select("*").order("created_at", { ascending: false }).limit(3000),
    ]);
    const err = p.error || t.error || l.error;
    if (err) return setError(err.message);
    setProfiles(p.data);
    setTasks(t.data);
    setLogs(l.data);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const taskById = useMemo(() => Object.fromEntries(tasks.map((t) => [t.id, t])), [tasks]);

  const board = useMemo(() => {
    if (!profiles) return [];
    const start = weekStart();
    const rows = profiles.map((p) => {
      const mine = logs.filter((l) => l.user_id === p.id);
      const total = mine.reduce((s, l) => s + l.points, 0);
      const week = mine
        .filter((l) => new Date(l.created_at) >= start)
        .reduce((s, l) => s + l.points, 0);
      const byCat = {};
      mine.forEach((l) => {
        const c = taskById[l.task_id]?.category || "Other";
        byCat[c] = (byCat[c] || 0) + l.points;
      });
      return { ...p, total, week, byCat };
    });
    rows.sort((a, b) => b.week - a.week || b.total - a.total);
    return rows;
  }, [profiles, logs, taskById]);

  const categories = useMemo(() => [...new Set(tasks.map((t) => t.category))], [tasks]);
  const maxCat = useMemo(
    () => Math.max(1, ...board.flatMap((b) => Object.values(b.byCat).map(Math.abs))),
    [board]
  );

  async function logTask(task) {
    setBusyTask(task.id);
    const { error } = await supabase.from("logs").insert({ task_id: task.id, points: task.points });
    setBusyTask(null);
    if (error) return setError(error.message);
    setToast(`Logged: ${task.name} (${task.points > 0 ? "+" : ""}${task.points})`);
    setTimeout(() => setToast(""), 2500);
    load();
  }

  if (error && !profiles) return <div className="wrap"><p className="err">{error}</p></div>;
  if (!profiles) return <div className="wrap"><p>Loading…</p></div>;
  if (!profiles.some((p) => p.id === me)) return <NameSetup userId={me} onDone={load} />;

  const nameOf = (id) => profiles.find((p) => p.id === id)?.name || "Someone";

  return (
    <div className="wrap">
      <div className="top">
        <h1>Brothers Dashboard</h1>
        <button className="btn ghost" onClick={() => supabase.auth.signOut()}>Sign out</button>
      </div>
      {error && <div className="err">{error}</div>}

      <section className="panel">
        <h2>This week's leaderboard</h2>
        <ol className="board">
          {board.map((b, i) => (
            <li key={b.id} className={`row ${i === 0 ? "lead" : ""}`}>
              <span className="rank">{i + 1}</span>
              <span>
                <div className="name">{b.name}{b.id === me ? " (you)" : ""}</div>
                <div className="sub">All time: {b.total}</div>
              </span>
              <span />
              <span className="pts"><b>{b.week}</b><div className="sub">this week</div></span>
            </li>
          ))}
        </ol>
      </section>

      <section className="panel">
        <h2>Log a task</h2>
        {tasks.length === 0 && <p className="sub">No tasks yet. Add rows to the tasks table in Supabase.</p>}
        <div className="tasks">
          {tasks.map((t) => (
            <button
              key={t.id}
              className="task"
              style={{ "--c": colorFor(t.category) }}
              disabled={busyTask === t.id}
              onClick={() => logTask(t)}
            >
              <span>
                {t.name}
                <div className="sub">{t.category}</div>
              </span>
              <span className={`p ${t.points < 0 ? "neg" : "pos"}`}>{t.points > 0 ? "+" : ""}{t.points}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="panel">
        <h2>Points by category</h2>
        {categories.map((c) => (
          <div className="cat" key={c} style={{ "--c": colorFor(c) }}>
            <h3>{c}</h3>
            {board.map((b) => {
              const v = b.byCat[c] || 0;
              return (
                <div className="bar" key={b.id}>
                  <span>{b.name}</span>
                  <span className="track"><span className="fill" style={{ display: "block", width: `${(Math.abs(v) / maxCat) * 100}%` }} /></span>
                  <span>{v}</span>
                </div>
              );
            })}
          </div>
        ))}
      </section>

      <section className="panel">
        <h2>Recent activity</h2>
        <ul className="feed">
          {logs.slice(0, 15).map((l) => (
            <li key={l.id}>
              <span>
                <b>{nameOf(l.user_id)}</b>: {taskById[l.task_id]?.name || "Task"}
              </span>
              <span className={l.points < 0 ? "p neg" : "p pos"}>{l.points > 0 ? "+" : ""}{l.points}</span>
            </li>
          ))}
          {logs.length === 0 && <li className="sub">Nothing logged yet. Pick a task above.</li>}
        </ul>
      </section>

      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}

export default function App() {
  const [session, setSession] = useState(undefined);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  return (
    <>
      <style>{css}</style>
      {session === undefined ? <div className="wrap">Loading…</div> : session ? <Dashboard session={session} /> : <Login />}
    </>
  );
}