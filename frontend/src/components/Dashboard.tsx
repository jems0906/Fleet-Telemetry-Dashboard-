import { useState, useEffect } from 'react';
import { Vehicle, Telemetry, Alert } from '../App';
import VehicleCard from './VehicleCard';
import AlertsList from './AlertsList';
import TelemetryChart from './TelemetryChart';

interface DashboardProps {
  vehicles: Vehicle[];
  telemetry: Map<string, Telemetry>;
  alerts: Alert[];
  onAcknowledgeAlert: (alertId: number) => void;
}

function Dashboard({ vehicles, telemetry, alerts, onAcknowledgeAlert }: DashboardProps) {
  const [selectedVehicle, setSelectedVehicle] = useState<string | null>(null);
  const [telemetryHistory, setTelemetryHistory] = useState<Telemetry[]>([]);

  useEffect(() => {
    if (selectedVehicle) {
      // Fetch telemetry history for selected vehicle
      fetch(`http://localhost:4000/api/telemetry/${selectedVehicle}?limit=50`)
        .then(res => res.json())
        .then(data => setTelemetryHistory(data.reverse()))
        .catch(err => console.error('Failed to fetch telemetry history:', err));
    }
  }, [selectedVehicle]);

  // Update history when new telemetry arrives
  useEffect(() => {
    if (selectedVehicle) {
      const latestTelemetry = telemetry.get(selectedVehicle);
      if (latestTelemetry) {
        setTelemetryHistory(prev => {
          const updated = [...prev, latestTelemetry];
          return updated.slice(-50); // Keep last 50 readings
        });
      }
    }
  }, [selectedVehicle, telemetry]);

  const activeAlerts = alerts.filter(a => !a.acknowledged);

  return (
    <div className="container">
      <div className="dashboard-grid">
        {/* Statistics Overview */}
        <div className="card">
          <h2>Fleet Overview</h2>
          <div className="stats-grid">
            <div className="stat-box">
              <div className="stat-label">Total Vehicles</div>
              <div className="stat-value">{vehicles.length}</div>
            </div>
            <div className="stat-box">
              <div className="stat-label">Active Alerts</div>
              <div className="stat-value" style={{ 
                background: activeAlerts.length > 0 ? 'linear-gradient(135deg, #ef4444 0%, #f59e0b 100%)' : undefined 
              }}>
                {activeAlerts.length}
              </div>
            </div>
            <div className="stat-box">
              <div className="stat-label">Avg Speed</div>
              <div className="stat-value">
                {vehicles.length > 0
                  ? Math.round(
                      Array.from(telemetry.values()).reduce((sum, t) => sum + t.speed, 0) / 
                      telemetry.size
                    )
                  : 0}
              </div>
            </div>
            <div className="stat-box">
              <div className="stat-label">Avg Battery</div>
              <div className="stat-value">
                {vehicles.length > 0
                  ? Math.round(
                      Array.from(telemetry.values()).reduce((sum, t) => sum + t.battery, 0) / 
                      telemetry.size
                    )
                  : 0}%
              </div>
            </div>
          </div>
        </div>

        {/* Vehicle List */}
        <div className="card" style={{ gridColumn: 'span 2' }}>
          <h2>Vehicles</h2>
          {vehicles.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🚗</div>
              <p>No vehicles registered yet</p>
              <p style={{ fontSize: '0.875rem', marginTop: '0.5rem' }}>
                Start the vehicle simulator to see data
              </p>
            </div>
          ) : (
            <div className="vehicle-list">
              {vehicles.map(vehicle => (
                <VehicleCard
                  key={vehicle.id}
                  vehicle={vehicle}
                  telemetry={telemetry.get(vehicle.id)}
                  selected={selectedVehicle === vehicle.id}
                  onClick={() => setSelectedVehicle(
                    selectedVehicle === vehicle.id ? null : vehicle.id
                  )}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Selected Vehicle Details */}
      {selectedVehicle && telemetryHistory.length > 0 && (
        <div className="card" style={{ marginBottom: '2rem' }}>
          <h2>
            {vehicles.find(v => v.id === selectedVehicle)?.name} - Live Telemetry
          </h2>
          <TelemetryChart data={telemetryHistory} />
        </div>
      )}

      {/* Alerts Section */}
      <div className="card alerts-section">
        <h2>Active Alerts ({activeAlerts.length})</h2>
        <AlertsList 
          alerts={activeAlerts} 
          vehicles={vehicles}
          onAcknowledge={onAcknowledgeAlert}
        />
      </div>
    </div>
  );
}

export default Dashboard;
