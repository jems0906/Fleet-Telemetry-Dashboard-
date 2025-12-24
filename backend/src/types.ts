// Type definitions for the telemetry system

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
  speed: number;           // km/h
  battery: number;         // percentage 0-100
  latitude: number;
  longitude: number;
  temperature: number;     // celsius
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

export interface AlertRule {
  type: Alert['alert_type'];
  condition: (telemetry: Telemetry) => boolean;
  severity: Alert['severity'];
  getMessage: (value: number) => string;
  getValue: (telemetry: Telemetry) => number;
}
