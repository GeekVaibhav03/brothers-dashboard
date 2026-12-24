import { useState } from "react";
import useDashboardData from "../hooks/useDashboardData";
import { signOut } from "../services/api";
import { VIEWS } from "../lib/constants";
import { startOfToday, weekStart } from "../lib/dates";
import { doneTodaySet, lastSevenDays, pointsSince, ranking } from "../lib/stats";
import SideMenu from "../components/SideMenu";
import TaskModal from "../components/TaskModal";
import NameSetupPage from "../pages/NameSetupPage";
import HomePage from "../pages/HomePage";
import LeaderboardPage from "../pages/LeaderboardPage";
import CategoriesPage from "../pages/CategoriesPage";
import ActivityPage from "../pages/ActivityPage";

export default function DashboardLayout({ session }) {
  const me = session.user.id;
  const data = useDashboardData(me);
  const [view, setView] = useState("home");
  const [menuOpen, setMenuOpen] = useState(false);
  const [modal, setModal] = useState(null); // null | { task? }
  const [busyTask, setBusyTask] = useState(null);
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");

  const { profiles, logs, taskById, categories } = data;

  function flash(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  }

  async function handleLog(task) {
    setBusyTask(task.id);
    const err = await data.logTask(task);
    setBusyTask(null);
    if (err) return setError(err);
    setError("");
    flash(`Logged: ${task.name} (${task.points > 0 ? "+" : ""}${task.points})`);
  }

  function handleHold(task) {
    if (task.user_id !== me) return flash("Shared tasks can only be changed in Supabase.");
    setModal({ task });
  }

  async function handleSave(values) {
    const err = await data.saveTask(values, modal.task);
    if (err) return err;
    flash(modal.task ? "Task updated" : "Task added");
    setModal(null);
    return null;
  }

  async function handleRemove() {
    const err = await data.removeTask(modal.task);
    if (err) return err;
    flash("Task removed");
    setModal(null);
    return null;
  }

  if (data.loadError && !profiles) return <div className="wrap"><p className="err">{data.loadError}</p></div>;
  if (!profiles) return <div className="wrap"><p className="sub">Loading…</p></div>;
  if (!profiles.some((p) => p.id === me)) return <NameSetupPage userId={me} onDone={data.reload} />;

  const myName = profiles.find((p) => p.id === me)?.name || "";
  const todayPts = pointsSince(logs, me, startOfToday());
  const weekRows = ranking(profiles, logs, taskById, weekStart());
  const myWeek = weekRows.find((r) => r.id === me)?.pts ?? 0;
  const myRank = weekRows.findIndex((r) => r.pts === myWeek) + 1;
  const { days, streak } = lastSevenDays(logs, me);
  const current = VIEWS.find((v) => v.key === view);
  const shared = { profiles, logs, taskById, me };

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
        <HomePage
          todayPts={todayPts}
          myWeek={myWeek}
          myRank={myRank}
          rankTotal={weekRows.length}
          days={days}
          streak={streak}
          tasks={data.visibleTasks}
          doneToday={doneTodaySet(logs, me)}
          busyTask={busyTask}
          onLog={handleLog}
          onHold={handleHold}
          onAdd={() => setModal({})}
        />
      )}
      {view === "leaderboard" && <LeaderboardPage {...shared} />}
      {view === "categories" && <CategoriesPage {...shared} categories={categories} />}
      {view === "activity" && <ActivityPage {...shared} />}

      <SideMenu
        open={menuOpen}
        view={view}
        onSelect={(key) => { setView(key); setMenuOpen(false); }}
        onClose={() => setMenuOpen(false)}
        onSignOut={signOut}
      />

      {modal && (
        <TaskModal
          task={modal.task}
          categories={categories}
          onSave={handleSave}
          onRemove={handleRemove}
          onClose={() => setModal(null)}
        />
      )}

      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}
