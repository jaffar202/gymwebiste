import React, { useEffect, useState, useCallback } from 'react';
import { ChevronDown, ChevronUp, MessageSquare, Send } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout.jsx';
import { adminAPI } from '../../api/index.js';
import { useToast } from '../../contexts/ToastContext.jsx';
import Button from '../../components/ui/Button.jsx';
import {
  SkeletonRows, EmptyState, StatusBadge, inputBaseClasses
} from '../../components/ui/Primitives.jsx';

const STATUS_FILTERS = ['All', 'Open', 'In Progress', 'Resolved', 'Closed'];

function getStatusTone(status = '') {
  const norm = String(status).toLowerCase();
  if (norm === 'resolved' || norm === 'closed') return 'success';
  if (norm === 'in progress' || norm === 'in-progress') return 'warning';
  return 'lime';
}

export default function SupportManagement() {
  const toast = useToast();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [expanded, setExpanded] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [replying, setReplying] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState({});

  const fetchTickets = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminAPI.getTickets();
      setTickets(
        Array.isArray(res?.tickets)
          ? res.tickets
          : Array.isArray(res?.data?.tickets)
          ? res.data.tickets
          : []
      );
    } catch (err) {
      toast.error(err.message || 'Failed to load support queue.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  const filtered =
    statusFilter === 'All'
      ? tickets
      : tickets.filter((t) => (t.status || '').toLowerCase() === statusFilter.toLowerCase());

  const handleStatusChange = async (ticketId, newStatus) => {
    setUpdatingStatus((prev) => ({ ...prev, [ticketId]: true }));
    try {
      const res = await adminAPI.updateTicket(ticketId, { status: newStatus });
      const updatedTicket = res?.ticket;
      setTickets((prev) =>
        prev.map((t) => (t._id === ticketId ? updatedTicket || { ...t, status: newStatus } : t))
      );
      if (expanded?._id === ticketId) {
        setExpanded((prev) => updatedTicket || { ...prev, status: newStatus });
      }
      toast.success(`Ticket status updated to ${newStatus}.`);
    } catch (err) {
      toast.error(err.message || 'Failed to update ticket status.');
    } finally {
      setUpdatingStatus((prev) => ({ ...prev, [ticketId]: false }));
    }
  };

  const handleReply = async () => {
    if (!replyText.trim() || !expanded) return;
    setReplying(true);
    try {
      const res = await adminAPI.replyToTicket(expanded._id, replyText.trim());
      const updatedTicket = res?.ticket;
      if (updatedTicket) {
        setTickets((prev) => prev.map((t) => (t._id === expanded._id ? updatedTicket : t)));
        setExpanded(updatedTicket);
      } else {
        const newReply = {
          sender: 'Support Admin',
          role: 'admin',
          message: replyText.trim(),
          createdAt: new Date().toISOString(),
        };
        setTickets((prev) =>
          prev.map((t) =>
            t._id === expanded._id
              ? { ...t, replies: [...(t.replies || t.messages || []), newReply] }
              : t
          )
        );
        setExpanded((prev) => ({
          ...prev,
          replies: [...(prev.replies || prev.messages || []), newReply],
        }));
      }
      setReplyText('');
      toast.success('Official response dispatched.');
    } catch (err) {
      toast.error(err.message || 'Failed to send reply.');
    } finally {
      setReplying(false);
    }
  };

  return (
    <AdminLayout
      title="Support Tickets"
      subtitle="Review athlete inquiries, respond inline inside ticket threads, and update resolution state."
    >
      <div className="space-y-6">
        {/* Status Filter Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 glass-card rounded-2xl p-4 sm:px-6">
          <div className="flex flex-wrap gap-1.5 bg-[#111411] border border-[#292F29] p-1 rounded-xl">
            {STATUS_FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setStatusFilter(f)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  statusFilter === f
                    ? 'bg-[#B6FF00] text-[#080A08]'
                    : 'text-[#A1A1AA] hover:text-white'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          <StatusBadge tone="neutral">{filtered.length} Tickets</StatusBadge>
        </div>

        {/* Expandable Accordion Ticket Rows */}
        {loading ? (
          <SkeletonRows count={5} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={MessageSquare}
            title="No support tickets found"
            description="No tickets match the currently selected status filter."
            actionLabel={statusFilter !== 'All' ? 'Show All Tickets' : undefined}
            onAction={statusFilter !== 'All' ? () => setStatusFilter('All') : undefined}
          />
        ) : (
          <div className="space-y-3">
            {filtered.map((t) => {
              const isExpanded = expanded?._id === t._id;
              const threadReplies = t.replies || t.messages || [];

              return (
                <div
                  key={t._id}
                  className={`rounded-2xl overflow-hidden transition-colors ${
                    isExpanded
                      ? 'glass-card border-[#B6FF00]/55'
                      : 'bg-[#111411] border border-[#292F29] hover:border-[#B6FF00]/40'
                  }`}
                >
                  {/* Collapsed Header Row */}
                  <button
                    type="button"
                    onClick={() => setExpanded(isExpanded ? null : t)}
                    className="w-full px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left hover:bg-[#171C17]/60 transition-colors cursor-pointer"
                  >
                    <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-[#171C17] border border-[#292F29] text-[#B6FF00] flex items-center justify-center shrink-0">
                        <MessageSquare size={16} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-0.5">
                          <h3 className="font-space-grotesk font-bold text-white text-sm truncate">
                            {t.subject}
                          </h3>
                          <StatusBadge tone="neutral">{t.category || 'General'}</StatusBadge>
                        </div>
                        <p className="text-xs text-[#A1A1AA] truncate">
                          {t.userName || t.user?.name || 'Athlete'} ·{' '}
                          {t.userEmail || t.user?.email || '—'} ·{' '}
                          {t.createdAt ? new Date(t.createdAt).toLocaleDateString() : 'Recent'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                      <StatusBadge tone={getStatusTone(t.status)}>{t.status || 'Open'}</StatusBadge>
                      <span className="text-[#A1A1AA]">
                        {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </span>
                    </div>
                  </button>

                  {/* Expanded Thread & Reply Controls */}
                  {isExpanded && (
                    <div className="border-t border-[#292F29] bg-[#080A08]/85 p-5 sm:p-6 space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#292F29]">
                        <span className="text-xs font-space-grotesk font-bold text-white uppercase tracking-wider">
                          Conversation Thread
                        </span>

                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[#A1A1AA]">
                            Status:
                          </span>
                          <select
                            value={t.status}
                            disabled={updatingStatus[t._id]}
                            onChange={(e) => handleStatusChange(t._id, e.target.value)}
                            className="bg-[#171C17] border border-[#292F29] rounded-xl px-3 py-1.5 text-xs font-semibold text-white focus:border-[#B6FF00] cursor-pointer"
                          >
                            <option value="Open">Open</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Resolved">Resolved</option>
                            <option value="Closed">Closed</option>
                          </select>
                        </div>
                      </div>

                      <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                        {t.message && (
                          <div className="flex justify-start">
                            <div className="max-w-2xl bg-[#171C17] border border-[#292F29] rounded-2xl p-4">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-[#B6FF00] mb-1">
                                {t.userName || t.user?.name || 'Athlete'} · Initial Inquiry
                              </p>
                              <p className="text-xs sm:text-sm text-white leading-relaxed">
                                {t.message}
                              </p>
                            </div>
                          </div>
                        )}

                        {threadReplies.map((msg, idx) => {
                          const isAdmin = msg.role === 'admin' || String(msg.sender).toLowerCase().includes('admin');
                          return (
                            <div
                              key={idx}
                              className={`flex ${isAdmin ? 'justify-end' : 'justify-start'}`}
                            >
                              <div
                                className={`max-w-xl px-4 py-3 rounded-2xl text-xs border text-white ${
                                  isAdmin
                                    ? 'bg-[#B6FF00]/10 border-[#B6FF00]/35'
                                    : 'bg-[#171C17] border-[#292F29]'
                                }`}
                              >
                                <p
                                  className={`text-[10px] font-bold uppercase tracking-wider mb-1 ${
                                    isAdmin ? 'text-[#B6FF00]' : 'text-[#A1A1AA]'
                                  }`}
                                >
                                  {msg.sender || (isAdmin ? 'Support Admin' : 'Athlete')}
                                </p>
                                <p className="text-xs sm:text-sm leading-relaxed">
                                  {msg.message || msg.text}
                                </p>
                                {msg.createdAt && (
                                  <p className="text-[10px] text-[#A1A1AA]/80 mt-1.5">
                                    {new Date(msg.createdAt).toLocaleString()}
                                  </p>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <div className="flex flex-col sm:flex-row gap-3 pt-3 border-t border-[#292F29] items-stretch sm:items-end">
                        <textarea
                          rows={2}
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder="Write official support response..."
                          className={`${inputBaseClasses} flex-1 resize-none`}
                        />
                        <Button
                          type="button"
                          size="md"
                          loading={replying}
                          disabled={!replyText.trim()}
                          onClick={handleReply}
                          className="shrink-0"
                        >
                          <Send size={13} /> Send Reply
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
