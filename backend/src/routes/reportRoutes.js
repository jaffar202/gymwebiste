import express from '../utils/expressLoader.js';
import { getReportData } from '../controllers/reportController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/data', getReportData);

export default router;

