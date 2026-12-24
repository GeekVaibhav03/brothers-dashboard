import { useState } from "react";
import Tabs from "../components/Tabs";
import RankList from "../components/RankList";
import { colorFor } from "../lib/constants";
import { ranking } from "../lib/stats";

export default function CategoriesPage({ profiles, logs, taskById, categories, me }) {
  const [tab, setTab] = useState("Fitness");

  return (
    <section className="panel">
      <Tabs items={categories.map((c) => ({ key: c, label: c }))} value={tab} onChange={setTab} label="Category" />
      <RankList rows={ranking(profiles, logs, taskById, null, tab)} me={me} color={colorFor(tab)} />
      <p className="sub" style={{ marginBottom: 0 }}>All-time points in {tab}.</p>
    </section>
  );
}
