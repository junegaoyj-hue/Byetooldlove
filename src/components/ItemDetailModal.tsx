import React, { useState, useEffect } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { MakeOfferModal } from './MakeOfferModal';
import { ReserveModal } from './ReserveModal';
import {
  X,
  Share2,
  Heart,
  Clock,
  MapPin,
  Truck,
  CreditCard,
  Tag,
  ShieldCheck,
  MessageSquare,
  Send,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Eye,
  Check,
  XCircle,
  HelpCircle,
  Calendar,
  Zap,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const ItemDetailModal: React.FC = () => {
  const {
    selectedItemId,
    setSelectedItemId,
    listings,
    currentUser,
    toggleSaveItem,
    setShareModalItemId,
    askQuestion,
    answerQuestion,
    respondToOffer,
    cancelReservation,
    completeSale,
    formatPrice,
  } = useMarketplace();

  const [activePhotoIdx, setActivePhotoIdx] = useState<number>(0);
  const [isOfferModalOpen, setIsOfferModalOpen] = useState(false);
  const [isReserveModalOpen, setIsReserveModalOpen] = useState(false);
  const [newQuestionText, setNewQuestionText] = useState('');
  
  // Seller answer states: mapping questionId -> string
  const [answeringQId, setAnsweringQId] = useState<string | null>(null);
  const [answerDraft, setAnswerDraft] = useState('');

  // Seller Counter Offer state: offerId -> number
  const [counteringOfferId, setCounteringOfferId] = useState<string | null>(null);
  const [counterAmount, setCounterAmount] = useState<number>(0);

  const item = listings.find((i) => i.id === selectedItemId);

  // Reset active photo when item changes
  useEffect(() => {
    setActivePhotoIdx(0);
    setAnsweringQId(null);
    setCounteringOfferId(null);
  }, [selectedItemId]);

  // Live countdown remaining for reserved items
  const [timeRemainingText, setTimeRemainingText] = useState<string>('');

  useEffect(() => {
    if (!item?.reservation?.expiresAt || item.status !== 'reserved') {
      setTimeRemainingText('');
      return;
    }

    const updateTimer = () => {
      const diff = new Date(item.reservation!.expiresAt).getTime() - new Date().getTime();
      if (diff <= 0) {
        setTimeRemainingText('Reservation Expired');
      } else {
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((diff / (1000 * 60)) % 60);
        const seconds = Math.floor((diff / 1000) % 60);
        setTimeRemainingText(`${days > 0 ? `${days}d ` : ''}${hours}h ${minutes}m ${seconds}s left`);
      }
    };

    updateTimer();
    const timer = setInterval(updateTimer, 1000);
    return () => clearInterval(timer);
  }, [item?.reservation, item?.status]);

  if (!selectedItemId || !item) return null;

  const isSeller = currentUser.id === item.seller.id;
  const isSaved = currentUser.savedItemIds.includes(item.id);
  const isReserved = item.status === 'reserved';
  const isSold = item.status === 'sold';
  const isBuyerReserved = isReserved && item.reservation?.buyerId === currentUser.id;

  const handleAskQuestionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestionText.trim()) return;
    askQuestion(item.id, newQuestionText.trim());
    setNewQuestionText('');
  };

  const handleAnswerSubmit = (qId: string) => {
    if (!answerDraft.trim()) return;
    answerQuestion(item.id, qId, answerDraft.trim());
    setAnsweringQId(null);
    setAnswerDraft('');
  };

  const handleCounterSubmit = (offerId: string) => {
    if (!counterAmount || counterAmount <= 0) return;
    respondToOffer(item.id, offerId, 'counter', counterAmount);
    setCounteringOfferId(null);
  };

  return (
    <>
      <div
        className="fixed inset-0 z-40 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/80 backdrop-blur-md overflow-y-auto"
        id="item-detail-backdrop"
        onClick={() => setSelectedItemId(null)}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 15 }}
          transition={{ duration: 0.2 }}
          className="w-full max-w-5xl bg-zinc-900/95 backdrop-blur-2xl rounded-3xl shadow-2xl border border-zinc-800 overflow-hidden my-auto max-h-[94vh] flex flex-col text-zinc-100 ring-1 ring-white/10"
          id="item-detail-content"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Top Bar Header */}
          <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-zinc-800/90 bg-zinc-950/70 shrink-0">
            <div className="flex items-center gap-2.5">
              <span className="text-[11px] font-bold tracking-wider uppercase px-3 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                {item.category}
              </span>
              <span className="text-zinc-600">•</span>
              <span className="text-xs font-semibold text-zinc-300 tracking-wide uppercase">{item.brand}</span>
            </div>

            <div className="flex items-center gap-2">
              {/* Share Listing Button */}
              <button
                onClick={() => setShareModalItemId(item.id)}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-zinc-700/80 hover:border-zinc-500 bg-zinc-800/80 hover:bg-zinc-750 text-zinc-200 text-xs font-semibold transition-all shadow-xs"
                id="detail-share-btn"
                title="Share published item URL"
              >
                <Share2 className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden sm:inline">Share Listing</span>
              </button>

              {/* Wishlist Button */}
              <button
                onClick={() => toggleSaveItem(item.id)}
                className={`p-2 rounded-full border transition-all ${
                  isSaved
                    ? 'border-rose-500/60 bg-rose-500/20 text-rose-400 shadow-sm'
                    : 'border-zinc-700/80 bg-zinc-800/80 hover:bg-zinc-750 text-zinc-400 hover:text-white'
                }`}
                id="detail-save-btn"
                title={isSaved ? 'Remove from saved' : 'Save to wishlist'}
              >
                <Heart className={`w-4 h-4 ${isSaved ? 'fill-rose-400 text-rose-400' : ''}`} />
              </button>

              {/* Close Button */}
              <button
                onClick={() => setSelectedItemId(null)}
                className="p-1.5 rounded-full text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors ml-1"
                id="close-item-detail-btn"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Reserved Status Header Banner */}
          {isReserved && (
            <div className="bg-amber-400 text-zinc-950 px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-amber-500 shadow-sm">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 font-black shrink-0 animate-spin" />
                <span className="text-xs font-extrabold uppercase tracking-wider">
                  3-Day Reservation Lock Active
                </span>
                <span className="text-xs font-medium opacity-90 hidden sm:inline">
                  — Reserved exclusively for {item.reservation?.buyerName}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold bg-zinc-950 text-amber-300 px-3 py-0.5 rounded-full font-mono">
                  {timeRemainingText}
                </span>
                {(isSeller || isBuyerReserved) && (
                  <button
                    onClick={() => cancelReservation(item.id)}
                    className="text-[11px] underline font-bold hover:opacity-80 transition-opacity ml-2"
                  >
                    Release Lock
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Sold Banner */}
          {isSold && (
            <div className="bg-zinc-800 text-zinc-300 px-6 py-2.5 flex items-center justify-between border-b border-zinc-700">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-bold uppercase tracking-wider">
                  Pre-Loved Archive Piece Sold
                </span>
              </div>
              <span className="text-xs text-zinc-400">Deal finalized with buyer</span>
            </div>
          )}

          {/* Main Scrollable Body */}
          <div className="overflow-y-auto flex-1 p-4 sm:p-6 md:p-8 space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Multi-Photo Showcase (6 cols) */}
              <div className="lg:col-span-6 space-y-3.5">
                {/* Main Showcase Image */}
                <div className="relative aspect-4/3 rounded-2xl overflow-hidden bg-zinc-950 border border-zinc-800 shadow-xl group">
                  <img
                    src={item.images[activePhotoIdx] || item.images[0]}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-103"
                  />

                  {/* Condition Tag */}
                  <div className="absolute top-3.5 left-3.5 bg-zinc-950/85 backdrop-blur-md border border-zinc-700/60 text-zinc-200 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow-lg">
                    {item.condition}
                  </div>

                  {/* Navigation Arrows */}
                  {item.images.length > 1 && (
                    <>
                      <button
                        onClick={() =>
                          setActivePhotoIdx((prev) => (prev > 0 ? prev - 1 : item.images.length - 1))
                        }
                        className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-zinc-950/80 hover:bg-zinc-900 text-white border border-zinc-700 shadow-xl transition-all opacity-80 group-hover:opacity-100"
                        title="Previous photo"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() =>
                          setActivePhotoIdx((prev) => (prev < item.images.length - 1 ? prev + 1 : 0))
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-zinc-950/80 hover:bg-zinc-900 text-white border border-zinc-700 shadow-xl transition-all opacity-80 group-hover:opacity-100"
                        title="Next photo"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </>
                  )}

                  {/* Photo count indicator */}
                  <div className="absolute bottom-3 right-3 bg-zinc-950/80 backdrop-blur-md text-zinc-300 text-[10px] font-mono font-medium px-2.5 py-1 rounded-full border border-zinc-800">
                    {activePhotoIdx + 1} / {item.images.length}
                  </div>
                </div>

                {/* Thumbnails Row */}
                {item.images.length > 1 && (
                  <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                    {item.images.map((img, idx) => (
                      <button
                        key={idx}
                        onClick={() => setActivePhotoIdx(idx)}
                        className={`relative rounded-xl overflow-hidden w-16 h-16 shrink-0 border-2 transition-all cursor-pointer ${
                          activePhotoIdx === idx
                            ? 'border-amber-400 shadow-lg ring-2 ring-amber-400/30'
                            : 'border-zinc-800 opacity-60 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={img}
                          alt={`Thumbnail ${idx + 1}`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}

                {/* Seller Trust Profile Card */}
                <div className="p-4 rounded-2xl bg-zinc-950/70 border border-zinc-800 space-y-3 shadow-md">
                  <div className="flex items-center gap-3.5">
                    <img
                      src={item.seller.avatar}
                      alt={item.seller.name}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-full object-cover ring-2 ring-zinc-700"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-sm text-white truncate">{item.seller.name}</h4>
                        {item.seller.verified && (
                          <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded-full border border-emerald-400/30">
                            <ShieldCheck className="w-3 h-3" />
                            Verified Seller
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-zinc-400 mt-1">
                        <span className="font-bold text-amber-400">★ {item.seller.rating}</span>
                        <span>({item.seller.reviewsCount} verified reviews)</span>
                        <span>•</span>
                        <span>{item.seller.location}</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-3 border-t border-zinc-800 text-xs">
                    <div>
                      <span className="text-zinc-500 block text-[10px] uppercase font-semibold">Response Speed</span>
                      <span className="font-semibold text-zinc-200">{item.seller.responseRate}</span>
                    </div>
                    <div>
                      <span className="text-zinc-500 block text-[10px] uppercase font-semibold">Platform Tenure</span>
                      <span className="font-semibold text-zinc-200">{item.seller.joinedDate}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Listing Details, Pricing & Buyer Actions (6 cols) */}
              <div className="lg:col-span-6 space-y-6">
                {/* Title & Pricing */}
                <div>
                  <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white leading-tight tracking-tight">
                    {item.title}
                  </h1>

                  <div className="flex flex-wrap items-baseline gap-3.5 mt-4">
                    <span className="text-3xl sm:text-4xl font-black text-amber-400 tracking-tight font-mono">
                      {formatPrice(item.price)}
                    </span>
                    {item.originalPrice && item.originalPrice > item.price && (
                      <>
                        <span className="text-base sm:text-lg text-zinc-500 line-through font-mono">
                          {formatPrice(item.originalPrice)}
                        </span>
                        <span className="text-xs font-extrabold text-emerald-400 bg-emerald-400/10 px-2.5 py-1 rounded-full border border-emerald-400/30">
                          Save {formatPrice(item.originalPrice - item.price)} (
                          {Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)}% off retail)
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Primary Action Box */}
                <div className="p-4 sm:p-5 bg-zinc-950/80 rounded-2xl border border-zinc-800 space-y-3.5 shadow-xl">
                  {!isSeller ? (
                    <>
                      {/* Buyer CTAs */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {/* Make Offer / Bid Button */}
                        <button
                          disabled={isSold || (isReserved && !isBuyerReserved)}
                          onClick={() => setIsOfferModalOpen(true)}
                          className="flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:from-amber-300 hover:to-amber-500 disabled:opacity-40 disabled:cursor-not-allowed text-zinc-950 rounded-xl font-black text-xs shadow-lg hover:shadow-amber-500/20 transition-all cursor-pointer"
                          id="action-make-offer-btn"
                        >
                          <Tag className="w-4 h-4 stroke-[2.5]" />
                          <span>Make an Offer / Bid</span>
                        </button>

                        {/* 3-Day Reservation Button */}
                        <button
                          disabled={isSold || isReserved}
                          onClick={() => setIsReserveModalOpen(true)}
                          className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-bold text-xs shadow-md transition-all cursor-pointer ${
                            isReserved
                              ? 'bg-zinc-800 text-amber-300 border border-amber-500/30'
                              : 'bg-zinc-800 hover:bg-zinc-700 text-white border border-zinc-700 hover:border-amber-400/50'
                          }`}
                          id="action-reserve-btn"
                        >
                          <Clock className="w-4 h-4 text-amber-400" />
                          <span>
                            {isReserved
                              ? isBuyerReserved
                                ? 'Your Active Lock'
                                : 'Reserved by Buyer'
                              : 'Reserve Item (Up to 3 Days)'}
                          </span>
                        </button>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-zinc-400 pt-1">
                        <span className="flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Direct Seller Deal Protection</span>
                        </span>
                        <span className="text-zinc-500">Zero buyer platform fee</span>
                      </div>
                    </>
                  ) : (
                    <>
                      {/* Seller Controls */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                            You are the Seller of this listing
                          </span>
                          <span className="text-xs font-bold px-2.5 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded-full">
                            {item.status.toUpperCase()}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-2 pt-1">
                          {!isSold && (
                            <button
                              onClick={() => completeSale(item.id)}
                              className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-xs transition-colors shadow-sm cursor-pointer"
                              id="seller-mark-sold-btn"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Mark as SOLD</span>
                            </button>
                          )}

                          {isReserved && (
                            <button
                              onClick={() => cancelReservation(item.id)}
                              className="px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-xl font-semibold text-xs transition-colors border border-zinc-700 cursor-pointer"
                              id="seller-cancel-reserve-btn"
                            >
                              Release Reservation
                            </button>
                          )}

                          <button
                            onClick={() => setShareModalItemId(item.id)}
                            className="px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl font-semibold text-xs flex items-center gap-1.5 transition-colors border border-zinc-700 cursor-pointer"
                          >
                            <Share2 className="w-3.5 h-3.5 text-amber-400" />
                            <span>Share URL</span>
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* Description & Provenance */}
                <div className="space-y-2">
                  <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                    Item Description & Provenance
                  </h3>
                  <div className="text-xs text-zinc-300 leading-relaxed bg-zinc-950/60 p-4 rounded-2xl border border-zinc-800 whitespace-pre-line">
                    {item.description}
                  </div>
                </div>

                {/* Pickup and Delivery Specs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Pickup */}
                  <div className="p-3.5 rounded-2xl bg-zinc-950/60 border border-zinc-800 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                      <MapPin className="w-4 h-4 text-amber-400" />
                      <span>Meetup & Self Pickup</span>
                    </div>
                    {item.delivery.pickup ? (
                      <div className="text-[11px] text-zinc-300">
                        <p className="font-semibold text-zinc-100">{item.delivery.pickupLocation}</p>
                        {item.delivery.pickupTiming && (
                          <p className="text-zinc-400 mt-0.5">Timing: {item.delivery.pickupTiming}</p>
                        )}
                      </div>
                    ) : (
                      <p className="text-[11px] text-zinc-500">Self pickup not available</p>
                    )}
                  </div>

                  {/* Delivery */}
                  <div className="p-3.5 rounded-2xl bg-zinc-950/60 border border-zinc-800 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                      <Truck className="w-4 h-4 text-amber-400" />
                      <span>Tracked Courier</span>
                    </div>
                    {item.delivery.delivery ? (
                      <div className="text-[11px] text-zinc-300">
                        <p className="font-semibold text-emerald-400">
                          {item.delivery.deliveryFee && item.delivery.deliveryFee > 0
                            ? `Fee: ${formatPrice(item.delivery.deliveryFee)}`
                            : 'Complimentary Courier'}
                        </p>
                        {item.delivery.deliveryNotes && (
                          <p className="text-zinc-400 mt-0.5">{item.delivery.deliveryNotes}</p>
                        )}
                      </div>
                    ) : (
                      <p className="text-[11px] text-zinc-500">Courier delivery not available</p>
                    )}
                  </div>
                </div>

                {/* Payment Methods */}
                <div className="space-y-2">
                  <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
                    <CreditCard className="w-4 h-4 text-amber-400" />
                    <span>Accepted Payment Methods</span>
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {item.paymentMethods.map((pm) => (
                      <span
                        key={pm}
                        className="text-xs px-3 py-1 rounded-full bg-zinc-800 text-zinc-200 border border-zinc-700 font-medium"
                      >
                        {pm}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* OFFERS & BIDS SECTION */}
            <div className="pt-6 border-t border-zinc-800 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Tag className="w-5 h-5 text-amber-400" />
                  <h3 className="font-bold text-white text-base">
                    Active Offers & Bids ({item.offers.length})
                  </h3>
                </div>
                <span className="text-xs text-zinc-400">
                  {isSeller ? 'Review, accept, or counter buyer proposals' : 'Bids submitted by buyers'}
                </span>
              </div>

              {item.offers.length === 0 ? (
                <div className="p-6 text-center bg-zinc-950/60 rounded-2xl border border-zinc-800">
                  <p className="text-xs text-zinc-400">No offers placed yet on this item.</p>
                  {!isSeller && !isSold && !isReserved && (
                    <button
                      onClick={() => setIsOfferModalOpen(true)}
                      className="mt-2 text-xs font-bold text-amber-400 hover:underline cursor-pointer"
                    >
                      Be the first to submit a bid →
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  {item.offers.map((offer) => {
                    const isMyOffer = offer.buyerId === currentUser.id;
                    const canActOnOffer = isSeller && offer.status === 'pending';

                    return (
                      <div
                        key={offer.id}
                        className={`p-4 rounded-2xl border transition-all ${
                          offer.status === 'accepted'
                            ? 'bg-emerald-950/30 border-emerald-500/50'
                            : offer.status === 'declined'
                            ? 'bg-zinc-950/40 border-zinc-800 opacity-60'
                            : 'bg-zinc-950/70 border-zinc-800 shadow-md'
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={offer.buyerAvatar}
                              alt={offer.buyerName}
                              referrerPolicy="no-referrer"
                              className="w-10 h-10 rounded-full object-cover ring-1 ring-zinc-700"
                            />
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-xs text-white">
                                  {offer.buyerName} {isMyOffer && '(You)'}
                                </span>
                                <span className="text-[11px] text-zinc-500">• {new Date(offer.createdAt).toLocaleDateString()}</span>
                              </div>
                              <div className="flex items-center gap-2 mt-1">
                                <span className="text-base font-extrabold text-amber-400 font-mono">
                                  {formatPrice(offer.amount)}
                                </span>
                                <span className="text-xs text-zinc-400">
                                  ({Math.round(((item.price - offer.amount) / item.price) * 100)}% below asking)
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Status Badge */}
                          <div>
                            {offer.status === 'accepted' && (
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400 bg-emerald-500/20 border border-emerald-500/40 px-3 py-1 rounded-full">
                                <Check className="w-3.5 h-3.5" />
                                Offer Accepted (Reserved)
                              </span>
                            )}
                            {offer.status === 'declined' && (
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-400 bg-zinc-800 px-3 py-1 rounded-full">
                                <XCircle className="w-3.5 h-3.5" />
                                Offer Declined
                              </span>
                            )}
                            {offer.status === 'countered' && (
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-300 bg-amber-500/20 border border-amber-500/40 px-3 py-1 rounded-full">
                                Counter: {formatPrice(offer.counterAmount || 0)}
                              </span>
                            )}
                            {offer.status === 'pending' && (
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-400 bg-amber-500/10 border border-amber-500/30 px-3 py-1 rounded-full animate-pulse">
                                Pending Seller Action
                              </span>
                            )}
                          </div>
                        </div>

                        {offer.message && (
                          <p className="text-xs text-zinc-300 bg-zinc-900/90 p-3 rounded-xl mt-3 border border-zinc-800 italic">
                            &quot;{offer.message}&quot;
                          </p>
                        )}

                        {/* Seller Action Controls for Pending Offer */}
                        {canActOnOffer && (
                          <div className="pt-3 mt-3 border-t border-zinc-800 flex flex-wrap items-center justify-end gap-2">
                            {counteringOfferId === offer.id ? (
                              <div className="flex items-center gap-2 w-full sm:w-auto">
                                <input
                                  type="number"
                                  placeholder="Counter $"
                                  value={counterAmount || ''}
                                  onChange={(e) => setCounterAmount(Number(e.target.value))}
                                  className="w-28 text-xs px-3 py-1.5 bg-zinc-900 border border-zinc-700 text-white rounded-lg focus:outline-none focus:border-amber-400 font-mono"
                                />
                                <button
                                  onClick={() => handleCounterSubmit(offer.id)}
                                  className="px-3.5 py-1.5 bg-amber-400 text-zinc-950 text-xs font-bold rounded-lg hover:bg-amber-300 cursor-pointer"
                                >
                                  Send Counter
                                </button>
                                <button
                                  onClick={() => setCounteringOfferId(null)}
                                  className="px-2.5 py-1.5 text-xs text-zinc-400 hover:text-white"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <>
                                <button
                                  onClick={() => respondToOffer(item.id, offer.id, 'decline')}
                                  className="px-3.5 py-1.5 text-xs font-semibold text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
                                >
                                  Decline
                                </button>
                                <button
                                  onClick={() => {
                                    setCounteringOfferId(offer.id);
                                    setCounterAmount(Math.round((offer.amount + item.price) / 2));
                                  }}
                                  className="px-3.5 py-1.5 text-xs font-semibold text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 rounded-lg transition-colors cursor-pointer"
                                >
                                  Counter Offer
                                </button>
                                <button
                                  onClick={() => respondToOffer(item.id, offer.id, 'accept')}
                                  className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold text-zinc-950 bg-amber-400 hover:bg-amber-300 rounded-lg shadow-sm transition-colors cursor-pointer"
                                  id={`accept-offer-btn-${offer.id}`}
                                >
                                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                                  <span>Accept ({formatPrice(offer.amount)})</span>
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Q&A / INQUIRIES SECTION */}
            <div className="pt-6 border-t border-zinc-800 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-amber-400" />
                  <h3 className="font-bold text-white text-base">
                    Public Questions & Inquiries ({item.questions.length})
                  </h3>
                </div>
                <span className="text-xs text-zinc-400">Direct inquiries with seller</span>
              </div>

              {/* Ask Question Input (Buyer only) */}
              {!isSeller && (
                <form onSubmit={handleAskQuestionSubmit} className="flex gap-2">
                  <input
                    type="text"
                    value={newQuestionText}
                    onChange={(e) => setNewQuestionText(e.target.value)}
                    placeholder="Ask about optical condition, receipt, original box, meetup timing..."
                    className="flex-1 text-xs bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400/40"
                    id="ask-question-input"
                  />
                  <button
                    type="submit"
                    disabled={!newQuestionText.trim()}
                    className="flex items-center gap-1.5 px-4 py-2.5 bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-zinc-950 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                    id="submit-question-btn"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send</span>
                  </button>
                </form>
              )}

              {/* Questions List */}
              {item.questions.length === 0 ? (
                <div className="p-5 text-center bg-zinc-950/60 rounded-2xl border border-zinc-800 text-xs text-zinc-400">
                  No questions asked yet. Ask the seller anything regarding this item!
                </div>
              ) : (
                <div className="space-y-3">
                  {item.questions.map((q) => (
                    <div
                      key={q.id}
                      className="p-4 rounded-2xl bg-zinc-950/70 border border-zinc-800 space-y-3 shadow-md"
                    >
                      {/* Question */}
                      <div className="flex items-start gap-3">
                        <img
                          src={q.askerAvatar}
                          alt={q.askerName}
                          referrerPolicy="no-referrer"
                          className="w-7 h-7 rounded-full object-cover ring-1 ring-zinc-700 mt-0.5"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-white">{q.askerName}</span>
                            <span className="text-[10px] text-zinc-500">
                              {new Date(q.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-xs text-zinc-200 font-medium mt-1">{q.question}</p>
                        </div>
                      </div>

                      {/* Answer */}
                      {q.answer ? (
                        <div className="ml-8 pl-3.5 border-l-2 border-amber-400 bg-amber-500/10 p-3 rounded-r-xl space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-bold text-amber-300">
                              Seller ({item.seller.name})
                            </span>
                            {q.answeredAt && (
                              <span className="text-[10px] text-zinc-400">
                                {new Date(q.answeredAt).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-zinc-200">{q.answer}</p>
                        </div>
                      ) : isSeller ? (
                        <div className="ml-8 pl-3.5 border-l-2 border-zinc-700 space-y-2">
                          {answeringQId === q.id ? (
                            <div className="space-y-2">
                              <textarea
                                rows={2}
                                value={answerDraft}
                                onChange={(e) => setAnswerDraft(e.target.value)}
                                placeholder="Type your reply to the buyer..."
                                className="w-full text-xs p-3 bg-zinc-900 border border-zinc-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
                              />
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => handleAnswerSubmit(q.id)}
                                  className="px-3.5 py-1.5 bg-amber-400 text-zinc-950 text-xs font-bold rounded-lg hover:bg-amber-300 cursor-pointer"
                                >
                                  Post Answer
                                </button>
                                <button
                                  onClick={() => setAnsweringQId(null)}
                                  className="px-2.5 py-1.5 text-xs text-zinc-400 hover:text-white"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button
                              onClick={() => {
                                setAnsweringQId(q.id);
                                setAnswerDraft('');
                              }}
                              className="text-xs font-semibold text-amber-400 hover:underline flex items-center gap-1 cursor-pointer"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                              <span>Reply to buyer inquiry →</span>
                            </button>
                          )}
                        </div>
                      ) : (
                        <div className="ml-8 text-[11px] text-zinc-500 italic">
                          Awaiting seller response...
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Sub Modals */}
      {isOfferModalOpen && <MakeOfferModal item={item} onClose={() => setIsOfferModalOpen(false)} />}
      {isReserveModalOpen && (
        <ReserveModal item={item} onClose={() => setIsReserveModalOpen(false)} />
      )}
    </>
  );
};
