import React, { useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { ItemListing } from '../types';
import { Tag, DollarSign, X, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface MakeOfferModalProps {
  item: ItemListing;
  onClose: () => void;
}

export const MakeOfferModal: React.FC<MakeOfferModalProps> = ({ item, onClose }) => {
  const { makeOffer, formatPrice, currency, convertPrice, unconvertPrice } = useMarketplace();
  
  // Stored in base USD
  const [baseAmount, setBaseAmount] = useState<number>(Math.round(item.price * 0.9));
  const [message, setMessage] = useState<string>('Hi! Interested in your listing. Can do meetup pickup or courier upon deal agreement.');

  // Converted display value
  const displayValue = convertPrice(baseAmount);

  const diff = item.price - baseAmount;
  const discountPercent = Math.round((diff / item.price) * 100);

  const handlePreset = (percentOff: number) => {
    const val = Math.round(item.price * (1 - percentOff / 100));
    setBaseAmount(val);
  };

  const handleInputChange = (valStr: string) => {
    const num = Number(valStr);
    if (!isNaN(num)) {
      setBaseAmount(unconvertPrice(num));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (baseAmount <= 0) return;
    makeOffer(item.id, baseAmount, message);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
      id="make-offer-backdrop"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="w-full max-w-md bg-zinc-900 rounded-3xl shadow-2xl border border-zinc-800 overflow-hidden text-zinc-100 ring-1 ring-white/10"
        id="make-offer-content"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-zinc-950/70">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-400/10 text-amber-400 border border-amber-400/20">
              <Tag className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">Make an Offer / Bid</h3>
              <p className="text-xs text-zinc-400">Propose a deal directly to {item.seller.name}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
            id="close-make-offer-btn"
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
                <span className="text-xs text-zinc-400">Listed Price:</span>
                <span className="text-sm font-black text-amber-400 font-mono">
                  {formatPrice(item.price)}
                </span>
              </div>
            </div>
          </div>

          {/* Offer Input */}
          <div>
            <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-2">
              Your Offer Amount ({currency})
            </label>
            <div className="relative">
              <input
                type="number"
                min="1"
                required
                value={displayValue || ''}
                onChange={(e) => handleInputChange(e.target.value)}
                className="w-full text-2xl font-black text-white bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-3 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 font-mono tracking-tight"
                id="offer-amount-input"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-mono font-bold text-zinc-500">
                {currency}
              </span>
            </div>

            {/* Quick Discount Percent buttons */}
            <div className="flex flex-wrap items-center gap-1.5 mt-3">
              <span className="text-[11px] text-zinc-400 font-medium mr-1">Quick bids:</span>
              {[
                { label: 'Full Asking', pct: 0 },
                { label: '-5%', pct: 5 },
                { label: '-10%', pct: 10 },
                { label: '-15%', pct: 15 },
              ].map((p) => (
                <button
                  key={p.pct}
                  type="button"
                  onClick={() => handlePreset(p.pct)}
                  className="px-2.5 py-1 bg-zinc-800 hover:bg-zinc-750 text-zinc-200 rounded-lg text-[11px] font-medium transition-colors border border-zinc-700/60 cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Price difference feedback */}
            <div className="mt-2.5 text-xs">
              {diff > 0 ? (
                <span className="text-emerald-400 font-medium">
                  Offering {formatPrice(diff)} below asking ({discountPercent}% discount).
                </span>
              ) : diff === 0 ? (
                <span className="text-zinc-300 font-medium">Offering full asking price.</span>
              ) : (
                <span className="text-amber-400 font-medium">
                  Offering {formatPrice(Math.abs(diff))} above asking (priority bid).
                </span>
              )}
            </div>
          </div>

          {/* Note to Seller */}
          <div>
            <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1.5">
              Message to Seller (Optional)
            </label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="E.g. Ready for cash meetup this weekend or direct payment..."
              className="w-full text-xs bg-zinc-950 border border-zinc-800 rounded-2xl px-3.5 py-2.5 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 resize-none text-zinc-100"
              id="offer-message-input"
            />
          </div>

          <div className="p-3 bg-zinc-950/80 rounded-2xl border border-zinc-800 flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <p className="text-[11px] text-zinc-400 leading-snug">
              When accepted, the item will be automatically reserved for you under the 3-day hold window to complete the transaction.
            </p>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white rounded-xl hover:bg-zinc-800 transition-colors cursor-pointer"
              id="cancel-offer-btn"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 px-5 py-2.5 text-xs font-black bg-amber-400 hover:bg-amber-300 text-zinc-950 rounded-xl shadow-md transition-all cursor-pointer"
              id="submit-offer-btn"
            >
              <span>Submit Offer ({formatPrice(baseAmount)})</span>
              <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
