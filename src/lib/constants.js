import { daysAgo, startOfToday, weekStart } from "./dates";

export const CATEGORY_COLORS = {
  Fitness: "#4fd1b5",
  Habits: "#f5a524",
  Skill: "#ff7ab6",
  Study: "#7aa2ff",
};
export const CATEGORY_ORDER = Object.keys(CATEGORY_COLORS);
export const colorFor = (c) => CATEGORY_COLORS[c] || "#9a98a0";

export const PERIODS = [
  { key: "day", label: "Daily", since: startOfToday },
  { key: "week", label: "Weekly", since: weekStart },
  { key: "30d", label: "Past 30 days", since: () => daysAgo(30) },
  { key: "all", label: "All time", since: () => null },
];

export const VIEWS = [
  { key: "home", label: "Home", title: "Stay on track today" },
  { key: "leaderboard", label: "Leaderboard", title: "Leaderboard" },
  { key: "categories", label: "Points by Category", title: "Points by Category" },
  { key: "activity", label: "Recent Activity", title: "Recent Activity" },
];
