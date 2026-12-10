import React, { useState, useEffect } from 'react';
import AppLayout from '../../components/AppLayout.jsx';
import { goalsAPI } from '../../api/index.js';
import { useToast } from '../../contexts/ToastContext.jsx';
import { Plus, CheckCircle2, Clock, Trash2, Target } from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import {
  Modal, ConfirmModal, FieldLabel, inputBaseClasses,
  SkeletonGrid, EmptyState, StatusBadge
} from '../../components/ui/Primitives.jsx';
import { TiltCard3D, RevealSection } from '../../components/ui/Motion.jsx';

const GOAL_CATEGORIES = [
  'Strength Performance',
  'Weight Loss',
  'Muscle Gain',
  'Endurance',
  'Flexibility',
  'Nutrition',
  'Custom',
];

export default function FitnessGoals() {
  const toast = useToast();
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState({
    title: '',
    category: 'Strength Performance',
    targetValue: 140,
    currentValue: 120,
    unit: 'kg',
    deadline: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
    description: '',
  });

  const loadGoals = async () => {
    setLoading(true);
    try {
      const res = await goalsAPI.getAll();
      setGoals(
        Array.isArray(res?.goals)
          ? res.goals
          : Array.isArray(res?.data)
          ? res.data
          : Array.isArray(res)
          ? res
          : []
      );
    } catch (e) {
      console.error(e);
      toast.error('Failed to load fitness goals.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGoals();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await goalsAPI.create({ ...form, notes: form.description || form.notes });
      toast.success(`Goal "${form.title}" created.`);
      setShowModal(false);
      setForm({
        title: '',
        category: 'Strength Performance',
        targetValue: 140,
        currentValue: 120,
        unit: 'kg',
        deadline: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
        description: '',
      });
      loadGoals();
    } catch (err) {
      toast.error(err.message || 'Error creating goal');
    } finally {
      setSaving(false);
    }
  };

  const handleMarkDone = async (goal) => {
    setUpdatingId(goal._id);
    try {
      const targetVal = Number(goal.targetValue) || 100;
      await goalsAPI.update(goal._id, {
        status: 'completed',
        currentValue: targetVal,
      });
      toast.success(`Milestone achieved: ${goal.title}!`);
      loadGoals();
    } catch (err) {
      toast.error(err.message || 'Failed to update goal status');
    } finally {
      setUpdatingId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await goalsAPI.delete(deleteTarget._id);
      toast.success('Goal milestone deleted.');
      setDeleteTarget(null);
      loadGoals();
    } catch (err) {
      toast.error(err.message || 'Error deleting goal');
    } finally {
      setDeleting(false);
    }
  };

  const completedCount = goals.filter((g) => {
    const pct = (Number(g.currentValue) || 0) / (Number(g.targetValue) || 100) * 100;
    return g.isDone || g.status === 'completed' || pct >= 100;
  }).length;
  const inProgressCount = Math.max(0, goals.length - completedCount);

  return (
    <AppLayout
      title="Fitness Goals"
      subtitle="Define measurable strength, body composition, and endurance targets."
    >
      <div className="space-y-6">
        {/* Summary Strip */}
        <RevealSection>
          <div className="glass-card rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="grid grid-cols-3 gap-6 sm:gap-10">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A1A1AA] block mb-1">
                  Total Goals
                </span>
                <span className="text-2xl font-space-grotesk font-extrabold text-white counter">
                  {goals.length}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A1A1AA] block mb-1">
                  Completed
                </span>
                <span className="text-2xl font-space-grotesk font-extrabold text-[#8ED600] counter">
                  {completedCount}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A1A1AA] block mb-1">
                  In Progress
                </span>
                <span className="text-2xl font-space-grotesk font-extrabold text-[#B6FF00] counter">
                  {inProgressCount}
                </span>
              </div>
            </div>

            <Button onClick={() => setShowModal(true)} size="md" className="shrink-0">
              <Plus size={14} /> New Goal
            </Button>
          </div>
        </RevealSection>

        {/* Goals Grid */}
        {loading ? (
          <SkeletonGrid count={4} cols="grid-cols-1 lg:grid-cols-2" height="h-52" />
        ) : goals.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {goals.map((g) => {
              const current = Number(g.currentValue) || 0;
              const target = Number(g.targetValue) || 100;
              const pct = Math.min(100, Math.round((current / target) * 100));
              const isDone = Boolean(g.isDone) || pct >= 100 || g.status === 'completed';
              const dueLabel = g.deadline
                ? `Due: ${new Date(g.deadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`
                : 'Active';

              return (
                <TiltCard3D
                  key={g._id}
                  className={`obsidian-card border-l-[3px] p-6 ${
                    isDone
                      ? 'border-l-[#8ED600] hover:!border-[#8ED600]/60'
                      : 'border-l-[#B6FF00] hover:!border-[#B6FF00]/60'
                  }`}
                >
                  <div className="flex flex-col justify-between h-full">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3.5">
                        <StatusBadge tone={isDone ? 'success' : 'lime'}>
                          {g.category || 'Target'}
                        </StatusBadge>
                        <span
                          className={`text-[11px] font-semibold flex items-center gap-1.5 ${
                            isDone ? 'text-[#B6FF00]' : 'text-[#A1A1AA]'
                          }`}
                        >
                          {isDone ? <CheckCircle2 size={14} /> : <Clock size={13} />}
                          {isDone ? 'Completed' : dueLabel}
                        </span>
                      </div>

                      <h3 className="text-lg font-space-grotesk font-bold text-white mb-1.5 tracking-tight">
                        {g.title}
                      </h3>
                      {(g.notes || g.description) && (
                        <p className="text-xs text-[#A1A1AA] leading-relaxed mb-4">
                          {g.notes || g.description}
                        </p>
                      )}

                      <div className="flex items-baseline justify-between mb-2">
                        <span className="text-xs text-[#A1A1AA]">
                          Progress:{' '}
                          <strong className="text-white counter">
                            {current} {g.unit || ''}
                          </strong>{' '}
                          <span className="text-[#A1A1AA]/75">
                            / {target} {g.unit || ''}
                          </span>
                        </span>
                        <span
                          className={`text-xs font-space-grotesk font-extrabold counter ${
                            isDone ? 'text-[#8ED600]' : 'text-[#B6FF00]'
                          }`}
                        >
                          {pct}%
                        </span>
                      </div>

                      <div className="w-full h-2.5 bg-[#171C17] rounded-full overflow-hidden border border-[#292F29] mb-5">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            isDone ? 'bg-[#8ED600]' : 'gradient-lime-pure'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    <div className="border-t border-[#292F29] pt-4 flex items-center justify-between gap-3">
                      <span className="text-[11px] text-[#A1A1AA]">{dueLabel}</span>
                      <div className="flex items-center gap-2">
                        {!isDone && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            loading={updatingId === g._id}
                            onClick={() => handleMarkDone(g)}
                            className="!border-[#B6FF00]/45 !text-[#B6FF00] hover:!bg-[#B6FF00]/10 hover:!border-[#B6FF00]"
                          >
                            <CheckCircle2 size={13} /> Mark Done
                          </Button>
                        )}
                        <Button
                          type="button"
                          variant="danger"
                          size="sm"
                          onClick={() => setDeleteTarget(g)}
                          aria-label="Delete Goal"
                        >
                          <Trash2 size={13} />
                        </Button>
                      </div>
                    </div>
                  </div>
                </TiltCard3D>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={Target}
            title="No Active Goals"
            description="Set a measurable strength, physique, or training consistency milestone to track your progress."
            actionLabel="Create First Goal"
            onAction={() => setShowModal(true)}
          />
        )}
      </div>

      {/* Create Goal Modal */}
      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title="Create Fitness Goal"
        subtitle="Set a target benchmark, unit, and completion deadline."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <FieldLabel>Goal Title</FieldLabel>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Bench Press 140kg"
              className={inputBaseClasses}
            />
          </div>

          <div>
            <FieldLabel>Category</FieldLabel>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className={inputBaseClasses}
            >
              {GOAL_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <FieldLabel>Target Value</FieldLabel>
              <input
                type="number"
                required
                value={form.targetValue}
                onChange={(e) => setForm({ ...form, targetValue: Number(e.target.value) })}
                className={inputBaseClasses}
              />
            </div>
            <div>
              <FieldLabel>Current Value</FieldLabel>
              <input
                type="number"
                value={form.currentValue}
                onChange={(e) => setForm({ ...form, currentValue: Number(e.target.value) })}
                className={inputBaseClasses}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <FieldLabel>Unit</FieldLabel>
              <input
                type="text"
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
                placeholder="kg, workouts, min..."
                className={inputBaseClasses}
              />
            </div>
            <div>
              <FieldLabel>Deadline</FieldLabel>
              <input
                type="date"
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                className={inputBaseClasses}
              />
            </div>
          </div>

          <div>
            <FieldLabel>Strategy Description</FieldLabel>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Outline your progression protocol..."
              className={`${inputBaseClasses} resize-none`}
            />
          </div>

          <div className="pt-3 border-t border-[#292F29] flex items-center justify-end gap-2.5">
            <Button type="button" variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Goal
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm Modal */}
      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete Goal"
        message={`Permanently remove the goal "${deleteTarget?.title || ''}"? Progress milestones will be discarded.`}
      />
    </AppLayout>
  );
}
