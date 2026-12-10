import React, { useState, useEffect } from 'react';
import AppLayout from '../../components/AppLayout.jsx';
import { notificationsAPI } from '../../api/index.js';
import { useToast } from '../../contexts/ToastContext.jsx';
import {
  Bell, Check, Trash2, CheckCircle2, Info, AlertTriangle, XCircle
} from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import { SkeletonRows, EmptyState, StatusBadge } from '../../components/ui/Primitives.jsx';
import { RevealSection } from '../../components/ui/Motion.jsx';

function formatTimeAgo(dateInput) {
  if (!dateInput) return 'Recently';
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(dateInput).getTime()) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} min${diffMin === 1 ? '' : 's'} ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} hour${diffHr === 1 ? '' : 's'} ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 30) return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`;
  return new Date(dateInput).toLocaleDateString();
}

function getTypeMeta(type = '') {
  const norm = String(type).toLowerCase();
  if (norm === 'success' || norm === 'goal') {
    return {
      icon: CheckCircle2,
      boxClass: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
    };
  }
  if (norm === 'warning') {
    return {
      icon: AlertTriangle,
      boxClass: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
    };
  }
  if (norm === 'error') {
    return {
      icon: XCircle,
      boxClass: 'bg-red-500/10 border-red-500/35 text-red-400',
    };
  }
  return {
    icon: Info,
    boxClass: 'bg-sky-500/10 border-sky-500/30 text-sky-400',
  };
}

export default function Notifications() {
  const toast = useToast();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [markingAll, setMarkingAll] = useState(false);
  const [filter, setFilter] = useState('all');

  const loadNotifs = async () => {
    setLoading(true);
    try {
      const res = await notificationsAPI.getAll();
      setNotifications(
        Array.isArray(res?.notifications)
          ? res.notifications
          : Array.isArray(res?.data)
          ? res.data
          : Array.isArray(res)
          ? res
          : []
      );
    } catch (e) {
      console.error(e);
      toast.error('Unable to load notifications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifs();
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await notificationsAPI.markRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, read: true, isRead: true } : n))
      );
      toast.success('Notification marked as read.');
    } catch (err) {
      toast.error(err.message || 'Failed to mark notification read');
    }
  };

  const handleMarkAllRead = async () => {
    setMarkingAll(true);
    try {
      await notificationsAPI.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true, isRead: true })));
      toast.success('All notifications marked as read.');
    } catch (err) {
      toast.error(err.message || 'Failed to update notifications');
    } finally {
      setMarkingAll(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await notificationsAPI.delete(id);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
      toast.success('Notification removed.');
    } catch (err) {
      toast.error(err.message || 'Failed to delete notification');
    }
  };

  const unreadCount = notifications.filter((n) => !(n.read ?? n.isRead)).length;

  const filtered = notifications.filter((n) => {
    const isRead = Boolean(n.read ?? n.isRead);
    if (filter === 'unread') return !isRead;
    if (filter === 'read') return isRead;
    return true;
  });

  return (
    <AppLayout
      title="Notifications"
      subtitle="Workout completions, goal milestones, and system alerts."
    >
      <div className="space-y-6">
        {/* Filter Tabs & Header Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-card rounded-2xl p-4 sm:px-6">

          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-1 bg-[#111411] border border-[#292F29] p-1 rounded-xl">
              {[
                { id: 'all', label: 'All' },
                { id: 'unread', label: 'Unread' },
                { id: 'read', label: 'Read' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    filter === f.id
                      ? 'bg-[#B6FF00] text-[#080A08] shadow-[0_0_16px_rgba(182,255,0,0.25)]'
                      : 'text-[#A1A1AA] hover:text-white hover:bg-[#171C17]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <StatusBadge tone={unreadCount > 0 ? 'lime' : 'neutral'}>
              {unreadCount} Unread
            </StatusBadge>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            loading={markingAll}
            disabled={unreadCount === 0}
            onClick={handleMarkAllRead}
          >
            <CheckCircle2 size={14} className="text-[#B6FF00]" /> Mark All Read
          </Button>
        </div>

        {/* Notifications List */}
        {loading ? (
          <SkeletonRows count={5} />
        ) : filtered.length > 0 ? (
          <RevealSection delay={0.04}>
            <div className="space-y-3">
              {filtered.map((n) => {
                const isRead = Boolean(n.read ?? n.isRead);
                const meta = getTypeMeta(n.type);
                const TypeIcon = meta.icon;

                return (
                  <div
                    key={n._id}
                    className={`bg-[#111411] border border-[#292F29] border-l-[3px] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:shadow-[0_0_20px_rgba(182,255,0,0.2)] ${
                      isRead
                        ? 'border-l-transparent hover:border-[#B6FF00]/50'
                        : 'border-l-[#B6FF00] bg-[#171C17] hover:border-[#B6FF00]/50 hover:border-l-[#B6FF00]'
                    }`}
                  >
                    <div className="flex items-start gap-4 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                          isRead
                            ? 'bg-[#171C17] border-[#292F29] text-[#71717A]'
                            : meta.boxClass
                        }`}
                      >
                        <TypeIcon size={17} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h4
                            className={`font-space-grotesk font-bold text-sm truncate ${
                              isRead ? 'text-[#A1A1AA]' : 'text-white'
                            }`}
                          >
                            {n.title}
                          </h4>
                          {!isRead && (
                            <span className="w-2 h-2 rounded-full bg-[#B6FF00] shrink-0 shadow-[0_0_8px_rgba(182,255,0,0.6)]" />
                          )}
                        </div>
                        <p className="text-xs text-[#A1A1AA] leading-relaxed mb-1.5">{n.message}</p>
                        <span className="text-[11px] text-[#71717A] font-medium">
                          {formatTimeAgo(n.createdAt)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      {!isRead && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleMarkRead(n._id)}
                        >
                          <Check size={13} className="text-[#B6FF00]" /> Mark Read
                        </Button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDelete(n._id)}
                        aria-label="Delete notification"
                        className="p-2 rounded-xl bg-[#171C17] border border-[#292F29] text-[#A1A1AA] hover:text-red-400 hover:border-red-500/45 hover:bg-red-500/10 transition-colors cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </RevealSection>
        ) : (
          <EmptyState
            icon={Bell}
            title="No notifications"
            description={
              filter === 'unread'
                ? 'All unread notifications have been reviewed.'
                : 'Your alert queue is completely clear.'
            }
            actionLabel={filter !== 'all' ? 'View All Notifications' : undefined}
            onAction={filter !== 'all' ? () => setFilter('all') : undefined}
          />
        )}
      </div>
    </AppLayout>
  );
}
