type Item = { name: string; value: number };

export const SimpleBarChart = ({ data, barColor }: { data: Item[]; barColor: string }) => (
  <div className="space-y-3">
    {data.map((d) => (
      <div key={d.name}>
        <div className="text-xs text-slate-600 mb-1 flex justify-between">
          <span>{d.name}</span>
          <span className="font-semibold">{d.value} เรื่อง</span>
        </div>
        <div className="h-3 bg-slate-200 rounded-full overflow-hidden">
          <div
            className="h-3 rounded-full transition-all"
            style={{ width: `${Math.min(d.value * 10, 100)}%`, background: barColor }}
          />
        </div>
      </div>
    ))}
  </div>
);
