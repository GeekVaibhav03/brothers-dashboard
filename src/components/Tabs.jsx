export default function Tabs({ items, value, onChange, label }) {
  return (
    <div className="tabs" role="tablist" aria-label={label}>
      {items.map((i) => (
        <button key={i.key} role="tab" aria-selected={value === i.key} className="tab" onClick={() => onChange(i.key)}>
          {i.label}
        </button>
      ))}
    </div>
  );
}
