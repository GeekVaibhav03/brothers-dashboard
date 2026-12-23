// Brothers Dashboard: single-file React app (Vite + Supabase)
// Setup: npm install @supabase/supabase-js
// .env: VITE_SUPABASE_URL=...  VITE_SUPABASE_ANON_KEY=...
// Replace src/App.jsx with this file. Empty src/index.css.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

const CATEGORY_COLORS = {
  Fitness: "#4fd1b5",
  Habits: "#f5a524",
  Skill: "#ff7ab6",
  Study: "#7aa2ff",
};
const CATEGORY_ORDER = Object.keys(CATEGORY_COLORS);
const colorFor = (c) => CATEGORY_COLORS[c] || "#9a98a0";

const startOfToday = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const weekStart = () => { const d = startOfToday(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; }; // Monday
const monthStart = () => { const d = startOfToday(); d.setDate(1); return d; };
const daysAgo = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return d; };

const PERIODS = [
  { key: "day", label: "Daily", since: startOfToday },
  { key: "week", label: "Weekly", since: weekStart },
  { key: "30d", label: "Past 30 days", since: () => daysAgo(30) },
  { key: "all", label: "All time", since: () => null },
];
const FILTERS = [
  { key: "all", label: "All", since: () => null },
  { key: "day", label: "Today", since: startOfToday },
  { key: "week", label: "This week", since: weekStart },
  { key: "month", label: "This month", since: monthStart },
];
const VIEWS = [
  { key: "home", label: "Home", title: "Stay on track today" },
  { key: "leaderboard", label: "Leaderboard", title: "Leaderboard" },
  { key: "categories", label: "Points by Category", title: "Points by Category" },
  { key: "activity", label: "Recent Activity", title: "Recent Activity" },
];

const inPeriod = (l, since) => !since || new Date(l.created_at) >= since;

// Supabase returns at most 1000 rows per request, so read logs in pages
async function fetchAllLogs() {
  const rows = [];
  const size = 1000;
  for (let from = 0; ; from += size) {
    const { data, error } = await supabase
      .from("logs")
      .select("*")
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(from, from + size - 1);
    if (error) return { error };
    rows.push(...data);
    if (data.length < size) break;
  }
  return { data: rows };
}

const css = `
:root{--bg:#09090b;--glass:rgba(255,255,255,.045);--glass2:rgba(255,255,255,.08);--line:rgba(255,255,255,.09);--ink:#f4f1ea;--muted:#8f8c95;--gold:#f5a524;--gold2:#ffd27a;--good:#52d6a0;--bad:#ff7a7a;color-scheme:dark}
*{box-sizing:border-box}
body{margin:0;color:var(--ink);font-family:"Segoe UI",system-ui,-apple-system,sans-serif;background:var(--bg) radial-gradient(900px 420px at 85% -10%,rgba(245,165,36,.16),transparent 60%) no-repeat;min-height:100vh}
.wrap{max-width:820px;margin:0 auto;padding:20px 16px 56px}
h1,h2,h3{margin:0;font-weight:600;letter-spacing:-.01em}
h1{font-size:clamp(22px,5vw,32px)}h2{font-size:18px}
.sub{color:var(--muted);font-size:13px}
.top{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:22px}
.left{display:flex;align-items:center;gap:14px;min-width:0}
.logo{width:42px;height:42px;border-radius:12px;background:linear-gradient(135deg,var(--gold2),var(--gold) 55%,#a35f00);display:grid;place-items:center;color:#1b1204;font-weight:800;font-size:20px;box-shadow:0 0 24px rgba(245,165,36,.4);flex:none}
.brand{display:flex;align-items:center;gap:14px}
.icon{width:44px;height:44px;border-radius:14px;background:var(--glass);border:1px solid var(--line);display:grid;place-items:center;flex:none}
.user{display:flex;align-items:center;gap:10px;background:var(--glass);border:1px solid var(--line);border-radius:999px;padding:5px 6px 5px 14px}
.av{width:30px;height:30px;border-radius:50%;background:var(--glass2);display:grid;place-items:center;font-weight:700;color:var(--gold2)}
button,select,input{font:inherit;color:inherit}
button{cursor:pointer}
.btn{background:linear-gradient(180deg,#ffd27a,#f5a524);color:#1b1204;border:0;border-radius:999px;padding:10px 18px;font-weight:700}
.btn.ghost{background:var(--glass);color:var(--ink);border:1px solid var(--line);font-weight:500}
.btn.danger{background:rgba(255,122,122,.14);color:var(--bad);border:1px solid rgba(255,122,122,.4);font-weight:600}
.btn:disabled{opacity:.6}
button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid var(--gold);outline-offset:2px}
input,select{width:100%;padding:12px 14px;border:1px solid var(--line);border-radius:14px;background:rgba(0,0,0,.35);margin-bottom:10px}
select option{background:#131210}
.err{color:var(--bad);margin:8px 0}
.panel{background:linear-gradient(160deg,var(--glass2),var(--glass));border:1px solid var(--line);border-radius:24px;padding:20px;margin-bottom:16px;backdrop-filter:blur(10px)}
.homehead{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:16px}
.stats2{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:14px}
.card{position:relative;overflow:hidden;min-height:150px;border-radius:24px;border:1px solid var(--line);padding:18px;display:flex;flex-direction:column;justify-content:space-between;background:linear-gradient(160deg,var(--glass2),rgba(255,255,255,.02))}
.card.glow{background:radial-gradient(circle at 78% 8%,rgba(255,200,90,.75),rgba(245,165,36,.18) 38%,transparent 62%),linear-gradient(160deg,#17140f,#0d0c0a)}
.card .big{font-size:clamp(34px,7vw,46px);font-weight:600;line-height:1}
.pill{display:inline-block;background:rgba(0,0,0,.45);border:1px solid var(--line);border-radius:999px;padding:4px 12px;font-size:13px}
.chart{display:flex;align-items:flex-end;gap:10px;height:120px;position:relative}
.chart .avg{position:absolute;left:0;right:0;border-top:1px dashed rgba(255,255,255,.35)}
.col{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:4px}
.col .bar{width:100%;max-width:40px;border-radius:12px 12px 6px 6px;background:linear-gradient(180deg,rgba(255,255,255,.35),rgba(255,255,255,.08))}
.col .bar.peak{background:linear-gradient(180deg,var(--gold2),var(--gold))}
.col .val{font-size:11px;color:var(--ink)}
.col .day{font-size:11px;color:var(--muted)}
.tasks{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px}
.task{display:flex;align-items:center;gap:10px;text-align:left;background:rgba(0,0,0,.35);border:1px solid var(--line);border-radius:999px;padding:10px 12px 10px 16px;transition:border-color .15s,transform .1s;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:manipulation}
.task:hover{border-color:var(--c)}
.task:active{transform:scale(.98)}
.task:disabled{opacity:.5}
.task.done{opacity:.55;cursor:default}
.task.done:hover{border-color:var(--line)}
.task.done:active{transform:none}
.task.done .txt{text-decoration:line-through;text-decoration-color:var(--gold)}
.task.done .badge{color:var(--gold2)}
.dot{width:10px;height:10px;border-radius:50%;background:var(--c);box-shadow:0 0 10px var(--c);flex:none}
.txt{flex:1;min-width:0}
.badge{font-weight:700;border-radius:999px;padding:4px 10px;background:var(--glass2)}
.pos{color:var(--good)}.neg{color:var(--bad)}
.tabs{display:flex;gap:8px;overflow-x:auto;padding-bottom:6px;margin-bottom:14px}
.tab{flex:none;padding:8px 16px;border-radius:999px;border:1px solid var(--line);background:var(--glass);color:var(--muted)}
.tab[aria-selected=true]{background:linear-gradient(180deg,#ffd27a,#f5a524);color:#1b1204;border-color:transparent;font-weight:700}
.board{list-style:none;margin:0;padding:0;display:grid;gap:10px}
.row{display:grid;grid-template-columns:44px 1fr auto;gap:12px;align-items:center;padding:12px 14px;border-radius:18px;background:rgba(0,0,0,.28);border:1px solid var(--line)}
.row.lead{border-color:rgba(245,165,36,.55);box-shadow:0 0 28px rgba(245,165,36,.16) inset}
.rank{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;font-weight:700;background:var(--glass2)}
.row.lead .rank{background:linear-gradient(135deg,var(--gold2),var(--gold));color:#1b1204}
.name{font-weight:600}
.pts{text-align:right}.pts b{font-size:22px}
.track{display:block;margin-top:6px;background:rgba(255,255,255,.06);border-radius:999px;height:8px;overflow:hidden}
.fill{display:block;height:100%;border-radius:999px;background:var(--c);box-shadow:0 0 12px var(--c)}
.feed{list-style:none;margin:0;padding:0;font-size:14px}
.feed li{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 0;border-top:1px solid var(--line)}
.feed li:first-child{border-top:0}
.scrim{position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:20}
.drawer{position:fixed;top:0;bottom:0;left:0;width:min(300px,84vw);z-index:21;background:#0e0d0b;border-right:1px solid var(--line);padding:20px 14px;display:flex;flex-direction:column;gap:6px;animation:slide .2s ease-out}
@keyframes slide{from{transform:translateX(-100%)}to{transform:none}}
.nav{display:block;width:100%;text-align:left;background:none;border:0;border-radius:14px;padding:14px 16px;font-size:16px;color:var(--muted)}
.nav.on{background:var(--glass2);color:var(--ink);box-shadow:inset 3px 0 0 var(--gold)}
.overlay{position:fixed;inset:0;background:rgba(0,0,0,.65);display:grid;place-items:center;padding:16px;z-index:30}
.modal{width:min(420px,100%);background:#131210;border:1px solid var(--line);border-radius:24px;padding:22px}
.modal label{display:block;font-size:13px;color:var(--muted);margin:0 0 6px}
.mrow{display:grid;grid-template-columns:1fr 110px;gap:10px}
.actions{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap;margin-top:8px}
.toast{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);background:var(--ink);color:#111;padding:10px 18px;border-radius:999px;font-weight:600;z-index:40;max-width:90vw;text-align:center}
@media(prefers-reduced-motion:reduce){.drawer{animation:none}.task{transition:none}}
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
        <h2 style={{ marginBottom: 12 }}>What should we call you?</h2>
        <input placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
        {error && <div className="err">{error}</div>}
        <button className="btn" onClick={save}>Save name</button>
      </div>
    </div>
  );
}

function Tabs({ items, value, onChange, label }) {
  return (
    <div className="tabs" role="tablist" aria-label={label}>
      {items.map((i) => (
        <button key={i.key} role="tab" aria-selected={value === i.key} className="tab" onClick={() => onChange(i.key)}>
          {i.label}
        </button>
      ))}
    </div>
  );
}

function RankList({ rows, me, color }) {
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

// Tap to log, press and hold (or right-click, or F2) to edit
function TaskPill({ t, busy, done, onLog, onHold }) {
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

function TaskModal({ task, categories, onSave, onRemove, onClose }) {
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

function Dashboard({ session }) {
  const me = session.user.id;
  const [profiles, setProfiles] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [busyTask, setBusyTask] = useState(null);
  const [view, setView] = useState("home");
  const [menuOpen, setMenuOpen] = useState(false);
  const [modal, setModal] = useState(null); // null | {task?: task}
  const [period, setPeriod] = useState("day");
  const [catTab, setCatTab] = useState("Fitness");
  const [filter, setFilter] = useState("all");
  const [who, setWho] = useState("all");

  const load = useCallback(async () => {
    const [p, t, l] = await Promise.all([
      supabase.from("profiles").select("*"),
      supabase.from("tasks").select("*").order("category").order("name"),
      fetchAllLogs(),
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

  useEffect(() => {
    if (!menuOpen) return;
    const h = (e) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [menuOpen]);

  const taskById = useMemo(() => Object.fromEntries(tasks.map((t) => [t.id, t])), [tasks]);
  const visibleTasks = useMemo(
    () => tasks.filter((t) => t.active && (t.user_id === null || t.user_id === me)),
    [tasks, me]
  );
  const categories = useMemo(
    () => [...new Set([...CATEGORY_ORDER, ...tasks.map((t) => t.category)])],
    [tasks]
  );

  // My points per day for the last 7 days, plus logging streak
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
      const d = daysAgo(i);
      days.push({ label: d.toLocaleDateString("en", { weekday: "short" }), v: byDay[d.toDateString()] || 0 });
    }
    let streak = 0;
    const d = new Date();
    if (byDay[d.toDateString()] === undefined) d.setDate(d.getDate() - 1);
    while (byDay[d.toDateString()] !== undefined) {
      streak++;
      d.setDate(d.getDate() - 1);
    }
    return { days, streak };
  }, [logs, me]);

  function flash(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  }

  async function logTask(task) {
    setBusyTask(task.id);
    const { data, error } = await supabase
      .from("logs")
      .insert({ task_id: task.id, points: task.points })
      .select()
      .single();
    setBusyTask(null);
    if (error) return setError(error.message);
    setError("");
    setLogs((prev) => [data, ...prev]);
    flash(`Logged: ${task.name} (${task.points > 0 ? "+" : ""}${task.points})`);
    load();
  }

  function holdTask(t) {
    if (t.user_id !== me) return flash("Shared tasks can only be changed in Supabase.");
    setModal({ task: t });
  }

  async function saveTask(values) {
    const q = modal.task
      ? supabase.from("tasks").update(values).eq("id", modal.task.id)
      : supabase.from("tasks").insert({ ...values, user_id: me });
    const { error } = await q;
    if (error) return error.message;
    flash(modal.task ? "Task updated" : "Task added");
    setModal(null);
    load();
    return null;
  }

  async function removeTask() {
    // Archive instead of delete, so past logs keep their task name
    const { error } = await supabase.from("tasks").update({ active: false }).eq("id", modal.task.id);
    if (error) return error.message;
    flash("Task removed");
    setModal(null);
    load();
    return null;
  }

  if (error && !profiles) return <div className="wrap"><p className="err">{error}</p></div>;
  if (!profiles) return <div className="wrap"><p className="sub">Loading…</p></div>;
  if (!profiles.some((p) => p.id === me)) return <NameSetup userId={me} onDone={load} />;

  const nameOf = (id) => profiles.find((p) => p.id === id)?.name || "Someone";
  const myName = nameOf(me);

  // Total points per person, optionally limited to a start time and a category
  const ranking = (since, category) => {
    const rows = profiles.map((p) => ({ ...p, pts: 0 }));
    const byId = Object.fromEntries(rows.map((r) => [r.id, r]));
    logs.forEach((l) => {
      const r = byId[l.user_id];
      if (!r || !inPeriod(l, since)) return;
      if (category && taskById[l.task_id]?.category !== category) return;
      r.pts += l.points;
    });
    return rows.sort((a, b) => b.pts - a.pts);
  };

  const todayPts = logs
    .filter((l) => l.user_id === me && inPeriod(l, startOfToday()))
    .reduce((s, l) => s + l.points, 0);

  const doneToday = new Set(
    logs.filter((l) => l.user_id === me && inPeriod(l, startOfToday())).map((l) => l.task_id)
  );

  const weekRows = ranking(weekStart());
  const myWeek = weekRows.find((r) => r.id === me)?.pts ?? 0;
  const myRank = weekRows.findIndex((r) => r.pts === myWeek) + 1;
  const maxDay = Math.max(1, ...stats.days.map((d) => d.v));
  const peakIdx = stats.days.reduce((best, d, i, a) => (d.v > a[best].v ? i : best), 0);
  const avg = stats.days.reduce((s, d) => s + Math.max(d.v, 0), 0) / 7;

  const current = VIEWS.find((v) => v.key === view);
  const go = (key) => { setView(key); setMenuOpen(false); };

  const activitySince = FILTERS.find((f) => f.key === filter).since();
  const activity = logs.filter((l) => inPeriod(l, activitySince) && (who === "all" || l.user_id === who));
  const activityTotal = activity.reduce((s, l) => s + l.points, 0);

  return (
    <div className="wrap">
      <header className="top">
        <div className="left">
          <button className="icon" aria-label="Open menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
          <div style={{ minWidth: 0 }}>
            <h1>{current.title}</h1>
            {view === "home" && (
              <div className="sub">{todayPts > 0 ? `Keep it going! ${todayPts} points today.` : "Nothing logged yet today."}</div>
            )}
          </div>
        </div>
        <div className="user">
          <span>{myName}</span>
          <span className="av">{myName[0]?.toUpperCase()}</span>
        </div>
      </header>
      {error && <div className="err">{error}</div>}

      {view === "home" && (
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
                <span className="pill" style={{ marginTop: 8 }}>Rank {myRank} of {weekRows.length}</span>
              </div>
              <div className="sub">{stats.streak} day streak</div>
            </div>
          </div>
          <div className="card" style={{ marginBottom: 16, minHeight: 0, gap: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
              <h3>Last 7 days</h3>
              {stats.days[peakIdx].v > 0 && <span className="pill">Peak: {stats.days[peakIdx].label}</span>}
            </div>
            <div className="chart">
              <div className="avg" style={{ bottom: `${22 + (avg / maxDay) * 74}px` }} />
              {stats.days.map((d, i) => (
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
        </>
      )}

      {view === "home" && (
        <section className="panel">
          <div className="homehead">
            <div>
              <h2>Your tasks</h2>
              <div className="sub">Tap to log once a day. Press and hold to edit or remove.</div>
            </div>
            <button className="btn" onClick={() => setModal({})}>+ Add new task</button>
          </div>
          {visibleTasks.length === 0 && <p className="sub">No tasks yet. Use "Add new task" to create your first one.</p>}
          <div className="tasks">
            {visibleTasks.map((t) => (
              <TaskPill key={t.id} t={t} busy={busyTask === t.id} done={doneToday.has(t.id)} onLog={logTask} onHold={holdTask} />
            ))}
          </div>
        </section>
      )}

      {view === "leaderboard" && (
        <section className="panel">
          <Tabs items={PERIODS} value={period} onChange={setPeriod} label="Leaderboard period" />
          <RankList rows={ranking(PERIODS.find((p) => p.key === period).since())} me={me} />
        </section>
      )}

      {view === "categories" && (
        <section className="panel">
          <Tabs items={categories.map((c) => ({ key: c, label: c }))} value={catTab} onChange={setCatTab} label="Category" />
          <RankList rows={ranking(null, catTab)} me={me} color={colorFor(catTab)} />
          <p className="sub" style={{ marginBottom: 0 }}>All-time points in {catTab}.</p>
        </section>
      )}

      {view === "activity" && (
        <section className="panel">
          <Tabs items={FILTERS} value={filter} onChange={setFilter} label="Activity filter" />
          <Tabs
            items={[{ key: "all", label: "Everyone" }, ...profiles.map((p) => ({ key: p.id, label: p.id === me ? `${p.name} (you)` : p.name }))]}
            value={who}
            onChange={setWho}
            label="Person"
          />
          <p className="sub" style={{ marginTop: 0 }}>{activity.length} entries, {activityTotal} points</p>
          <ul className="feed">
            {activity.slice(0, 100).map((l) => (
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
            {activity.length === 0 && <li className="sub">Nothing logged in this period.</li>}
          </ul>
          {activity.length > 100 && <p className="sub">Showing the latest 100 of {activity.length}.</p>}
        </section>
      )}

      {menuOpen && (
        <>
          <div className="scrim" onClick={() => setMenuOpen(false)} />
          <nav className="drawer" aria-label="Main menu">
            <div className="brand" style={{ padding: "4px 8px 18px" }}>
              <div className="logo">B</div>
              <b>Brothers Dashboard</b>
            </div>
            {VIEWS.map((v) => (
              <button key={v.key} className={`nav ${view === v.key ? "on" : ""}`} aria-current={view === v.key ? "page" : undefined} onClick={() => go(v.key)}>
                {v.label}
              </button>
            ))}
            <div style={{ marginTop: "auto", padding: "0 6px" }}>
              <button className="btn ghost" style={{ width: "100%" }} onClick={() => supabase.auth.signOut()}>Sign out</button>
            </div>
          </nav>
        </>
      )}

      {modal && (
        <TaskModal
          task={modal.task}
          categories={categories}
          onSave={saveTask}
          onRemove={removeTask}
          onClose={() => setModal(null)}
        />
      )}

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