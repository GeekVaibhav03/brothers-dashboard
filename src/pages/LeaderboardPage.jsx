import { useState } from "react";
import Tabs from "../components/Tabs";
import RankList from "../components/RankList";
import { PERIODS } from "../lib/constants";
import { ranking } from "../lib/stats";

export default function LeaderboardPage({ profiles, logs, taskById, me }) {
  const [period, setPeriod] = useState("day");
  const since = PERIODS.find((p) => p.key === period).since();

  return (
    <section className="panel">
      <Tabs items={PERIODS} value={period} onChange={setPeriod} label="Leaderboard period" />
      <RankList rows={ranking(profiles, logs, taskById, since)} me={me} />
    </section>
  );
}
