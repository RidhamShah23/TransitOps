import { Vehicle, Driver, Trip, FuelLog, Maintenance, Expense } from '../models/models';

// ==========================================
// DASHBOARD KPIs
// ==========================================
export const getDashboardKPIs = async (c: any) => {
  try {
    // Optional vehicle filters (?type=&status=&region=). When supplied, every
    // vehicle-derived KPI — and trip counts, which are scoped to the matching
    // vehicles — reflects the filtered fleet slice instead of the whole fleet.
    const { type, status, region } = c.req.query();
    // Scope = type + region. The status breakdown is always computed inside
    // this scope so the four status counts stay internally consistent, and
    // `totalVehicles` respects the status filter when one is selected.
    const scopeFilter: any = {};
    if (type) scopeFilter.type = type;
    if (region) scopeFilter.region = region;

    const fullFilter: any = { ...scopeFilter };
    if (status) fullFilter.status = status;

    const filteredVehicleIds = (await Vehicle.find(fullFilter).select('_id')).map((v: any) => v._id);
    const tripVehicleFilter: any = { vehicle: { $in: filteredVehicleIds } };

    const statusCount = async (s: string) =>
      status && status !== s ? 0 : Vehicle.countDocuments({ ...scopeFilter, status: s });

    const [
      availableVehicles,
      activeVehicles,
      inShopVehicles,
      retiredVehicles,
      activeTrips,
      pendingTrips,
      driversOnDuty,
      regions,
      vehicleTypes
    ] = await Promise.all([
      statusCount('AVAILABLE'),
      statusCount('ON_TRIP'),
      statusCount('IN_SHOP'),
      statusCount('RETIRED'),
      Trip.countDocuments({ ...tripVehicleFilter, status: 'DISPATCHED' }),
      Trip.countDocuments({ ...tripVehicleFilter, status: 'DRAFT' }),
      // Drivers carry no region/type, so this stays a fleet-wide figure.
      Driver.countDocuments({ status: 'ON_TRIP' }),
      // Distinct values from the FULL fleet (unfiltered) so the dashboard
      // filter dropdowns always list every available choice.
      Vehicle.distinct('region'),
      Vehicle.distinct('type'),
    ]);

    const scopedTotal = availableVehicles + activeVehicles + inShopVehicles + retiredVehicles;
    const totalVehicles = status
      ? scopedTotal // only the selected status is non-zero, so this is its count
      : scopedTotal;

    // Fleet Utilization (%) = (Active Vehicles / Total Vehicles) * 100
    const fleetUtilization = totalVehicles > 0
      ? Math.round((activeVehicles / totalVehicles) * 100)
      : 0;

    return c.json({
      totalVehicles,
      activeVehicles,
      availableVehicles,
      inShopVehicles,
      retiredVehicles,
      activeTrips,
      pendingTrips,
      driversOnDuty,
      fleetUtilization,
      regions: (regions || []).filter(Boolean).sort(),
      vehicleTypes: (vehicleTypes || []).filter(Boolean).sort(),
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

    // Fetch ALL vehicles (no pagination/limit) so analytics always cover the
    // complete fleet; get Acq Cost, Name, Reg No, Type, Region, Status.
    const vehicles = await Vehicle.find().select('regNo name acqCost type region status');
    
    const analyticsResult = [];
    let overallOpCost = 0;

    for (const v of vehicles) {
      const stats = vehicleStatsMap.get(v._id.toString()) || { fuelCost: 0, maintCost: 0, expenses: 0, totalDistance: 0, totalLiters: 0, totalRevenue: 0 };
      
      const operationalCost = stats.fuelCost + stats.maintCost + stats.expenses;
      overallOpCost += operationalCost;

      // Fuel Efficiency = Distance / Fuel (km/L)
      const fuelEfficiency = stats.totalLiters > 0 ? (stats.totalDistance / stats.totalLiters).toFixed(2) : 0;

      // ROI = (Revenue - (Maintenance + Fuel)) / Acquisition Cost * 100
      // Per spec: Vehicle ROI = (Revenue - (Maintenance + Fuel)) / Acquisition Cost
      const maintPlusFuel = stats.maintCost + stats.fuelCost;
      const roi = v.acqCost > 0 && stats.totalRevenue > 0 
        ? ((stats.totalRevenue - maintPlusFuel) / v.acqCost * 100).toFixed(2)
        : v.acqCost > 0 
          ? ((-maintPlusFuel) / v.acqCost * 100).toFixed(2)  // Negative ROI if no revenue yet
          : 0;

      analyticsResult.push({
        vehicleId: v._id,
        regNo: v.regNo,
        name: v.name,
        type: v.type,
        region: v.region || null,
        status: v.status,
        fuelEfficiency: parseFloat(String(fuelEfficiency)),
        operationalCost,
        roi: parseFloat(String(roi)),
        acqCost: v.acqCost,
        totalRevenue: stats.totalRevenue,
        totalDistance: stats.totalDistance,
        totalLiters: stats.totalLiters,
        fuelCost: stats.fuelCost,
        maintCost: stats.maintCost,
      });
    }

    // Sort by operationalCost descending to find Top Costliest Vehicles
    const topCostliestVehicles = [...analyticsResult].sort((a, b) => b.operationalCost - a.operationalCost).slice(0, 5);

    // Per-driver figures for ALL drivers (previously analytics had no driver
    // breakdown at all). Trip counts come from the Trip collection itself;
    // `tripsRecorded` is the stored counter on the driver document.
    const [driverTripData, drivers] = await Promise.all([
      Trip.aggregate([
        {
          $group: {
            _id: '$driver',
            totalTrips: { $sum: 1 },
            completedTrips: { $sum: { $cond: [{ $eq: ['$status', 'COMPLETED'] }, 1, 0] } },
            totalDistance: { $sum: { $cond: [{ $eq: ['$status', 'COMPLETED'] }, '$plannedDistance', 0] } },
            totalRevenue: { $sum: { $cond: [{ $eq: ['$status', 'COMPLETED'] }, { $ifNull: ['$revenue', 0] }, 0] } },
          },
        },
      ]),
      Driver.find().select('name licenseNo category expiry safetyStatus status tripCompleted'),
    ]);
    const driverStatsMap = new Map(driverTripData.map((d: any) => [d._id?.toString(), d]));
    const driverDetails = drivers.map((d: any) => {
      const s = driverStatsMap.get(d._id.toString()) || { totalTrips: 0, completedTrips: 0, totalDistance: 0, totalRevenue: 0 };
      return {
        driverId: d._id,
        name: d.name,
        licenseNo: d.licenseNo,
        category: d.category,
        expiry: d.expiry,
        safetyStatus: d.safetyStatus,
        status: d.status,
        tripsRecorded: d.tripCompleted || 0,
        totalTrips: s.totalTrips || 0,
        completedTrips: s.completedTrips || 0,
        totalDistance: s.totalDistance || 0,
        totalRevenue: s.totalRevenue || 0,
      };
    });

    return c.json({
      overallOperationalCost: overallOpCost,
      topCostliestVehicles,
      vehicleDetails: analyticsResult,
      driverDetails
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
    const distribution = await Vehicle.aggregate([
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
    const distribution = await Trip.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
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
// EXPENSE BREAKDOWN (Fuel vs Toll vs Misc)
// ==========================================
export const getExpenseBreakdown = async (c: any) => {
  try {
    const [fuelTotal, expenseTotal] = await Promise.all([
      FuelLog.aggregate([
        { $group: { _id: null, total: { $sum: '$fuelCost' } } }
      ]),
      Expense.aggregate([
        { $group: { _id: null, totalToll: { $sum: '$toll' }, totalOther: { $sum: '$other' }, totalAll: { $sum: '$total' } } }
      ])
    ]);

    const toll = expenseTotal[0]?.totalToll || 0;
    const other = expenseTotal[0]?.totalOther || 0;
    // Expense.total = toll + other + linked maintenance cost, so the
    // maintenance-linked share is the remainder (previously omitted).
    const maintenance = Math.max(0, (expenseTotal[0]?.totalAll || 0) - toll - other);
    const fuelCost = fuelTotal[0]?.total || 0;

    return c.json({
      fuelCost,
      toll,
      other,
      maintenance,
      total: fuelCost + toll + other + maintenance
    });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
};
