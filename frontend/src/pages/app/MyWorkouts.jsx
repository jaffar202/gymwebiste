import React, { useState, useEffect } from 'react';
import AppLayout from '../../components/AppLayout.jsx';
import { workoutsAPI } from '../../api/index.js';
import { useToast } from '../../contexts/ToastContext.jsx';
import {
  Plus, Search, Dumbbell, Calendar, Clock, Trash2, Edit, LayoutGrid, List
} from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import {
  Modal, ConfirmModal, FieldLabel, inputBaseClasses,
  SkeletonGrid, EmptyState, StatusBadge
} from '../../components/ui/Primitives.jsx';
import { TiltCard3D, RevealSection } from '../../components/ui/Motion.jsx';

const categories = ['All', 'Strength', 'Cardio', 'HIIT', 'Flexibility', 'Endurance'];

export default function MyWorkouts() {
  const toast = useToast();
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('All');
  const [viewMode, setViewMode] = useState('grid');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState({
    workoutName: '',
    exerciseName: '',
    category: 'Strength',
    sets: 3,
    repetitions: 10,
    weight: 60,
    duration: 45,
    notes: '',
    workoutDate: new Date().toISOString().slice(0, 10)
  });

  const loadWorkouts = async () => {
    setLoading(true);
    try {
      const res = await workoutsAPI.getAll();
      setWorkouts(
        Array.isArray(res?.workouts)
          ? res.workouts
          : Array.isArray(res?.data)
          ? res.data
          : Array.isArray(res)
          ? res
          : []
      );
    } catch (e) {
      console.error('Workouts fetch error:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkouts();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setForm({
      workoutName: '',
      exerciseName: '',
      category: 'Strength',
      sets: 3,
      repetitions: 10,
      weight: 60,
      duration: 45,
      notes: '',
      workoutDate: new Date().toISOString().slice(0, 10)
    });
    setShowModal(true);
  };

  const openEditModal = (w) => {
    setEditingId(w._id);
    setForm({
      workoutName: w.workoutName || '',
      exerciseName: w.exerciseName || '',
      category: w.category || 'Strength',
      sets: w.sets || 3,
      repetitions: w.repetitions || 10,
      weight: w.weight || 0,
      duration: w.duration || 45,
      notes: w.notes || '',
      workoutDate: w.workoutDate ? new Date(w.workoutDate).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10)
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await workoutsAPI.update(editingId, form);
        toast.success('Workout session updated.');
      } else {
        await workoutsAPI.create(form);
        toast.success('Workout session logged.');
      }
      setShowModal(false);
      loadWorkouts();
    } catch (err) {
      toast.error(err.message || 'Error saving workout');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await workoutsAPI.delete(deleteTarget._id);
      toast.success('Workout record removed.');
      setDeleteTarget(null);
      loadWorkouts();
    } catch (err) {
      toast.error(err.message || 'Error deleting workout');
    } finally {
      setDeleting(false);
    }
  };

  const filteredWorkouts = workouts.filter((w) => {
    const matchesSearch = (w.workoutName || w.exerciseName || '').toLowerCase().includes(search.toLowerCase());
    const matchesCat = selectedCat === 'All' || (w.category || '').toLowerCase() === selectedCat.toLowerCase();
    return matchesSearch && matchesCat;
  });

  const totalTonnage = workouts.reduce(
    (sum, w) => sum + (Number(w.sets || 0) * Number(w.repetitions || 0) * Number(w.weight || 0)),
    0
  );
  const totalMinutes = workouts.reduce((sum, w) => sum + Number(w.duration || 0), 0);

  return (
    <AppLayout title="Workout Management" subtitle="Log, filter, edit, and analyze every training session.">
      <div className="space-y-6">
        {/* Session Totals Strip */}
        <RevealSection>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="stat-card rounded-2xl p-5">
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#71717A]">Total Sessions</span>
              <p className="text-2xl font-space-grotesk font-extrabold text-white mt-1 counter">{workouts.length}</p>
            </div>
            <div className="stat-card rounded-2xl p-5 relative overflow-hidden">
              <div className="absolute top-0 inset-x-0 h-[2px] bg-[#B6FF00] shadow-[0_0_12px_rgba(182,255,0,0.35)]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#71717A]">Cumulative Tonnage</span>
              <p className="text-2xl font-space-grotesk font-extrabold text-[#B6FF00] mt-1 counter">
                {totalTonnage.toLocaleString()} <span className="text-xs font-semibold text-[#71717A]">kg</span>
              </p>
            </div>
            <div className="stat-card rounded-2xl p-5">
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#71717A]">Logged Duration</span>
              <p className="text-2xl font-space-grotesk font-extrabold text-white mt-1 counter">
                {totalMinutes.toLocaleString()} <span className="text-xs font-semibold text-[#71717A]">mins</span>
              </p>
            </div>
          </div>
        </RevealSection>

        {/* Controls Bar */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 glass-card rounded-2xl p-4">
          <div className="flex flex-1 flex-col lg:flex-row lg:items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search workouts or exercises..."
                className={`${inputBaseClasses} pl-10 pr-4 py-2`}
              />
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
              {categories.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setSelectedCat(c)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                    selectedCat === c
                      ? 'bg-[#B6FF00] text-[#080A08] shadow-[0_0_20px_rgba(182,255,0,0.2)]'
                      : 'bg-[#171C17] text-[#A1A1AA] hover:text-white border border-[#292F29] hover:border-[#B6FF00]/50'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 justify-between sm:justify-end">
            <div className="inline-flex items-center p-1 bg-[#111411] border border-[#292F29] rounded-xl">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  viewMode === 'grid' ? 'bg-[#B6FF00] text-[#080A08]' : 'text-[#A1A1AA] hover:text-white'
                }`}
                title="Grid view"
              >
                <LayoutGrid size={15} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  viewMode === 'table' ? 'bg-[#B6FF00] text-[#080A08]' : 'text-[#A1A1AA] hover:text-white'
                }`}
                title="Table view"
              >
                <List size={15} />
              </button>
            </div>
            <Button onClick={openCreateModal} size="md">
              <Plus size={15} /> Log Workout
            </Button>
          </div>
        </div>

        {/* Workout Listing */}
        {loading ? (
          <SkeletonGrid count={6} cols="grid-cols-1 md:grid-cols-2 lg:grid-cols-3" height="h-60" />
        ) : filteredWorkouts.length > 0 ? (
          viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredWorkouts.map((w) => (
                <TiltCard3D key={w._id} className="obsidian-card p-6">
                  <div className="flex flex-col justify-between h-full">
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <StatusBadge tone="lime">{w.category || 'General'}</StatusBadge>
                        <span className="text-xs text-[#71717A] flex items-center gap-1.5">
                          <Calendar size={12} /> {w.workoutDate ? new Date(w.workoutDate).toLocaleDateString() : 'Today'}
                        </span>
                      </div>

                      <h3 className="text-lg font-space-grotesk font-bold text-white mb-1">
                        {w.workoutName || 'Routine'}
                      </h3>
                      <p className="text-xs font-medium text-[#A1A1AA] mb-5 flex items-center gap-2">
                        <Dumbbell size={14} className="text-[#B6FF00]" /> {w.exerciseName || 'Exercise'}
                      </p>

                      <div className="grid grid-cols-3 divide-x divide-[#292F29] bg-[#171C17] border border-[#292F29] rounded-xl py-3 mb-4 text-center">
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-[#71717A]">Sets</p>
                          <p className="font-space-grotesk font-bold text-white text-base counter">{w.sets || 3}</p>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-[#71717A]">Reps</p>
                          <p className="font-space-grotesk font-bold text-white text-base counter">{w.repetitions || 10}</p>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-[#71717A]">Load</p>
                          <p className="font-space-grotesk font-bold text-[#B6FF00] text-base counter">{w.weight || 0} kg</p>
                        </div>
                      </div>

                      {w.notes && (
                        <p className="text-xs text-[#71717A] mb-4 line-clamp-2">&ldquo;{w.notes}&rdquo;</p>
                      )}
                    </div>

                    <div className="border-t border-[#292F29] pt-4 flex items-center justify-between">
                      <span className="text-xs text-[#A1A1AA] flex items-center gap-1.5">
                        <Clock size={13} className="text-[#71717A]" /> {w.duration || 45} mins
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(w)}
                          className="p-2 rounded-lg bg-[#171C17] border border-[#292F29] text-[#A1A1AA] hover:text-white hover:border-[#B6FF00]/50 hover:shadow-[0_0_20px_rgba(182,255,0,0.2)] transition-all cursor-pointer"
                          title="Edit Workout"
                        >
                          <Edit size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(w)}
                          className="p-2 rounded-lg bg-[#171C17] border border-[#292F29] text-[#71717A] hover:text-red-400 hover:border-red-500/35 hover:bg-red-500/10 transition-colors cursor-pointer"
                          title="Delete Workout"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                </TiltCard3D>
              ))}
            </div>
          ) : (
            <div className="bg-[#111411] border border-[#292F29] rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#080A08] border-b border-[#292F29] text-[10px] uppercase tracking-wider text-[#71717A]">
                    <tr>
                      <th className="py-3.5 px-5">Workout / Movement</th>
                      <th className="py-3.5 px-4">Category</th>
                      <th className="py-3.5 px-4">Volume</th>
                      <th className="py-3.5 px-4">Duration</th>
                      <th className="py-3.5 px-4">Date</th>
                      <th className="py-3.5 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#292F29]">
                    {filteredWorkouts.map((w) => (
                      <tr key={w._id} className="hover:bg-[#171C17] transition-colors">
                        <td className="py-3.5 px-5">
                          <p className="font-space-grotesk font-bold text-white text-sm">{w.workoutName}</p>
                          <p className="text-[#71717A] text-[11px]">{w.exerciseName}</p>
                        </td>
                        <td className="py-3.5 px-4">
                          <StatusBadge tone="lime">{w.category || 'General'}</StatusBadge>
                        </td>
                        <td className="py-3.5 px-4 font-space-grotesk font-bold text-white counter">
                          {w.sets || 3} × {w.repetitions || 10} @ <span className="text-[#B6FF00]">{w.weight || 0}kg</span>
                        </td>
                        <td className="py-3.5 px-4 text-[#A1A1AA] counter">{w.duration || 45} mins</td>
                        <td className="py-3.5 px-4 text-[#71717A]">{w.workoutDate ? new Date(w.workoutDate).toLocaleDateString() : 'Recent'}</td>
                        <td className="py-3.5 px-5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditModal(w)}
                              className="p-2 rounded-lg bg-[#171C17] border border-[#292F29] text-[#A1A1AA] hover:text-white hover:border-[#B6FF00]/50 transition-colors cursor-pointer"
                            >
                              <Edit size={13} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(w)}
                              className="p-2 rounded-lg bg-[#171C17] border border-[#292F29] text-[#71717A] hover:text-red-400 hover:border-red-500/35 hover:bg-red-500/10 transition-colors cursor-pointer"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )
        ) : (
          <EmptyState
            icon={Dumbbell}
            title="No Workouts Found"
            description="Record your first training session or adjust active filters."
            actionLabel="Log First Workout"
            onAction={openCreateModal}
          />
        )}

        {/* Create/Edit Modal */}
        <Modal
          open={showModal}
          onClose={() => setShowModal(false)}
          title={editingId ? 'Edit Workout Session' : 'Log New Workout'}
          subtitle="Enter exercise sets, repetitions, lifted weight, and notes."
        >
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel>Workout Name</FieldLabel>
                <input
                  type="text"
                  required
                  value={form.workoutName}
                  onChange={(e) => setForm({ ...form, workoutName: e.target.value })}
                  placeholder="Chest & Triceps"
                  className={inputBaseClasses}
                />
              </div>
              <div>
                <FieldLabel>Exercise</FieldLabel>
                <input
                  type="text"
                  required
                  value={form.exerciseName}
                  onChange={(e) => setForm({ ...form, exerciseName: e.target.value })}
                  placeholder="Incline Dumbbell Press"
                  className={inputBaseClasses}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel>Category</FieldLabel>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className={inputBaseClasses}
                >
                  <option value="Strength">Strength</option>
                  <option value="Cardio">Cardio</option>
                  <option value="HIIT">HIIT</option>
                  <option value="Flexibility">Flexibility</option>
                  <option value="Endurance">Endurance</option>
                </select>
              </div>
              <div>
                <FieldLabel>Workout Date</FieldLabel>
                <input
                  type="date"
                  required
                  value={form.workoutDate}
                  onChange={(e) => setForm({ ...form, workoutDate: e.target.value })}
                  className={inputBaseClasses}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <FieldLabel>Sets</FieldLabel>
                <input
                  type="number"
                  min={1}
                  required
                  value={form.sets}
                  onChange={(e) => setForm({ ...form, sets: Number(e.target.value) })}
                  className={inputBaseClasses}
                />
              </div>
              <div>
                <FieldLabel>Reps</FieldLabel>
                <input
                  type="number"
                  min={1}
                  required
                  value={form.repetitions}
                  onChange={(e) => setForm({ ...form, repetitions: Number(e.target.value) })}
                  className={inputBaseClasses}
                />
              </div>
              <div>
                <FieldLabel>Weight (kg)</FieldLabel>
                <input
                  type="number"
                  min={0}
                  step="0.5"
                  value={form.weight}
                  onChange={(e) => setForm({ ...form, weight: Number(e.target.value) })}
                  className={inputBaseClasses}
                />
              </div>
            </div>

            <div>
              <FieldLabel>Duration (minutes)</FieldLabel>
              <input
                type="number"
                min={1}
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: Number(e.target.value) })}
                className={inputBaseClasses}
              />
            </div>

            <div>
              <FieldLabel>Notes</FieldLabel>
              <textarea
                rows={3}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Session observations..."
                className={`${inputBaseClasses} resize-none`}
              />
            </div>

            <div className="pt-3 border-t border-[#292F29] flex items-center justify-end gap-3">
              <Button type="button" variant="secondary" onClick={() => setShowModal(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={saving}>
                {editingId ? 'Update Session' : 'Save Session'}
              </Button>
            </div>
          </form>
        </Modal>

        {/* Confirm Delete Dialog */}
        <ConfirmModal
          open={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          onConfirm={confirmDelete}
          loading={deleting}
          title="Delete Workout"
          message={`Remove "${deleteTarget?.workoutName || deleteTarget?.exerciseName || 'this session'}" from your training log?`}
          confirmText="Delete Session"
        />
      </div>
    </AppLayout>
  );
}
