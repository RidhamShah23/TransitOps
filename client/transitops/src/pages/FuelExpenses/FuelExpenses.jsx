import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { expenseAPI } from '../../services/api';
import { toast } from 'sonner';
import {
  Fuel,
  Receipt,
  Plus,
  Search,
  RefreshCw,
  Droplets,
  IndianRupee,
  AlertTriangle,
  TrendingUp,
} from 'lucide-react';
import FuelLogTable from './components/FuelLogTable';
import ExpensesTable from './components/ExpensesTable';
import { FuelLogDrawer, ExpenseDrawer } from './components/RecordDrawers';
import { formatCurrency } from '../../utils/format';
import AddFuelLogModal from './components/AddFuelLogModal';
import AddExpenseModal from './components/AddExpenseModal';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import StatCard from '../../components/dashboard/StatCard';

const TABS = [
  { id: 'fuel', label: 'Fuel Logs', icon: Fuel },
  { id: 'expenses', label: 'Other Expenses', icon: Receipt },
];

// KPI configs use brand colors
const KPI_CONFIGS = {
  fuel: [
    { label: 'Total Fuel Volume', icon: Droplets, colorKey: 'brand' },
    { label: 'Total Fuel Cost', icon: Fuel, colorKey: 'brand' },
    { label: 'Avg Fuel Rate', icon: TrendingUp, colorKey: 'info' },
    { label: 'Other Expenses', icon: IndianRupee, colorKey: 'danger' },
  ],
};

const FuelExpenses = () => {
  const [activeTab, setActiveTab] = useState('fuel');
  const [fuelLogs, setFuelLogs] = useState([]);
  const [filteredFuelLogs, setFilteredFuelLogs] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [filteredExpenses, setFilteredExpenses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddFuelModal, setShowAddFuelModal] = useState(false);
  const [showAddExpenseModal, setShowAddExpenseModal] = useState(false);
  const [selectedFuelLog, setSelectedFuelLog] = useState(null);
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const { isFleetManager, isFinancialAnalyst, isAdmin } = useAuth();

  // Backend: reads for ADMIN/FLEET_MANAGER/FINANCIAL_ANALYST, writes for
  // FLEET_MANAGER/FINANCIAL_ANALYST only (Admin is read-only here).
  const canManage = isFinancialAnalyst || isFleetManager;
  const canView = canManage || isAdmin;

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [fuelRes, expRes] = await Promise.all([
        expenseAPI.getFuelLogs(),
        expenseAPI.getAll(),
      ]);
      setFuelLogs(fuelRes.data);
      setExpenses(expRes.data);
    } catch (err) {
      console.error('Failed to load fuel & expense data:', err?.response?.data?.error || err.message);
      toast.error(err?.response?.data?.error || 'Failed to load fuel & expense data');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (canView) fetchData();
  }, [fetchData, canView]);

  // Filter fuel logs by search
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredFuelLogs(fuelLogs);
      return;
    }
    const q = searchQuery.toLowerCase();
    setFilteredFuelLogs(
      fuelLogs.filter(
        (l) =>
          l.vehicle?.name?.toLowerCase().includes(q) ||
          l.vehicle?.regNo?.toLowerCase().includes(q)
      )
    );
  }, [fuelLogs, searchQuery]);

  // Filter expenses by search
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredExpenses(expenses);
      return;
    }
    const q = searchQuery.toLowerCase();
    setFilteredExpenses(
      expenses.filter(
        (e) =>
          e.vehicle?.name?.toLowerCase().includes(q) ||
          e.vehicle?.regNo?.toLowerCase().includes(q) ||
          e.trip?.tripNo?.toLowerCase().includes(q) ||
          e.trip?.source?.toLowerCase().includes(q) ||
          e.trip?.destination?.toLowerCase().includes(q)
      )
    );
  }, [expenses, searchQuery]);

  const handleAddFuel = async (data) => {
    try {
      await expenseAPI.addFuelLog(data);
      toast.success('Fuel log added successfully');
      setShowAddFuelModal(false);
      fetchData();
    } catch (err) {
      console.error('Failed to add fuel log:', err?.response?.data?.error || err.message);
      toast.error(err?.response?.data?.error || 'Failed to add fuel log');
    }
  };

  const handleAddExpense = async (data) => {
    try {
      await expenseAPI.create(data);
      toast.success('Expense added successfully');
      setShowAddExpenseModal(false);
      fetchData();
    } catch (err) {
      console.error('Failed to add expense:', err?.response?.data?.error || err.message);
      toast.error(err?.response?.data?.error || 'Failed to add expense');
    }
  };

  // Stats
  const totalFuelLiters = fuelLogs.reduce((sum, l) => sum + (l.liters || 0), 0);
  const totalFuelCost = fuelLogs.reduce((sum, l) => sum + (l.fuelCost || 0), 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + (e.total || 0), 0);
  const avgFuelRate = totalFuelLiters > 0 ? totalFuelCost / totalFuelLiters : 0;

  if (!canView) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 rounded-2xl bg-red-100 flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-8 h-8 text-red-500" />
          </div>
          <h2 className="text-2xl font-bold text-[var(--text-main)] mb-2">Access Restricted</h2>
          <p className="text-[var(--text-muted)]">
            Only Financial Analysts and Fleet Managers can access this page.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[var(--text-primary)] tracking-tight">Fuel & Expenses</h1>
          <p className="mt-1 text-[var(--text-secondary)]">
            Track fuel consumption, tolls, and miscellaneous costs
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchData}
            disabled={isLoading}
            className="btn-ghost"
            title="Refresh"
          >
            <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          {canManage && activeTab === 'fuel' && (
            <button
              onClick={() => setShowAddFuelModal(true)}
              className="btn-primary"
            >
              <Fuel className="w-5 h-5" />
              Add Fuel Log
            </button>
          )}
          {canManage && activeTab === 'expenses' && (
            <button
              onClick={() => setShowAddExpenseModal(true)}
              className="btn-primary"
            >
              <Receipt className="w-5 h-5" />
              Add Expense
            </button>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          label="Total Fuel Volume"
          value={`${totalFuelLiters.toFixed(1)} L`}
          tone="blue"
          sub={`${fuelLogs.length} refuelling record${fuelLogs.length !== 1 ? 's' : ''}`}
          icon={Droplets}
        />
        <StatCard
          label="Total Fuel Cost"
          value={formatCurrency(totalFuelCost)}
          tone="brand"
          sub="All fuel logs combined"
          icon={Fuel}
        />
        <StatCard
          label="Avg Fuel Rate"
          value={totalFuelLiters > 0 ? `₹${avgFuelRate.toFixed(2)}/L` : '—'}
          tone="violet"
          sub="Blended across all logs"
          icon={TrendingUp}
        />
        <StatCard
          label="Other Expenses"
          value={formatCurrency(totalExpenses)}
          tone="red"
          sub={`${expenses.length} expense record${expenses.length !== 1 ? 's' : ''} (toll + other)`}
          icon={IndianRupee}
        />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-2xl bg-[var(--color-surface-100)] border border-[var(--card-border)] w-fit">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 ${
                activeTab === tab.id
                  ? 'bg-white text-[var(--color-brand-700)] shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Search */}
      <div className="relative flex-1 max-w-xs">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-tertiary)]" />
        <input
          type="text"
          placeholder={activeTab === 'fuel' ? 'Search by vehicle...' : 'Search vehicle, trip...'}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="input-base pl-11 pr-4 py-2.5"
        />
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <LoadingSpinner size="lg" />
        </div>
      ) : (
        <>
          {activeTab === 'fuel' && <FuelLogTable logs={filteredFuelLogs} onView={setSelectedFuelLog} />}
          {activeTab === 'expenses' && <ExpensesTable expenses={filteredExpenses} onView={setSelectedExpense} />}
        </>
      )}

      {/* Record detail drawers */}
      <FuelLogDrawer log={selectedFuelLog} onClose={() => setSelectedFuelLog(null)} />
      <ExpenseDrawer expense={selectedExpense} onClose={() => setSelectedExpense(null)} />

      {/* Modals */}
      {showAddFuelModal && (
        <AddFuelLogModal
          onClose={() => setShowAddFuelModal(false)}
          onSave={handleAddFuel}
        />
      )}
      {showAddExpenseModal && (
        <AddExpenseModal
          onClose={() => setShowAddExpenseModal(false)}
          onSave={handleAddExpense}
        />
      )}
    </div>
  );
};

export default FuelExpenses;
