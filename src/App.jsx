import { useEffect, useState } from "react";
import { getSession, onAuthChange } from "./services/api";
import LoginPage from "./pages/LoginPage";
import DashboardLayout from "./layouts/DashboardLayout";

export default function App() {
  const [session, setSession] = useState(undefined); // undefined = still checking

  useEffect(() => {
    getSession().then(({ data }) => setSession(data.session));
    const { data } = onAuthChange(setSession);
    return () => data.subscription.unsubscribe();
  }, []);

  if (session === undefined) return <div className="wrap">Loading…</div>;
  return session ? <DashboardLayout session={session} /> : <LoginPage />;
}
