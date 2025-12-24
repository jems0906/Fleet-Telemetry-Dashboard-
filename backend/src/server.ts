import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import db from './database';
import { checkAlerts } from './alerting';
import { Telemetry, Vehicle } from './types';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json());

// WebSocket connection handling
io.on('connection', (socket) => {
  // Client connected
  
  // Send initial data
  socket.emit('vehicles', db.getAllVehicles());
  socket.emit('telemetry', db.getAllLatestTelemetry());
  socket.emit('alerts', db.getActiveAlerts());

  socket.on('disconnect', () => {
    // Client disconnected
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Vehicle endpoints
app.post('/api/vehicles/register', (req, res) => {
  try {
    const vehicle: Vehicle = req.body;
    db.registerVehicle(vehicle);
    
    // Broadcast to all connected clients
    io.emit('vehicle-registered', vehicle);
    io.emit('vehicles', db.getAllVehicles());
    
    res.json({ success: true, vehicle });
  } catch (error) {
    console.error('Error registering vehicle:', error);
    res.status(500).json({ success: false, error: 'Failed to register vehicle' });
  }
});

app.get('/api/vehicles', (req, res) => {
  try {
    const vehicles = db.getAllVehicles();
    res.json(vehicles);
  } catch (error) {
    console.error('Error fetching vehicles:', error);
    res.status(500).json({ error: 'Failed to fetch vehicles' });
  }
});

app.get('/api/vehicles/:id', (req, res) => {
  try {
    const vehicle = db.getVehicle(req.params.id);
    if (!vehicle) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }
    res.json(vehicle);
  } catch (error) {
    console.error('Error fetching vehicle:', error);
    res.status(500).json({ error: 'Failed to fetch vehicle' });
  }
});

app.get('/api/vehicles/:id/stats', (req, res) => {
  try {
    const stats = db.getVehicleStats(req.params.id);
    res.json(stats);
  } catch (error) {
    console.error('Error fetching vehicle stats:', error);
    res.status(500).json({ error: 'Failed to fetch vehicle stats' });
  }
});

// Telemetry endpoints
app.post('/api/telemetry', (req, res) => {
  try {
    const telemetry: Telemetry = {
      ...req.body,
      timestamp: new Date().toISOString()
    };

    // Store telemetry
    db.insertTelemetry(telemetry);

    // Check for alerts
    const alerts = checkAlerts(telemetry);
    if (alerts.length > 0) {
      alerts.forEach(alert => {
        const alertId = db.insertAlert(alert);
        io.emit('alert', { ...alert, id: alertId });
      });
    }

    // Broadcast telemetry update to all connected clients
    io.emit('telemetry-update', telemetry);

    res.json({ success: true, alerts: alerts.length });
  } catch (error) {
    console.error('Error storing telemetry:', error);
    res.status(500).json({ success: false, error: 'Failed to store telemetry' });
  }
});

app.get('/api/telemetry/latest', (req, res) => {
  try {
    const telemetry = db.getAllLatestTelemetry();
    res.json(telemetry);
  } catch (error) {
    console.error('Error fetching telemetry:', error);
    res.status(500).json({ error: 'Failed to fetch telemetry' });
  }
});

app.get('/api/telemetry/:vehicleId', (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 100;
    const history = db.getTelemetryHistory(req.params.vehicleId, limit);
    res.json(history);
  } catch (error) {
    console.error('Error fetching telemetry history:', error);
    res.status(500).json({ error: 'Failed to fetch telemetry history' });
  }
});

// Alert endpoints
app.get('/api/alerts', (req, res) => {
  try {
    const alerts = db.getActiveAlerts();
    res.json(alerts);
  } catch (error) {
    console.error('Error fetching alerts:', error);
    res.status(500).json({ error: 'Failed to fetch alerts' });
  }
});

app.get('/api/alerts/:vehicleId', (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 50;
    const alerts = db.getAlertsByVehicle(req.params.vehicleId, limit);
    res.json(alerts);
  } catch (error) {
    console.error('Error fetching vehicle alerts:', error);
    res.status(500).json({ error: 'Failed to fetch alerts' });
  }
});

app.post('/api/alerts/:id/acknowledge', (req, res) => {
  try {
    const alertId = parseInt(req.params.id);
    db.acknowledgeAlert(alertId);
    
    // Broadcast alert acknowledgment
    io.emit('alert-acknowledged', alertId);
    io.emit('alerts', db.getActiveAlerts());
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error acknowledging alert:', error);
    res.status(500).json({ success: false, error: 'Failed to acknowledge alert' });
  }
});

// Start server
httpServer.listen(PORT, () => {
  // Server startup logs
});

// Graceful shutdown
process.on('SIGINT', () => {
  // Shutting down gracefully
  db.close();
  httpServer.close(() => {
    // Server closed
    process.exit(0);
  });
});
