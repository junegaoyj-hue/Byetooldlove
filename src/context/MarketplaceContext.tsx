import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  ItemListing,
  UserProfile,
  ItemCategory,
  ItemCondition,
  BuyerOffer,
  ItemQuestion,
  ReservationInfo,
  CurrencyCode,
} from '../types';
import { INITIAL_LISTINGS, CURRENT_DEMO_USERS } from '../data/mockData';
import {
  DEFAULT_CURRENCY_CODE,
  SUPPORTED_CURRENCIES,
  convertUSDToCurrency,
  convertCurrencyToUSD,
  formatCurrency,
} from '../utils/currency';

interface MarketplaceContextType {
  listings: ItemListing[];
  currentUser: UserProfile;
  availableUsers: UserProfile[];
  setCurrentUser: (user: UserProfile) => void;
  
  // Currency selection
  currency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;
  formatPrice: (amountInUSD: number, includeCode?: boolean) => string;
  convertPrice: (amountInUSD: number) => number;
  unconvertPrice: (amountInCurrentCurrency: number) => number;
  currencySymbol: string;
  
  // Selection / Modal states
  selectedItemId: string | null;
  setSelectedItemId: (id: string | null) => void;
  isSellModalOpen: boolean;
  setIsSellModalOpen: (open: boolean) => void;
  isDashboardOpen: boolean;
  setIsDashboardOpen: (open: boolean) => void;
  shareModalItemId: string | null;
  setShareModalItemId: (id: string | null) => void;
  
  // Search & Filter
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedCategory: ItemCategory;
  setSelectedCategory: (cat: ItemCategory) => void;
  selectedCondition: string;
  setSelectedCondition: (cond: string) => void;
  maxPrice: number;
  setMaxPrice: (price: number) => void;
  deliveryFilter: 'all' | 'pickup' | 'delivery';
  setDeliveryFilter: (val: 'all' | 'pickup' | 'delivery') => void;
  sortBy: 'newest' | 'price-asc' | 'price-desc' | 'popular';
  setSortBy: (sort: 'newest' | 'price-asc' | 'price-desc' | 'popular') => void;
  
  // Toast notifications
  toastMessage: string | null;
  showToast: (msg: string) => void;

  // Actions
  addListing: (listing: Omit<ItemListing, 'id' | 'createdAt' | 'viewsCount' | 'likesCount' | 'offers' | 'questions'>) => string;
  updateListingStatus: (itemId: string, status: 'available' | 'reserved' | 'sold') => void;
  deleteListing: (itemId: string) => void;
  toggleSaveItem: (itemId: string) => void;
  
  // Buyer Actions
  makeOffer: (itemId: string, amount: number, message?: string) => void;
  askQuestion: (itemId: string, questionText: string) => void;
  reserveItem: (itemId: string, durationDays: number, buyerNotes?: string, contact?: string) => boolean;
  
  // Seller Actions
  respondToOffer: (itemId: string, offerId: string, action: 'accept' | 'decline' | 'counter', counterAmount?: number, note?: string) => void;
  answerQuestion: (itemId: string, questionId: string, answerText: string) => void;
  cancelReservation: (itemId: string) => void;
  completeSale: (itemId: string) => void;
  
  // Stats
  userListings: ItemListing[];
  savedListings: ItemListing[];
  userOffers: { listing: ItemListing; offer: BuyerOffer }[];
}

const MarketplaceContext = createContext<MarketplaceContextType | undefined>(undefined);

const STORAGE_KEY_LISTINGS = 'preloved_marketplace_listings_v1';
const STORAGE_KEY_USER = 'preloved_marketplace_active_user_v1';
const STORAGE_KEY_SAVED = 'preloved_marketplace_saved_v1';
const STORAGE_KEY_CURRENCY = 'preloved_marketplace_currency_v1';

export const MarketplaceProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currency, setCurrencyState] = useState<CurrencyCode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CURRENCY);
      if (saved && SUPPORTED_CURRENCIES[saved]) return saved as CurrencyCode;
    } catch {}
    return 'USD';
  });

  const [listings, setListings] = useState<ItemListing[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_LISTINGS);
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return INITIAL_LISTINGS;
  });

  const [currentUser, setCurrentUserState] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_USER);
      if (saved) {
        const found = CURRENT_DEMO_USERS.find((u) => u.id === saved);
        if (found) return found;
      }
    } catch {
      // fallback
    }
    return CURRENT_DEMO_USERS[0]; // Clara Vance (Seller)
  });

  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [isSellModalOpen, setIsSellModalOpen] = useState<boolean>(false);
  const [isDashboardOpen, setIsDashboardOpen] = useState<boolean>(false);
  const [shareModalItemId, setShareModalItemId] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<ItemCategory>('All');
  const [selectedCondition, setSelectedCondition] = useState<string>('All');
  const [maxPrice, setMaxPrice] = useState<number>(3000);
  const [deliveryFilter, setDeliveryFilter] = useState<'all' | 'pickup' | 'delivery'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'price-asc' | 'price-desc' | 'popular'>('newest');

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => {
      setToastMessage(null);
    }, 4000);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  // Persist listings
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_LISTINGS, JSON.stringify(listings));
    } catch (err) {
      console.warn('Storage save failed', err);
    }
  }, [listings]);

  // Sync Hash on mount & hashchange for direct item share links (e.g. #item-1)
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash.startsWith('item-')) {
        const matched = listings.find((item) => item.id === hash);
        if (matched) {
          setSelectedItemId(matched.id);
        }
      } else if (hash === 'sell') {
        setIsSellModalOpen(true);
      } else if (hash === 'my-listings' || hash === 'dashboard') {
        setIsDashboardOpen(true);
      }
    };

    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, [listings]);

  // Check reservation expiry every 30 seconds
  useEffect(() => {
    const checkReservations = () => {
      const now = new Date().getTime();
      let changed = false;

      const updated = listings.map((item) => {
        if (item.status === 'reserved' && item.reservation?.status === 'active') {
          const expTime = new Date(item.reservation.expiresAt).getTime();
          if (now > expTime) {
            changed = true;
            return {
              ...item,
              status: 'available' as const,
              reservation: {
                ...item.reservation,
                status: 'expired' as const,
              },
            };
          }
        }
        return item;
      });

      if (changed) {
        setListings(updated);
        showToast('A 3-day reservation period expired and the item is now available to other buyers.');
      }
    };

    const interval = setInterval(checkReservations, 30000);
    return () => clearInterval(interval);
  }, [listings]);

  const setCurrency = (code: CurrencyCode) => {
    setCurrencyState(code);
    try {
      localStorage.setItem(STORAGE_KEY_CURRENCY, code);
    } catch {}
    const config = SUPPORTED_CURRENCIES[code] || SUPPORTED_CURRENCIES.USD;
    showToast(`Currency changed to ${config.code} (${config.symbol} ${config.name})`);
  };

  const formatPrice = (amountInUSD: number, includeCode: boolean = false) => {
    return formatCurrency(amountInUSD, currency, includeCode);
  };

  const convertPrice = (amountInUSD: number) => {
    return convertUSDToCurrency(amountInUSD, currency);
  };

  const unconvertPrice = (amountInCurrentCurrency: number) => {
    return convertCurrencyToUSD(amountInCurrentCurrency, currency);
  };

  const currencySymbol = SUPPORTED_CURRENCIES[currency]?.symbol || '$';

  const setCurrentUser = (user: UserProfile) => {
    setCurrentUserState(user);
    try {
      localStorage.setItem(STORAGE_KEY_USER, user.id);
    } catch {}
    showToast(`Switched active profile to ${user.name}`);
  };

  const toggleSaveItem = (itemId: string) => {
    const isSaved = currentUser.savedItemIds.includes(itemId);
    const newSaved = isSaved
      ? currentUser.savedItemIds.filter((id) => id !== itemId)
      : [...currentUser.savedItemIds, itemId];

    const updatedUser = { ...currentUser, savedItemIds: newSaved };
    setCurrentUserState(updatedUser);

    setListings((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? { ...item, likesCount: isSaved ? Math.max(0, item.likesCount - 1) : item.likesCount + 1 }
          : item
      )
    );

    showToast(isSaved ? 'Removed from saved items' : 'Saved to your wishlist');
  };

  // Add Listing
  const addListing = (
    itemData: Omit<ItemListing, 'id' | 'createdAt' | 'viewsCount' | 'likesCount' | 'offers' | 'questions'>
  ): string => {
    const newId = `item-${Date.now().toString().slice(-6)}`;
    const newListing: ItemListing = {
      ...itemData,
      id: newId,
      createdAt: new Date().toISOString(),
      viewsCount: 1,
      likesCount: 0,
      offers: [],
      questions: [],
    };

    setListings((prev) => [newListing, ...prev]);
    showToast('Your pre-loved item is now live and published for sale!');
    return newId;
  };

  const updateListingStatus = (itemId: string, status: 'available' | 'reserved' | 'sold') => {
    setListings((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, status, updatedAt: new Date().toISOString() } : item))
    );
    showToast(`Item status updated to ${status.toUpperCase()}`);
  };

  const deleteListing = (itemId: string) => {
    setListings((prev) => prev.filter((item) => item.id !== itemId));
    if (selectedItemId === itemId) setSelectedItemId(null);
    showToast('Listing removed successfully.');
  };

  // Buyer: Make Offer
  const makeOffer = (itemId: string, amount: number, message?: string) => {
    const newOffer: BuyerOffer = {
      id: `offer-${Date.now().toString().slice(-6)}`,
      itemId,
      buyerId: currentUser.id,
      buyerName: currentUser.name,
      buyerAvatar: currentUser.avatar,
      amount,
      message,
      createdAt: new Date().toISOString(),
      status: 'pending',
    };

    setListings((prev) =>
      prev.map((item) => {
        if (item.id === itemId) {
          return {
            ...item,
            offers: [newOffer, ...item.offers],
          };
        }
        return item;
      })
    );

    showToast(`Offer of $${amount} placed successfully! Seller will be notified.`);
  };

  // Buyer: Ask Question
  const askQuestion = (itemId: string, questionText: string) => {
    const newQuestion: ItemQuestion = {
      id: `q-${Date.now().toString().slice(-6)}`,
      itemId,
      askerId: currentUser.id,
      askerName: currentUser.name,
      askerAvatar: currentUser.avatar,
      question: questionText,
      createdAt: new Date().toISOString(),
    };

    setListings((prev) =>
      prev.map((item) => {
        if (item.id === itemId) {
          return {
            ...item,
            questions: [...item.questions, newQuestion],
          };
        }
        return item;
      })
    );

    showToast('Question submitted to seller!');
  };

  // Buyer / Seller: Reserve Item (1 to 3 days maximum)
  const reserveItem = (
    itemId: string,
    durationDays: number,
    buyerNotes?: string,
    contact?: string
  ): boolean => {
    // Validate up to 3 days
    const validDays = Math.min(Math.max(1, durationDays), 3);
    const durationHours = validDays * 24;
    const reservedAt = new Date();
    const expiresAt = new Date(reservedAt.getTime() + durationHours * 60 * 60 * 1000);

    const reservation: ReservationInfo = {
      buyerId: currentUser.id,
      buyerName: currentUser.name,
      buyerEmail: currentUser.email,
      buyerContact: contact || '+65 9876 5432',
      reservedAt: reservedAt.toISOString(),
      expiresAt: expiresAt.toISOString(),
      durationHours,
      notes: buyerNotes || `Hold for ${validDays} day(s) meetup and inspection.`,
      status: 'active',
    };

    setListings((prev) =>
      prev.map((item) => {
        if (item.id === itemId) {
          return {
            ...item,
            status: 'reserved',
            reservation,
          };
        }
        return item;
      })
    );

    showToast(`Item successfully reserved for ${validDays} day(s) until ${expiresAt.toLocaleDateString()}!`);
    return true;
  };

  // Seller: Respond to Offer
  const respondToOffer = (
    itemId: string,
    offerId: string,
    action: 'accept' | 'decline' | 'counter',
    counterAmount?: number,
    note?: string
  ) => {
    setListings((prev) =>
      prev.map((item) => {
        if (item.id === itemId) {
          const updatedOffers = item.offers.map((offer) => {
            if (offer.id === offerId) {
              if (action === 'accept') {
                return {
                  ...offer,
                  status: 'accepted' as const,
                  sellerResponseNote: note || 'Offer accepted by seller.',
                };
              } else if (action === 'decline') {
                return {
                  ...offer,
                  status: 'declined' as const,
                  sellerResponseNote: note || 'Offer declined.',
                };
              } else {
                return {
                  ...offer,
                  status: 'countered' as const,
                  counterAmount,
                  sellerResponseNote: note || `Counter offer of $${counterAmount}`,
                };
              }
            }
            return offer;
          });

          // If accepted, reserve or prompt sale completion
          let newStatus = item.status;
          let newReservation = item.reservation;

          if (action === 'accept') {
            const targetOffer = item.offers.find((o) => o.id === offerId);
            if (targetOffer && item.status === 'available') {
              // Auto-reserve for 3 days for the winning buyer
              const reservedAt = new Date();
              const expiresAt = new Date(reservedAt.getTime() + 72 * 60 * 60 * 1000);
              newStatus = 'reserved';
              newReservation = {
                buyerId: targetOffer.buyerId,
                buyerName: targetOffer.buyerName,
                reservedAt: reservedAt.toISOString(),
                expiresAt: expiresAt.toISOString(),
                durationHours: 72,
                notes: `Offer of $${targetOffer.amount} accepted. Reserved for 3 days for deal closing.`,
                status: 'active',
              };
            }
          }

          return {
            ...item,
            status: newStatus,
            reservation: newReservation,
            offers: updatedOffers,
          };
        }
        return item;
      })
    );

    if (action === 'accept') {
      showToast('Offer accepted! The item is now reserved for the buyer (3-day guarantee window).');
    } else if (action === 'counter') {
      showToast(`Counter offer of $${counterAmount} sent to buyer.`);
    } else {
      showToast('Offer declined.');
    }
  };

  // Seller: Answer Question
  const answerQuestion = (itemId: string, questionId: string, answerText: string) => {
    setListings((prev) =>
      prev.map((item) => {
        if (item.id === itemId) {
          const updatedQuestions = item.questions.map((q) => {
            if (q.id === questionId) {
              return {
                ...q,
                answer: answerText,
                answeredAt: new Date().toISOString(),
              };
            }
            return q;
          });
          return {
            ...item,
            questions: updatedQuestions,
          };
        }
        return item;
      })
    );

    showToast('Answer published to item page!');
  };

  // Seller / Buyer: Cancel Reservation
  const cancelReservation = (itemId: string) => {
    setListings((prev) =>
      prev.map((item) => {
        if (item.id === itemId) {
          return {
            ...item,
            status: 'available',
            reservation: item.reservation
              ? {
                  ...item.reservation,
                  status: 'cancelled',
                }
              : undefined,
          };
        }
        return item;
      })
    );

    showToast('Reservation cancelled. The item is now available for all buyers.');
  };

  // Seller: Mark Sold & Complete
  const completeSale = (itemId: string) => {
    setListings((prev) =>
      prev.map((item) => {
        if (item.id === itemId) {
          return {
            ...item,
            status: 'sold',
            reservation: item.reservation
              ? {
                  ...item.reservation,
                  status: 'completed',
                }
              : undefined,
          };
        }
        return item;
      })
    );

    showToast('Congratulations! Item marked as SOLD.');
  };

  // Computed lists
  const userListings = listings.filter((item) => item.seller.id === currentUser.id);
  const savedListings = listings.filter((item) => currentUser.savedItemIds.includes(item.id));
  
  const userOffers = listings.flatMap((listing) =>
    listing.offers
      .filter((o) => o.buyerId === currentUser.id)
      .map((offer) => ({ listing, offer }))
  );

  return (
    <MarketplaceContext.Provider
      value={{
        listings,
        currentUser,
        availableUsers: CURRENT_DEMO_USERS,
        setCurrentUser,
        currency,
        setCurrency,
        formatPrice,
        convertPrice,
        unconvertPrice,
        currencySymbol,
        selectedItemId,
        setSelectedItemId,
        isSellModalOpen,
        setIsSellModalOpen,
        isDashboardOpen,
        setIsDashboardOpen,
        shareModalItemId,
        setShareModalItemId,
        searchQuery,
        setSearchQuery,
        selectedCategory,
        setSelectedCategory,
        selectedCondition,
        setSelectedCondition,
        maxPrice,
        setMaxPrice,
        deliveryFilter,
        setDeliveryFilter,
        sortBy,
        setSortBy,
        toastMessage,
        showToast,
        addListing,
        updateListingStatus,
        deleteListing,
        toggleSaveItem,
        makeOffer,
        askQuestion,
        reserveItem,
        respondToOffer,
        answerQuestion,
        cancelReservation,
        completeSale,
        userListings,
        savedListings,
        userOffers,
      }}
    >
      {children}
    </MarketplaceContext.Provider>
  );
};

export const useMarketplace = () => {
  const context = useContext(MarketplaceContext);
  if (!context) {
    throw new Error('useMarketplace must be used within a MarketplaceProvider');
  }
  return context;
};
