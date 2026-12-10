import dbService from '../services/dataService.js';

// @desc    Get all exercises
// @route   GET /api/exercises
// @access  Public or Private
export const getExercises = async (req, res) => {
  try {
    const { category, muscleGroup, difficulty, search } = req.query;
    let exercises = await dbService.exercises.find({}, { name: 1 });

    if (category && category !== 'All') {
      exercises = exercises.filter(e => e.category === category);
    }

    if (muscleGroup && muscleGroup !== 'All') {
      exercises = exercises.filter(e => e.muscleGroup === muscleGroup);
    }

    if (difficulty && difficulty !== 'All') {
      exercises = exercises.filter(e => e.difficulty === difficulty);
    }

    if (search) {
      const q = search.toLowerCase();
      exercises = exercises.filter(e => 
        e.name.toLowerCase().includes(q) ||
        e.muscleGroup.toLowerCase().includes(q) ||
        (e.equipment && e.equipment.toLowerCase().includes(q))
      );
    }

    return res.status(200).json({
      success: true,
      count: exercises.length,
      exercises
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single exercise
// @route   GET /api/exercises/:id
// @access  Public
export const getExerciseById = async (req, res) => {
  try {
    const exercise = await dbService.exercises.findById(req.params.id);
    if (!exercise) {
      return res.status(404).json({ success: false, message: 'Exercise not found' });
    }
    return res.status(200).json({ success: true, exercise });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create custom exercise
// @route   POST /api/exercises
// @access  Private
export const createCustomExercise = async (req, res) => {
  try {
    const { name, category, muscleGroup, equipment, difficulty, instructions, caloriesPerMinute } = req.body;

    if (!name || !category || !muscleGroup) {
      return res.status(400).json({ success: false, message: 'Please provide Name, Category, and Muscle Group.' });
    }

    const newExercise = await dbService.exercises.create({
      name,
      category,
      muscleGroup,
      equipment: equipment || 'Bodyweight',
      difficulty: difficulty || 'Intermediate',
      instructions: Array.isArray(instructions) ? instructions : [instructions || 'Perform with controlled tempo and strict form.'],
      caloriesPerMinute: Number(caloriesPerMinute) || 8,
      isCustom: true,
      userId: req.user ? req.user._id : null
    });

    return res.status(201).json({
      success: true,
      message: 'Custom exercise created successfully',
      exercise: newExercise
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

