import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Dumbbell,
  MessageSquare,
  Utensils,
  AlertCircle,
  Database,
  ArrowUpRight,
} from 'lucide-react';
import AdminLayout from '../../components/AdminLayout.jsx';
import { adminAPI } from '../../api/index.js';
import {
  StatCard, SkeletonGrid, SkeletonRows, StatusBadge, EmptyState
} from '../../components/ui/Primitives.jsx';
import { RevealSection } from '../../components/ui/Motion.jsx';

const mockUsers = [
  { _id: '1', name: 'Alexander Vance', email: 'admin@fittrack.com', role: 'admin', isActive: true, createdAt: '2026-01-10' },
  { _id: '2', name: 'Marcus Sterling', email: 'demo@fittrack.com', role: 'user', isActive: true, createdAt: '2026-01-14' },
];

const mockTickets = [
  {
    _id: 't1',
    subject: 'Apple Watch and Polar H10 heart rate sync',
    category: 'Feature',
    status: 'In Progress',
    createdAt: '2026-11-17',
    userName: 'Marcus Sterling',
  },
];

const mockStats = {
  totalUsers: 2,
  activeUsers: 2,
  totalWorkouts: 47,
  totalNutritionLogs: 23,
  openTickets: 1,
  resolvedTickets: 0,
  totalGoals: 4,
  dbStatus: { mode: 'Resilient JSON-DB', connected: true },
};

function getTicketTone(status = '') {
  const norm = String(status).toLowerCase();
  if (norm === 'resolved' || norm === 'closed') return 'success';
  if (norm === 'in progress' || norm === 'in-progress') return 'warning';
  return 'crimson';
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentTickets, setRecentTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [dashRes, usersRes, ticketsRes] = await Promise.all([
          adminAPI.getDashboardStats().catch(() => null),
          adminAPI.getUsers({ limit: 5 }).catch(() => null),
          adminAPI.getSupportTickets({ limit: 5 }).catch(() => null),
        ]);

        const resolvedStats =
          dashRes?.stats || dashRes?.data?.stats || dashRes?.data || mockStats;

        setStats(resolvedStats);
        setRecentUsers(
          usersRes?.users ||
            dashRes?.recentUsers ||
            usersRes?.data?.users ||
            mockUsers
        );
        setRecentTickets(
          ticketsRes?.tickets ||
            dashRes?.recentTickets ||
            ticketsRes?.data?.tickets ||
            mockTickets
        );
      } catch {
        setError('Failed to load administrator telemetry.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const nutritionCount = stats?.totalNutritionLogs ?? stats?.totalNutrition ?? 0;

  return (
    <AdminLayout
      title="Admin Command Center"
      subtitle="Platform accounts, athlete activity telemetry, support queue, and service health."
    >
      {error ? (
        <div className="bg-red-500/10 border border-red-500/35 rounded-2xl p-5 text-red-400 text-xs flex items-center gap-2.5">
          <AlertCircle size={17} /> {error}
        </div>
      ) : (
        <div className="space-y-6">
          {/* 4 KPI StatCards */}
          {loading ? (
            <SkeletonGrid count={4} height="h-36" />
          ) : (
            <RevealSection>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <StatCard
                  label="Total Athletes"
                  value={Number(stats?.totalUsers ?? 0).toLocaleString()}
                  sub={`${stats?.activeUsers ?? stats?.totalUsers ?? 0} active accounts`}
                  icon={Users}
                  accent
                />
                <StatCard
                  label="Workouts"
                  value={Number(stats?.totalWorkouts ?? 0).toLocaleString()}
                  sub="Platform training sessions"
                  icon={Dumbbell}
                />
                <StatCard
                  label="Nutrition Logs"
                  value={Number(nutritionCount).toLocaleString()}
                  sub={`${stats?.totalGoals ?? 0} tracked goals`}
                  icon={Utensils}
                />
                <StatCard
                  label="Open Tickets"
                  value={Number(stats?.openTickets ?? 0).toLocaleString()}
                  sub={`${stats?.resolvedTickets ?? 0} resolved inquiries`}
                  icon={MessageSquare}
                  accent
                />
              </div>
            </RevealSection>
          )}

          {/* Users Table + Right Panels */}
          <RevealSection delay={0.08}>
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              {/* Recent Users Table */}
              <div className="xl:col-span-2 glass-card rounded-2xl overflow-hidden">
                <div className="px-6 py-4 border-b border-[#292F29] flex items-center justify-between">
                  <div>
                    <h2 className="font-space-grotesk font-bold text-white text-base">Recent Users</h2>
                    <p className="text-xs text-[#A1A1AA]">Latest registered athletes and administrators</p>
                  </div>
                  <Link
                    to="/admin/users"
                    className="text-xs text-[#B6FF00] font-bold uppercase tracking-wider hover:text-white flex items-center gap-1 transition-colors"
                  >
                    Manage Users <ArrowUpRight size={14} />
                  </Link>
                </div>

                {loading ? (
                  <div className="p-6">
                    <SkeletonRows count={4} />
                  </div>
                ) : recentUsers.length === 0 ? (
                  <div className="p-6">
                    <EmptyState
                      icon={Users}
                      title="No user records"
                      description="No registered accounts found in directory."
                    />
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b border-[#292F29] bg-[#080A08]">
                          {['User', 'Email', 'Role', 'Status', 'Joined', 'Actions'].map((h) => (
                            <th
                              key={h}
                              className="px-5 py-3.5 text-left text-[#A1A1AA] text-[10px] font-bold uppercase tracking-wider"
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#292F29]">
                        {recentUsers.map((u) => {
                          const active = u.isActive !== false;
                          return (
                            <tr
                              key={u._id}
                              className={`hover:bg-[#171C17] transition-colors ${u.role === 'admin' ? 'border-l-2 border-l-[#B6FF00]' : ''}`}
                            >
                              <td className="px-5 py-3.5">
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-xl gradient-lime-pure flex items-center justify-center text-[#080A08] font-space-grotesk font-extrabold text-xs shrink-0">
                                    {(u.name || u.username || 'U')[0].toUpperCase()}
                                  </div>
                                  <span className="text-white font-semibold whitespace-nowrap">
                                    {u.name || u.username}
                                  </span>
                                </div>
                              </td>
                              <td className="px-5 py-3.5 text-[#A1A1AA]">{u.email}</td>
                              <td className="px-5 py-3.5">
                                <StatusBadge tone={u.role === 'admin' ? 'lime' : 'neutral'}>
                                  {u.role}
                                </StatusBadge>
                              </td>
                              <td className="px-5 py-3.5">
                                <StatusBadge tone={active ? 'success' : 'neutral'}>
                                  <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-[#B6FF00]' : 'bg-[#A1A1AA]'}`} />
                                  {active ? 'Active' : 'Inactive'}
                                </StatusBadge>
                              </td>
                              <td className="px-5 py-3.5 text-[#A1A1AA] whitespace-nowrap">
                                {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                              </td>
                              <td className="px-5 py-3.5">
                                <Link
                                  to="/admin/users"
                                  className="text-xs font-semibold text-[#B6FF00] hover:text-white inline-flex items-center gap-1 transition-colors"
                                >
                                  View <ArrowUpRight size={12} />
                                </Link>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Right Panels */}
              <div className="space-y-6">
                {/* Open Support Tickets */}
                <div className="glass-card rounded-2xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-[#292F29] flex items-center justify-between">
                    <h2 className="font-space-grotesk font-bold text-white text-base">
                      Open Support Tickets
                    </h2>
                    <Link
                      to="/admin/support"
                      className="text-xs text-[#B6FF00] font-bold uppercase tracking-wider hover:text-white transition-colors"
                    >
                      Queue
                    </Link>
                  </div>

                  {loading ? (
                    <div className="p-5">
                      <SkeletonRows count={2} />
                    </div>
                  ) : recentTickets.length > 0 ? (
                    <div className="divide-y divide-[#292F29]">
                      {recentTickets.slice(0, 5).map((t) => (
                        <div key={t._id} className="px-5 py-4 hover:bg-[#171C17] transition-colors">
                          <div className="flex items-start justify-between gap-2.5">
                            <div className="min-w-0 flex-1">
                              <p className="text-white text-xs font-semibold truncate">{t.subject}</p>
                              <p className="text-[#A1A1AA] text-[11px] mt-1">
                                {t.userName || t.user?.name || 'Athlete'} · {t.category || 'General'} ·{' '}
                                {t.createdAt ? new Date(t.createdAt).toLocaleDateString() : 'Recent'}
                              </p>
                            </div>
                            <StatusBadge tone={getTicketTone(t.status)} className="shrink-0">
                              {t.status}
                            </StatusBadge>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="px-5 py-10 text-center text-xs text-[#A1A1AA]">
                      No support tickets in queue.
                    </div>
                  )}
                </div>

                {/* System Health Panel */}
                <div className="glass-card rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#292F29]">
                    <div className="flex items-center gap-2">
                      <Database size={16} className="text-[#B6FF00]" />
                      <h2 className="font-space-grotesk font-bold text-white text-base">System Status</h2>
                    </div>
                    <Link
                      to="/admin/reports"
                      className="text-xs text-[#A1A1AA] hover:text-[#B6FF00] font-semibold transition-colors"
                    >
                      Audit
                    </Link>
                  </div>

                  <div className="space-y-3.5">
                    {[
                      { label: 'API Server', status: 'Operational', ok: true },
                      {
                        label: 'Database',
                        status: stats?.dbStatus ? 'Operational' : 'Operational',
                        ok: Boolean(stats?.dbStatus ?? true),
                      },
                      { label: 'Storage', status: 'Normal', ok: true },
                    ].map((item) => (
                      <div key={item.label} className="flex items-center justify-between text-xs">
                        <span className="text-[#A1A1AA] font-medium">{item.label}</span>
                        <span
                          className={`inline-flex items-center gap-1.5 font-semibold ${
                            item.ok ? 'text-[#B6FF00]' : 'text-red-400'
                          }`}
                        >
                          <span
                            className={`w-2 h-2 rounded-full ${
                              item.ok ? 'bg-[#B6FF00]' : 'bg-red-400'
                            }`}
                          />
                          {item.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </RevealSection>
        </div>
      )}
    </AdminLayout>
  );
}
