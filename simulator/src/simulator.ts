import axios from 'axios';

const API_URL = process.env.API_URL || 'http://localhost:4000';

interface VehicleSimulation {
  id: string;
  name: string;
  model: string;
  position: { lat: number; lng: number };
  speed: number;
  battery: number;
  temperature: number;
  direction: number; // 0-360 degrees
}

class VehicleSimulator {
  private vehicles: VehicleSimulation[] = [];
  private intervalId: NodeJS.Timeout | null = null;

  constructor(private numVehicles: number = 5) {}

  private randomInRange(min: number, max: number): number {
    return Math.random() * (max - min) + min;
  }

  private generateVehicleId(): string {
    return `VEH-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
  }

  // Generate realistic city coordinates (around a central point)
  private generateStartPosition(): { lat: number; lng: number } {
    const centerLat = 40.7128; // New York City as example
    const centerLng = -74.0060;
    const radius = 0.1; // Approx 11km radius

    return {
      lat: centerLat + this.randomInRange(-radius, radius),
      lng: centerLng + this.randomInRange(-radius, radius)
    };
  }

  async initializeVehicles() {
    const models = [
      'Tesla Model 3',
      'Tesla Model Y',
      'Rivian R1T',
      'Ford F-150 Lightning',
      'Chevrolet Bolt',
      'Nissan Leaf',
      'BMW i4',
      'Audi e-tron'
    ];

    console.log(`🚗 Initializing ${this.numVehicles} vehicles...`);

    for (let i = 0; i < this.numVehicles; i++) {
      const vehicleId = this.generateVehicleId();
      const vehicle: VehicleSimulation = {
        id: vehicleId,
        name: `Vehicle ${i + 1}`,
        model: models[Math.floor(Math.random() * models.length)],
        position: this.generateStartPosition(),
        speed: this.randomInRange(0, 80),
        battery: this.randomInRange(30, 100),
        temperature: this.randomInRange(20, 50),
        direction: Math.random() * 360
      };

      this.vehicles.push(vehicle);

      // Register vehicle with backend
      try {
        await axios.post(`${API_URL}/api/vehicles/register`, {
          id: vehicle.id,
          name: vehicle.name,
          model: vehicle.model,
          status: 'active',
          created_at: new Date().toISOString()
        });
        console.log(`✅ Registered: ${vehicle.name} (${vehicle.id})`);
      } catch (error) {
        console.error(`❌ Failed to register ${vehicle.name}:`, (error as Error).message);
      }
    }
  }

  private updateVehicleState(vehicle: VehicleSimulation) {
    // Update position based on speed and direction
    const speedInDegreesPerSecond = vehicle.speed / 111320; // Rough conversion
    const radians = (vehicle.direction * Math.PI) / 180;
    
    vehicle.position.lat += Math.cos(radians) * speedInDegreesPerSecond * 2;
    vehicle.position.lng += Math.sin(radians) * speedInDegreesPerSecond * 2;

    // Randomly adjust speed (simulate acceleration/deceleration)
    const speedChange = this.randomInRange(-5, 5);
    vehicle.speed = Math.max(0, Math.min(140, vehicle.speed + speedChange));

    // Battery drain based on speed
    const batteryDrain = vehicle.speed > 0 ? 0.01 + (vehicle.speed / 10000) : 0;
    vehicle.battery = Math.max(0, vehicle.battery - batteryDrain);

    // Randomly recharge some vehicles
    if (vehicle.battery < 15 && Math.random() > 0.7) {
      vehicle.battery += 5; // Simulate charging
    }

    // Temperature variation
    const tempChange = this.randomInRange(-2, 2);
    vehicle.temperature = Math.max(15, Math.min(95, vehicle.temperature + tempChange));

    // Occasionally change direction
    if (Math.random() > 0.9) {
      vehicle.direction = (vehicle.direction + this.randomInRange(-45, 45)) % 360;
    }

    // Create anomalies occasionally for demo purposes
    if (Math.random() > 0.95) {
      // Random spike in temperature
      vehicle.temperature = this.randomInRange(85, 95);
    }
    
    if (Math.random() > 0.98) {
      // Random overspeed
      vehicle.speed = this.randomInRange(120, 140);
    }
  }

  private async sendTelemetry(vehicle: VehicleSimulation) {
    const telemetry = {
      vehicle_id: vehicle.id,
      speed: Math.round(vehicle.speed * 10) / 10,
      battery: Math.round(vehicle.battery * 10) / 10,
      latitude: vehicle.position.lat,
      longitude: vehicle.position.lng,
      temperature: Math.round(vehicle.temperature * 10) / 10
    };

    try {
      await axios.post(`${API_URL}/api/telemetry`, telemetry);
    } catch (error) {
      console.error(`Failed to send telemetry for ${vehicle.name}:`, (error as Error).message);
    }
  }

  async start(intervalMs: number = 2000) {
    console.log(`\n🎬 Starting vehicle simulation (update interval: ${intervalMs}ms)...`);
    console.log(`📡 Sending telemetry to: ${API_URL}\n`);

    this.intervalId = setInterval(async () => {
      for (const vehicle of this.vehicles) {
        this.updateVehicleState(vehicle);
        await this.sendTelemetry(vehicle);
      }

      // Log summary
      const avgSpeed = this.vehicles.reduce((sum, v) => sum + v.speed, 0) / this.vehicles.length;
      const avgBattery = this.vehicles.reduce((sum, v) => sum + v.battery, 0) / this.vehicles.length;
      
      console.log(
        `📊 [${new Date().toLocaleTimeString()}] ` +
        `Avg Speed: ${avgSpeed.toFixed(1)} km/h | ` +
        `Avg Battery: ${avgBattery.toFixed(1)}%`
      );
    }, intervalMs);
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      console.log('\n⏸️  Simulation stopped');
    }
  }
}

// Main execution
async function main() {
  const numVehicles = parseInt(process.env.NUM_VEHICLES || '5');
  const updateInterval = parseInt(process.env.UPDATE_INTERVAL || '2000');

  const simulator = new VehicleSimulator(numVehicles);

  try {
    await simulator.initializeVehicles();
    await simulator.start(updateInterval);
  } catch (error) {
    console.error('Failed to start simulator:', error);
    process.exit(1);
  }

  // Graceful shutdown
  process.on('SIGINT', () => {
    console.log('\n\n👋 Shutting down simulator...');
    simulator.stop();
    process.exit(0);
  });
}

main();
