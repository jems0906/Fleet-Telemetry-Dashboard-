import { Telemetry, Alert, AlertRule } from './types';

// Define alerting rules
export const alertRules: AlertRule[] = [
  {
    type: 'critical_battery',
    condition: (t: Telemetry) => t.battery < 10,
    severity: 'critical',
    getMessage: (value: number) => `Critical battery level: ${value.toFixed(1)}%`,
    getValue: (t: Telemetry) => t.battery
  },
  {
    type: 'low_battery',
    condition: (t: Telemetry) => t.battery < 20 && t.battery >= 10,
    severity: 'high',
    getMessage: (value: number) => `Low battery warning: ${value.toFixed(1)}%`,
    getValue: (t: Telemetry) => t.battery
  },
  {
    type: 'high_temperature',
    condition: (t: Telemetry) => t.temperature > 80,
    severity: 'high',
    getMessage: (value: number) => `High temperature detected: ${value.toFixed(1)}°C`,
    getValue: (t: Telemetry) => t.temperature
  },
  {
    type: 'overspeed',
    condition: (t: Telemetry) => t.speed > 120,
    severity: 'medium',
    getMessage: (value: number) => `Speed limit exceeded: ${value.toFixed(1)} km/h`,
    getValue: (t: Telemetry) => t.speed
  }
];

export function checkAlerts(telemetry: Telemetry): Alert[] {
  const alerts: Alert[] = [];

  for (const rule of alertRules) {
    if (rule.condition(telemetry)) {
      const value = rule.getValue(telemetry);
      alerts.push({
        vehicle_id: telemetry.vehicle_id,
        alert_type: rule.type,
        severity: rule.severity,
        message: rule.getMessage(value),
        value,
        acknowledged: false,
        created_at: new Date().toISOString()
      });
    }
  }

  return alerts;
}
