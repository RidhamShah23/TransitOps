import { Vehicle, Driver, Trip, FuelLog, Maintenance, Expense } from '../models/models';

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Build a vehicle filter from optional type/status/region query params.
// type/region are matched case-insensitively (exact value).
const buildVehicleFilter = (q: Record<string, any>) => {
  const filter: any = {};
  if (q.type) filter.type = { $regex: new RegExp(`^${escapeRegex(String(q.type))}$`, 'i') };
  if (q.status) filter.status = q.status;
  if (q.region) filter.region = { $regex: new RegExp(`^${escapeRegex(String(q.region))}$`, 'i') };
  return filter;
};

// Resolve the set of vehicle ids matching the filters (null = no filter).
const resolveVehicleIds = async (q: Record<string, any>): Promise<any[] | null> => {
  const filter = buildVehicleFilter(q);
  if (Object.keys(filter).length === 0) return null;
  const vehicles = await Vehicle.find(filter).select('_id');
  return vehicles.map((v: any) => v._id);
};

// ==========================================
// DASHBOARD KPIs
// ==========================================
export const getDashboardKPIs = async (c: any) => {
  try {
    const q: Record<string, any> = {};
    c.req.query().forEach((v: any, k: string) => { if (v !== undefined) q[k] = v; });

    // Optional vehicle filters (type/status/region) apply to vehicle KPIs
    // and to the trip KPIs (trips are then filtered to those vehicles).
    const vehicleFilter = buildVehicleFilter(q);
    let vehicleIds: any[] | null = null;
    if (Object.keys(vehicleFilter).length > 0) {
      const vehicles = await Vehicle.find(vehicleFilter).select('_id');
      vehicleIds = vehicles.map((v: any) => v._id);
    }
    const tripFilter = vehicleIds ? { vehicle: { $in: vehicleIds } } : {};

    const [
      totalVehicles,
      activeVehicles,
      availableVehicles,
      inShopVehicles,
      activeTrips,
      pendingTrips,
      driversOnDuty
    ] = await Promise.all([
      Vehicle.countDocuments(vehicleFilter),
      Vehicle.countDocuments({ ...vehicleFilter, status: 'ON_TRIP' }),
      Vehicle.countDocuments({ ...vehicleFilter, status: 'AVAILABLE' }),
      Vehicle.countDocuments({ ...vehicleFilter, status: 'IN_SHOP' }),
      Trip.countDocuments({ status: 'DISPATCHED', ...tripFilter }),
      Trip.countDocuments({ status: 'DRAFT', ...tripFilter }),
      Driver.countDocuments({ status: 'ON_TRIP' })
    ]);

    // Fleet Utilization (%) = (Active Vehicles / Total Vehicles) * 100
    const fleetUtilization = totalVehicles > 0
      ? Math.round((activeVehicles / totalVehicles) * 100)
      : 0;

    return c.json({
      totalVehicles,
      activeVehicles,
      availableVehicles,
      inShopVehicles,
      activeTrips,
      pendingTrips,
      driversOnDuty,
      fleetUtilization
    });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
};

// ==========================================
// ANALYTICS & REPORTS
// ==========================================
export const getAnalytics = async (c: any) => {
  try {
    // 1. Total Fuel Cost & Liters per Vehicle
    const fuelData = await FuelLog.aggregate([
      { $group: { _id: '$vehicle', totalFuelCost: { $sum: '$fuelCost' }, totalLiters: { $sum: '$liters' } } }
    ]);

    // 2. Total Maintenance Cost per Vehicle
    const maintData = await Maintenance.aggregate([
      { $group: { _id: '$vehicle', totalMaintCost: { $sum: '$cost' } } }
    ]);

    // 3. Total Other Expenses (Toll + Misc) per Vehicle
    const expData = await Expense.aggregate([
      { $group: { _id: '$vehicle', totalExpenses: { $sum: '$total' } } }
    ]);

    // 4. Total Distance covered per Vehicle (from completed trips)
    const tripData = await Trip.aggregate([
      { $match: { status: 'COMPLETED' } },
      { $group: { _id: '$vehicle', totalDistance: { $sum: '$plannedDistance' } } }
    ]);

    // 5. Total Revenue per Vehicle (from completed trips)
    const revenueData = await Trip.aggregate([
      { $match: { status: 'COMPLETED' } },
      { $group: { _id: '$vehicle', totalRevenue: { $sum: '$revenue' } } }
    ]);

    // 6. Completed trips count per vehicle
    const tripCountData = await Trip.aggregate([
      { $match: { status: 'COMPLETED' } },
      { $group: { _id: '$vehicle', count: { $sum: 1 } } }
    ]);

    // Combine all data per vehicle
    const vehicleStatsMap = new Map();

    // Helper to populate map
    const addToMap = (data: any[], key: string, value: string) => {
      data.forEach((item: any) => {
        const id = item._id.toString();
        if (!vehicleStatsMap.has(id)) {
          vehicleStatsMap.set(id, { vehicleId: id, fuelCost: 0, maintCost: 0, expenses: 0, totalDistance: 0, totalLiters: 0, totalRevenue: 0 });
        }
        vehicleStatsMap.get(id)[key] = item[value];
      });
    };

    addToMap(fuelData, 'fuelCost', 'totalFuelCost');
    addToMap(fuelData, 'totalLiters', 'totalLiters');
    addToMap(maintData, 'maintCost', 'totalMaintCost');
    addToMap(expData, 'expenses', 'totalExpenses');
    addToMap(tripData, 'totalDistance', 'totalDistance');
    addToMap(revenueData, 'totalRevenue', 'totalRevenue');

    // Map of completed-trip counts per vehicle
    const tripCountMap = new Map();
    tripCountData.forEach((item: any) => tripCountMap.set(item._id.toString(), item.count));

    // Double-count investigation: an Expense may reference a Maintenance
    // record. The maintenance cost is already counted via the Maintenance
    // aggregation, so maintenance costs referenced by an Expense are
    // subtracted from the vehicle's operational cost (counted once).
    const expenseMaintIds = await Expense.distinct('maintenance', { maintenance: { $exists: true } });
    const dedupeByVehicle = new Map<string, number>();
    if (expenseMaintIds.length > 0) {
      const maintDocs = await Maintenance.find({ _id: { $in: expenseMaintIds } }).select('vehicle cost');
      for (const m of maintDocs) {
        const vid = (m as any).vehicle.toString();
        dedupeByVehicle.set(vid, (dedupeByVehicle.get(vid) || 0) + ((m as any).cost || 0));
      }
    }

    // Fetch all vehicles to get Acq Cost, Name, Reg No, Type, Region, Status
    const vehicles = await Vehicle.find().select('regNo name acqCost type region status');

    const analyticsResult = [];
    let overallOpCost = 0;

    for (const v of vehicles) {
      const stats = vehicleStatsMap.get(v._id.toString()) || { fuelCost: 0, maintCost: 0, expenses: 0, totalDistance: 0, totalLiters: 0, totalRevenue: 0 };

      // Subtract maintenance costs that are referenced by an Expense
      const dedupe = dedupeByVehicle.get(v._id.toString()) || 0;
      const effectiveMaintCost = Math.max(0, (stats.maintCost || 0) - dedupe);

      const operationalCost = stats.fuelCost + effectiveMaintCost + stats.expenses;
      overallOpCost += operationalCost;

      // Fuel Efficiency = Distance / Fuel (km/L)
      const fuelEfficiency = stats.totalLiters > 0 ? (stats.totalDistance / stats.totalLiters).toFixed(2) : 0;

      // ROI = (Revenue - (Maintenance + Fuel)) / Acquisition Cost
      // Per spec: Vehicle ROI = (Revenue - (Maintenance + Fuel)) / Acquisition Cost
      const maintPlusFuel = effectiveMaintCost + stats.fuelCost;
      const roi = v.acqCost > 0 && stats.totalRevenue > 0
        ? ((stats.totalRevenue - maintPlusFuel) / v.acqCost * 100).toFixed(2)
        : v.acqCost > 0
          ? ((-maintPlusFuel) / v.acqCost * 100).toFixed(2) // Negative ROI if no revenue yet
          : 0;

      analyticsResult.push({
        vehicleId: v._id,
        regNo: v.regNo,
        name: v.name,
        type: v.type,
        region: v.region,
        status: v.status,
        fuelEfficiency: parseFloat(String(fuelEfficiency)),
        operationalCost,
        roi: parseFloat(String(roi)),
        acqCost: v.acqCost,
        totalRevenue: stats.totalRevenue,
        tripsCompleted: tripCountMap.get(v._id.toString()) || 0
      });
    }

    // Sort by operationalCost descending to find Top Costliest Vehicles
    const topCostliestVehicles = [...analyticsResult].sort((a, b) => b.operationalCost - a.operationalCost).slice(0, 5);

    return c.json({
      overallOperationalCost: overallOpCost,
      topCostliestVehicles,
      vehicleDetails: analyticsResult
    });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
};

// ==========================================
// VEHICLE STATUS DISTRIBUTION
// ==========================================
export const getVehicleStatusDistribution = async (c: any) => {
  try {
    const q: Record<string, any> = {};
    c.req.query().forEach((v: any, k: string) => { if (v !== undefined) q[k] = v; });
    const vehicleIds = await resolveVehicleIds(q);
    const filter = vehicleIds ? { vehicle: { $in: vehicleIds } } : {};
    const distribution = await Vehicle.aggregate([
      { $match: filter },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    return c.json(distribution);
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
};

// ==========================================
// TRIP STATUS DISTRIBUTION
// ==========================================
export const getTripStatusDistribution = async (c: any) => {
  try {
    const q: Record<string, any> = {};
    c.req.query().forEach((v: any, k: string) => { if (v !== undefined) q[k] = v; });
    const vehicleIds = await resolveVehicleIds(q);
    const tripQuery = vehicleIds ? { vehicle: { $in: vehicleIds } } : {};
    const trips = await Trip.find(tripQuery).select('status');
    const counts: Record<string, number> = {};
    for (const t of trips) {
      counts[t.status] = (counts[t.status] || 0) + 1;
    }
    const distribution = Object.entries(counts).map(([status, count]) => ({ _id: status, count }));
    return c.json(distribution);
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
};

// ==========================================
// MONTHLY FUEL TREND (last 6 months)
// ==========================================
export const getMonthlyFuelTrend = async (c: any) => {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const trend = await FuelLog.aggregate([
      { $match: { date: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' }
          },
          totalFuelCost: { $sum: '$fuelCost' },
          totalLiters: { $sum: '$liters' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    return c.json(trend);
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
};

// ==========================================
// DRIVER STATUS DISTRIBUTION
// ==========================================
export const getDriverStatusDistribution = async (c: any) => {
  try {
    const distribution = await Driver.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    return c.json(distribution);
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
};

// ==========================================
// DRIVER ANALYTICS (per driver: trips, completion, distance, revenue)
// ==========================================
export const getDriverAnalytics = async (c: any) => {
  try {
    const drivers = await Driver.find();
    const trips = await Trip.find();
    const result = drivers.map((d: any) => {
      const driverId = d._id.toString();
      const driverTrips = trips.filter((t: any) => t.driver && t.driver.toString() === driverId);
      const completed = driverTrips.filter((t: any) => t.status === 'COMPLETED');
      const totalDistance = completed.reduce((sum: number, t: any) => sum + (t.plannedDistance || 0), 0);
      const totalRevenue = completed.reduce((sum: number, t: any) => sum + (t.revenue || 0), 0);
      return {
        driverId,
        name: d.name,
        licenseNo: d.licenseNo,
        status: d.status,
        safetyStatus: d.safetyStatus,
        licenseExpiry: d.expiry,
        totalTrips: driverTrips.length,
        completedTrips: completed.length,
        cancelledTrips: driverTrips.filter((t: any) => t.status === 'CANCELLED').length,
        totalDistance,
        totalRevenue
      };
    });
    return c.json(result);
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
};

// ==========================================
// EXPENSE BREAKDOWN (Fuel vs Toll vs Misc)
// ==========================================
export const getExpenseBreakdown = async (c: any) => {
  try {
    const [fuelTotal, expenseTotal] = await Promise.all([
      FuelLog.aggregate([
        { $group: { _id: null, total: { $sum: '$fuelCost' } } }
      ]),
      Expense.aggregate([
        { $group: { _id: null, totalToll: { $sum: '$toll' }, totalOther: { $sum: '$other' } } }
      ])
    ]);

    return c.json({
      fuelCost: fuelTotal[0]?.total || 0,
      toll: expenseTotal[0]?.totalToll || 0,
      other: expenseTotal[0]?.totalOther || 0,
      total: (fuelTotal[0]?.total || 0) + (expenseTotal[0]?.totalToll || 0) + (expenseTotal[0]?.totalOther || 0)
    });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
};
