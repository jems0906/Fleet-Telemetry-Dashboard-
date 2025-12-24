import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Telemetry } from '../App';

interface TelemetryChartProps {
  data: Telemetry[];
}

function TelemetryChart({ data }: TelemetryChartProps) {
  const chartData = data.map(t => ({
    time: new Date(t.timestamp).toLocaleTimeString(),
    speed: t.speed,
    battery: t.battery,
    temperature: t.temperature
  }));

  return (
    <div className="chart-container">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.1)" />
          <XAxis 
            dataKey="time" 
            stroke="#94a3b8"
            style={{ fontSize: '0.75rem' }}
          />
          <YAxis 
            stroke="#94a3b8"
            style={{ fontSize: '0.75rem' }}
          />
          <Tooltip
            contentStyle={{
              background: 'rgba(15, 23, 42, 0.95)',
              border: '1px solid rgba(148, 163, 184, 0.2)',
              borderRadius: '0.5rem',
              color: '#e2e8f0'
            }}
          />
          <Legend 
            wrapperStyle={{ color: '#cbd5e1' }}
          />
          <Line 
            type="monotone" 
            dataKey="speed" 
            stroke="#3b82f6" 
            strokeWidth={2}
            dot={false}
            name="Speed (km/h)"
          />
          <Line 
            type="monotone" 
            dataKey="battery" 
            stroke="#10b981" 
            strokeWidth={2}
            dot={false}
            name="Battery (%)"
          />
          <Line 
            type="monotone" 
            dataKey="temperature" 
            stroke="#f59e0b" 
            strokeWidth={2}
            dot={false}
            name="Temperature (°C)"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default TelemetryChart;
