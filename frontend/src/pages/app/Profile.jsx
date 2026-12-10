import React, { useState } from 'react';
import AppLayout from '../../components/AppLayout.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import { authAPI } from '../../api/index.js';
import { Key, Save, ShieldCheck, User } from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import { FieldLabel, inputBaseClasses, StatusBadge } from '../../components/ui/Primitives.jsx';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const toast = useToast();

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    username: user?.username || '',
    bio: user?.bio || '',
    currentWeight: user?.currentWeight || 81.5,
    targetWeight: user?.targetWeight || 77,
    unitPreference: user?.unitPreference || 'metric',
    fitnessLevel: user?.fitnessLevel || 'Advanced',
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await authAPI.updateProfile(profileForm);
      updateUser(res?.data || res?.user || profileForm);
      toast.success('Profile updated successfully.');
    } catch (err) {
      toast.error(err.message || 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('New passwords do not match.');
      return;
    }
    setSavingPassword(true);
    try {
      await authAPI.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password updated successfully.');
    } catch (err) {
      toast.error(err.message || 'Failed to update password.');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <AppLayout
      title="Athlete Profile"
      subtitle="Manage personal benchmarks, training level, and account security credentials."
    >
      <div className="space-y-6 max-w-4xl">
        {/* Profile Header Card */}
        <div className="glass-card rounded-2xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center gap-6">
          <div className="w-20 h-20 rounded-2xl gradient-lime-pure text-[#080A08] flex items-center justify-center font-space-grotesk font-extrabold text-3xl shrink-0">
            {user?.name?.charAt(0).toUpperCase() || 'A'}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2.5 mb-1">
              <h2 className="text-2xl font-space-grotesk font-extrabold text-white tracking-tight truncate">
                {user?.name || 'Athlete'}
              </h2>
              <StatusBadge tone="lime">
                {user?.role === 'admin' ? 'Master Admin' : 'Pro Athlete'}
              </StatusBadge>
            </div>
            <p className="text-xs text-[#A1A1AA] mb-2">
              @{user?.username || 'athlete'} · {user?.email || 'athlete@fittrack.com'}
            </p>
            {user?.bio && (
              <p className="text-xs text-[#A1A1AA] leading-relaxed mb-3 max-w-xl">{user.bio}</p>
            )}

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <div className="px-3 py-1.5 rounded-xl bg-[#111411] border border-[#292F29] text-xs">
                <span className="text-[#A1A1AA] mr-1.5">Level:</span>
                <span className="font-semibold text-white">{profileForm.fitnessLevel}</span>
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-[#111411] border border-[#292F29] text-xs">
                <span className="text-[#A1A1AA] mr-1.5">Current:</span>
                <span className="font-space-grotesk font-bold text-white counter">
                  {profileForm.currentWeight} {profileForm.unitPreference === 'imperial' ? 'lbs' : 'kg'}
                </span>
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-[#111411] border border-[#292F29] text-xs">
                <span className="text-[#A1A1AA] mr-1.5">Target:</span>
                <span className="font-space-grotesk font-bold text-[#B6FF00] counter">
                  {profileForm.targetWeight} {profileForm.unitPreference === 'imperial' ? 'lbs' : 'kg'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Personal Information Form */}
        <div className="glass-card rounded-2xl p-6 sm:p-8">
          <div className="flex items-center gap-3 pb-4 mb-6 border-b border-[#292F29]">
            <div className="w-9 h-9 rounded-xl bg-[#111411] border border-[#292F29] text-[#B6FF00] flex items-center justify-center">
              <User size={17} />
            </div>
            <div>
              <h3 className="text-base font-space-grotesk font-bold text-white">Personal Information</h3>
              <p className="text-xs text-[#A1A1AA]">Update athlete identity, weight targets, and unit preferences.</p>
            </div>
          </div>

          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel>Full Name</FieldLabel>
                <input
                  type="text"
                  required
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  className={inputBaseClasses}
                />
              </div>
              <div>
                <FieldLabel>Username</FieldLabel>
                <input
                  type="text"
                  required
                  value={profileForm.username}
                  onChange={(e) => setProfileForm({ ...profileForm, username: e.target.value })}
                  className={inputBaseClasses}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <FieldLabel>Current Weight</FieldLabel>
                <input
                  type="number"
                  step="0.1"
                  value={profileForm.currentWeight}
                  onChange={(e) => setProfileForm({ ...profileForm, currentWeight: Number(e.target.value) })}
                  className={inputBaseClasses}
                />
              </div>
              <div>
                <FieldLabel>Target Weight</FieldLabel>
                <input
                  type="number"
                  step="0.1"
                  value={profileForm.targetWeight}
                  onChange={(e) => setProfileForm({ ...profileForm, targetWeight: Number(e.target.value) })}
                  className={inputBaseClasses}
                />
              </div>
              <div>
                <FieldLabel>Fitness Level</FieldLabel>
                <select
                  value={profileForm.fitnessLevel}
                  onChange={(e) => setProfileForm({ ...profileForm, fitnessLevel: e.target.value })}
                  className={inputBaseClasses}
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                  <option value="Elite">Elite</option>
                </select>
              </div>
              <div>
                <FieldLabel>Unit Preference</FieldLabel>
                <select
                  value={profileForm.unitPreference}
                  onChange={(e) => setProfileForm({ ...profileForm, unitPreference: e.target.value })}
                  className={inputBaseClasses}
                >
                  <option value="metric">Metric (kg / cm)</option>
                  <option value="imperial">Imperial (lbs / in)</option>
                </select>
              </div>
            </div>

            <div>
              <FieldLabel>Bio</FieldLabel>
              <textarea
                rows={3}
                value={profileForm.bio}
                onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                placeholder="Share your training discipline or current block focus..."
                className={`${inputBaseClasses} resize-none`}
              />
            </div>

            <div className="pt-2">
              <Button type="submit" loading={savingProfile}>
                <Save size={14} /> Save Changes
              </Button>
            </div>
          </form>
        </div>

        {/* Security / Change Password Form */}
        <div className="glass-card rounded-2xl p-6 sm:p-8">
          <div className="flex items-center gap-3 pb-4 mb-6 border-b border-[#292F29]">
            <div className="w-9 h-9 rounded-xl bg-[#111411] border border-[#292F29] text-[#A1A1AA] flex items-center justify-center">
              <ShieldCheck size={17} />
            </div>
            <div>
              <h3 className="text-base font-space-grotesk font-bold text-white">Security</h3>
              <p className="text-xs text-[#A1A1AA]">Rotate your account password cleanly.</p>
            </div>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-4 max-w-lg">
            <div>
              <FieldLabel>Current Password</FieldLabel>
              <input
                type="password"
                required
                value={passwordForm.currentPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                className={inputBaseClasses}
              />
            </div>
            <div>
              <FieldLabel>New Password</FieldLabel>
              <input
                type="password"
                required
                minLength={8}
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                className={inputBaseClasses}
              />
            </div>
            <div>
              <FieldLabel>Confirm Password</FieldLabel>
              <input
                type="password"
                required
                minLength={8}
                value={passwordForm.confirmPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                className={inputBaseClasses}
              />
            </div>
            <div className="pt-2">
              <Button type="submit" variant="secondary" loading={savingPassword}>
                <Key size={14} /> Update Password
              </Button>
            </div>
          </form>
        </div>
      </div>
    </AppLayout>
  );
}
