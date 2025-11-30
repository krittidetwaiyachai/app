type Item = { label: string; value: number } | { name: string; value: number };

export const SimpleBarChart = ({ 
  data, 
  barColor 
}: { 
  data: Item[]; 
  barColor?: string;
}) => {
  const maxValue = Math.max(...data.map(d => d.value), 1);
  const defaultColor = 'linear-gradient(135deg, #1A73E8, #36D1F9)';
  
  return (
    <div className="space-y-2">
      {data.map((d, index) => {
        const label = 'label' in d ? d.label : d.name;
        const percentage = (d.value / maxValue) * 100;
        
        return (
          <div key={index}>
            <div className="text-xs mb-1 flex justify-between" style={{ color: 'rgba(10, 35, 66, 0.7)' }}>
              <span>{label}</span>
              <span className="font-semibold" style={{ color: '#0A2342' }}>{d.value} เรื่อง</span>
            </div>
            <div className="h-3 rounded-full overflow-hidden" style={{ background: 'rgba(10, 35, 66, 0.1)' }}>
              <div
                className="h-3 rounded-full transition-all"
                style={{ 
                  width: `${percentage}%`, 
                  background: barColor || defaultColor 
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};
