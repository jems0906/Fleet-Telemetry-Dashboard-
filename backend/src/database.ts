import Database from 'better-sqlite3';
import path from 'path';
import { Vehicle, Telemetry, Alert } from './types';

class DatabaseService {
  private db: Database.Database;

  constructor() {
    const dbPath = path.join(__dirname, '..', 'fleet-telemetry.db');
    this.db = new Database(dbPath);
    this.initializeTables();
  }

  private initializeTables() {
    // Create vehicles table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS vehicles (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        model TEXT NOT NULL,
        status TEXT DEFAULT 'active',
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create telemetry table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS telemetry (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        vehicle_id TEXT NOT NULL,
        speed REAL NOT NULL,
        battery REAL NOT NULL,
        latitude REAL NOT NULL,
        longitude REAL NOT NULL,
        temperature REAL NOT NULL,
        timestamp TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (vehicle_id) REFERENCES vehicles (id)
      )
    `);

    // Create alerts table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS alerts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        vehicle_id TEXT NOT NULL,
        alert_type TEXT NOT NULL,
        severity TEXT NOT NULL,
        message TEXT NOT NULL,
        value REAL NOT NULL,
        acknowledged INTEGER DEFAULT 0,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (vehicle_id) REFERENCES vehicles (id)
      )
    `);

    // Create indexes for better query performance
    this.db.exec(`
      CREATE INDEX IF NOT EXISTS idx_telemetry_vehicle_time 
      ON telemetry(vehicle_id, timestamp);
      
      CREATE INDEX IF NOT EXISTS idx_alerts_vehicle 
      ON alerts(vehicle_id, created_at);
    `);
  }

  // Vehicle operations
  registerVehicle(vehicle: Vehicle): void {
    const stmt = this.db.prepare(
      'INSERT OR REPLACE INTO vehicles (id, name, model, status) VALUES (?, ?, ?, ?)'
    );
    stmt.run(vehicle.id, vehicle.name, vehicle.model, vehicle.status);
  }

  getVehicle(id: string): Vehicle | undefined {
    const stmt = this.db.prepare('SELECT * FROM vehicles WHERE id = ?');
    return stmt.get(id) as Vehicle | undefined;
  }

  getAllVehicles(): Vehicle[] {
    const stmt = this.db.prepare('SELECT * FROM vehicles ORDER BY created_at DESC');
    return stmt.all() as Vehicle[];
  }

  updateVehicleStatus(id: string, status: Vehicle['status']): void {
    const stmt = this.db.prepare('UPDATE vehicles SET status = ? WHERE id = ?');
    stmt.run(status, id);
  }

  // Telemetry operations
  insertTelemetry(telemetry: Telemetry): void {
    const stmt = this.db.prepare(`
      INSERT INTO telemetry (vehicle_id, speed, battery, latitude, longitude, temperature, timestamp)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run(
      telemetry.vehicle_id,
      telemetry.speed,
      telemetry.battery,
      telemetry.latitude,
      telemetry.longitude,
      telemetry.temperature,
      telemetry.timestamp
    );
  }

  getLatestTelemetry(vehicleId: string): Telemetry | undefined {
    const stmt = this.db.prepare(`
      SELECT * FROM telemetry 
      WHERE vehicle_id = ? 
      ORDER BY timestamp DESC 
      LIMIT 1
    `);
    return stmt.get(vehicleId) as Telemetry | undefined;
  }

  getTelemetryHistory(vehicleId: string, limit: number = 100): Telemetry[] {
    const stmt = this.db.prepare(`
      SELECT * FROM telemetry 
      WHERE vehicle_id = ? 
      ORDER BY timestamp DESC 
      LIMIT ?
    `);
    return stmt.all(vehicleId, limit) as Telemetry[];
  }

  getAllLatestTelemetry(): Telemetry[] {
    // Get the most recent telemetry for each vehicle
    const stmt = this.db.prepare(`
      SELECT t1.* FROM telemetry t1
      INNER JOIN (
        SELECT vehicle_id, MAX(timestamp) as max_time
        FROM telemetry
        GROUP BY vehicle_id
      ) t2 ON t1.vehicle_id = t2.vehicle_id AND t1.timestamp = t2.max_time
    `);
    return stmt.all() as Telemetry[];
  }

  // Alert operations
  insertAlert(alert: Alert): number {
    const stmt = this.db.prepare(`
      INSERT INTO alerts (vehicle_id, alert_type, severity, message, value, acknowledged)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      alert.vehicle_id,
      alert.alert_type,
      alert.severity,
      alert.message,
      alert.value,
      alert.acknowledged ? 1 : 0
    );
    return result.lastInsertRowid as number;
  }

  getActiveAlerts(): Alert[] {
    const stmt = this.db.prepare(`
      SELECT * FROM alerts 
      WHERE acknowledged = 0 
      ORDER BY created_at DESC
    `);
    return stmt.all() as Alert[];
  }

  getAlertsByVehicle(vehicleId: string, limit: number = 50): Alert[] {
    const stmt = this.db.prepare(`
      SELECT * FROM alerts 
      WHERE vehicle_id = ? 
      ORDER BY created_at DESC 
      LIMIT ?
    `);
    return stmt.all(vehicleId, limit) as Alert[];
  }

  acknowledgeAlert(id: number): void {
    const stmt = this.db.prepare('UPDATE alerts SET acknowledged = 1 WHERE id = ?');
    stmt.run(id);
  }

  // Statistics
  getVehicleStats(vehicleId: string) {
    const stmt = this.db.prepare(`
      SELECT 
        COUNT(*) as total_readings,
        AVG(speed) as avg_speed,
        MAX(speed) as max_speed,
        AVG(battery) as avg_battery,
        MIN(battery) as min_battery,
        AVG(temperature) as avg_temperature,
        MAX(temperature) as max_temperature
      FROM telemetry
      WHERE vehicle_id = ?
      AND timestamp > datetime('now', '-1 hour')
    `);
    return stmt.get(vehicleId);
  }

  close() {
    this.db.close();
  }
}

export default new DatabaseService();
