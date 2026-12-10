import express from '../utils/expressLoader.js';
import { 
  getExercises, 
  getExerciseById, 
  createCustomExercise 
} from '../controllers/exerciseController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getExercises);
router.get('/:id', getExerciseById);
router.post('/', protect, createCustomExercise);

export default router;
