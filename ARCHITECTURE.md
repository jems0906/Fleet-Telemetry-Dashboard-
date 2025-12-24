# 🏗️ System Architecture

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Fleet Telemetry System                    │
└─────────────────────────────────────────────────────────────┘

┌──────────────┐         ┌──────────────┐         ┌──────────────┐
│   Simulator  │         │   Backend    │         │   Frontend   │
│              │         │              │         │              │
│  5 Vehicles  │────────▶│  Express.js  │◀────────│    React     │
│  Telemetry   │  HTTP   │  Socket.io   │ WebSocket│  Dashboard  │
│  Generator   │  POST   │   SQLite     │         │   Charts     │
└──────────────┘         └──────────────┘         └──────────────┘
                                │
                                ▼
                         ┌──────────────┐
                         │   Database   │
                         │              │
                         │  vehicles    │
                         │  telemetry   │
                         │  alerts      │
                         └──────────────┘
```

## Component Breakdown

### 1. Vehicle Simulator
**Purpose**: Generate realistic telemetry data from simulated vehicles

**Responsibilities**:
- Register vehicles with backend
- Generate realistic GPS coordinates
- Simulate speed, battery drain, temperature
- Create periodic anomalies
- Send data every 2 seconds

**Technology**: Node.js + TypeScript + Axios

```
Simulation Loop (every 2 seconds):
  ┌─────────────────────┐
  │ Update Position     │
  ├─────────────────────┤
  │ Adjust Speed        │
  ├─────────────────────┤
  │ Drain Battery       │
  ├─────────────────────┤
  │ Vary Temperature    │
  ├─────────────────────┤
  │ Create Anomalies    │
  ├─────────────────────┤
  │ POST to Backend     │
  └─────────────────────┘
```

### 2. Backend Server
**Purpose**: Central hub for data ingestion, storage, and distribution

**Responsibilities**:
- Accept telemetry via REST API
- Store data in SQLite database
- Run alert rules engine
- Broadcast updates via WebSocket
- Serve API requests

**Technology**: Express.js + Socket.io + better-sqlite3

```
Request Flow:
  POST /api/telemetry
         │
         ▼
  ┌──────────────────┐
  │ Validate Data    │
  └─────┬────────────┘
        │
        ▼
  ┌──────────────────┐
  │ Insert to DB     │
  └─────┬────────────┘
        │
        ▼
  ┌──────────────────┐
  │ Check Alert Rules│
  └─────┬────────────┘
        │
        ▼
  ┌──────────────────┐
  │ Generate Alerts  │
  └─────┬────────────┘
        │
        ▼
  ┌──────────────────┐
  │ Broadcast via WS │
  └──────────────────┘
```

### 3. Frontend Dashboard
**Purpose**: Real-time visualization and monitoring interface

**Responsibilities**:
- Connect to backend via WebSocket
- Display vehicle status cards
- Render live telemetry charts
- Show and manage alerts
- Provide fleet statistics

**Technology**: React + Socket.io-client + Recharts

```
Component Hierarchy:
  App
   │
   ├── Header (connection status)
   │
   └── Dashboard
        │
        ├── Fleet Overview (stats)
        │
        ├── Vehicle List
        │    └── VehicleCard (x5)
        │
        ├── Telemetry Chart (when selected)
        │
        └── Alerts List
             └── Alert Item (dynamic)
```

## Data Flow Diagrams

### Telemetry Ingestion Flow

```
┌──────────┐
│Simulator │
│          │
│ Vehicle 1│──┐
│ Vehicle 2│──┤
│ Vehicle 3│──┼──▶ POST /api/telemetry ──▶ ┌──────────┐
│ Vehicle 4│──┤                             │ Backend  │
│ Vehicle 5│──┘                             │          │
└──────────┘                                │ Validate │
                                            │ Store    │
                                            │ Alert?   │
                                            └────┬─────┘
                                                 │
                                    ┌────────────┴────────────┐
                                    ▼                         ▼
                              ┌──────────┐            ┌──────────┐
                              │ SQLite   │            │WebSocket │
                              │          │            │Broadcast │
                              │  INSERT  │            └────┬─────┘
                              └──────────┘                 │
                                                           ▼
                                                    ┌──────────┐
                                                    │Dashboard │
                                                    │  Update  │
                                                    └──────────┘
```

### Real-time Update Flow

```
Backend Event                     WebSocket Channel           Frontend Action
─────────────                     ─────────────────           ───────────────

telemetry-update ───────────────▶  'telemetry-update'  ────▶ Update vehicle card
                                                             Update chart

vehicle-registered ──────────────▶ 'vehicle-registered' ────▶ Add to vehicle list

alert ───────────────────────────▶ 'alert'             ────▶ Show notification
                                                             Add to alerts list

alert-acknowledged ──────────────▶ 'alert-acknowledged'────▶ Remove from active
```

## Database Schema

```
┌──────────────────────────┐
│       vehicles           │
├──────────────────────────┤
│ id (TEXT) PK             │
│ name (TEXT)              │
│ model (TEXT)             │
│ status (TEXT)            │
│ created_at (TEXT)        │
└───────────┬──────────────┘
            │ 1
            │
            │ *
┌───────────┴──────────────┐         ┌──────────────────────────┐
│      telemetry           │         │        alerts            │
├──────────────────────────┤         ├──────────────────────────┤
│ id (INTEGER) PK          │         │ id (INTEGER) PK          │
│ vehicle_id (TEXT) FK ────┼─────────┤ vehicle_id (TEXT) FK     │
│ speed (REAL)             │         │ alert_type (TEXT)        │
│ battery (REAL)           │         │ severity (TEXT)          │
│ latitude (REAL)          │         │ message (TEXT)           │
│ longitude (REAL)         │         │ value (REAL)             │
│ temperature (REAL)       │         │ acknowledged (INTEGER)   │
│ timestamp (TEXT)         │         │ created_at (TEXT)        │
└──────────────────────────┘         └──────────────────────────┘

Indexes:
- idx_telemetry_vehicle_time (vehicle_id, timestamp)
- idx_alerts_vehicle (vehicle_id, created_at)
```

## Alert Processing Pipeline

```
Telemetry Data Arrives
        │
        ▼
┌───────────────────┐
│ Alert Rules Check │
├───────────────────┤
│                   │
│ Battery < 10%?    │──Yes──▶ Create "critical_battery" alert
│      │ No         │
│      ▼            │
│ Battery < 20%?    │──Yes──▶ Create "low_battery" alert
│      │ No         │
│      ▼            │
│ Temp > 80°C?      │──Yes──▶ Create "high_temperature" alert
│      │ No         │
│      ▼            │
│ Speed > 120?      │──Yes──▶ Create "overspeed" alert
│      │ No         │
│      ▼            │
│   No Alerts       │
└───────────────────┘
        │
        ▼
┌───────────────────┐
│  Save to DB       │
│  Broadcast WS     │
└───────────────────┘
```

## Technology Stack Detail

### Backend Stack
```
┌─────────────────────────┐
│      Application        │
│    (TypeScript)         │
├─────────────────────────┤
│      Express.js         │  ◀── HTTP Server & Router
├─────────────────────────┤
│      Socket.io          │  ◀── WebSocket Server
├─────────────────────────┤
│    better-sqlite3       │  ◀── Database Driver
├─────────────────────────┤
│      Node.js            │  ◀── Runtime
└─────────────────────────┘
```

### Frontend Stack
```
┌─────────────────────────┐
│       Components        │
│    (React + TSX)        │
├─────────────────────────┤
│        Recharts         │  ◀── Chart Library
├─────────────────────────┤
│    Socket.io Client     │  ◀── WebSocket Client
├─────────────────────────┤
│         Vite            │  ◀── Build Tool
├─────────────────────────┤
│        Browser          │  ◀── Runtime
└─────────────────────────┘
```

## Deployment Architecture (Production)

```
┌─────────────────────────────────────────────────────────┐
│                      Load Balancer                       │
│                    (HTTPS/WSS)                           │
└───────────┬─────────────────────────────────┬───────────┘
            │                                 │
            ▼                                 ▼
┌───────────────────────┐         ┌───────────────────────┐
│   Frontend Server     │         │   Backend Cluster     │
│                       │         │                       │
│   Nginx/CDN          │         │   Node.js (PM2)       │
│   Static Files       │         │   Multiple Instances  │
└───────────────────────┘         └──────────┬────────────┘
                                             │
                                             ▼
                                  ┌──────────────────────┐
                                  │   Database Server    │
                                  │                      │
                                  │   PostgreSQL/MySQL   │
                                  │   Replication        │
                                  └──────────────────────┘
```

## Security Considerations (Production)

```
Layer                Security Measures
─────────────────    ─────────────────────────────────────
Transport Layer      • HTTPS for API
                     • WSS for WebSocket
                     • SSL/TLS certificates

Application Layer    • JWT authentication
                     • API rate limiting
                     • Input validation
                     • CORS configuration

Database Layer       • Parameterized queries
                     • Connection pooling
                     • Backup & recovery
                     • Access control

Infrastructure       • Firewall rules
                     • VPC/Private networks
                     • Environment variables
                     • Secrets management
```

## Performance Optimization

```
Component            Optimization Strategy
─────────────────    ──────────────────────────────────────
Database             • Indexed queries
                     • Connection pooling
                     • Query optimization
                     • Data archival

Backend              • Response caching
                     • Compression (gzip)
                     • Cluster mode
                     • Load balancing

Frontend             • Code splitting
                     • Lazy loading
                     • Memoization
                     • Debouncing updates

WebSocket            • Binary protocol
                     • Message batching
                     • Compression
                     • Connection pooling
```

## Scalability Path

```
Current (Development)    →    Medium Scale    →    Large Scale
─────────────────────         ─────────────        ─────────────
Single Node                   Multiple Nodes        Microservices
SQLite                        PostgreSQL            Distributed DB
Local Storage                 Cloud Storage         CDN
No Cache                      Redis Cache           Multi-tier Cache
Single Region                 Multi-region          Global CDN
Manual Scaling                Auto-scaling          Kubernetes
```

---

**This architecture supports the current implementation and provides a clear path for production scaling.**
