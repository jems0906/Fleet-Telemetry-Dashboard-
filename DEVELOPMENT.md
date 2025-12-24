# 🛠️ Development & Extension Guide

## Project Overview

This is a production-ready fleet telemetry system built with modern web technologies. The codebase is clean, well-documented, and designed for extensibility.

## Development Setup

### Prerequisites
- Node.js 18+
- TypeScript knowledge
- React experience
- Basic SQL understanding

### Environment Setup

1. **Clone and Install**
```bash
git clone <repo-url>
cd "Fleet Telemetry Dashboard"
./setup.sh  # or setup.ps1 on Windows
```

2. **IDE Configuration** (VS Code recommended)

Install extensions:
- ESLint
- Prettier
- TypeScript and JavaScript Language Features

3. **Start Development Mode**
```bash
# Terminal 1
cd backend && npm run dev

# Terminal 2  
cd simulator && npm run dev

# Terminal 3
cd frontend && npm run dev
```

## Code Structure

### Backend (`backend/src/`)

**server.ts** - Main application entry point
- Express app configuration
- Socket.io setup
- API route definitions
- WebSocket event handlers

**database.ts** - Database service layer
- SQLite connection management
- CRUD operations
- Query methods
- Data validation

**alerting.ts** - Alert rules engine
- Rule definitions
- Condition checking
- Alert generation logic

**types.ts** - TypeScript type definitions
- Shared interfaces
- Type guards
- Enums

### Frontend (`frontend/src/`)

**App.tsx** - Root component
- WebSocket connection
- Global state management
- Event handlers

**components/Dashboard.tsx** - Main layout
- Data orchestration
- Component composition
- State distribution

**components/VehicleCard.tsx** - Vehicle display
- Vehicle metrics
- Status indicators
- Click handlers

**components/AlertsList.tsx** - Alert management
- Alert display
- Acknowledgment actions
- Filtering

**components/TelemetryChart.tsx** - Visualization
- Chart configuration
- Real-time updates
- Data formatting

### Simulator (`simulator/src/`)

**simulator.ts** - Vehicle simulation
- Vehicle state management
- Telemetry generation
- API communication

## Common Development Tasks

### 1. Adding a New Alert Rule

**File:** `backend/src/alerting.ts`

```typescript
// Add to alertRules array
{
  type: 'your_alert_type',
  condition: (t: Telemetry) => {
    // Your condition logic
    return t.someValue > threshold;
  },
  severity: 'high', // low, medium, high, critical
  getMessage: (value: number) => `Alert message: ${value}`,
  getValue: (t: Telemetry) => t.someValue
}
```

**Also update:** `backend/src/types.ts`
```typescript
export interface Alert {
  alert_type: 'high_temperature' | 'low_battery' | 'overspeed' | 'critical_battery' | 'your_alert_type';
  // ... rest of interface
}
```

### 2. Adding a New API Endpoint

**File:** `backend/src/server.ts`

```typescript
// Add after existing endpoints
app.get('/api/your-endpoint', (req, res) => {
  try {
    // Your logic here
    const data = db.yourMethod();
    res.json(data);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error message' });
  }
});
```

**Add database method in:** `backend/src/database.ts`
```typescript
yourMethod(): YourType[] {
  const stmt = this.db.prepare('SELECT * FROM your_table');
  return stmt.all() as YourType[];
}
```

### 3. Adding New Telemetry Field

**Step 1:** Update type definition in `backend/src/types.ts`
```typescript
export interface Telemetry {
  // ... existing fields
  yourNewField: number;
}
```

**Step 2:** Update database schema in `backend/src/database.ts`
```typescript
// In initializeTables()
this.db.exec(`
  ALTER TABLE telemetry ADD COLUMN your_new_field REAL;
`);

// Update insertTelemetry method
insertTelemetry(telemetry: Telemetry): void {
  const stmt = this.db.prepare(`
    INSERT INTO telemetry (..., your_new_field)
    VALUES (..., ?)
  `);
  stmt.run(..., telemetry.yourNewField);
}
```

**Step 3:** Update simulator in `simulator/src/simulator.ts`
```typescript
interface VehicleSimulation {
  // ... existing fields
  yourNewField: number;
}

// In sendTelemetry method
const telemetry = {
  // ... existing fields
  yourNewField: vehicle.yourNewField
};
```

**Step 4:** Update frontend display as needed

### 4. Adding a New React Component

**File:** `frontend/src/components/YourComponent.tsx`

```typescript
import { Vehicle, Telemetry } from '../App';

interface YourComponentProps {
  data: YourDataType;
  onAction?: (id: string) => void;
}

function YourComponent({ data, onAction }: YourComponentProps) {
  return (
    <div className="your-component">
      {/* Your JSX */}
    </div>
  );
}

export default YourComponent;
```

**Add styles in:** `frontend/src/index.css`
```css
.your-component {
  /* Your styles */
}
```

**Use in Dashboard:**
```typescript
import YourComponent from './components/YourComponent';

// In Dashboard component
<YourComponent data={yourData} onAction={handleAction} />
```

### 5. Adding WebSocket Event

**Backend (`backend/src/server.ts`):**
```typescript
// Emit event
io.emit('your-event', yourData);
```

**Frontend (`frontend/src/App.tsx`):**
```typescript
// Listen for event
newSocket.on('your-event', (data: YourType) => {
  // Handle event
  console.log('Received:', data);
});
```

## Database Management

### Reset Database
```bash
cd backend
rm fleet-telemetry.db  # Delete database
npm run dev            # Restart - creates fresh DB
```

### Add New Table
```typescript
// In backend/src/database.ts initializeTables()
this.db.exec(`
  CREATE TABLE IF NOT EXISTS your_table (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    field1 TEXT NOT NULL,
    field2 REAL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )
`);
```

### Add Index
```typescript
this.db.exec(`
  CREATE INDEX IF NOT EXISTS idx_your_index
  ON your_table(field1, field2);
`);
```

## Testing

### Manual Testing Checklist

**Backend:**
- [ ] API endpoints respond correctly
- [ ] Database operations work
- [ ] WebSocket events emit properly
- [ ] Alerts generate as expected

**Frontend:**
- [ ] Components render correctly
- [ ] Real-time updates work
- [ ] User interactions function
- [ ] Charts display properly

**Integration:**
- [ ] Simulator sends data successfully
- [ ] Backend receives and stores data
- [ ] Frontend displays updates
- [ ] End-to-end flow works

### Testing API with curl

```bash
# Test health endpoint
curl http://localhost:4000/api/health

# Get vehicles
curl http://localhost:4000/api/vehicles

# Post telemetry
curl -X POST http://localhost:4000/api/telemetry \
  -H "Content-Type: application/json" \
  -d '{
    "vehicle_id": "TEST-001",
    "speed": 75,
    "battery": 80,
    "latitude": 40.7128,
    "longitude": -74.0060,
    "temperature": 45
  }'

# Get alerts
curl http://localhost:4000/api/alerts
```

## Performance Optimization

### Backend Optimization
```typescript
// Use database transactions for bulk operations
const insertMany = this.db.transaction((items) => {
  for (const item of items) {
    stmt.run(...item);
  }
});

// Cache frequently accessed data
const vehicleCache = new Map();
```

### Frontend Optimization
```typescript
// Memoize expensive computations
import { useMemo } from 'react';

const processedData = useMemo(() => {
  return expensiveOperation(data);
}, [data]);

// Debounce rapid updates
import { useEffect, useState } from 'react';

const [debouncedValue, setDebouncedValue] = useState(value);

useEffect(() => {
  const timer = setTimeout(() => setDebouncedValue(value), 300);
  return () => clearTimeout(timer);
}, [value]);
```

## Debugging Tips

### Backend Debugging
```typescript
// Add debug logging
console.log('📊 Data:', JSON.stringify(data, null, 2));

// Log SQL queries (development only)
db.db.on('trace', (sql) => console.log('SQL:', sql));
```

### Frontend Debugging
```typescript
// Monitor WebSocket events
socket.onAny((eventName, ...args) => {
  console.log('WS Event:', eventName, args);
});

// React DevTools
// Install React Developer Tools browser extension
```

### Network Debugging
```bash
# Monitor WebSocket traffic in browser DevTools
# Network tab → WS filter → Select connection → Messages
```

## Common Issues & Solutions

### Port Already in Use
```bash
# Find process using port 4000 (backend)
# Windows:
netstat -ano | findstr :4000

# Mac/Linux:
lsof -i :4000

# Kill the process or change PORT in .env
```

### TypeScript Errors
```bash
# Clear TypeScript cache
rm -rf node_modules/.cache
npm install

# Rebuild
npm run build
```

### WebSocket Connection Issues
```typescript
// Add reconnection logic in frontend
const socket = io(SOCKET_URL, {
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionAttempts: 5
});
```

## Best Practices

### Code Style
- Use TypeScript strict mode
- Add JSDoc comments for complex functions
- Keep functions small and focused
- Use meaningful variable names
- Follow existing code patterns

### Error Handling
```typescript
// Backend
try {
  // Operation
} catch (error) {
  console.error('Context:', error);
  res.status(500).json({ error: 'User-friendly message' });
}

// Frontend
try {
  // Operation
} catch (error) {
  console.error('Failed:', error);
  // Show user notification
}
```

### Git Workflow
```bash
# Create feature branch
git checkout -b feature/your-feature

# Make changes and commit
git add .
git commit -m "feat: add your feature"

# Push and create PR
git push origin feature/your-feature
```

## Extension Ideas

### Easy Extensions
1. **Add vehicle types** - Electric, Hybrid, Gas
2. **Color-code vehicles** by status
3. **Export data** to CSV
4. **Add filters** to alerts list
5. **Vehicle search** functionality

### Medium Extensions
1. **Map view** with vehicle locations (Leaflet/Mapbox)
2. **Historical data analysis** dashboard
3. **Email/SMS alerts** integration
4. **User authentication** system
5. **Multi-fleet support**

### Advanced Extensions
1. **Predictive maintenance** using ML
2. **Route optimization** algorithms
3. **Real-time geofencing**
4. **Mobile app** (React Native)
5. **Voice alerts** integration

## Resources

### Documentation
- [Express.js Docs](https://expressjs.com/)
- [Socket.io Docs](https://socket.io/docs/)
- [React Docs](https://react.dev/)
- [Recharts Docs](https://recharts.org/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

### Learning Paths
1. Master TypeScript types and interfaces
2. Learn React hooks deeply
3. Understand WebSocket protocol
4. Study database optimization
5. Explore real-time architectures

## Getting Help

1. **Check documentation** - README.md, PROJECT_SUMMARY.md
2. **Review code comments** - Inline documentation
3. **Check console logs** - Backend and frontend logs
4. **Search issues** - Common problems documented

## Contributing

When contributing code:
1. Follow existing code style
2. Add comments for complex logic
3. Update documentation
4. Test thoroughly
5. Keep changes focused

---

**Happy coding! Build something awesome! 🚀**
