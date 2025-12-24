# 🚗 Fleet Telemetry Dashboard

A real-time fleet management system that ingests, stores, and visualizes vehicle telemetry data with live monitoring and alerting capabilities.

![Dashboard Preview](https://img.shields.io/badge/Status-Production%20Ready-success)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue)
![Node.js](https://img.shields.io/badge/Node.js-20+-green)
![React](https://img.shields.io/badge/React-18.2-blue)

## 🌟 Features

- **Real-time Telemetry Ingestion**: Receives and stores vehicle data (speed, battery, location, temperature)
- **WebSocket Live Updates**: Real-time dashboard updates using Socket.io
- **Intelligent Alerting**: Automated detection of anomalies with configurable rules
- **Interactive Visualizations**: Live charts and metrics with Recharts
- **Vehicle Simulator**: Realistic multi-vehicle simulation for testing
- **RESTful API**: Comprehensive API for vehicle and telemetry management
- **SQLite Database**: Efficient local storage with indexed queries

## 📊 System Architecture

```
┌─────────────────┐
│  Vehicle Fleet  │
│   (Simulator)   │
└────────┬────────┘
         │ HTTP POST
         ▼
┌─────────────────┐     ┌──────────────┐
│  Backend API    │────▶│   SQLite DB  │
│  (Express +     │     │  (Telemetry) │
│   Socket.io)    │     └──────────────┘
└────────┬────────┘
         │ WebSocket
         ▼
┌─────────────────┐
│  Dashboard UI   │
│  (React + TS)   │
└─────────────────┘
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- Git

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd "Fleet Telemetry Dashboard"
```

2. **Install dependencies for all components**

```bash
# Backend
cd backend
npm install

# Simulator
cd ../simulator
npm install

# Frontend
cd ../frontend
npm install
cd ..
```

### Running the Application

You need to run three separate components. Open three terminal windows:

**Terminal 1 - Backend Server:**
```bash
cd backend
npm run dev
```
The backend will start on `http://localhost:4000`

**Terminal 2 - Vehicle Simulator:**
```bash
cd simulator
npm run dev
```
The simulator will register 5 vehicles and start sending telemetry data

**Terminal 3 - Frontend Dashboard:**
```bash
cd frontend
npm run dev
```
The dashboard will be available at `http://localhost:3000`

### First Time Setup

1. Start the backend server first
2. Start the vehicle simulator to populate data
3. Open the frontend dashboard to see real-time updates

## 📁 Project Structure

```
Fleet Telemetry Dashboard/
├── backend/                 # Express.js + Socket.io server
│   ├── src/
│   │   ├── server.ts       # Main server entry point
│   │   ├── database.ts     # SQLite database service
│   │   ├── alerting.ts     # Alert rules engine
│   │   └── types.ts        # TypeScript interfaces
│   ├── package.json
│   └── tsconfig.json
│
├── simulator/              # Vehicle telemetry simulator
│   ├── src/
│   │   └── simulator.ts    # Multi-vehicle simulation
│   ├── package.json
│   └── tsconfig.json
│
└── frontend/               # React dashboard
    ├── src/
    │   ├── components/
    │   │   ├── Dashboard.tsx
    │   │   ├── VehicleCard.tsx
    │   │   ├── AlertsList.tsx
    │   │   └── TelemetryChart.tsx
    │   ├── App.tsx
    │   ├── main.tsx
    │   └── index.css
    ├── package.json
    └── vite.config.ts
```

## 🔌 API Documentation

### Vehicles

#### Register Vehicle
```http
POST /api/vehicles/register
Content-Type: application/json

{
  "id": "VEH-123",
  "name": "Vehicle 1",
  "model": "Tesla Model 3",
  "status": "active"
}
```

#### Get All Vehicles
```http
GET /api/vehicles
```

#### Get Vehicle by ID
```http
GET /api/vehicles/:id
```

#### Get Vehicle Statistics
```http
GET /api/vehicles/:id/stats
```

### Telemetry

#### Submit Telemetry Data
```http
POST /api/telemetry
Content-Type: application/json

{
  "vehicle_id": "VEH-123",
  "speed": 65.5,
  "battery": 78.2,
  "latitude": 40.7128,
  "longitude": -74.0060,
  "temperature": 42.3
}
```

#### Get Latest Telemetry
```http
GET /api/telemetry/latest
```

#### Get Vehicle Telemetry History
```http
GET /api/telemetry/:vehicleId?limit=100
```

### Alerts

#### Get Active Alerts
```http
GET /api/alerts
```

#### Get Vehicle Alerts
```http
GET /api/alerts/:vehicleId?limit=50
```

#### Acknowledge Alert
```http
POST /api/alerts/:id/acknowledge
```

## 🔔 Alert Rules

The system automatically generates alerts based on these conditions:

| Alert Type | Condition | Severity |
|------------|-----------|----------|
| Critical Battery | Battery < 10% | Critical |
| Low Battery | Battery < 20% | High |
| High Temperature | Temperature > 80°C | High |
| Overspeed | Speed > 120 km/h | Medium |

## 📡 WebSocket Events

### Client → Server
- `connection` - Client connects to server
- `disconnect` - Client disconnects

### Server → Client
- `vehicles` - Initial vehicle list
- `telemetry` - Initial telemetry data
- `alerts` - Initial active alerts
- `vehicle-registered` - New vehicle registered
- `telemetry-update` - New telemetry reading
- `alert` - New alert generated
- `alert-acknowledged` - Alert was acknowledged

## ⚙️ Configuration

### Backend (.env)
```env
PORT=4000
```

### Simulator (.env)
```env
API_URL=http://localhost:4000
NUM_VEHICLES=5
UPDATE_INTERVAL=2000
```

## 🛠️ Technology Stack

**Backend:**
- Express.js - REST API framework
- Socket.io - WebSocket server
- better-sqlite3 - Embedded database
- TypeScript - Type-safe development

**Frontend:**
- React 18 - UI library
- Recharts - Chart visualization
- Socket.io-client - WebSocket client
- Vite - Build tool

**Simulator:**
- Axios - HTTP client
- TypeScript - Type-safe simulation

## 📈 Database Schema

### Vehicles Table
```sql
CREATE TABLE vehicles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  model TEXT NOT NULL,
  status TEXT DEFAULT 'active',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
```

### Telemetry Table
```sql
CREATE TABLE telemetry (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vehicle_id TEXT NOT NULL,
  speed REAL NOT NULL,
  battery REAL NOT NULL,
  latitude REAL NOT NULL,
  longitude REAL NOT NULL,
  temperature REAL NOT NULL,
  timestamp TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles (id)
);
```

### Alerts Table
```sql
CREATE TABLE alerts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vehicle_id TEXT NOT NULL,
  alert_type TEXT NOT NULL,
  severity TEXT NOT NULL,
  message TEXT NOT NULL,
  value REAL NOT NULL,
  acknowledged INTEGER DEFAULT 0,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles (id)
);
```

## 🎯 Key Features Demonstrated

1. **REST API Design**: Clean, RESTful endpoints for all operations
2. **Real-time Communication**: WebSocket integration for live updates
3. **Data Modeling**: Well-structured database schema with relationships
4. **Business Logic**: Alert rules engine with configurable thresholds
5. **Frontend Architecture**: Component-based React design
6. **Data Visualization**: Interactive charts with live data
7. **Type Safety**: Full TypeScript implementation
8. **Simulation**: Realistic vehicle behavior modeling

## 🔍 Development

### Build for Production

**Backend:**
```bash
cd backend
npm run build
npm start
```

**Simulator:**
```bash
cd simulator
npm run build
npm start
```

**Frontend:**
```bash
cd frontend
npm run build
npm run preview
```

### Customizing Alert Rules

Edit [backend/src/alerting.ts](backend/src/alerting.ts) to add or modify alert rules:

```typescript
{
  type: 'custom_alert',
  condition: (t: Telemetry) => t.speed > 150,
  severity: 'critical',
  getMessage: (value: number) => `Extreme speed: ${value} km/h`,
  getValue: (t: Telemetry) => t.speed
}
```

### Adjusting Simulator Behavior

Modify [simulator/src/simulator.ts](simulator/src/simulator.ts) to change:
- Number of vehicles
- Update frequency
- Telemetry value ranges
- Starting locations

## 🐛 Troubleshooting

**Backend won't start:**
- Check if port 4000 is available
- Ensure SQLite database can be created in the backend folder

**Simulator can't connect:**
- Verify backend is running
- Check API_URL in simulator/.env

**Dashboard shows no data:**
- Ensure backend WebSocket server is running
- Check browser console for connection errors
- Verify CORS settings if accessing from different domain

## 📝 License

MIT

## 👥 Contributing

Contributions welcome! This project demonstrates:
- Clean code architecture
- Real-time data handling
- Modern TypeScript/React practices
- Production-ready patterns

---

**Built with ❤️ to demonstrate full-stack real-time system capabilities**
