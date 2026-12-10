import express from '../utils/expressLoader.js';
import { 
  getReminders, 
  createReminder, 
  updateReminder, 
  deleteReminder 
} from '../controllers/reminderController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getReminders)
  .post(createReminder);

router.route('/:id')
  .put(updateReminder)
  .delete(deleteReminder);

export default router;

