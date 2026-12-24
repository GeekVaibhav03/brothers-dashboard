import { useCallback, useEffect, useMemo, useState } from "react";
import * as api from "../services/api";
import { CATEGORY_ORDER } from "../lib/constants";

// Loads profiles, tasks and logs, and exposes the actions that change them.
// Actions return an error message string, or null on success.
export default function useDashboardData(me) {
  const [profiles, setProfiles] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loadError, setLoadError] = useState("");

  const reload = useCallback(async () => {
    const res = await api.fetchAll();
    if (res.error) return setLoadError(res.error.message);
    setProfiles(res.profiles);
    setTasks(res.tasks);
    setLogs(res.logs);
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const taskById = useMemo(() => Object.fromEntries(tasks.map((t) => [t.id, t])), [tasks]);

  // Shared tasks (user_id is null) plus my own active personal tasks
  const visibleTasks = useMemo(
    () => tasks.filter((t) => t.active && (t.user_id === null || t.user_id === me)),
    [tasks, me]
  );

  const categories = useMemo(
    () => [...new Set([...CATEGORY_ORDER, ...tasks.map((t) => t.category)])],
    [tasks]
  );

  async function logTask(task) {
    const { data, error } = await api.insertLog(task);
    if (error) return error.message;
    setLogs((prev) => [data, ...prev]); // show it immediately, so a quick second tap can't double-log
    return null;
  }

  async function saveTask(values, task) {
    const { error } = task ? await api.updateTask(task.id, values) : await api.insertTask(values, me);
    if (error) return error.message;
    await reload();
    return null;
  }

  async function removeTask(task) {
    const { error } = await api.archiveTask(task.id);
    if (error) return error.message;
    await reload();
    return null;
  }

  return { profiles, logs, taskById, visibleTasks, categories, loadError, reload, logTask, saveTask, removeTask };
}
