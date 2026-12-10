import express from '../utils/expressLoader.js';
import { 
  getEntries, 
  createEntry, 
  updateEntry, 
  deleteEntry, 
  getDailySummary 
} from '../controllers/nutritionController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/daily-summary', getDailySummary);
router.route('/')
  .get(getEntries)
  .post(createEntry);

router.route('/:id')
  .put(updateEntry)
  .delete(deleteEntry);

export default router;

