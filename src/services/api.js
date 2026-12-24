import { supabase } from "../lib/supabase";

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

export async function fetchAll() {
  const [p, t, l] = await Promise.all([
    supabase.from("profiles").select("*"),
    supabase.from("tasks").select("*").order("category").order("name"),
    fetchAllLogs(),
  ]);
  const error = p.error || t.error || l.error;
  if (error) return { error };
  return { profiles: p.data, tasks: t.data, logs: l.data };
}

// Auth
export const signIn = (email, password) => supabase.auth.signInWithPassword({ email, password });
export const signOut = () => supabase.auth.signOut();
export const getSession = () => supabase.auth.getSession();
export const onAuthChange = (cb) => supabase.auth.onAuthStateChange((_event, session) => cb(session));

// Data
export const createProfile = (id, name) => supabase.from("profiles").insert({ id, name });
export const insertLog = (task) =>
  supabase.from("logs").insert({ task_id: task.id, points: task.points }).select().single();
export const insertTask = (values, userId) => supabase.from("tasks").insert({ ...values, user_id: userId });
export const updateTask = (id, values) => supabase.from("tasks").update(values).eq("id", id);
// Archive instead of delete, so past logs keep their task name
export const archiveTask = (id) => updateTask(id, { active: false });
