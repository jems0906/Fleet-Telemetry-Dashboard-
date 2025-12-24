# 🚀 Quick Start Guide

## Prerequisites Check
Before starting, ensure you have:
- ✅ Node.js 18 or higher installed
- ✅ npm package manager
- ✅ A code editor (VS Code recommended)
- ✅ Three terminal windows available

## Setup (First Time Only)

### Automated Setup (Recommended)
**Windows:**
```powershell
.\setup.ps1
```

**Mac/Linux:**
```bash
chmod +x setup.sh
./setup.sh
```

### Manual Setup
If the automated script doesn't work:

```bash
# Install backend dependencies
cd backend
npm install
cd ..

# Install simulator dependencies
cd simulator
npm install
cd ..

# Install frontend dependencies
cd frontend
npm install
cd ..
```

## Running the Application

### Step 1: Start Backend Server
Open Terminal 1:
```bash
cd backend
npm run dev
```

✅ Wait for: "🚀 Server running on port 4000"

### Step 2: Start Vehicle Simulator
Open Terminal 2:
```bash
cd simulator
npm run dev
```

✅ Wait for: "✅ Registered: Vehicle 1" (and 4 more)

### Step 3: Start Frontend Dashboard
Open Terminal 3:
```bash
cd frontend
npm run dev
```

✅ Wait for: "Local: http://localhost:3000"

### Step 4: Open Dashboard
Open your browser to: **http://localhost:3000**

## What You Should See

1. **Header**: "Fleet Telemetry Dashboard" with green "Connected" status
2. **Fleet Overview**: Statistics showing 5 vehicles
3. **Vehicle Cards**: 5 vehicles with live updating metrics
4. **Alerts Section**: Alerts appearing as anomalies are detected

## Interacting with the Dashboard

### View Vehicle Details
- Click on any vehicle card
- Live chart appears showing speed, battery, and temperature over time
- Chart updates in real-time

### Manage Alerts
- Alerts appear automatically when thresholds are exceeded
- Click "Acknowledge" to dismiss an alert
- Color-coded by severity (red=critical, orange=high, yellow=medium)

### Monitor Fleet
- Watch metrics update every 2 seconds
- Observe vehicles moving (latitude/longitude changing)
- See battery drain and recharge cycles

## Common Tasks

### Restart Everything
1. Press Ctrl+C in all 3 terminals
2. Start backend first, then simulator, then frontend

### Clear All Data
1. Stop the backend (Ctrl+C)
2. Delete `backend/fleet-telemetry.db`
3. Restart backend

### Change Number of Vehicles
1. Edit `simulator/.env`
2. Change `NUM_VEHICLES=5` to desired number
3. Restart simulator

### Adjust Update Frequency
1. Edit `simulator/.env`
2. Change `UPDATE_INTERVAL=2000` (milliseconds)
3. Restart simulator

## Testing Alert System

Alerts trigger automatically based on these conditions:

| Alert Type | Trigger | How to See It |
|------------|---------|---------------|
| Critical Battery | < 10% | Wait for battery to drain |
| Low Battery | < 20% | Wait 2-3 minutes |
| High Temperature | > 80°C | Random spikes occur |
| Overspeed | > 120 km/h | Random speed bursts |

The simulator creates anomalies periodically to demonstrate alerts.

## Stopping the Application

In each terminal:
1. Press **Ctrl+C**
2. Wait for graceful shutdown message

## Troubleshooting

### "Port 4000 already in use"
- Another process is using port 4000
- Find and stop it, or change PORT in `backend/.env`

### "Failed to connect to server"
- Backend not running
- Start backend first before frontend

### "No vehicles showing"
- Simulator not running or couldn't connect
- Check simulator terminal for errors

### Dashboard not updating
- Check browser console (F12) for errors
- Look for "Connected" status in dashboard header
- Refresh the page

### Simulator errors
- Backend must be running first
- Check API_URL in `simulator/.env` is correct

## Development Mode vs Production

You're currently running in **development mode** with:
- Hot reload enabled
- Source maps for debugging
- Verbose logging

For production builds:
```bash
# Backend
cd backend
npm run build
npm start

# Frontend
cd frontend
npm run build
npm run preview
```

## Next Steps

After getting familiar with the system:

1. **Explore the code**: Start with `backend/src/server.ts`
2. **Modify alert rules**: Edit `backend/src/alerting.ts`
3. **Customize UI**: Edit components in `frontend/src/components/`
4. **Add features**: See PROJECT_SUMMARY.md for extension ideas

## API Testing

You can test the API directly:

```bash
# Get all vehicles
curl http://localhost:4000/api/vehicles

# Get latest telemetry
curl http://localhost:4000/api/telemetry/latest

# Get active alerts
curl http://localhost:4000/api/alerts
```

## File Structure Quick Reference

```
backend/src/
  ├── server.ts        # Main API & WebSocket server
  ├── database.ts      # Database operations
  ├── alerting.ts      # Alert rules
  └── types.ts         # TypeScript interfaces

simulator/src/
  └── simulator.ts     # Vehicle simulation logic

frontend/src/
  ├── App.tsx          # Main app & WebSocket client
  ├── components/
  │   ├── Dashboard.tsx      # Main layout
  │   ├── VehicleCard.tsx    # Vehicle display
  │   ├── AlertsList.tsx     # Alerts management
  │   └── TelemetryChart.tsx # Live charts
  └── index.css        # Styles
```

## Getting Help

- Read **README.md** for detailed documentation
- Check **PROJECT_SUMMARY.md** for technical details
- Review API endpoints in README.md
- Check browser console (F12) for errors
- Check terminal output for backend/simulator errors

---

**Happy monitoring! 🚗📊✨**
