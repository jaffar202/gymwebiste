import React, { useState, useEffect } from 'react';
import AppLayout from '../../components/AppLayout.jsx';
import { exercisesAPI } from '../../api/index.js';
import { useToast } from '../../contexts/ToastContext.jsx';
import { Search, Plus, Dumbbell, Check } from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import {
  Modal, FieldLabel, inputBaseClasses, SkeletonGrid, EmptyState, StatusBadge
} from '../../components/ui/Primitives.jsx';
import { TiltCard3D } from '../../components/ui/Motion.jsx';

const muscleGroups = ['All', 'Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core', 'Full Body'];

export default function ExerciseLibrary() {
  const toast = useToast();
  const [exercises, setExercises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedMuscle, setSelectedMuscle] = useState('All');
  const [showModal, setShowModal] = useState(false);

  const [customForm, setCustomForm] = useState({
    name: '',
    category: 'Strength',
    targetMuscle: 'Chest',
    equipment: 'Barbell',
    difficulty: 'Intermediate',
    instructions: ''
  });

  const loadExercises = async () => {
    setLoading(true);
    try {
      const res = await exercisesAPI.getAll();
      setExercises(
        Array.isArray(res?.exercises)
          ? res.exercises
          : Array.isArray(res?.data)
          ? res.data
          : Array.isArray(res)
          ? res
          : []
      );
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExercises();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await exercisesAPI.createCustom({
        ...customForm,
        muscleGroup: customForm.targetMuscle,
      });
      toast.success(`"${customForm.name}" added to Exercise Directory.`);
      setShowModal(false);
      setCustomForm({
        name: '',
        category: 'Strength',
        targetMuscle: 'Chest',
        equipment: 'Barbell',
        difficulty: 'Intermediate',
        instructions: ''
      });
      loadExercises();
    } catch (err) {
      toast.error(err.message || 'Error creating custom exercise');
    } finally {
      setSaving(false);
    }
  };

  const filtered = exercises.filter((ex) => {
    const muscle = ex.muscleGroup || ex.targetMuscle || '';
    const matchesSearch =
      (ex.name || '').toLowerCase().includes(search.toLowerCase()) ||
      muscle.toLowerCase().includes(search.toLowerCase());
    const matchesMuscle = selectedMuscle === 'All' || muscle.toLowerCase() === selectedMuscle.toLowerCase();
    return matchesSearch && matchesMuscle;
  });

  return (
    <AppLayout title="Exercise Directory" subtitle="Browse movement mechanics and add custom exercises to your library.">
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 glass-card rounded-2xl p-4">
          <div className="flex flex-1 flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search movements or muscles..."
                className={`${inputBaseClasses} pl-10 pr-4 py-2`}
              />
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              {muscleGroups.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setSelectedMuscle(m)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                    selectedMuscle === m
                      ? 'bg-[#B6FF00] text-[#080A08] shadow-[0_0_20px_rgba(182,255,0,0.2)]'
                      : 'bg-[#171C17] text-[#A1A1AA] hover:text-white border border-[#292F29] hover:border-[#B6FF00]/50'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
          <Button onClick={() => setShowModal(true)} size="md" className="shrink-0">
            <Plus size={15} /> Custom Movement
          </Button>
        </div>

        {loading ? (
          <SkeletonGrid count={6} cols="grid-cols-1 md:grid-cols-2 lg:grid-cols-3" height="h-56" />
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((ex, i) => (
              <TiltCard3D key={ex._id || i} className="obsidian-card p-6">
                <div className="flex flex-col justify-between h-full">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <StatusBadge tone="lime">{ex.category || 'Strength'}</StatusBadge>
                      <span className="text-[11px] text-[#71717A] uppercase tracking-wider font-semibold">
                        {ex.difficulty || 'Intermediate'}
                      </span>
                    </div>

                    <h3 className="text-lg font-space-grotesk font-bold text-white mb-3">
                      {ex.name}
                    </h3>

                    <div className="flex flex-wrap items-center gap-2 mb-4 text-xs text-[#A1A1AA]">
                      <span className="px-2.5 py-1 rounded-lg bg-[#171C17] border border-[#292F29]">
                        Muscle: <strong className="text-white">{ex.muscleGroup || ex.targetMuscle || 'General'}</strong>
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-[#171C17] border border-[#292F29]">
                        Gear: <strong className="text-white">{ex.equipment || 'Bodyweight'}</strong>
                      </span>
                    </div>

                    <p className="text-xs text-[#A1A1AA] leading-relaxed line-clamp-3 mb-4">
                      {Array.isArray(ex.instructions)
                        ? ex.instructions.join(' · ')
                        : (ex.instructions || ex.description || 'Maintain controlled eccentric tempo, full range of motion, and braced core tension.')}
                    </p>
                  </div>

                  <div className="border-t border-[#292F29] pt-3.5 flex items-center justify-between text-xs text-[#71717A]">
                    <span>Form Standard</span>
                    <span className="text-emerald-400 font-semibold inline-flex items-center gap-1">
                      <Check size={13} /> Verified
                    </span>
                  </div>
                </div>
              </TiltCard3D>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Dumbbell}
            title="No Matching Exercises"
            description="Try adjusting the muscle filter or add your own custom movement."
            actionLabel="Add Custom Movement"
            onAction={() => setShowModal(true)}
          />
        )}

        <Modal
          open={showModal}
          onClose={() => setShowModal(false)}
          title="Create Custom Exercise"
          subtitle="Add a bespoke movement variation to your directory."
        >
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <FieldLabel>Exercise Name</FieldLabel>
              <input
                type="text"
                required
                value={customForm.name}
                onChange={(e) => setCustomForm({ ...customForm, name: e.target.value })}
                placeholder="Barbell Deficit Deadlift"
                className={inputBaseClasses}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <FieldLabel>Target Muscle</FieldLabel>
                <select
                  value={customForm.targetMuscle}
                  onChange={(e) => setCustomForm({ ...customForm, targetMuscle: e.target.value })}
                  className={inputBaseClasses}
                >
                  {muscleGroups.filter((m) => m !== 'All').map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
              <div>
                <FieldLabel>Equipment</FieldLabel>
                <input
                  type="text"
                  value={customForm.equipment}
                  onChange={(e) => setCustomForm({ ...customForm, equipment: e.target.value })}
                  className={inputBaseClasses}
                />
              </div>
            </div>

            <div>
              <FieldLabel>Cues &amp; Instructions</FieldLabel>
              <textarea
                rows={3}
                value={customForm.instructions}
                onChange={(e) => setCustomForm({ ...customForm, instructions: e.target.value })}
                placeholder="Execution notes..."
                className={`${inputBaseClasses} resize-none`}
              />
            </div>

            <div className="pt-3 border-t border-[#292F29] flex items-center justify-end gap-3">
              <Button type="button" variant="secondary" onClick={() => setShowModal(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={saving}>
                Save Exercise
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </AppLayout>
  );
}
