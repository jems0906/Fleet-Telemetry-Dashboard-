import { Alert, Vehicle } from '../App';

interface AlertsListProps {
  alerts: Alert[];
  vehicles: Vehicle[];
  onAcknowledge: (alertId: number) => void;
}

function AlertsList({ alerts, vehicles, onAcknowledge }: AlertsListProps) {
  const getVehicleName = (vehicleId: string) => {
    const vehicle = vehicles.find(v => v.id === vehicleId);
    return vehicle ? vehicle.name : vehicleId;
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString();
  };

  if (alerts.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">✅</div>
        <p>No active alerts</p>
        <p style={{ fontSize: '0.875rem', marginTop: '0.5rem' }}>
          All systems operating normally
        </p>
      </div>
    );
  }

  return (
    <div className="alerts-list">
      {alerts.map(alert => (
        <div key={alert.id} className={`alert-item ${alert.severity}`}>
          <div className="alert-content">
            <div className="alert-header">
              <span className={`alert-badge ${alert.severity}`}>
                {alert.severity}
              </span>
              <span style={{ fontWeight: 600 }}>
                {getVehicleName(alert.vehicle_id)}
              </span>
            </div>
            <div className="alert-message">{alert.message}</div>
            <div className="alert-meta">
              {formatTime(alert.created_at)} • {alert.alert_type.replace(/_/g, ' ')}
            </div>
          </div>
          <div className="alert-actions">
            {alert.id && (
              <button
                className="btn btn-secondary"
                onClick={() => onAcknowledge(alert.id!)}
              >
                Acknowledge
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export default AlertsList;
