import { useEffect, useState } from 'react';
import io, { Socket } from 'socket.io-client';
import Dashboard from './components/Dashboard';

const SOCKET_URL = 'http://localhost:4000';

export interface Vehicle {
  id: string;
  name: string;
  model: string;
  status: 'active' | 'inactive' | 'maintenance';
  created_at: string;
}

export interface Telemetry {
  id?: number;
  vehicle_id: string;
  speed: number;
  battery: number;
  latitude: number;
  longitude: number;
  temperature: number;
  timestamp: string;
}

export interface Alert {
  id?: number;
  vehicle_id: string;
  alert_type: 'high_temperature' | 'low_battery' | 'overspeed' | 'critical_battery';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  value: number;
  acknowledged: boolean;
  created_at: string;
}

function App() {
  const [, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [telemetry, setTelemetry] = useState<Map<string, Telemetry>>(new Map());
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [telemetryError, setTelemetryError] = useState<string | null>(null);

  useEffect(() => {
    // Initialize socket connection
    const newSocket = io(SOCKET_URL);
    newSocket.on('connect', () => {
      setConnected(true);
    });
    newSocket.on('disconnect', () => {
      setConnected(false);
    });

    // Listen for initial data
    newSocket.on('vehicles', (data: Vehicle[]) => {
      setVehicles(data);
    });

    newSocket.on('telemetry', (data: Telemetry[]) => {
      const telemetryMap = new Map<string, Telemetry>();
      data.forEach(t => telemetryMap.set(t.vehicle_id, t));
      setTelemetry(telemetryMap);
    });

    newSocket.on('alerts', (data: Alert[]) => {
      setAlerts(data);
    });

    // Listen for real-time updates
    newSocket.on('vehicle-registered', (vehicle: Vehicle) => {
      setVehicles(prev => [vehicle, ...prev]);
    });

    newSocket.on('telemetry-update', (data: Telemetry) => {
      setTelemetry(prev => {
        const updated = new Map(prev);
        updated.set(data.vehicle_id, data);
        return updated;
      });
      setTelemetryError(null); // clear error on success
    });

    newSocket.on('alert', (alert: Alert) => {
      setAlerts(prev => [alert, ...prev]);
    });

    newSocket.on('alert-acknowledged', (alertId: number) => {
      setAlerts(prev => prev.filter(a => a.id !== alertId));
    });

    newSocket.on('telemetry-error', (errorMsg: string) => {
      setTelemetryError(errorMsg);
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, []);

  const acknowledgeAlert = async (alertId: number) => {
    try {
      await fetch(`http://localhost:4000/api/alerts/${alertId}/acknowledge`, {
        method: 'POST'
      });
    } catch (error) {
      console.error('Failed to acknowledge alert:', error);
    }
  };

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <h1>🚗 Fleet Telemetry Dashboard</h1>
          <div className="status-indicator">
            <div className="status-dot" style={{ background: connected ? '#10b981' : '#ef4444' }}></div>
            <span>{connected ? 'Connected' : 'Disconnected'}</span>
          </div>
        </div>
      </header>
      
      {telemetryError && (
        <div className="error-banner">
          Failed to update telemetry: {telemetryError}
        </div>
      )}

      <Dashboard
        vehicles={vehicles}
        telemetry={telemetry}
        alerts={alerts}
        onAcknowledgeAlert={acknowledgeAlert}
      />
    </div>
  );
}

export default App;
