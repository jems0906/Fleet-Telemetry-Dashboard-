import { Vehicle, Telemetry } from '../App';

interface VehicleCardProps {
  vehicle: Vehicle;
  telemetry?: Telemetry;
  selected: boolean;
  onClick: () => void;
}

function VehicleCard({ vehicle, telemetry, selected, onClick }: VehicleCardProps) {
  const getMetricClass = (type: string, value?: number) => {
    if (!value) return '';
    
    switch (type) {
      case 'battery':
        if (value < 10) return 'danger';
        if (value < 20) return 'warning';
        return 'good';
      case 'temperature':
        if (value > 80) return 'danger';
        if (value > 70) return 'warning';
        return 'good';
      case 'speed':
        if (value > 120) return 'danger';
        if (value > 100) return 'warning';
        return 'good';
      default:
        return '';
    }
  };

  return (
    <div 
      className={`vehicle-item ${selected ? 'selected' : ''}`}
      onClick={onClick}
    >
      <div className="vehicle-header">
        <div>
          <div className="vehicle-name">{vehicle.name}</div>
          <div style={{ fontSize: '0.875rem', color: '#94a3b8' }}>{vehicle.model}</div>
        </div>
        <div className="vehicle-id">{vehicle.id}</div>
      </div>
      
      {telemetry && (
        <div className="vehicle-metrics">
          <div className="metric">
            <span className="metric-label">Speed:</span>
            <span className={`metric-value ${getMetricClass('speed', telemetry.speed)}`}>
              {telemetry.speed.toFixed(1)} km/h
            </span>
          </div>
          <div className="metric">
            <span className="metric-label">Battery:</span>
            <span className={`metric-value ${getMetricClass('battery', telemetry.battery)}`}>
              {telemetry.battery.toFixed(1)}%
            </span>
          </div>
          <div className="metric">
            <span className="metric-label">Temp:</span>
            <span className={`metric-value ${getMetricClass('temperature', telemetry.temperature)}`}>
              {telemetry.temperature.toFixed(1)}°C
            </span>
          </div>
          <div className="metric">
            <span className="metric-label">Location:</span>
            <span className="metric-value" style={{ fontSize: '0.75rem' }}>
              {telemetry.latitude.toFixed(4)}, {telemetry.longitude.toFixed(4)}
            </span>
          </div>
        </div>
      )}
      
      {!telemetry && (
        <div style={{ fontSize: '0.875rem', color: '#64748b', textAlign: 'center', padding: '1rem' }}>
          No telemetry data yet
        </div>
      )}
    </div>
  );
}

export default VehicleCard;
