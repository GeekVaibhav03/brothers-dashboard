import { useState } from "react";
import { createProfile } from "../services/api";

export default function NameSetupPage({ userId, onDone }) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  async function save() {
    if (!name.trim()) return setError("Enter the name you want on the leaderboard.");
    const { error } = await createProfile(userId, name.trim());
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
