import dbService from '../services/dataService.js';
import { hashPassword } from '../utils/security.js';

export const seedDatabase = async () => {
  try {
    const existingUsers = await dbService.users.find({});
    if (existingUsers.length > 0) {
      console.log('[FITTRACK PRO] Database already populated. Skipping initial seed.');
      return;
    }

    console.log('[FITTRACK PRO] Seeding initial database with luxury demo content...');

    const adminPassword = await hashPassword('Admin123!');
    const demoPassword = await hashPassword('Demo123!');

    // 1. Create Admin
    const adminUser = await dbService.users.create({
      name: 'Alexander Vance',
      username: 'admin',
      email: 'admin@fittrack.com',
      password: adminPassword,
      role: 'admin',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
      height: 185,
      currentWeight: 84.0,
      targetWeight: 82.0,
      unitPreference: 'metric',
      fitnessLevel: 'Elite',
      bio: 'Head Performance Coach and FITTRACK PRO Master Director.',
      isActive: true,
      notificationsEnabled: true
    });

    // 2. Create Demo Athlete User
    const demoUser = await dbService.users.create({
      name: 'Marcus Sterling',
      username: 'marcus_fit',
      email: 'demo@fittrack.com',
      password: demoPassword,
      role: 'user',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
      height: 182,
      currentWeight: 81.5,
      targetWeight: 77.0,
      unitPreference: 'metric',
      fitnessLevel: 'Advanced',
      bio: 'Competitive athlete dedicated to continuous progress and precision tracking.',
      isActive: true,
      notificationsEnabled: true
    });

    // 3. Seed Comprehensive Exercise Library
    const exercisesList = [
      // Chest
      {
        name: 'Barbell Bench Press',
        category: 'Strength',
        muscleGroup: 'Chest',
        equipment: 'Barbell',
        difficulty: 'Intermediate',
        instructions: ['Lie flat on the bench with feet pinned to the floor.', 'Grip the barbell slightly wider than shoulder-width.', 'Lower bar smoothly to mid-chest, keeping elbows at 45 degrees.', 'Press explosively to lockout.'],
        defaultSets: 4,
        defaultReps: 8,
        caloriesPerMinute: 9
      },
      {
        name: 'Incline Dumbbell Press',
        category: 'Strength',
        muscleGroup: 'Chest',
        equipment: 'Dumbbell',
        difficulty: 'Intermediate',
        instructions: ['Set bench to 30-45 degrees.', 'Press dumbbells upward while maintaining scapular retraction.', 'Lower with a controlled 3-second eccentric phase.'],
        defaultSets: 3,
        defaultReps: 10,
        caloriesPerMinute: 8.5
      },
      {
        name: 'Cable Chest Flyes',
        category: 'Strength',
        muscleGroup: 'Chest',
        equipment: 'Cable',
        difficulty: 'Beginner',
        instructions: ['Stand centered between pulleys.', 'Bring handles together in a hugging motion.', 'Squeeze pecs hard at peak contraction.'],
        defaultSets: 3,
        defaultReps: 12,
        caloriesPerMinute: 7
      },
      // Back
      {
        name: 'Barbell Deadlift',
        category: 'Strength',
        muscleGroup: 'Back',
        equipment: 'Barbell',
        difficulty: 'Advanced',
        instructions: ['Stand with midfoot under barbell.', 'Hinge hips back, grip bar firmly, engage lats and brace core.', 'Drive through floor, extending hips and knees simultaneously.'],
        defaultSets: 4,
        defaultReps: 5,
        caloriesPerMinute: 11
      },
      {
        name: 'Neutral Grip Pull-Up',
        category: 'Strength',
        muscleGroup: 'Back',
        equipment: 'Bodyweight',
        difficulty: 'Intermediate',
        instructions: ['Hang from neutral grip handles with full extension.', 'Pull chest up to handle level using lats.', 'Lower smoothly under control.'],
        defaultSets: 4,
        defaultReps: 10,
        caloriesPerMinute: 9.5
      },
      {
        name: 'Seated Cable Row',
        category: 'Strength',
        muscleGroup: 'Back',
        equipment: 'Cable',
        difficulty: 'Beginner',
        instructions: ['Sit upright, knees slightly bent.', 'Pull V-bar into lower ribcage, driving elbows back.', 'Extend arms forward without rounding lower back.'],
        defaultSets: 3,
        defaultReps: 12,
        caloriesPerMinute: 7.5
      },
      // Legs
      {
        name: 'Barbell Back Squat',
        category: 'Strength',
        muscleGroup: 'Legs',
        equipment: 'Barbell',
        difficulty: 'Advanced',
        instructions: ['Rest bar across upper traps.', 'Descend by breaking at hips and knees until thighs are parallel.', 'Drive up through midfoot while keeping chest proud.'],
        defaultSets: 4,
        defaultReps: 6,
        caloriesPerMinute: 11.5
      },
      {
        name: 'Bulgarian Split Squat',
        category: 'Strength',
        muscleGroup: 'Legs',
        equipment: 'Dumbbell',
        difficulty: 'Advanced',
        instructions: ['Place rear foot elevated on a bench.', 'Lower pelvis until front thigh is parallel to floor.', 'Drive through front heel to return to top.'],
        defaultSets: 3,
        defaultReps: 10,
        caloriesPerMinute: 9
      },
      {
        name: 'Leg Press',
        category: 'Strength',
        muscleGroup: 'Legs',
        equipment: 'Machine',
        difficulty: 'Beginner',
        instructions: ['Sit in machine with feet shoulder-width apart on sled.', 'Lower weight until knees are at 90 degrees.', 'Press sled back up without locking knees.'],
        defaultSets: 4,
        defaultReps: 12,
        caloriesPerMinute: 8
      },
      // Shoulders
      {
        name: 'Overhead Barbell Military Press',
        category: 'Strength',
        muscleGroup: 'Shoulders',
        equipment: 'Barbell',
        difficulty: 'Intermediate',
        instructions: ['Hold bar at clavicle level.', 'Brace core and glutes tight.', 'Press bar vertically overhead in a straight path.'],
        defaultSets: 4,
        defaultReps: 8,
        caloriesPerMinute: 8
      },
      {
        name: 'Dumbbell Lateral Raise',
        category: 'Strength',
        muscleGroup: 'Shoulders',
        equipment: 'Dumbbell',
        difficulty: 'Beginner',
        instructions: ['Stand with slight forward torso tilt.', 'Raise dumbbells out to sides until parallel to floor.', 'Lower with deliberate control.'],
        defaultSets: 4,
        defaultReps: 15,
        caloriesPerMinute: 6.5
      },
      // Arms
      {
        name: 'Barbell Bicep Curl',
        category: 'Strength',
        muscleGroup: 'Arms',
        equipment: 'Barbell',
        difficulty: 'Beginner',
        instructions: ['Stand with elbows pinned to ribs.', 'Curl bar up toward shoulders without swinging torso.', 'Lower slowly to full extension.'],
        defaultSets: 3,
        defaultReps: 10,
        caloriesPerMinute: 7
      },
      {
        name: 'Tricep Rope Pushdown',
        category: 'Strength',
        muscleGroup: 'Arms',
        equipment: 'Cable',
        difficulty: 'Beginner',
        instructions: ['Attach rope to high pulley.', 'Push hands down and flare rope outwards at the bottom.', 'Control weight back up.'],
        defaultSets: 3,
        defaultReps: 12,
        caloriesPerMinute: 6.5
      },
      // Core & Functional
      {
        name: 'Hanging Leg Raise',
        category: 'Strength',
        muscleGroup: 'Core',
        equipment: 'Bodyweight',
        difficulty: 'Intermediate',
        instructions: ['Hang from bar with overhand grip.', 'Raise straight legs or knees up to chest level.', 'Lower without swinging.'],
        defaultSets: 3,
        defaultReps: 15,
        caloriesPerMinute: 7
      },
      {
        name: 'Kettlebell Russian Twist',
        category: 'HIIT',
        muscleGroup: 'Core',
        equipment: 'Kettlebell',
        difficulty: 'Beginner',
        instructions: ['Sit on floor with knees bent and feet elevated.', 'Rotate kettlebell across torso side-to-side.'],
        defaultSets: 3,
        defaultReps: 20,
        caloriesPerMinute: 8.5
      },
      // Cardio & HIIT
      {
        name: 'Assault Bike Sprint Intervals',
        category: 'HIIT',
        muscleGroup: 'Full Body',
        equipment: 'Cardio Machine',
        difficulty: 'Advanced',
        instructions: ['20 seconds maximum effort sprint.', '40 seconds low intensity recovery spin.', 'Repeat for 8-10 cycles.'],
        defaultSets: 10,
        defaultReps: 1,
        caloriesPerMinute: 16
      },
      {
        name: 'Treadmill Incline Tempo Run',
        category: 'Endurance',
        muscleGroup: 'Legs',
        equipment: 'Cardio Machine',
        difficulty: 'Intermediate',
        instructions: ['Set incline to 3-5%.', 'Maintain steady aerobic pace at 75-80% max heart rate for 30 minutes.'],
        defaultSets: 1,
        defaultReps: 1,
        caloriesPerMinute: 12
      },
      {
        name: 'Rowing Ergometer Intervals',
        category: 'Cardio',
        muscleGroup: 'Full Body',
        equipment: 'Cardio Machine',
        difficulty: 'Intermediate',
        instructions: ['500m high-power sprint row.', '1 minute rest. Repeat for 5 rounds.'],
        defaultSets: 5,
        defaultReps: 1,
        caloriesPerMinute: 14
      }
    ];

    for (const ex of exercisesList) {
      await dbService.exercises.create(ex);
    }

    // 4. Seed Past 14 Days of Workouts for Marcus Sterling
    const pastWorkouts = [
      { name: 'Push Hypertrophy', ex: 'Barbell Bench Press', cat: 'Strength', sets: 4, reps: 8, wt: 102.5, dur: 55, cal: 480, daysAgo: 0 },
      { name: 'Push Hypertrophy', ex: 'Incline Dumbbell Press', cat: 'Strength', sets: 3, reps: 10, wt: 36, dur: 45, cal: 390, daysAgo: 0 },
      { name: 'HIIT Conditioning', ex: 'Assault Bike Sprint Intervals', cat: 'HIIT', sets: 10, reps: 1, wt: 0, dur: 25, cal: 380, daysAgo: 1 },
      { name: 'Heavy Pull Session', ex: 'Barbell Deadlift', cat: 'Strength', sets: 4, reps: 5, wt: 175, dur: 60, cal: 540, daysAgo: 2 },
      { name: 'Heavy Pull Session', ex: 'Neutral Grip Pull-Up', cat: 'Strength', sets: 4, reps: 10, wt: 15, dur: 40, cal: 360, daysAgo: 2 },
      { name: 'Leg Day Annihilation', ex: 'Barbell Back Squat', cat: 'Strength', sets: 4, reps: 6, wt: 140, dur: 65, cal: 590, daysAgo: 4 },
      { name: 'Leg Day Annihilation', ex: 'Bulgarian Split Squat', cat: 'Strength', sets: 3, reps: 10, wt: 24, dur: 40, cal: 370, daysAgo: 4 },
      { name: 'Endurance Aerobic Base', ex: 'Treadmill Incline Tempo Run', cat: 'Endurance', sets: 1, reps: 1, wt: 0, dur: 40, cal: 460, daysAgo: 5 },
      { name: 'Shoulder & Arm Sculpt', ex: 'Overhead Barbell Military Press', cat: 'Strength', sets: 4, reps: 8, wt: 65, dur: 50, cal: 410, daysAgo: 6 },
      { name: 'Cardio Engine', ex: 'Rowing Ergometer Intervals', cat: 'Cardio', sets: 5, reps: 1, wt: 0, dur: 30, cal: 395, daysAgo: 7 },
      { name: 'Full Body Mobility', ex: 'Kettlebell Russian Twist', cat: 'Flexibility', sets: 3, reps: 20, wt: 16, dur: 35, cal: 260, daysAgo: 8 },
      { name: 'Push Power', ex: 'Barbell Bench Press', cat: 'Strength', sets: 5, reps: 5, wt: 105, dur: 60, cal: 510, daysAgo: 10 }
    ];

    for (const item of pastWorkouts) {
      const d = new Date();
      d.setDate(d.getDate() - item.daysAgo);
      await dbService.workouts.create({
        userId: demoUser._id,
        workoutName: item.name,
        exerciseName: item.ex,
        category: item.cat,
        sets: item.sets,
        repetitions: item.reps,
        weight: item.wt,
        duration: item.dur,
        caloriesBurned: item.cal,
        intensity: 'High',
        notes: 'Exceptional form, sustained high power output throughout sets.',
        workoutDate: d,
        completed: true
      });
    }

    // 5. Seed Past 7 Days of Nutrition
    const foods = [
      { name: 'Organic Steel Cut Oats with Whey & Blueberries', type: 'Breakfast', qty: 1, unit: 'bowl', cal: 480, p: 42, c: 58, f: 9 },
      { name: 'Grilled Chicken Breast with Quinoa & Broccoli', type: 'Lunch', qty: 1, unit: 'plate', cal: 620, p: 58, c: 64, f: 14 },
      { name: 'Wild Caught Atlantic Salmon with Sweet Potato', type: 'Dinner', qty: 1, unit: 'fillet', cal: 690, p: 52, c: 60, f: 24 },
      { name: 'Greek Yogurt Parfait with Raw Honey & Almonds', type: 'Snacks', qty: 1, unit: 'cup', cal: 310, p: 26, c: 28, f: 10 },
      { name: 'Post-Workout Isolate Shake with Banana', type: 'Snacks', qty: 1, unit: 'shake', cal: 280, p: 35, c: 30, f: 3 }
    ];

    for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
      const d = new Date();
      d.setDate(d.getDate() - dayOffset);
      for (const f of foods) {
        await dbService.nutrition.create({
          userId: demoUser._id,
          foodName: f.name,
          mealType: f.type,
          quantity: f.qty,
          unit: f.unit,
          calories: f.cal,
          protein: f.p,
          carbohydrates: f.c,
          fats: f.f,
          date: d,
          notes: 'High nutrient density meal aligned with macro targets.'
        });
      }
    }

    // 6. Seed Progress Records (10-week history showing transformation)
    const progressHistory = [
      { weeksAgo: 10, weight: 86.5, chest: 108, waist: 91, arm: 38.5, hip: 102, lift: 95 },
      { weeksAgo: 8, weight: 85.2, chest: 109, waist: 89.5, arm: 39.0, hip: 101, lift: 100 },
      { weeksAgo: 6, weight: 84.0, chest: 110, waist: 88.0, arm: 39.5, hip: 100, lift: 102.5 },
      { weeksAgo: 4, weight: 83.1, chest: 111, waist: 86.5, arm: 40.0, hip: 99, lift: 105 },
      { weeksAgo: 2, weight: 82.2, chest: 112, waist: 85.0, arm: 40.5, hip: 98, lift: 107.5 },
      { weeksAgo: 0, weight: 81.5, chest: 112.5, waist: 84.0, arm: 41.0, hip: 97.5, lift: 110 }
    ];

    for (const p of progressHistory) {
      const d = new Date();
      d.setDate(d.getDate() - (p.weeksAgo * 7));
      await dbService.progress.create({
        userId: demoUser._id,
        date: d,
        weight: p.weight,
        height: 182,
        chest: p.chest,
        waist: p.waist,
        arm: p.arm,
        hip: p.hip,
        runTime: 21.5, // 5k time
        liftWeight: p.lift,
        notes: `Weekly check-in: Body fat down, muscle definition and pressing strength markedly improved.`
      });
    }

    // 7. Seed Fitness Goals
    const goalsList = [
      {
        title: 'Weekly Workout Consistency',
        category: 'Workout Frequency',
        targetValue: 5,
        currentValue: 4,
        unit: 'sessions/week',
        status: 'active',
        progressPercentage: 80,
        notes: 'Targeting 5 intense sessions per week across strength and cardio.'
      },
      {
        title: 'Bench Press PR 120kg',
        category: 'Strength Performance',
        targetValue: 120,
        currentValue: 110,
        unit: 'kg',
        status: 'active',
        progressPercentage: 92,
        notes: 'Aiming for 120kg 1RM clean bench press by end of cycle.'
      },
      {
        title: 'Lean Target Bodyweight 77kg',
        category: 'Weight Loss',
        targetValue: 77,
        currentValue: 81.5,
        unit: 'kg',
        status: 'active',
        progressPercentage: 70,
        notes: 'Dropping to 77kg while preserving lean muscle mass.'
      },
      {
        title: 'Sub-45 Minute 10K Run',
        category: 'Running Distance',
        targetValue: 10,
        currentValue: 10,
        unit: 'km',
        status: 'completed',
        progressPercentage: 100,
        notes: 'Clocked in at 44:12 on outdoor track course.'
      }
    ];

    for (const g of goalsList) {
      await dbService.goals.create({
        userId: demoUser._id,
        ...g
      });
    }

    // 8. Seed Notifications & Reminders
    await dbService.notifications.create({
      userId: demoUser._id,
      title: 'Weekly Performance Milestone',
      message: 'You have completed 4 intense workouts this week! Only 1 session left to hit your weekly target.',
      type: 'workout',
      link: '/app/workouts'
    });

    await dbService.notifications.create({
      userId: demoUser._id,
      title: 'New PR Achieved!',
      message: 'Your Bench Press has reached 110 kg (+2.5 kg increase). Elite tier trajectory.',
      type: 'goal',
      link: '/app/progress'
    });

    await dbService.reminders.create({
      userId: demoUser._id,
      title: 'Morning Push Workout',
      type: 'workout',
      time: '07:30',
      days: ['Mon', 'Wed', 'Fri'],
      isActive: true,
      notes: 'Pre-workout coffee and dynamic shoulder warmups.'
    });

    await dbService.reminders.create({
      userId: demoUser._id,
      title: 'Hydration & Post-Workout Nutrition',
      type: 'meal',
      time: '12:30',
      days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      isActive: true,
      notes: 'Minimum 50g protein and 1 liter of electrolyte water.'
    });

    // 9. Seed Sample Support Tickets
    await dbService.support.create({
      userId: demoUser._id,
      userName: demoUser.name,
      userEmail: demoUser.email,
      subject: 'Inquiry regarding Apple Watch and Polar H10 heart rate sync',
      category: 'Feature',
      priority: 'Medium',
      status: 'In Progress',
      message: 'Hello FITTRACK team, is direct Bluetooth connectivity for Polar H10 chest straps coming in the next release?',
      replies: [
        {
          sender: 'Alexander Vance (Support Admin)',
          role: 'admin',
          message: 'Hi Marcus! Yes, our Bluetooth BLE sensor SDK update is slated for version 2.2 next month.',
          createdAt: new Date()
        }
      ]
    });

    console.log('[FITTRACK PRO] Database seeding completed successfully.');
  } catch (error) {
    console.error('[FITTRACK PRO] Error seeding database:', error.message);
  }
};
