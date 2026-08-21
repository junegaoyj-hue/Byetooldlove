import React, { useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { Share2, Copy, Check, QrCode, X, MessageSquare, Send, Mail } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const ShareModal: React.FC = () => {
  const { shareModalItemId, setShareModalItemId, listings, showToast, formatPrice } = useMarketplace();
  const [copied, setCopied] = useState(false);
  const [showQr, setShowQr] = useState(false);

  if (!shareModalItemId) return null;

  const item = listings.find((i) => i.id === shareModalItemId);
  if (!item) return null;

  const shareUrl = `${window.location.origin}${window.location.pathname}#${item.id}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    showToast('Shareable link copied to clipboard!');
    setTimeout(() => setCopied(false), 2500);
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `ByeToOldLove: ${item.title}`,
          text: `Check out this ${item.condition} ${item.brand} ${item.title} for ${formatPrice(item.price)} on ByeToOldLove!`,
          url: shareUrl,
        });
        showToast('Shared successfully!');
      } catch {
        // user cancelled share
      }
    } else {
      handleCopy();
    }
  };

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
        id="share-modal-backdrop"
        onClick={() => setShareModalItemId(null)}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.2 }}
          className="w-full max-w-md bg-zinc-900 rounded-3xl shadow-2xl border border-zinc-800 overflow-hidden text-zinc-100 ring-1 ring-white/10"
          id="share-modal-content"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-zinc-950/70">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-amber-400/10 text-amber-400 border border-amber-400/20">
                <Share2 className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div>
                <h3 className="font-bold text-white text-base">Broadcast & Share Listing</h3>
                <p className="text-xs text-zinc-400">Share your pre-loved piece directly with prospective buyers</p>
              </div>
            </div>
            <button
              onClick={() => setShareModalItemId(null)}
              className="p-1.5 rounded-full text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
              id="close-share-modal-btn"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="p-6 space-y-5">
            {/* Item preview card */}
            <div className="flex items-center gap-3 p-3 bg-zinc-950/80 rounded-2xl border border-zinc-800">
              <img
                src={item.images[0]}
                alt={item.title}
                referrerPolicy="no-referrer"
                className="w-14 h-14 rounded-xl object-cover ring-1 ring-zinc-700"
              />
              <div className="flex-1 min-w-0">
                <h4 className="text-xs font-semibold text-white truncate">{item.title}</h4>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-sm font-black text-amber-400 font-mono">{formatPrice(item.price)}</span>
                  <span className="text-[11px] text-zinc-400">• {item.condition}</span>
                </div>
                <p className="text-[10px] text-zinc-500 truncate">Listed by {item.seller.name}</p>
              </div>
            </div>

            {/* Share Link Input */}
            <div>
              <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-2">
                Published Listing URL
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={shareUrl}
                  className="flex-1 text-xs text-zinc-300 bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 font-mono focus:outline-none select-all"
                  id="share-url-input"
                />
                <button
                  onClick={handleCopy}
                  className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-bold text-xs transition-all shadow-md cursor-pointer ${
                    copied
                      ? 'bg-emerald-500 text-zinc-950 font-black'
                      : 'bg-amber-400 text-zinc-950 hover:bg-amber-300'
                  }`}
                  id="copy-share-url-btn"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 stroke-[3]" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Quick Social & Direct Sharing */}
            <div>
              <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-2.5">
                Direct Channels
              </label>
              <div className="grid grid-cols-4 gap-2">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`Check out this pre-loved ${item.title} for ${formatPrice(item.price)} on ByeToOldLove: ${shareUrl}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center justify-center p-3 rounded-2xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 transition-colors"
                  id="share-whatsapp-btn"
                >
                  <MessageSquare className="w-5 h-5 mb-1" />
                  <span className="text-[11px] font-semibold">WhatsApp</span>
                </a>

                <a
                  href={`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(`Pre-loved ${item.title} (${formatPrice(item.price)})`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center justify-center p-3 rounded-2xl bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 border border-sky-500/30 transition-colors"
                  id="share-telegram-btn"
                >
                  <Send className="w-5 h-5 mb-1" />
                  <span className="text-[11px] font-semibold">Telegram</span>
                </a>

                <button
                  onClick={() => setShowQr(!showQr)}
                  className="flex flex-col items-center justify-center p-3 rounded-2xl bg-zinc-800 hover:bg-zinc-750 text-zinc-200 border border-zinc-700 transition-colors cursor-pointer"
                  id="share-qr-toggle-btn"
                >
                  <QrCode className="w-5 h-5 mb-1 text-amber-400" />
                  <span className="text-[11px] font-semibold">QR Code</span>
                </button>

                <a
                  href={`mailto:?subject=${encodeURIComponent(`Pre-loved item: ${item.title}`)}&body=${encodeURIComponent(`Hey, check out this pre-loved listing:\n${item.title} - ${formatPrice(item.price)}\n\nView here: ${shareUrl}`)}`}
                  className="flex flex-col items-center justify-center p-3 rounded-2xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 transition-colors"
                  id="share-email-btn"
                >
                  <Mail className="w-5 h-5 mb-1" />
                  <span className="text-[11px] font-semibold">Email</span>
                </a>
              </div>
            </div>

            {/* QR Code view */}
            {showQr && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="p-4 bg-zinc-950/80 rounded-2xl border border-zinc-800 text-center space-y-2"
              >
                <div className="inline-block p-3 bg-white rounded-xl shadow-lg">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${encodeURIComponent(shareUrl)}`}
                    alt="Listing QR Code"
                    className="w-32 h-32 mx-auto"
                  />
                </div>
                <p className="text-[11px] text-zinc-400">Scan with any phone camera to access listing directly</p>
              </motion.div>
            )}

            {/* Native share button if available */}
            {typeof navigator !== 'undefined' && 'share' in navigator && (
              <button
                onClick={handleNativeShare}
                className="w-full py-2.5 rounded-xl border border-zinc-700 bg-zinc-800 hover:bg-zinc-750 text-zinc-200 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                id="native-device-share-btn"
              >
                <Share2 className="w-4 h-4 text-amber-400" />
                <span>Share via System Dialog</span>
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
