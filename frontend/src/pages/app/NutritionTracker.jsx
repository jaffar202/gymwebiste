import React, { useState, useEffect } from 'react';
import AppLayout from '../../components/AppLayout.jsx';
import { nutritionAPI } from '../../api/index.js';
import { useToast } from '../../contexts/ToastContext.jsx';
import { Plus, Trash2, Calendar, Coffee, Sun, Moon, Apple, ChevronLeft, ChevronRight } from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import {
  Modal, ConfirmModal, FieldLabel, inputBaseClasses, SkeletonRows
} from '../../components/ui/Primitives.jsx';
import { CircularProgressRing } from '../../components/ui/Charts.jsx';
import { RevealSection } from '../../components/ui/Motion.jsx';

const mealCategories = [
  { id: 'Breakfast', icon: Coffee, title: 'Breakfast' },
  { id: 'Lunch', icon: Sun, title: 'Lunch' },
  { id: 'Dinner', icon: Moon, title: 'Dinner' },
  { id: 'Snacks', icon: Apple, title: 'Snacks & Supplements' }
];

export default function NutritionTracker() {
  const toast = useToast();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));
  const [entries, setEntries] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalMealType, setModalMealType] = useState('Breakfast');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState({
    foodName: '',
    mealType: 'Breakfast',
    quantity: '1 serving',
    calories: 350,
    protein: 30,
    carbs: 40,
    fats: 10,
    date: new Date().toISOString().slice(0, 10)
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [eRes, sRes] = await Promise.allSettled([
        nutritionAPI.getAll(`?date=${selectedDate}`),
        nutritionAPI.getDailySummary(selectedDate)
      ]);
      if (eRes.status === 'fulfilled') {
        const val = eRes.value;
        setEntries(
          Array.isArray(val?.entries)
            ? val.entries
            : Array.isArray(val?.data)
            ? val.data
            : Array.isArray(val)
            ? val
            : []
        );
      }
      if (sRes.status === 'fulfilled') {
        setSummary(sRes.value?.summary || sRes.value?.data || sRes.value || null);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedDate]);

  const shiftDate = (days) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + days);
    setSelectedDate(d.toISOString().slice(0, 10));
  };

  const openAddModal = (mealType) => {
    setModalMealType(mealType);
    setForm({
      foodName: '',
      mealType,
      quantity: '1 portion',
      calories: 300,
      protein: 25,
      carbs: 35,
      fats: 8,
      date: selectedDate
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await nutritionAPI.create({ ...form, date: selectedDate });
      toast.success(`Logged ${form.foodName} under ${modalMealType}.`);
      setShowModal(false);
      loadData();
    } catch (err) {
      toast.error(err.message || 'Error saving nutrition entry');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await nutritionAPI.delete(deleteTarget._id);
      toast.success('Food entry removed.');
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      toast.error(err.message || 'Error deleting entry');
    } finally {
      setDeleting(false);
    }
  };

  const totalCalories = summary?.totalCalories ?? entries.reduce((acc, item) => acc + (Number(item.calories) || 0), 0);
  const totalProtein = summary?.totalProtein ?? summary?.macros?.protein ?? entries.reduce((acc, item) => acc + (Number(item.protein) || 0), 0);
  const totalCarbs = summary?.totalCarbs ?? summary?.macros?.carbs ?? entries.reduce((acc, item) => acc + (Number(item.carbohydrates ?? item.carbs) || 0), 0);
  const totalFats = summary?.totalFats ?? summary?.macros?.fats ?? entries.reduce((acc, item) => acc + (Number(item.fats) || 0), 0);
  const targetCalories = summary?.targetCalories || 2400;

  const macroCards = [
    { label: 'Protein', current: totalProtein, target: 180, color: '#B6FF00', accent: true },
    { label: 'Carbohydrates', current: totalCarbs, target: 250, color: '#8ED600', accent: false },
    { label: 'Fats', current: totalFats, target: 65, color: '#4B554B', accent: false },
  ];

  return (
    <AppLayout title="Nutrition & Macronutrients" subtitle="Track daily calorie consumption, protein balance, carbohydrates, and fats across meals.">
      <div className="space-y-6">
        {/* Daily Fuel Cockpit Summary */}
        <div className="glass-card rounded-2xl p-6 lg:p-7">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-[#292F29]">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => shiftDate(-1)}
                className="p-2 rounded-xl bg-[#111411] border border-[#292F29] text-[#A1A1AA] hover:text-[#B6FF00] hover:border-[#B6FF00]/50 transition-colors cursor-pointer"
                aria-label="Previous day"
              >
                <ChevronLeft size={16} />
              </button>
              <div className="relative flex items-center bg-[#111411] border border-[#292F29] rounded-xl px-3 py-1.5">
                <Calendar size={15} className="text-[#B6FF00] mr-2" />
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="bg-transparent text-sm text-white font-medium focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => shiftDate(1)}
                className="p-2 rounded-xl bg-[#111411] border border-[#292F29] text-[#A1A1AA] hover:text-[#B6FF00] hover:border-[#B6FF00]/50 transition-colors cursor-pointer"
                aria-label="Next day"
              >
                <ChevronRight size={16} />
              </button>
              <button
                type="button"
                onClick={() => setSelectedDate(new Date().toISOString().slice(0, 10))}
                className="px-3 py-2 rounded-xl bg-[#111411] border border-[#292F29] text-[11px] font-bold uppercase tracking-wider text-[#A1A1AA] hover:text-[#B6FF00] hover:border-[#B6FF00]/50 transition-colors cursor-pointer"
              >
                Today
              </button>
            </div>

            <div className="text-left sm:text-right">
              <span className="text-[11px] text-[#A1A1AA] uppercase tracking-wider font-bold">Daily Calorie Target</span>
              <p className="text-2xl font-space-grotesk font-extrabold text-white counter mt-0.5">
                {totalCalories.toLocaleString()} <span className="text-sm font-medium text-[#A1A1AA]">/ {targetCalories.toLocaleString()} kcal</span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-4 flex items-center justify-center">
              <CircularProgressRing
                value={totalCalories}
                max={targetCalories}
                size={150}
                strokeWidth={11}
                label={`${Math.round((totalCalories / targetCalories) * 100)}%`}
                sub="Calorie Budget"
              />
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {macroCards.map((m) => {
                const pct = Math.min(100, Math.round((m.current / m.target) * 100));
                return (
                  <div key={m.label} className="bg-[#171C17] border border-[#292F29] rounded-xl p-4 flex flex-col justify-between">
                    <div>
                      <span className={`text-[10px] uppercase tracking-wider font-bold ${m.accent ? 'text-[#B6FF00]' : 'text-[#A1A1AA]'}`}>
                        {m.label}
                      </span>
                      <p className="text-2xl font-space-grotesk font-extrabold text-white counter mt-1">
                        {m.current}g
                      </p>
                      <span className="text-[11px] text-[#A1A1AA]">Target: {m.target}g ({pct}%)</span>
                    </div>
                    <div className="macro-bar mt-3">
                      <div className="macro-bar-fill" style={{ width: `${pct}%`, backgroundColor: m.color }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Meal Sections */}
        {loading ? (
          <SkeletonRows count={4} />
        ) : (
          <RevealSection delay={0.05}>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {mealCategories.map((meal) => {
                const Icon = meal.icon;
                const mealEntries = entries.filter((e) => (e.mealType || '').toLowerCase() === meal.id.toLowerCase());
                const mealCalories = mealEntries.reduce((sum, item) => sum + (Number(item.calories) || 0), 0);

                return (
                  <div key={meal.id} className="bg-[#111411] border border-[#292F29] rounded-2xl p-6 flex flex-col justify-between hover:border-[#B6FF00]/35 transition-colors">
                    <div>
                      <div className="flex items-center justify-between mb-4 border-b border-[#292F29] pb-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-[#171C17] border border-[#292F29] flex items-center justify-center text-[#B6FF00]">
                            <Icon size={17} />
                          </div>
                          <div>
                            <h3 className="font-space-grotesk font-bold text-white text-base">{meal.title}</h3>
                            <span className="text-xs text-[#A1A1AA] counter">{mealCalories} kcal logged</span>
                          </div>
                        </div>
                        <Button variant="secondary" size="sm" onClick={() => openAddModal(meal.id)}>
                          <Plus size={13} /> Add Food
                        </Button>
                      </div>

                      {mealEntries.length > 0 ? (
                        <div className="space-y-2.5">
                          {mealEntries.map((item) => (
                            <div
                              key={item._id}
                              className="bg-[#171C17] border border-[#292F29] rounded-xl p-3.5 flex items-center justify-between gap-3 hover:border-[#B6FF00]/45 transition-colors"
                            >
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-white truncate">{item.foodName}</p>
                                <p className="text-[11px] text-[#A1A1AA]">
                                  {item.quantity || '1'} {item.unit || 'serving'} · P: {item.protein || 0}g · C: {item.carbohydrates ?? item.carbs ?? 0}g · F: {item.fats || 0}g
                                </p>
                              </div>
                              <div className="flex items-center gap-2.5 shrink-0">
                                <span className="text-sm font-space-grotesk font-bold text-[#B6FF00] counter">
                                  {item.calories} kcal
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setDeleteTarget(item)}
                                  className="p-1.5 rounded-lg text-[#A1A1AA] hover:text-red-400 hover:bg-[#111411] transition-colors cursor-pointer"
                                  title="Delete food entry"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-[#A1A1AA] py-4 text-center">
                          No entries logged for {meal.title.toLowerCase()} yet.
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </RevealSection>
        )}

        {/* Log Food Modal */}
        <Modal
          open={showModal}
          onClose={() => setShowModal(false)}
          title={`Log Food: ${modalMealType}`}
          subtitle="Enter macro quantities and portion size."
          maxWidth="max-w-md"
        >
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <FieldLabel>Food Name</FieldLabel>
              <input
                type="text"
                required
                value={form.foodName}
                onChange={(e) => setForm({ ...form, foodName: e.target.value })}
                placeholder="Grilled Chicken & Quinoa"
                className={inputBaseClasses}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <FieldLabel>Quantity</FieldLabel>
                <input
                  type="text"
                  value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                  className={inputBaseClasses}
                />
              </div>
              <div>
                <FieldLabel>Calories</FieldLabel>
                <input
                  type="number"
                  required
                  min={0}
                  value={form.calories}
                  onChange={(e) => setForm({ ...form, calories: Number(e.target.value) })}
                  className={inputBaseClasses}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <FieldLabel>Protein (g)</FieldLabel>
                <input
                  type="number"
                  min={0}
                  value={form.protein}
                  onChange={(e) => setForm({ ...form, protein: Number(e.target.value) })}
                  className={inputBaseClasses}
                />
              </div>
              <div>
                <FieldLabel>Carbs (g)</FieldLabel>
                <input
                  type="number"
                  min={0}
                  value={form.carbs}
                  onChange={(e) => setForm({ ...form, carbs: Number(e.target.value) })}
                  className={inputBaseClasses}
                />
              </div>
              <div>
                <FieldLabel>Fats (g)</FieldLabel>
                <input
                  type="number"
                  min={0}
                  value={form.fats}
                  onChange={(e) => setForm({ ...form, fats: Number(e.target.value) })}
                  className={inputBaseClasses}
                />
              </div>
            </div>

            <div className="pt-3 border-t border-[#292F29] flex items-center justify-end gap-3">
              <Button type="button" variant="secondary" onClick={() => setShowModal(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={saving}>
                Save Entry
              </Button>
            </div>
          </form>
        </Modal>

        <ConfirmModal
          open={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          onConfirm={confirmDelete}
          loading={deleting}
          title="Delete Food Log"
          message={`Remove "${deleteTarget?.foodName || 'this entry'}" from your nutrition log?`}
          confirmText="Delete Entry"
        />
      </div>
    </AppLayout>
  );
}
