import React, { useState, useEffect } from 'react';
import AppLayout from '../../components/AppLayout.jsx';
import { supportAPI } from '../../api/index.js';
import { useToast } from '../../contexts/ToastContext.jsx';
import { HelpCircle, Plus, MessageSquare, Send } from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import {
  Modal, FieldLabel, inputBaseClasses, SkeletonRows, EmptyState, StatusBadge
} from '../../components/ui/Primitives.jsx';

function getStatusTone(status = '') {
  const norm = String(status).toLowerCase();
  if (norm === 'resolved' || norm === 'closed') return 'success';
  if (norm === 'in progress' || norm === 'in-progress') return 'warning';
  return 'lime';
}

export default function Support() {
  const toast = useToast();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [replying, setReplying] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [replyText, setReplyText] = useState('');

  const [form, setForm] = useState({
    subject: '',
    category: 'Technical',
    message: '',
  });

  const loadTickets = async () => {
    setLoading(true);
    try {
      const res = await supportAPI.getTickets();
      const list = Array.isArray(res?.tickets)
        ? res.tickets
        : Array.isArray(res?.data)
        ? res.data
        : Array.isArray(res)
        ? res
        : [];
      setTickets(list);
      if (selectedTicket) {
        const updated = list.find((t) => t._id === selectedTicket._id);
        if (updated) setSelectedTicket(updated);
      } else if (list.length > 0) {
        setSelectedTicket(list[0]);
      }
    } catch (e) {
      console.error(e);
      toast.error('Failed to load support tickets.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await supportAPI.createTicket(form);
      toast.success('Support ticket submitted.');
      setShowModal(false);
      setForm({ subject: '', category: 'Technical', message: '' });
      if (res?.ticket) setSelectedTicket(res.ticket);
      loadTickets();
    } catch (err) {
      toast.error(err.message || 'Error submitting ticket');
    } finally {
      setCreating(false);
    }
  };

  const handleReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedTicket) return;
    setReplying(true);
    try {
      const res = await supportAPI.addReply(selectedTicket._id, { message: replyText.trim() });
      setReplyText('');
      toast.success('Reply sent.');
      if (res?.ticket) {
        setSelectedTicket(res.ticket);
        setTickets((prev) => prev.map((t) => (t._id === res.ticket._id ? res.ticket : t)));
      } else {
        loadTickets();
      }
    } catch (err) {
      toast.error(err.message || 'Error posting reply');
    } finally {
      setReplying(false);
    }
  };

  const threadMessages = selectedTicket
    ? selectedTicket.replies || selectedTicket.messages || []
    : [];

  return (
    <AppLayout
      title="Support Center"
      subtitle="Submit inquiries, track ticket resolutions, and message the coaching team."
    >
      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-[#111411] border border-[#292F29] rounded-2xl p-6">
            <SkeletonRows count={4} />
          </div>
          <div className="lg:col-span-7 bg-[#111411] border border-[#292F29] rounded-2xl p-6">
            <SkeletonRows count={4} />
          </div>
        </div>
      ) : tickets.length === 0 ? (
        <EmptyState
          icon={HelpCircle}
          title="No Support Tickets"
          description="Need technical help or coaching assistance? Open your first support ticket."
          actionLabel="New Ticket"
          onAction={() => setShowModal(true)}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Panel: Ticket List */}
          <div className="lg:col-span-5 obsidian-card overflow-hidden">
            <div className="px-5 py-4 border-b border-[#292F29] flex items-center justify-between gap-3">
              <div>
                <h3 className="font-space-grotesk font-bold text-white text-sm">Support Tickets</h3>
                <p className="text-[11px] text-[#A1A1AA]">{tickets.length} active threads</p>
              </div>
              <Button size="sm" onClick={() => setShowModal(true)}>
                <Plus size={13} /> New Ticket
              </Button>
            </div>

            <div className="divide-y divide-[#292F29] max-h-[560px] overflow-y-auto">
              {tickets.map((t) => {
                const isSelected = selectedTicket?._id === t._id;
                return (
                  <button
                    key={t._id}
                    type="button"
                    onClick={() => setSelectedTicket(t)}
                    className={`w-full text-left p-4 border-l-[3px] transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#171C17] border-l-[#B6FF00]'
                        : 'border-l-transparent hover:bg-[#171C17]/60 hover:border-l-[#B6FF00]/50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <h4 className="font-space-grotesk font-bold text-white text-xs sm:text-sm truncate">
                        {t.subject}
                      </h4>
                      <StatusBadge tone={getStatusTone(t.status)} className="shrink-0">
                        {t.status || 'Open'}
                      </StatusBadge>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#A1A1AA]">
                      <span>{t.category || 'General'}</span>
                      <span>
                        {t.createdAt ? new Date(t.createdAt).toLocaleDateString() : 'Recent'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Panel: Conversation Thread */}
          <div className="lg:col-span-7 glass-card rounded-2xl overflow-hidden">
            {selectedTicket ? (
              <div className="flex flex-col">
                <div className="px-6 py-5 border-b border-[#292F29] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <StatusBadge tone={getStatusTone(selectedTicket.status)}>
                        {selectedTicket.status || 'Open'}
                      </StatusBadge>
                      <StatusBadge tone="neutral">{selectedTicket.category || 'General'}</StatusBadge>
                    </div>
                    <h2 className="text-lg font-space-grotesk font-bold text-white">
                      {selectedTicket.subject}
                    </h2>
                  </div>
                </div>

                <div className="p-6 space-y-4 max-h-[390px] overflow-y-auto">
                  {/* Original Inquiry (User -> Right) */}
                  <div className="flex justify-end">
                    <div className="max-w-lg rounded-2xl p-4 bg-[#B6FF00]/10 border border-[#B6FF00]/35 text-white">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#B6FF00] mb-1">
                        You · Initial Inquiry
                      </p>
                      <p className="text-xs sm:text-sm leading-relaxed">{selectedTicket.message}</p>
                      {selectedTicket.createdAt && (
                        <span className="text-[10px] text-[#A1A1AA] block mt-2">
                          {new Date(selectedTicket.createdAt).toLocaleString()}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Thread Replies */}
                  {threadMessages.map((m, idx) => {
                    const isSupport = m.role === 'admin' || String(m.sender).toLowerCase().includes('admin');
                    return (
                      <div
                        key={idx}
                        className={`flex ${isSupport ? 'justify-start' : 'justify-end'}`}
                      >
                        <div
                          className={`max-w-lg rounded-2xl p-4 border text-white ${
                            isSupport
                              ? 'bg-[#171C17] border-[#292F29]'
                              : 'bg-[#B6FF00]/10 border-[#B6FF00]/35'
                          }`}
                        >
                          <p
                            className={`text-[10px] font-bold uppercase tracking-wider mb-1 ${
                              isSupport ? 'text-emerald-400' : 'text-[#B6FF00]'
                            }`}
                          >
                            {isSupport ? m.sender || 'Support Team' : 'You'}
                          </p>
                          <p className="text-xs sm:text-sm leading-relaxed">{m.message || m.text}</p>
                          {m.createdAt && (
                            <span className="text-[10px] text-[#71717A] block mt-2">
                              {new Date(m.createdAt).toLocaleString()}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <form
                  onSubmit={handleReply}
                  className="p-4 sm:p-5 border-t border-[#292F29] bg-[#111411]/80 flex flex-col sm:flex-row gap-3 items-stretch sm:items-end"
                >
                  <div className="flex-1">
                    <textarea
                      rows={2}
                      required
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Write a reply to support..."
                      className={`${inputBaseClasses} resize-none`}
                    />
                  </div>
                  <Button type="submit" loading={replying} size="md" className="shrink-0">
                    <Send size={14} /> Send
                  </Button>
                </form>
              </div>
            ) : (
              <div className="py-24 px-6 text-center">
                <MessageSquare size={28} className="text-[#71717A] mx-auto mb-3" />
                <p className="text-sm text-[#A1A1AA]">Select a ticket to view the conversation.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* New Ticket Modal */}
      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title="New Support Ticket"
        subtitle="Describe your question or issue clearly for our support engineers."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <FieldLabel>Subject</FieldLabel>
            <input
              type="text"
              required
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder="e.g. Export or workout tracking question"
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
              <option value="Technical">Technical</option>
              <option value="Billing">Billing</option>
              <option value="Feature">Feature</option>
              <option value="General">General</option>
            </select>
          </div>

          <div>
            <FieldLabel>Message</FieldLabel>
            <textarea
              rows={4}
              required
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Provide details so we can help quickly..."
              className={`${inputBaseClasses} resize-none`}
            />
          </div>

          <div className="pt-3 border-t border-[#292F29] flex items-center justify-end gap-2.5">
            <Button type="button" variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={creating}>
              Submit Ticket
            </Button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
}
