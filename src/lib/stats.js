import { daysAgo, inPeriod, startOfToday } from "./dates";

// Total points per person, optionally limited to a start time and a category
export function ranking(profiles, logs, taskById, since = null, category = null) {
  const rows = profiles.map((p) => ({ ...p, pts: 0 }));
  const byId = Object.fromEntries(rows.map((r) => [r.id, r]));
  logs.forEach((l) => {
    const r = byId[l.user_id];
    if (!r || !inPeriod(l, since)) return;
    if (category && taskById[l.task_id]?.category !== category) return;
    r.pts += l.points;
  });
  return rows.sort((a, b) => b.pts - a.pts);
}

export const pointsSince = (logs, userId, since) =>
  logs.filter((l) => l.user_id === userId && inPeriod(l, since)).reduce((s, l) => s + l.points, 0);

// Task ids this person has already logged today
export const doneTodaySet = (logs, userId) =>
  new Set(logs.filter((l) => l.user_id === userId && inPeriod(l, startOfToday())).map((l) => l.task_id));

// This person's points for each of the last 7 days, plus their logging streak
export function lastSevenDays(logs, userId) {
  const byDay = {};
  logs
    .filter((l) => l.user_id === userId)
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
}
