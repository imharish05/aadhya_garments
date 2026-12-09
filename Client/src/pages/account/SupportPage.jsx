import { useState } from 'react';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

const WHATSAPP_CONCIERGE_NUMBER = '+919876500000';

/**
 * SupportPage — /account/support
 * Submits customer support enquiries directly to POST /api/contact
 * and provides a WhatsApp concierge deep link.
 */
const SupportPage = () => {
  const { customer } = useSelector(s => s.auth || {});
  const [submittedTickets, setSubmittedTickets] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ subject: '', description: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.subject.trim() || !form.description.trim()) {
      toast.error('Please enter both a subject and a description.');
      return;
    }

    try {
      setSubmitting(true);
      await api.post('/contact-enquiries', {
        name: customer?.name || 'Registered Customer',
        email: customer?.email || '',
        phone: customer?.phone || '',
        subject: form.subject.trim(),
        message: form.description.trim(),
      });
      setSubmittedTickets(prev => [
        {
          id: `tk_${Date.now()}`,
          subject: form.subject.trim(),
          status: 'OPEN',
          createdAt: new Date().toISOString(),
          lastReply: 'Enquiry received. Our concierge team will respond shortly.',
        },
        ...prev,
      ]);
      setForm({ subject: '', description: '' });
      toast.success('Support request submitted. Our team will reach out soon.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit support request.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappHref = `https://wa.me/${WHATSAPP_CONCIERGE_NUMBER.replace(/[^\d]/g, '')}?text=${encodeURIComponent('Hi, I need help with my Twin A Apparels order.')}`;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
      <h1 className="font-playfair text-xl font-semibold mb-5">Support</h1>

      {/* WhatsApp Concierge */}
      <div className="bg-brand-text text-white p-6 mb-5 rounded-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <p className="font-medium mb-1">Need help right now?</p>
          <p className="text-sm text-white/70">Chat directly with our concierge team on WhatsApp.</p>
        </div>
        <div className="flex gap-2 flex-shrink-0">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary-hero text-xs px-4 py-2.5 flex items-center gap-2 rounded-lg"
            id="support-whatsapp"
          >
            <MessageCircle size={14} /> WhatsApp Concierge
          </a>
        </div>
      </div>

      {/* New ticket form */}
      <div className="bg-white shadow-sm p-6 mb-5 rounded-lg">
        <h2 className="font-playfair font-semibold text-lg mb-4">Raise a Support Request</h2>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="block text-xs font-medium mb-1.5" htmlFor="ticket-subject">Subject</label>
            <input
              id="ticket-subject"
              type="text"
              required
              placeholder="Issue with my order..."
              value={form.subject}
              onChange={e => setForm(f => ({ ...f, subject: e.target.value }))}
              className="w-full border border-brand-light px-3 py-2.5 text-sm focus:outline-none focus:border-brand-gold rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1.5" htmlFor="ticket-description">Description</label>
            <textarea
              id="ticket-description"
              rows={4}
              required
              placeholder="Describe your issue in detail..."
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              className="w-full border border-brand-light px-3 py-2.5 text-sm focus:outline-none focus:border-brand-gold resize-none rounded-lg"
            />
          </div>
          <button type="submit" disabled={submitting} className="btn-primary disabled:opacity-60" id="ticket-submit">
            {submitting ? 'Submitting...' : 'Submit Request'}
          </button>
        </form>
      </div>

      {/* Submitted requests in current session */}
      {submittedTickets.length > 0 && (
        <div className="bg-white shadow-sm p-6 rounded-lg">
          <h2 className="font-playfair font-semibold text-lg mb-4">Recent Requests</h2>
          <div className="space-y-3">
            {submittedTickets.map(t => (
              <div key={t.id} className="py-3 border-b border-brand-light last:border-0">
                <div className="flex justify-between items-start gap-2 mb-1">
                  <p className="text-sm font-medium">{t.subject}</p>
                  <span className="text-xs font-medium px-2.5 py-0.5 rounded-full flex-shrink-0 bg-yellow-50 text-yellow-700">{t.status}</span>
                </div>
                <p className="text-xs text-brand-grey mb-1">
                  {new Date(t.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </p>
                <p className="text-xs text-brand-grey">{t.lastReply}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default SupportPage;
