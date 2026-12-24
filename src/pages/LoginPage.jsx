import { useState } from "react";
import { signIn } from "../services/api";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function signIn() {
    setBusy(true);
    setError("");
    const { error } = await signIn(email, password);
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
