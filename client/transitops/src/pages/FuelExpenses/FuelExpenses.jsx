import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { expenseAPI } from '../../services/api';
import { toast } from 'sonner';
import {
  Fuel,
  Droplets,
  TrendingUp,
  IndianRupee,
  AlertTriangle,
  Plus,
} from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import StatCard from '../../components/ui/StatCard';
import Tabs from '../../components/ui/Tabs';
import SearchInput from '../../components/ui/SearchInput';
import FilterBar from '../../components/ui/FilterBar';
import FuelLogTable from './components/FuelLogTable';
import ExpensesTable from './components/ExpensesTable';
import AddFuelLogModal from './components/AddFuelLogModal';
import AddExpenseModal from './components/AddExpenseModal';

const TABS = [
  { id: 'fuel', label: 'Fuel Logs' },
  { id: 'expenses', label: 'Other Expenses' },
];

const FuelExpenses = () => {
  const [activeTab, setActiveTab] = useState('fuel');
  const [fuelLogs, setFuelLogs] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddFuelModal, setShowAddFuelModal] = useState(false);
  const [showAddExpenseModal, setShowAddExpenseModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { isFleetManager, isFinancialAnalyst, isAdmin } = useAuth();

  const canManage = isFinancialAnalyst || isFleetManager || isAdmin;

  const fetchData = useCallback(async () => {
    try {
      const [fuelRes, expRes] = await Promise.all([
        expenseAPI.getFuelLogs(),
        expenseAPI.getAll(),
      ]);
      setFuelLogs(fuelRes.data);
      setExpenses(expRes.data);
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Failed to load fuel & expense data');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (canManage) {
      const id = queueMicrotask(() => fetchData());
      return () => clearTimeout(id);
    }
  }, [fetchData, canManage]);

  const filteredFuelLogs = useMemo(() => {
    if (!searchQuery.trim()) return fuelLogs;
    const q = searchQuery.toLowerCase();
    return fuelLogs.filter(
      (l) => l.vehicle?.name?.toLowerCase().includes(q) || l.vehicle?.regNo?.toLowerCase().includes(q)
    );
  }, [fuelLogs, searchQuery]);

  const filteredExpenses = useMemo(() => {
    if (!searchQuery.trim()) return expenses;
    const q = searchQuery.toLowerCase();
    return expenses.filter(
      (e) =>
        e.vehicle?.name?.toLowerCase().includes(q) ||
        e.vehicle?.regNo?.toLowerCase().includes(q) ||
        e.trip?.tripNo?.toLowerCase().includes(q) ||
        e.trip?.source?.toLowerCase().includes(q) ||
        e.trip?.destination?.toLowerCase().includes(q)
    );
  }, [expenses, searchQuery]);

  const totalFuelLiters = fuelLogs.reduce((sum, l) => sum + (l.liters || 0), 0);
  const totalFuelCost = fuelLogs.reduce((sum, l) => sum + (l.fuelCost || 0), 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + (e.total || 0), 0);
  const avgFuelRate = totalFuelLiters > 0 ? totalFuelCost / totalFuelLiters : 0;

  const handleAddFuel = async (data) => {
    try {
      await expenseAPI.addFuelLog(data);
      toast.success('Fuel log added successfully');
      setShowAddFuelModal(false);
      fetchData();
    } catch (err) {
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
      toast.error(err?.response?.data?.error || 'Failed to add expense');
    }
  };

  if (!canManage) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-8 h-8 text-red-500" />
          </div>
          <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-2">Access Restricted</h2>
          <p className="text-[var(--text-secondary)]">Only Financial Analysts and Fleet Managers can access this page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Fuel & Expenses"
        subtitle="Track fuel consumption, tolls, and miscellaneous costs"
        actions={
          <div className="flex items-center gap-3">
            {activeTab === 'fuel' && (
              <button onClick={() => setShowAddFuelModal(true)} className="btn-primary">
                <Plus className="w-5 h-5" />
                Add Fuel Log
              </button>
            )}
            {activeTab === 'expenses' && (
              <button onClick={() => setShowAddExpenseModal(true)} className="btn-primary">
                <Plus className="w-5 h-5" />
                Add Expense
              </button>
            )}
          </div>
        }
      />

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          icon={Droplets}
          label="Total Fuel Volume"
          value={`${totalFuelLiters.toFixed(1)} L`}
          index={0}
        />
        <StatCard
          icon={Fuel}
          label="Total Fuel Cost"
          value={`₹${totalFuelCost.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`}
          tone="info"
          index={1}
        />
        <StatCard
          icon={TrendingUp}
          label="Avg Fuel Rate"
          value={`₹${avgFuelRate.toFixed(2)}/L`}
          index={2}
        />
        <StatCard
          icon={IndianRupee}
          label="Other Expenses"
          value={`₹${totalExpenses.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`}
          tone="danger"
          index={3}
        />
      </div>

      {/* Tabs */}
      <Tabs tabs={TABS} active={activeTab} onChange={setActiveTab} />

      {/* Search */}
      <SearchInput
        value={searchQuery}
        onChange={setSearchQuery}
        placeholder={activeTab === 'fuel' ? 'Search by vehicle...' : 'Search vehicle, trip...'}
      />

      {searchQuery && (
        <FilterBar
          activeFilters={[{ label: `Search: ${searchQuery}` }]}
          onClear={() => setSearchQuery('')}
        />
      )}

      {/* Content */}
      {isLoading ? (
        <div className="text-[var(--text-secondary)] py-20 text-center">Loading fuel & expense data…</div>
      ) : (
        <>
          {activeTab === 'fuel' ? <FuelLogTable logs={filteredFuelLogs} /> : <ExpensesTable expenses={filteredExpenses} />}
        </>
      )}

      {/* Modals */}
      {showAddFuelModal && <AddFuelLogModal onClose={() => setShowAddFuelModal(false)} onSave={handleAddFuel} />}
      {showAddExpenseModal && <AddExpenseModal onClose={() => setShowAddExpenseModal(false)} onSave={handleAddExpense} />}
    </div>
  );
};

export default FuelExpenses;
