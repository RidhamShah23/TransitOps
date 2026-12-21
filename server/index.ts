import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { connectDB } from './config/db';
import { authRoutes } from './routes/auth.routes';
import { vehicleRoutes } from './routes/vehicle.routes';
import { driverRoutes } from './routes/driver.routes';
import { tripRoutes } from './routes/trip.routes';
import { maintenanceRoutes } from './routes/maintenance.routes';
import { expenseRoutes } from './routes/expense.routes';
import { analyticsRoutes } from './routes/analytics.routes';
import { adminRoutes } from './routes/admin.routes';
import { serve } from '@hono/node-server';
import { Vehicle } from './models/models';
import dotenv from 'dotenv';
dotenv.config();

const app = new Hono();

// Idempotent backfill: vehicles created before the region field existed
// get the default region so filters work for old data.
const backfillVehicleRegions = async () => {
  await Vehicle.updateMany({ region: { $exists: false } }, { $set: { region: 'West' } });
};

// CORS - Allow frontend dev server
app.use('/*', cors({
  origin: ['http://localhost:5173', 'http://localhost:4173', 'http://localhost:3000'],
  credentials: true,
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
}));

// Handle OPTIONS preflight for all routes explicitly
app.options('/*', (c) => {
  return c.body(null, 204);
});

// Routes
app.route('/api/auth', authRoutes);
app.route('/api/vehicles', vehicleRoutes);
app.route('/api/drivers', driverRoutes);
app.route('/api/trips', tripRoutes);
app.route('/api/maintenance', maintenanceRoutes);
app.route('/api/expenses', expenseRoutes);
app.route('/api/analytics', analyticsRoutes);
app.route('/api/admin', adminRoutes);

// Test Route
app.get('/', (c) => c.json({ message: 'TransitOps API is running 🚀' }));

const port = 3000;

const start = async () => {
  await connectDB();
  await backfillVehicleRegions();
  serve({ fetch: app.fetch, port }, () => {
    console.log(`🚀 Server running on http://localhost:${port}`);
  });
};

start().catch((err) => {
  console.error('❌ Failed to start server:', err);
  process.exit(1);
});
