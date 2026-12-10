import React, { useState, useEffect } from 'react';
import AppLayout from '../../components/AppLayout.jsx';
import { progressAPI } from '../../api/index.js';
import { useToast } from '../../contexts/ToastContext.jsx';
import { Plus, Trash2, ArrowDownRight, ArrowUpRight, TrendingUp, Scale, Ruler } from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import {
  Modal, ConfirmModal, StatCard, FieldLabel, inputBaseClasses,
  SkeletonGrid, SkeletonRows, EmptyState, StatusBadge
} from '../../components/ui/Primitives.jsx';
import { PerformanceLineChart } from '../../components/ui/Charts.jsx';
import { RevealSection } from '../../components/ui/Motion.jsx';

export default function ProgressTracking() {
  const toast = useToast();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState({
    weight: 81.0,
    height: 182,
    chest: 104,
    waist: 82,
    arms: 39,
    hips: 98,
    notes: '',
    recordDate: new Date().toISOString().slice(0, 10),
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await progressAPI.getAll();
      const raw = Array.isArray(res?.records)
        ? res.records
        : Array.isArray(res?.data)
        ? res.data
        : Array.isArray(res)
        ? res
        : [];
      const sorted = [...raw].sort(
        (a, b) => new Date(b.date || b.recordDate || 0) - new Date(a.date || a.recordDate || 0)
      );
      setRecords(sorted);
    } catch (e) {
      console.error(e);
      toast.error('Failed to load body progress measurements.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await progressAPI.create({
        ...form,
        arm: form.arms,
        hip: form.hips,
        date: form.recordDate,
      });
      toast.success('Measurement check-in recorded.');
      setShowModal(false);
      loadData();
    } catch (err) {
      toast.error(err.message || 'Error saving progress record');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await progressAPI.delete(deleteTarget._id);
      toast.success('Measurement entry deleted.');
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      toast.error(err.message || 'Error deleting record');
    } finally {
      setDeleting(false);
    }
  };

  const chartData = [...records].reverse().map((r) => {
    const d = r.date || r.recordDate;
    return {
      name: d ? new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'Date',
      weight: Number(r.weight) || 0,
    };
  });

  const latest = records[0];
  const previous = records[1];

  const calcDelta = (curr, prev) => {
    if (curr === undefined || prev === undefined || curr === null || prev === null) return null;
    return Number((Number(curr) - Number(prev)).toFixed(1));
  };

  const weightDiff = calcDelta(latest?.weight, previous?.weight);
  const waistDiff = calcDelta(latest?.waist, previous?.waist);
  const chestDiff = calcDelta(latest?.chest, previous?.chest);
  const armsVal = latest?.arm ?? latest?.arms;
  const prevArmsVal = previous?.arm ?? previous?.arms;
  const armsDiff = calcDelta(armsVal, prevArmsVal);

  const formatDeltaText = (diff, unit, emptyText) => {
    if (diff === null) return emptyText;
    if (diff === 0) return 'No change vs previous';
    return `${diff > 0 ? '+' : ''}${diff} ${unit} vs previous`;
  };

  return (
    <AppLayout
      title="Progress Tracking"
      subtitle="Track your body measurements, weight trajectory, and physique check-ins over time."
    >
      <div className="space-y-6">
        {/* Header Bar */}
        <div className="glass-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="font-space-grotesk font-bold text-white text-base">Body Measurements</h2>
              <StatusBadge tone="lime">{records.length} Check-Ins</StatusBadge>
            </div>
            <p className="text-xs text-[#A1A1AA] mt-1">
              Log weight and circumference benchmarks to monitor recomposition trends.
            </p>
          </div>
          <Button onClick={() => setShowModal(true)} size="md" className="shrink-0">
            <Plus size={14} /> Add Measurement
          </Button>
        </div>

        {/* Top Stats Cards */}
        {loading ? (
          <SkeletonGrid count={4} height="h-32" />
        ) : (
          <RevealSection delay={0.04}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <StatCard
                label="Latest Weight"
                value={latest?.weight ?? 81.5}
                unit="kg"
                sub={formatDeltaText(weightDiff, 'kg', 'Current weigh-in')}
                icon={Scale}
                accent
              />
              <StatCard
                label="Chest"
                value={latest?.chest ?? 104}
                unit="cm"
                sub={formatDeltaText(chestDiff, 'cm', 'Upper torso metric')}
                icon={Ruler}
              />
              <StatCard
                label="Waist"
                value={latest?.waist ?? 82}
                unit="cm"
                sub={formatDeltaText(waistDiff, 'cm', 'Midsection circumference')}
                icon={TrendingUp}
              />
              <StatCard
                label="Arms / Hips"
                value={armsVal ?? 39}
                unit={`cm · ${latest?.hip ?? latest?.hips ?? 98} cm`}
                sub={formatDeltaText(armsDiff, 'cm', 'Limb & hip telemetry')}
                icon={Ruler}
                accent
              />
            </div>
          </RevealSection>
        )}

        {/* Weight Progression Chart */}
        <RevealSection delay={0.08}>
          <div className="bg-[#111411] border border-[#292F29] rounded-2xl p-6">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#292F29]">
              <div>
                <h3 className="font-space-grotesk font-bold text-white text-base">Weight Trajectory</h3>
                <p className="text-xs text-[#A1A1AA]">Recorded weigh-ins across check-in timeline</p>
              </div>
              <StatusBadge tone="neutral">kg</StatusBadge>
            </div>

            {loading ? (
              <SkeletonRows count={3} />
            ) : chartData.length > 0 ? (
              <div className="h-64">
                <PerformanceLineChart data={chartData} xKey="name" yKey="weight" unit="kg" height={235} />
              </div>
            ) : (
              <EmptyState
                icon={TrendingUp}
                title="No measurements recorded"
                description="Start tracking your body measurements to visualize weight and composition trends."
                actionLabel="Add First Measurement"
                onAction={() => setShowModal(true)}
              />
            )}
          </div>
        </RevealSection>

        {/* History Table */}
        <RevealSection delay={0.12}>
          <div className="bg-[#111411] border border-[#292F29] rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#292F29] flex items-center justify-between">
              <div>
                <h3 className="font-space-grotesk font-bold text-white text-base">Measurement History</h3>
                <p className="text-xs text-[#A1A1AA]">Chronological log sorted newest first</p>
              </div>
            </div>

            {loading ? (
              <div className="p-6">
                <SkeletonRows count={4} />
              </div>
            ) : records.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={Scale}
                  title="No measurement entries yet"
                  description="Log your first weight and tape check-in above."
                  actionLabel="Add Measurement"
                  onAction={() => setShowModal(true)}
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#292F29] bg-[#080A08] text-[#A1A1AA] text-[10px] font-bold uppercase tracking-wider">
                    <tr>
                      <th className="py-3.5 px-5">Date</th>
                      <th className="py-3.5 px-5">Weight</th>
                      <th className="py-3.5 px-5">Chest</th>
                      <th className="py-3.5 px-5">Waist</th>
                      <th className="py-3.5 px-5">Arms</th>
                      <th className="py-3.5 px-5">Hips</th>
                      <th className="py-3.5 px-5">Notes</th>
                      <th className="py-3.5 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#292F29]">
                    {records.map((r, idx) => {
                      const prevRow = records[idx + 1];
                      const rowDiff = prevRow ? Number((Number(r.weight) - Number(prevRow.weight)).toFixed(1)) : null;
                      return (
                        <tr key={r._id || idx} className="hover:bg-[#171C17] transition-colors">
                          <td className="py-3.5 px-5 font-semibold text-white whitespace-nowrap">
                            {(r.date || r.recordDate)
                              ? new Date(r.date || r.recordDate).toLocaleDateString()
                              : 'N/A'}
                          </td>
                          <td className="py-3.5 px-5 whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              <span className="text-[#B6FF00] font-space-grotesk font-bold counter">
                                {r.weight ?? '—'} kg
                              </span>
                              {rowDiff !== null && rowDiff !== 0 && (
                                <span
                                  className={`inline-flex items-center text-[10px] font-semibold counter ${
                                    rowDiff < 0 ? 'text-[#8ED600]' : 'text-[#B6FF00]'
                                  }`}
                                >
                                  {rowDiff < 0 ? <ArrowDownRight size={11} /> : <ArrowUpRight size={11} />}
                                  {Math.abs(rowDiff)}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-3.5 px-5 text-[#A1A1AA] counter whitespace-nowrap">
                            {r.chest ? `${r.chest} cm` : '—'}
                          </td>
                          <td className="py-3.5 px-5 text-[#A1A1AA] counter whitespace-nowrap">
                            {r.waist ? `${r.waist} cm` : '—'}
                          </td>
                          <td className="py-3.5 px-5 text-[#A1A1AA] counter whitespace-nowrap">
                            {(r.arm ?? r.arms) ? `${r.arm ?? r.arms} cm` : '—'}
                          </td>
                          <td className="py-3.5 px-5 text-[#A1A1AA] counter whitespace-nowrap">
                            {(r.hip ?? r.hips) ? `${r.hip ?? r.hips} cm` : '—'}
                          </td>
                          <td className="py-3.5 px-5 text-[#A1A1AA] max-w-xs truncate">
                            {r.notes || '—'}
                          </td>
                          <td className="py-3.5 px-5 text-right">
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(r)}
                              aria-label="Delete measurement"
                              className="p-2 rounded-lg bg-[#171C17] border border-[#292F29] text-[#A1A1AA] hover:text-red-400 hover:border-red-500/50 transition-colors cursor-pointer"
                            >
                              <Trash2 size={14} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </RevealSection>
      </div>

      {/* Add Measurement Modal */}
      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title="Add Measurement"
        subtitle="Log current body weight, height, and circumference metrics."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <FieldLabel>Weight (kg)</FieldLabel>
              <input
                type="number"
                step="0.1"
                required
                value={form.weight}
                onChange={(e) => setForm({ ...form, weight: Number(e.target.value) })}
                className={inputBaseClasses}
              />
            </div>
            <div>
              <FieldLabel>Height (cm)</FieldLabel>
              <input
                type="number"
                step="0.5"
                value={form.height}
                onChange={(e) => setForm({ ...form, height: Number(e.target.value) })}
                className={inputBaseClasses}
              />
            </div>
            <div>
              <FieldLabel>Date</FieldLabel>
              <input
                type="date"
                required
                value={form.recordDate}
                onChange={(e) => setForm({ ...form, recordDate: e.target.value })}
                className={inputBaseClasses}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { key: 'chest', label: 'Chest (cm)' },
              { key: 'waist', label: 'Waist (cm)' },
              { key: 'arms', label: 'Arms (cm)' },
              { key: 'hips', label: 'Hips (cm)' },
            ].map((m) => (
              <div key={m.key}>
                <FieldLabel>{m.label}</FieldLabel>
                <input
                  type="number"
                  step="0.5"
                  value={form[m.key]}
                  onChange={(e) => setForm({ ...form, [m.key]: Number(e.target.value) })}
                  className={inputBaseClasses}
                />
              </div>
            ))}
          </div>

          <div>
            <FieldLabel>Check-In Notes</FieldLabel>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Morning fasted check-in..."
              className={`${inputBaseClasses} resize-none`}
            />
          </div>

          <div className="pt-3 border-t border-[#292F29] flex items-center justify-end gap-2.5">
            <Button type="button" variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Measurement
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm Dialog */}
      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete Measurement"
        message={`Remove the check-in from ${
          deleteTarget?.date || deleteTarget?.recordDate
            ? new Date(deleteTarget.date || deleteTarget.recordDate).toLocaleDateString()
            : 'this date'
        } (${deleteTarget?.weight ?? '—'} kg)? This action cannot be undone.`}
      />
    </AppLayout>
  );
}
