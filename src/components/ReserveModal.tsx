import React, { useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { ItemListing } from '../types';
import { ShieldAlert, Clock, Calendar, X, Check, ArrowRight, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';

interface ReserveModalProps {
  item: ItemListing;
  onClose: () => void;
}

export const ReserveModal: React.FC<ReserveModalProps> = ({ item, onClose }) => {
  const { reserveItem, currentUser, formatPrice } = useMarketplace();
  const [durationDays, setDurationDays] = useState<number>(3);
  const [buyerNotes, setBuyerNotes] = useState<string>('Self-collection after work, testing condition on-site.');
  const [contactInfo, setContactInfo] = useState<string>('+1 (555) 019-2834');
  const [agreed, setAgreed] = useState<boolean>(true);

  // Calculate expiration preview
  const expiryDate = new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000);
  const formattedExpiry = expiryDate.toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreed) return;

    reserveItem(item.id, durationDays, buyerNotes, contactInfo);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
      id="reserve-modal-backdrop"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="w-full max-w-lg bg-zinc-900 rounded-3xl shadow-2xl border border-zinc-800 overflow-hidden text-zinc-100 ring-1 ring-white/10"
        id="reserve-modal-content"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-zinc-950/70">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-400/10 text-amber-400 border border-amber-400/20">
              <Clock className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">Reserve Item (Up to 3 Days)</h3>
              <p className="text-xs text-zinc-400">Exclusive lock on the listing while you coordinate deal</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
            id="close-reserve-modal-btn"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Target Item summary */}
          <div className="flex items-center gap-3 p-3 bg-zinc-950/80 rounded-2xl border border-zinc-800">
            <img
              src={item.images[0]}
              alt={item.title}
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-xl object-cover ring-1 ring-zinc-700"
            />
            <div className="flex-1 min-w-0">
              <h4 className="text-xs font-semibold text-white truncate">{item.title}</h4>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs font-black text-amber-400 font-mono">{formatPrice(item.price)}</span>
                <span className="text-[11px] text-zinc-400">• Seller: {item.seller.name}</span>
              </div>
            </div>
          </div>

          {/* Duration Selector */}
          <div>
            <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-2">
              Choose Hold Duration (Maximum 3 Days)
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { days: 1, label: '1 Day', sub: '24 Hours', desc: 'Fast deal today' },
                { days: 2, label: '2 Days', sub: '48 Hours', desc: 'Inspection tomorrow' },
                { days: 3, label: '3 Days (Max)', sub: '72 Hours', desc: 'Full 3-day hold' },
              ].map((option) => (
                <button
                  key={option.days}
                  type="button"
                  onClick={() => setDurationDays(option.days)}
                  className={`p-3 rounded-2xl border text-left transition-all relative cursor-pointer ${
                    durationDays === option.days
                      ? 'border-amber-400 bg-amber-500/15 shadow-md ring-1 ring-amber-400/40'
                      : 'border-zinc-800 hover:border-zinc-700 bg-zinc-950/60'
                  }`}
                  id={`reserve-duration-btn-${option.days}`}
                >
                  {durationDays === option.days && (
                    <div className="absolute top-2.5 right-2.5 w-4 h-4 rounded-full bg-amber-400 text-zinc-950 flex items-center justify-center">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </div>
                  )}
                  <div className="font-black text-sm text-white">{option.label}</div>
                  <div className="text-[11px] font-bold text-amber-400 mt-0.5">{option.sub}</div>
                  <div className="text-[10px] text-zinc-400 mt-1">{option.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Live Expiry Preview Box */}
          <div className="p-3.5 bg-amber-500/10 rounded-2xl border border-amber-500/30 flex items-start gap-3">
            <Calendar className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="text-xs">
              <div className="font-bold text-amber-300">
                Reservation Active Until: <span className="font-mono underline">{formattedExpiry}</span>
              </div>
              <p className="text-zinc-300 text-[11px] mt-1 leading-snug">
                The seller will hold this listing exclusively for you. Other buyers will see this item marked as &quot;Reserved&quot;.
              </p>
            </div>
          </div>

          {/* Contact Details */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-zinc-300 mb-1">
                Your Contact Number / Telegram Handle
              </label>
              <input
                type="text"
                required
                value={contactInfo}
                onChange={(e) => setContactInfo(e.target.value)}
                placeholder="+1 (555) 019-2834 or @username"
                className="w-full text-xs bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400"
                id="reserve-contact-input"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-300 mb-1">
                Note to Seller (Pickup timing, meetup location, or preferred payment)
              </label>
              <textarea
                rows={2}
                value={buyerNotes}
                onChange={(e) => setBuyerNotes(e.target.value)}
                placeholder="E.g., I will collect in Soho on Friday 6pm and pay cash/Zelle..."
                className="w-full text-xs bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 resize-none"
                id="reserve-notes-input"
              />
            </div>
          </div>

          {/* 3-Day Rule Assurance Checkbox */}
          <label className="flex items-start gap-2.5 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 rounded accent-amber-400 focus:ring-amber-400 border-zinc-700 cursor-pointer"
              id="reserve-terms-checkbox"
            />
            <span className="text-[11px] text-zinc-400 leading-snug">
              I confirm this reservation request. If I do not finalize the deal within {durationDays} day(s), the hold will automatically expire and release back to public buyers.
            </span>
          </label>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white rounded-xl hover:bg-zinc-800 transition-colors cursor-pointer"
              id="cancel-reserve-btn"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!agreed}
              className="flex items-center gap-2 px-5 py-2.5 text-xs font-black bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-zinc-950 rounded-xl shadow-md transition-all cursor-pointer"
              id="confirm-reserve-submit-btn"
            >
              <span>Confirm {durationDays}-Day Reservation</span>
              <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
