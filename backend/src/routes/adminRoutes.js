import express from '../utils/expressLoader.js';
import { 
  getAdminDashboard, 
  getAllUsers, 
  toggleUserStatus, 
  updateUserRole, 
  deleteUser, 
  getAllTickets, 
  updateTicket, 
  getSystemReports 
} from '../controllers/adminController.js';
import { protect, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Require both authentication and admin role
router.use(protect, requireAdmin);

router.get('/dashboard', getAdminDashboard);
router.get('/users', getAllUsers);
router.put('/users/:id/toggle-status', toggleUserStatus);
router.put('/users/:id/role', updateUserRole);
router.delete('/users/:id', deleteUser);
router.get('/support', getAllTickets);
router.put('/support/:id', updateTicket);
router.get('/reports', getSystemReports);

export default router;

