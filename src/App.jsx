// Brothers Dashboard: single-file React app (Vite + Supabase)
// Setup: npm install @supabase/supabase-js
// .env: VITE_SUPABASE_URL=...  VITE_SUPABASE_ANON_KEY=...
// Replace src/App.jsx with this file. Empty src/index.css.
import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

const CATEGORY_COLORS = {
  Fitness: "#4fd1b5",
  Study: "#7aa2ff",
  Habits: "#f5a524",
  Skill: "#ff7ab6",
};
const colorFor = (c) => CATEGORY_COLORS[c] || "#9a98a0";

function weekStart() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); // Monday
  return d;
}

const css = `
:root{--bg:#09090b;--glass:rgba(255,255,255,.045);--glass2:rgba(255,255,255,.08);--line:rgba(255,255,255,.09);--ink:#f4f1ea;--muted:#8f8c95;--gold:#f5a524;--gold2:#ffd27a;--good:#52d6a0;--bad:#ff7a7a;color-scheme:dark}
*{box-sizing:border-box}
body{margin:0;color:var(--ink);font-family:"Segoe UI",system-ui,-apple-system,sans-serif;background:var(--bg) radial-gradient(900px 420px at 85% -10%,rgba(245,165,36,.16),transparent 60%) no-repeat;min-height:100vh}
.wrap{max-width:960px;margin:0 auto;padding:20px 16px 56px}
h1,h2,h3{margin:0;font-weight:600;letter-spacing:-.01em}
h1{font-size:clamp(26px,5vw,38px)}h2{font-size:18px;margin-bottom:12px}
.sub{color:var(--muted);font-size:13px}
.top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:22px}
.brand{display:flex;align-items:center;gap:14px}
.logo{width:42px;height:42px;border-radius:12px;background:linear-gradient(135deg,var(--gold2),var(--gold) 55%,#a35f00);display:grid;place-items:center;color:#1b1204;font-weight:800;font-size:20px;box-shadow:0 0 24px rgba(245,165,36,.4)}
.user{display:flex;align-items:center;gap:10px;background:var(--glass);border:1px solid var(--line);border-radius:999px;padding:5px 6px 5px 14px}
.av{width:30px;height:30px;border-radius:50%;background:var(--glass2);display:grid;place-items:center;font-weight:700;color:var(--gold2)}
button,select,input{font:inherit;color:inherit}
button{cursor:pointer}
.btn{background:linear-gradient(180deg,#ffd27a,#f5a524);color:#1b1204;border:0;border-radius:999px;padding:10px 18px;font-weight:700}
.btn.ghost{background:var(--glass);color:var(--ink);border:1px solid var(--line);font-weight:500}
.btn:disabled{opacity:.6}
button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid var(--gold);outline-offset:2px}
input,select{width:100%;padding:12px 14px;border:1px solid var(--line);border-radius:14px;background:rgba(0,0,0,.35);margin-bottom:10px}
select{margin:0}
.err{color:var(--bad);margin:8px 0}
.panel{background:linear-gradient(160deg,var(--glass2),var(--glass));border:1px solid var(--line);border-radius:24px;padding:20px;margin-bottom:16px;backdrop-filter:blur(10px)}
.stats{display:grid;grid-template-columns:1fr 1fr 1.7fr;gap:14px;margin-bottom:16px}
.card{position:relative;overflow:hidden;min-height:170px;border-radius:24px;border:1px solid var(--line);padding:18px;display:flex;flex-direction:column;justify-content:space-between;background:linear-gradient(160deg,var(--glass2),rgba(255,255,255,.02))}
.card.glow{background:radial-gradient(circle at 78% 8%,rgba(255,200,90,.75),rgba(245,165,36,.18) 38%,transparent 62%),linear-gradient(160deg,#17140f,#0d0c0a)}
.card .big{font-size:clamp(34px,6vw,46px);font-weight:600;line-height:1}
.pill{display:inline-block;background:rgba(0,0,0,.45);border:1px solid var(--line);border-radius:999px;padding:4px 12px;font-size:13px}
.chart{display:flex;align-items:flex-end;gap:10px;height:96px;position:relative}
.chart .avg{position:absolute;left:0;right:0;border-top:1px dashed rgba(255,255,255,.35)}
.col{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:6px;position:relative}
.bar{width:100%;max-width:34px;border-radius:12px 12px 6px 6px;background:linear-gradient(180deg,rgba(255,255,255,.35),rgba(255,255,255,.08))}
.bar.peak{background:linear-gradient(180deg,var(--gold2),var(--gold))}
.col span{font-size:11px;color:var(--muted)}
.board{list-style:none;margin:0;padding:0;display:grid;gap:10px}
.row{display:grid;grid-template-columns:44px 1fr auto;gap:12px;align-items:center;padding:12px 14px;border-radius:18px;background:rgba(0,0,0,.28);border:1px solid var(--line)}
.row.lead{border-color:rgba(245,165,36,.55);box-shadow:0 0 28px rgba(245,165,36,.16) inset}
.rank{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;font-weight:700;background:var(--glass2)}
.row.lead .rank{background:linear-gradient(135deg,var(--gold2),var(--gold));color:#1b1204}
.name{font-weight:600}
.pts{text-align:right}.pts b{font-size:22px}
.tasks{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px}
.task{display:flex;align-items:center;gap:10px;text-align:left;background:rgba(0,0,0,.35);border:1px solid var(--line);border-radius:999px;padding:10px 12px 10px 16px;transition:border-color .15s,transform .1s}
.task:hover{border-color:var(--c)}
.task:active{transform:scale(.98)}
.task:disabled{opacity:.5}
.dot{width:10px;height:10px;border-radius:50%;background:var(--c);box-shadow:0 0 10px var(--c);flex:none}
.task .txt{flex:1;min-width:0}
.badge{font-weight:700;border-radius:999px;padding:4px 10px;background:var(--glass2)}
.pos{color:var(--good)}.neg{color:var(--bad)}
.cat{margin-bottom:16px}.cat h3{font-size:14px;margin-bottom:6px;color:var(--c)}
.hb{display:flex;align-items:center;gap:10px;margin:6px 0;font-size:13px}
.hb>span:first-child{width:80px;flex:none;color:var(--muted)}
.track{flex:1;background:rgba(255,255,255,.06);border-radius:999px;height:10px;overflow:hidden}
.fill{display:block;height:100%;border-radius:999px;background:var(--c);box-shadow:0 0 12px var(--c)}
.feed{list-style:none;margin:0;padding:0;font-size:14px}
.feed li{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 0;border-top:1px solid var(--line)}
.feed li:first-child{border-top:0}
.feed .btn{padding:6px 12px;font-size:13px}
.formrow{display:grid;grid-template-columns:1fr 90px auto;gap:8px;margin-bottom:14px}
.formrow input{margin:0}
.toast{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);background:var(--ink);color:#111;padding:10px 18px;border-radius:999px;font-weight:600}
@media(max-width:720px){.stats{grid-template-columns:1fr 1fr}.stats .wide{grid-column:1/-1}.formrow{grid-template-columns:1fr 80px}.formrow .btn{grid-column:1/-1}}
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
    <div className="wrap" style={{ maxWidth: 440 }}>
      <div className="panel" style={{ marginTop: 56 }}>
        <div className="brand" style={{ marginBottom: 18 }}>
          <div className="logo">B</div>
          <div>
            <h1 style={{ fontSize: 24 }}>Brothers Dashboard</h1>
            <div className="sub">Sign in to log today's progress.</div>
          </div>
        </div>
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
    <div className="wrap" style={{ maxWidth: 440 }}>
      <div className="panel" style={{ marginTop: 56 }}>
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
  const [form, setForm] = useState({ name: "", category: "Fitness", points: 10 });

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

  // Shared tasks (user_id is null) plus my own active personal tasks
  const visibleTasks = useMemo(
    () => tasks.filter((t) => t.active && (t.user_id === null || t.user_id === me)),
    [tasks, me]
  );
  const myTasks = useMemo(() => tasks.filter((t) => t.user_id === me && t.active), [tasks, me]);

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

  // Personal stats: today's points, last 7 days, logging streak
  const stats = useMemo(() => {
    const byDay = {};
    logs
      .filter((l) => l.user_id === me)
      .forEach((l) => {
        const k = new Date(l.created_at).toDateString();
        byDay[k] = (byDay[k] || 0) + l.points;
      });
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      days.push({ label: d.toLocaleDateString("en", { weekday: "short" }), v: byDay[d.toDateString()] || 0 });
    }
    let streak = 0;
    const d = new Date();
    if (byDay[d.toDateString()] === undefined) d.setDate(d.getDate() - 1);
    while (byDay[d.toDateString()] !== undefined) {
      streak++;
      d.setDate(d.getDate() - 1);
    }
    return { today: byDay[new Date().toDateString()] || 0, days, streak };
  }, [logs, me]);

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

  async function addTask() {
    const points = parseInt(form.points, 10);
    if (!form.name.trim() || Number.isNaN(points)) {
      return setError("Enter a task name and a whole number for points.");
    }
    setError("");
    const { error } = await supabase
      .from("tasks")
      .insert({ name: form.name.trim(), category: form.category, points, user_id: me });
    if (error) return setError(error.message);
    setForm({ ...form, name: "" });
    load();
  }

  async function editTask(t) {
    const name = window.prompt("Task name", t.name);
    if (name === null) return;
    const pts = window.prompt("Points", String(t.points));
    if (pts === null) return;
    const points = parseInt(pts, 10);
    if (!name.trim() || Number.isNaN(points)) return setError("Enter a name and a whole number.");
    const { error } = await supabase.from("tasks").update({ name: name.trim(), points }).eq("id", t.id);
    if (error) setError(error.message);
    load();
  }

  async function archiveTask(t) {
    // Archive instead of delete, so past logs keep their task name
    const { error } = await supabase.from("tasks").update({ active: false }).eq("id", t.id);
    if (error) setError(error.message);
    load();
  }

  if (error && !profiles) return <div className="wrap"><p className="err">{error}</p></div>;
  if (!profiles) return <div className="wrap"><p className="sub">Loading…</p></div>;
  if (!profiles.some((p) => p.id === me)) return <NameSetup userId={me} onDone={load} />;

  const nameOf = (id) => profiles.find((p) => p.id === id)?.name || "Someone";
  const myName = nameOf(me);
  const myRow = board.findIndex((b) => b.id === me);
  const myWeek = board[myRow]?.week ?? 0;
  const maxDay = Math.max(1, ...stats.days.map((d) => d.v));
  const peakIdx = stats.days.reduce((best, d, i, a) => (d.v > a[best].v ? i : best), 0);
  const avg = stats.days.reduce((s, d) => s + Math.max(d.v, 0), 0) / 7;

  return (
    <div className="wrap">
      <div className="top">
        <div className="brand">
          <div className="logo">B</div>
          <div>
            <h1>Stay on track today</h1>
            <div className="sub">
              {stats.today > 0 ? "Keep it going! You've scored today." : "Nothing logged yet today. Pick a task below."}
            </div>
          </div>
        </div>
        <div className="user">
          <span>{myName}</span>
          <span className="av">{myName[0]?.toUpperCase()}</span>
          <button className="btn ghost" onClick={() => supabase.auth.signOut()}>Sign out</button>
        </div>
      </div>
      {error && <div className="err">{error}</div>}

      <div className="stats">
        <div className="card glow">
          <h3>Today</h3>
          <div>
            <div className="big">{stats.today}</div>
            <div className="sub" style={{ color: "#e9dcc0" }}>points</div>
          </div>
        </div>
        <div className="card">
          <h3>This week</h3>
          <div>
            <div className="big">{myWeek}</div>
            <span className="pill" style={{ marginTop: 8 }}>Rank {myRow + 1} of {board.length}</span>
          </div>
          <div className="sub">{stats.streak} day streak</div>
        </div>
        <div className="card wide">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3>Last 7 days</h3>
            <span className="pill">Peak: {stats.days[peakIdx].label}</span>
          </div>
          <div className="chart">
            <div className="avg" style={{ bottom: `${22 + (avg / maxDay) * 74}px` }} />
            {stats.days.map((d, i) => (
              <div className="col" key={i}>
                <div
                  className={`bar ${i === peakIdx && d.v > 0 ? "peak" : ""}`}
                  style={{ height: `${Math.max(6, (Math.max(d.v, 0) / maxDay) * 74)}px` }}
                  title={`${d.v} points`}
                />
                <span>{d.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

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
              <span className="pts"><b>{b.week}</b><div className="sub">this week</div></span>
            </li>
          ))}
        </ol>
      </section>

      <section className="panel">
        <h2>Log a task</h2>
        {visibleTasks.length === 0 && <p className="sub">No tasks yet. Add your own in "My tasks" below.</p>}
        <div className="tasks">
          {visibleTasks.map((t) => (
            <button
              key={t.id}
              className="task"
              style={{ "--c": colorFor(t.category) }}
              disabled={busyTask === t.id}
              onClick={() => logTask(t)}
            >
              <span className="dot" />
              <span className="txt">
                {t.name}
                <div className="sub">{t.category}{t.user_id ? ", personal" : ""}</div>
              </span>
              <span className={`badge ${t.points < 0 ? "neg" : "pos"}`}>{t.points > 0 ? "+" : ""}{t.points}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="panel">
        <h2>My tasks</h2>
        <p className="sub" style={{ marginTop: -6, marginBottom: 12 }}>Set your own goals. Only you see them in your log list.</p>
        <input
          placeholder="e.g. Workout 60 min, or 10k steps"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <div className="formrow">
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {[...new Set([...Object.keys(CATEGORY_COLORS), ...categories])].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <input
            type="number"
            aria-label="Points"
            value={form.points}
            onChange={(e) => setForm({ ...form, points: e.target.value })}
          />
          <button className="btn" onClick={addTask}>Add task</button>
        </div>
        <ul className="feed">
          {myTasks.map((t) => (
            <li key={t.id}>
              <span>{t.name} <span className="sub">({t.category}, {t.points} pts)</span></span>
              <span>
                <button className="btn ghost" onClick={() => editTask(t)}>Edit</button>{" "}
                <button className="btn ghost" onClick={() => archiveTask(t)}>Remove</button>
              </span>
            </li>
          ))}
          {myTasks.length === 0 && <li className="sub">You have no personal tasks yet.</li>}
        </ul>
      </section>

      <section className="panel">
        <h2>Points by category</h2>
        {categories.map((c) => (
          <div className="cat" key={c} style={{ "--c": colorFor(c) }}>
            <h3>{c}</h3>
            {board.map((b) => {
              const v = b.byCat[c] || 0;
              return (
                <div className="hb" key={b.id}>
                  <span>{b.name}</span>
                  <span className="track"><span className="fill" style={{ width: `${(Math.abs(v) / maxCat) * 100}%` }} /></span>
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
              <span className={l.points < 0 ? "neg" : "pos"}>{l.points > 0 ? "+" : ""}{l.points}</span>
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
