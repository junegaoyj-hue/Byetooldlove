import React, { useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import {
  Package,
  Tag,
  MessageSquare,
  Clock,
  CheckCircle2,
  Share2,
  Trash2,
  X,
  Check,
  XCircle,
  Plus,
  ArrowUpRight,
  ShieldCheck,
  DollarSign,
} from 'lucide-react';
import { motion } from 'motion/react';

export const SellerDashboard: React.FC = () => {
  const {
    isDashboardOpen,
    setIsDashboardOpen,
    currentUser,
    userListings,
    setIsSellModalOpen,
    setSelectedItemId,
    setShareModalItemId,
    respondToOffer,
    answerQuestion,
    cancelReservation,
    completeSale,
    deleteListing,
    userOffers,
    formatPrice,
    currency,
    convertPrice,
    unconvertPrice,
  } = useMarketplace();

  const [activeTab, setActiveTab] = useState<'listings' | 'offers' | 'questions' | 'my-bids'>('listings');
  
  // Answering states
  const [answeringQId, setAnsweringQId] = useState<string | null>(null);
  const [answerDraft, setAnswerDraft] = useState('');

  // Counter offer states
  const [counteringOfferId, setCounteringOfferId] = useState<string | null>(null);
  const [counterDisplayAmount, setCounterDisplayAmount] = useState<number>(0);

  if (!isDashboardOpen) return null;

  // Flatten all offers on user listings
  const incomingOffers = userListings.flatMap((listing) =>
    listing.offers.map((offer) => ({ listing, offer }))
  );

  // Flatten all questions on user listings
  const incomingQuestions = userListings.flatMap((listing) =>
    listing.questions.map((question) => ({ listing, question }))
  );

  const pendingOffersCount = incomingOffers.filter((o) => o.offer.status === 'pending').length;
  const unansweredQuestionsCount = incomingQuestions.filter((q) => !q.question.answer).length;

  const handleAnswerSubmit = (listingId: string, qId: string) => {
    if (!answerDraft.trim()) return;
    answerQuestion(listingId, qId, answerDraft.trim());
    setAnsweringQId(null);
    setAnswerDraft('');
  };

  const handleCounterSubmit = (listingId: string, offerId: string) => {
    if (!counterDisplayAmount || counterDisplayAmount <= 0) return;
    const baseCounter = unconvertPrice(counterDisplayAmount);
    respondToOffer(listingId, offerId, 'counter', baseCounter);
    setCounteringOfferId(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md overflow-y-auto"
      id="seller-dashboard-backdrop"
      onClick={() => setIsDashboardOpen(false)}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 15 }}
        className="w-full max-w-5xl bg-zinc-900 rounded-3xl shadow-2xl border border-zinc-800 overflow-hidden my-auto max-h-[92vh] flex flex-col text-zinc-100 ring-1 ring-white/10"
        id="seller-dashboard-content"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-zinc-950/70 shrink-0">
          <div className="flex items-center gap-3.5">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded-2xl object-cover ring-1 ring-amber-400/40 shadow-sm"
            />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-black text-white text-lg tracking-tight">{currentUser.name}</h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-400/15 text-amber-300 border border-amber-400/30 uppercase">
                  {currentUser.role} Portal
                </span>
              </div>
              <p className="text-xs text-zinc-400">
                Manage inventory, accept buyer bids, answer questions, and monitor reservations
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setIsDashboardOpen(false);
                setIsSellModalOpen(true);
              }}
              className="flex items-center gap-1.5 px-4 py-2 bg-amber-400 hover:bg-amber-300 text-zinc-950 rounded-xl font-black text-xs shadow-md transition-all cursor-pointer"
              id="dashboard-new-listing-btn"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>Post New Item</span>
            </button>

            <button
              onClick={() => setIsDashboardOpen(false)}
              className="p-1.5 rounded-full text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
              id="close-dashboard-btn"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 px-6 pt-3 border-b border-zinc-800 bg-zinc-950/40 shrink-0 overflow-x-auto">
          <button
            onClick={() => setActiveTab('listings')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'listings'
                ? 'border-amber-400 text-amber-400 bg-zinc-900 rounded-t-xl'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
            id="tab-my-listings"
          >
            <Package className="w-4 h-4" />
            <span>My Listings ({userListings.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('offers')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'offers'
                ? 'border-amber-400 text-amber-400 bg-zinc-900 rounded-t-xl'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
            id="tab-incoming-offers"
          >
            <Tag className="w-4 h-4" />
            <span>Incoming Offers ({incomingOffers.length})</span>
            {pendingOffersCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-amber-400 text-zinc-950 font-black text-[10px]">
                {pendingOffersCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('questions')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'questions'
                ? 'border-amber-400 text-amber-400 bg-zinc-900 rounded-t-xl'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
            id="tab-inquiries"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Buyer Inquiries ({incomingQuestions.length})</span>
            {unansweredQuestionsCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-amber-400 text-zinc-950 font-black text-[10px]">
                {unansweredQuestionsCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('my-bids')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'my-bids'
                ? 'border-amber-400 text-amber-400 bg-zinc-900 rounded-t-xl'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
            id="tab-my-bids"
          >
            <DollarSign className="w-4 h-4" />
            <span>My Submitted Bids ({userOffers.length})</span>
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          {/* 1. MY LISTINGS TAB */}
          {activeTab === 'listings' && (
            <div className="space-y-4">
              {userListings.length === 0 ? (
                <div className="p-12 text-center bg-zinc-950/60 rounded-3xl border border-zinc-800 space-y-3">
                  <Package className="w-10 h-10 text-zinc-600 mx-auto" />
                  <h3 className="font-bold text-white text-base">No pre-loved items listed yet</h3>
                  <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                    Turn your quality unused items into liquid capital. List high-end cameras, luxury watches, designer apparel, or audio.
                  </p>
                  <button
                    onClick={() => {
                      setIsDashboardOpen(false);
                      setIsSellModalOpen(true);
                    }}
                    className="mt-2 px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-zinc-950 text-xs font-black rounded-xl shadow-md cursor-pointer"
                  >
                    Post an Item for Sale Now
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {userListings.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 rounded-2xl bg-zinc-950/70 border border-zinc-800 space-y-3 flex flex-col justify-between"
                    >
                      <div className="flex gap-3">
                        <img
                          src={item.images[0]}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="w-20 h-20 rounded-xl object-cover ring-1 ring-zinc-700 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest">
                              {item.brand}
                            </span>
                            <span
                              className={`text-[10px] font-black px-2 py-0.5 rounded-md uppercase ${
                                item.status === 'available'
                                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                                  : item.status === 'reserved'
                                  ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                                  : 'bg-zinc-800 text-zinc-400 border border-zinc-700'
                              }`}
                            >
                              {item.status}
                            </span>
                          </div>
                          <h4 className="font-bold text-xs text-white truncate mt-0.5">
                            {item.title}
                          </h4>
                          <div className="flex items-baseline gap-2 mt-1">
                            <span className="text-sm font-black text-amber-400 font-mono">
                              {formatPrice(item.price)}
                            </span>
                            <span className="text-[11px] text-zinc-400">• {item.condition}</span>
                          </div>
                        </div>
                      </div>

                      {/* Reservation notice if active */}
                      {item.status === 'reserved' && item.reservation && (
                        <div className="p-2.5 bg-amber-500/10 rounded-xl border border-amber-500/30 text-xs flex items-center justify-between">
                          <div className="flex items-center gap-1.5 text-amber-300">
                            <Clock className="w-3.5 h-3.5" />
                            <span className="font-semibold text-[11px]">
                              Reserved for {item.reservation.buyerName} (3-day window)
                            </span>
                          </div>
                          <button
                            onClick={() => cancelReservation(item.id)}
                            className="text-[11px] text-amber-400 hover:text-white underline font-bold cursor-pointer"
                          >
                            Release
                          </button>
                        </div>
                      )}

                      {/* Actions row */}
                      <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-between gap-2">
                        <button
                          onClick={() => {
                            setIsDashboardOpen(false);
                            setSelectedItemId(item.id);
                          }}
                          className="text-xs font-bold text-zinc-300 hover:text-amber-400 flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <span>View Details</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>

                        <div className="flex items-center gap-2">
                          {item.status !== 'sold' && (
                            <button
                              onClick={() => completeSale(item.id)}
                              className="px-2.5 py-1 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 rounded-lg border border-emerald-500/30 transition-colors cursor-pointer"
                            >
                              Mark Sold
                            </button>
                          )}

                          <button
                            onClick={() => setShareModalItemId(item.id)}
                            className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
                            title="Share Listing URL"
                          >
                            <Share2 className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => {
                              if (confirm('Are you sure you want to delete this listing?')) {
                                deleteListing(item.id);
                              }
                            }}
                            className="p-1.5 text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
                            title="Delete listing"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 2. INCOMING OFFERS TAB */}
          {activeTab === 'offers' && (
            <div className="space-y-3">
              {incomingOffers.length === 0 ? (
                <div className="p-8 text-center bg-zinc-950/60 rounded-2xl border border-zinc-800 text-xs text-zinc-500">
                  No buyer offers received yet on your published items.
                </div>
              ) : (
                incomingOffers.map(({ listing, offer }) => (
                  <div
                    key={offer.id}
                    className="p-4 rounded-2xl bg-zinc-950/70 border border-zinc-800 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={offer.buyerAvatar}
                          alt={offer.buyerName}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-xl object-cover ring-1 ring-zinc-700"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-xs text-white">{offer.buyerName}</span>
                            <span className="text-[11px] text-zinc-400">
                              on &quot;{listing.title}&quot;
                            </span>
                          </div>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-base font-black text-amber-400 font-mono">
                              {formatPrice(offer.amount)}
                            </span>
                            <span className="text-xs text-zinc-500 line-through font-mono">
                              {formatPrice(listing.price)}
                            </span>
                            <span className="text-[11px] text-zinc-400">
                              ({Math.round(((listing.price - offer.amount) / listing.price) * 100)}% below asking)
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Status */}
                      <div>
                        {offer.status === 'accepted' && (
                          <span className="text-xs font-black text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 rounded-full flex items-center gap-1.5">
                            <Check className="w-3.5 h-3.5 stroke-[3]" /> Accepted & Reserved
                          </span>
                        )}
                        {offer.status === 'declined' && (
                          <span className="text-xs font-medium text-zinc-400 bg-zinc-800 px-3 py-1 rounded-full">
                            Declined
                          </span>
                        )}
                        {offer.status === 'countered' && (
                          <span className="text-xs font-bold text-amber-300 bg-amber-500/15 border border-amber-500/30 px-3 py-1 rounded-full">
                            Counter: {offer.counterAmount ? formatPrice(offer.counterAmount) : ''}
                          </span>
                        )}
                        {offer.status === 'pending' && (
                          <span className="text-xs font-bold text-amber-400 bg-amber-400/10 border border-amber-400/30 px-3 py-1 rounded-full animate-pulse">
                            Needs Seller Action
                          </span>
                        )}
                      </div>
                    </div>

                    {offer.message && (
                      <p className="text-xs text-zinc-300 bg-zinc-900 p-2.5 rounded-xl border border-zinc-800 italic">
                        &quot;{offer.message}&quot;
                      </p>
                    )}

                    {/* Pending Actions */}
                    {offer.status === 'pending' && (
                      <div className="pt-2 border-t border-zinc-800 flex flex-wrap items-center justify-end gap-2">
                        {counteringOfferId === offer.id ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              placeholder={`Counter (${currency})`}
                              value={counterDisplayAmount || ''}
                              onChange={(e) => setCounterDisplayAmount(Number(e.target.value))}
                              className="w-36 text-xs px-3 py-1.5 bg-zinc-900 border border-zinc-700 text-white rounded-xl focus:outline-none focus:border-amber-400 font-mono"
                            />
                            <button
                              onClick={() => handleCounterSubmit(listing.id, offer.id)}
                              className="px-3.5 py-1.5 bg-amber-400 text-zinc-950 text-xs font-black rounded-xl hover:bg-amber-300 cursor-pointer"
                            >
                              Send Counter
                            </button>
                            <button
                              onClick={() => setCounteringOfferId(null)}
                              className="px-2 py-1.5 text-xs text-zinc-400 hover:text-white cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <>
                            <button
                              onClick={() => respondToOffer(listing.id, offer.id, 'decline')}
                              className="px-3 py-1.5 text-xs font-bold text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors cursor-pointer"
                            >
                              Decline
                            </button>
                            <button
                              onClick={() => {
                                setCounteringOfferId(offer.id);
                                const suggestedDisplay = Math.round(
                                  convertPrice((offer.amount + listing.price) / 2)
                                );
                                setCounterDisplayAmount(suggestedDisplay);
                              }}
                              className="px-3.5 py-1.5 text-xs font-bold text-amber-300 bg-amber-500/15 hover:bg-amber-500/25 rounded-xl border border-amber-500/30 cursor-pointer"
                            >
                              Counter Offer
                            </button>
                            <button
                              onClick={() => respondToOffer(listing.id, offer.id, 'accept')}
                              className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-black text-zinc-950 bg-emerald-400 hover:bg-emerald-300 rounded-xl shadow-md cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                              <span>Accept Offer ({formatPrice(offer.amount)})</span>
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* 3. BUYER INQUIRIES TAB */}
          {activeTab === 'questions' && (
            <div className="space-y-3">
              {incomingQuestions.length === 0 ? (
                <div className="p-8 text-center bg-zinc-950/60 rounded-2xl border border-zinc-800 text-xs text-zinc-500">
                  No questions asked yet on your listings.
                </div>
              ) : (
                incomingQuestions.map(({ listing, question }) => (
                  <div
                    key={question.id}
                    className="p-4 rounded-2xl bg-zinc-950/70 border border-zinc-800 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        <img
                          src={question.askerAvatar}
                          alt={question.askerName}
                          referrerPolicy="no-referrer"
                          className="w-8 h-8 rounded-xl object-cover ring-1 ring-zinc-700 mt-0.5"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-xs text-white">{question.askerName}</span>
                            <span className="text-[11px] text-zinc-400">
                              on &quot;{listing.title}&quot;
                            </span>
                          </div>
                          <p className="text-xs text-zinc-200 font-medium mt-1">{question.question}</p>
                        </div>
                      </div>
                      <span className="text-[10px] text-zinc-500 shrink-0 font-mono">
                        {new Date(question.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    {question.answer ? (
                      <div className="ml-10 p-3 bg-emerald-500/10 rounded-xl border border-emerald-500/30 text-xs space-y-0.5">
                        <span className="font-bold text-emerald-400 text-[11px]">Your Verified Answer:</span>
                        <p className="text-emerald-200">{question.answer}</p>
                      </div>
                    ) : (
                      <div className="ml-10 space-y-2 pt-1">
                        {answeringQId === question.id ? (
                          <div className="space-y-2">
                            <textarea
                              rows={2}
                              value={answerDraft}
                              onChange={(e) => setAnswerDraft(e.target.value)}
                              placeholder="Type your public answer to the buyer..."
                              className="w-full text-xs p-2.5 bg-zinc-900 border border-zinc-700 text-white rounded-xl focus:outline-none focus:border-amber-400"
                            />
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleAnswerSubmit(listing.id, question.id)}
                                className="px-3.5 py-1.5 bg-amber-400 text-zinc-950 text-xs font-black rounded-xl hover:bg-amber-300 cursor-pointer"
                              >
                                Send Answer
                              </button>
                              <button
                                onClick={() => setAnsweringQId(null)}
                                className="px-2 py-1 text-xs text-zinc-400 hover:text-white cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              setAnsweringQId(question.id);
                              setAnswerDraft('');
                            }}
                            className="text-xs font-bold text-amber-400 hover:underline flex items-center gap-1 cursor-pointer"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span>Reply to Buyer →</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* 4. MY SUBMITTED BIDS TAB */}
          {activeTab === 'my-bids' && (
            <div className="space-y-3">
              {userOffers.length === 0 ? (
                <div className="p-8 text-center bg-zinc-950/60 rounded-2xl border border-zinc-800 text-xs text-zinc-500">
                  You have not submitted any bids on other pre-loved items yet.
                </div>
              ) : (
                userOffers.map(({ listing, offer }) => (
                  <div
                    key={offer.id}
                    className="p-4 rounded-2xl bg-zinc-950/70 border border-zinc-800 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={listing.images[0]}
                        alt={listing.title}
                        referrerPolicy="no-referrer"
                        className="w-14 h-14 rounded-xl object-cover ring-1 ring-zinc-700"
                      />
                      <div>
                        <h4 className="font-bold text-xs text-white truncate max-w-sm">
                          {listing.title}
                        </h4>
                        <div className="flex items-center gap-2 text-xs text-zinc-400 mt-0.5">
                          <span>Your Bid: <strong className="text-amber-400 font-mono">{formatPrice(offer.amount)}</strong></span>
                          <span>• Asking: <strong className="font-mono">{formatPrice(listing.price)}</strong></span>
                          <span>• Seller: {listing.seller.name}</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      {offer.status === 'accepted' && (
                        <span className="text-xs font-black text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 rounded-full">
                          Offer Accepted!
                        </span>
                      )}
                      {offer.status === 'pending' && (
                        <span className="text-xs font-bold text-amber-400 bg-amber-500/15 border border-amber-500/30 px-3 py-1 rounded-full">
                          Pending Seller
                        </span>
                      )}
                      {offer.status === 'declined' && (
                        <span className="text-xs font-medium text-zinc-400 bg-zinc-800 px-3 py-1 rounded-full">
                          Declined
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
