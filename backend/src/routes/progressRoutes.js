import express from '../utils/expressLoader.js';
import { 
  getRecords, 
  createRecord, 
  updateRecord, 
  deleteRecord, 
  compareProgress 
} from '../controllers/progressController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/compare', compareProgress);
router.route('/')
  .get(getRecords)
  .post(createRecord);

router.route('/:id')
  .put(updateRecord)
  .delete(deleteRecord);

export default router;

