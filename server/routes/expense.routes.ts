import { Hono } from 'hono';
import { authMiddleware, requireRole } from '../middleware/auth.middleware';
import { 
  getFuelLogs, 
  addFuelLog, 
  getExpenses, 
  addExpense 
} from '../controllers/expense.controller';

export const expenseRoutes = new Hono();

// Apply auth middleware
expenseRoutes.use('/*', authMiddleware);

// FUEL LOGS ROUTES (Admin read-only)
expenseRoutes.get('/fuel', requireRole('ADMIN', 'FINANCIAL_ANALYST', 'FLEET_MANAGER'), getFuelLogs);
expenseRoutes.post('/fuel', requireRole('FINANCIAL_ANALYST', 'FLEET_MANAGER'), addFuelLog);

// OTHER EXPENSES ROUTES (Admin read-only)
expenseRoutes.get('/', requireRole('ADMIN', 'FINANCIAL_ANALYST', 'FLEET_MANAGER'), getExpenses);
expenseRoutes.post('/', requireRole('FINANCIAL_ANALYST', 'FLEET_MANAGER'), addExpense);
