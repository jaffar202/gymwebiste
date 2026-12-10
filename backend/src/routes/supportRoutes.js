import express from '../utils/expressLoader.js';
import { 
  getUserTickets, 
  createTicket, 
  addReply 
} from '../controllers/supportController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getUserTickets)
  .post(createTicket);

router.post('/:id/reply', addReply);

export default router;

