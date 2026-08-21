import React, { useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { CurrencySelector } from './CurrencySelector';
import {
  Sparkles,
  Search,
  Plus,
  Package,
  Heart,
  User,
  ChevronDown,
  ShoppingBag,
  Bell,
  Check,
  ShieldCheck,
  Flame,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const Navbar: React.FC = () => {
  const {
    currentUser,
    setCurrentUser,
    availableUsers,
    setIsSellModalOpen,
    setIsDashboardOpen,
    searchQuery,
    setSearchQuery,
    userListings,
    savedListings,
    setSelectedItemId,
    formatPrice,
  } = useMarketplace();

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);

  // Total pending actionable items for current seller
  const pendingOffersCount = userListings
    .flatMap((item) => item.offers)
    .filter((o) => o.status === 'pending').length;

  return (
    <header className="sticky top-0 z-40 bg-zinc-950/95 backdrop-blur-xl border-b border-zinc-850 shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3 sm:gap-6">
          {/* Brand Logo */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => {
                setSearchQuery('');
                window.location.hash = '';
              }}
              className="flex items-center gap-2.5 text-left group focus:outline-none"
              id="marketplace-logo"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 via-amber-500 to-amber-600 text-zinc-950 flex items-center justify-center font-black text-sm shadow-md group-hover:scale-105 transition-transform duration-200">
                <ShoppingBag className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-black tracking-tight text-white flex items-center gap-1">
                  ByeToOldLove<span className="text-amber-400">.</span>
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 text-[9px] uppercase tracking-widest text-zinc-400 font-semibold">
                  <span>Pre-Loved Luxury</span>
                  <span className="text-amber-500/80">•</span>
                  <span>72h Reserve Lock</span>
                </span>
              </div>
            </button>
          </div>

          {/* Search Bar with Luxury Glass Look */}
          <div className="flex-1 max-w-lg hidden md:block">
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400 group-focus-within:text-amber-400 transition-colors">
                <Search className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Leica, Acne Studios, Rolex, Herman Miller, cameras..."
                className="w-full text-xs bg-zinc-900/80 border border-zinc-800 rounded-full pl-9 pr-9 py-2.5 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:bg-zinc-900 focus:border-amber-500/80 focus:ring-1 focus:ring-amber-500/40 transition-all shadow-inner"
                id="navbar-search-input"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-xs text-zinc-400 hover:text-zinc-200"
                  aria-label="Clear search"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Right Action Tools */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Currency Selector */}
            <CurrencySelector />

            {/* Persona Switcher Dropdown (Demo Buyer vs Seller) */}
            <div className="relative">
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-full border border-zinc-800 hover:border-zinc-700 bg-zinc-900/60 text-zinc-200 text-xs font-medium transition-colors focus:outline-none"
                id="persona-switcher-btn"
                title="Switch active user profile"
              >
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  referrerPolicy="no-referrer"
                  className="w-5 h-5 rounded-full object-cover ring-1 ring-zinc-700"
                />
                <span className="hidden sm:inline font-semibold text-zinc-200 truncate max-w-[90px]">
                  {currentUser.name.split(' ')[0]}
                </span>
                <span className="text-[9px] uppercase font-bold text-amber-300 bg-amber-500/20 px-1.5 py-0.5 rounded-full border border-amber-500/30">
                  {currentUser.role}
                </span>
                <ChevronDown className="w-3 h-3 text-zinc-400" />
              </button>

              {/* Persona Dropdown Menu */}
              <AnimatePresence>
                {isUserMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-72 bg-zinc-900/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-zinc-800 py-2 z-50 overflow-hidden"
                    onClick={() => setIsUserMenuOpen(false)}
                  >
                    <div className="px-3.5 py-2 border-b border-zinc-800/80 mb-1 flex items-center justify-between">
                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                        Demo Accounts
                      </span>
                      <span className="text-[10px] text-amber-400 font-medium">Switch Role</span>
                    </div>
                    {availableUsers.map((user) => (
                      <button
                        key={user.id}
                        onClick={() => setCurrentUser(user)}
                        className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-left text-xs transition-colors ${
                          currentUser.id === user.id
                            ? 'bg-amber-500/10 text-amber-200 font-semibold'
                            : 'text-zinc-300 hover:bg-zinc-800/60 hover:text-white'
                        }`}
                      >
                        <img
                          src={user.avatar}
                          alt={user.name}
                          referrerPolicy="no-referrer"
                          className="w-8 h-8 rounded-full object-cover border border-zinc-700"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <span className="truncate text-white font-medium">{user.name}</span>
                            {currentUser.id === user.id && (
                              <Check className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                            )}
                          </div>
                          <span className="text-[10px] text-zinc-400 capitalize">
                            Role: {user.role} • {user.email}
                          </span>
                        </div>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Seller Hub / Dashboard Trigger */}
            <button
              onClick={() => setIsDashboardOpen(true)}
              className="relative p-2 rounded-full border border-zinc-800 hover:border-zinc-700 bg-zinc-900/60 hover:bg-zinc-800 text-zinc-300 transition-colors focus:outline-none"
              id="open-dashboard-btn"
              title="Seller Portal & Inquiries"
            >
              <Package className="w-4 h-4 text-zinc-200" />
              {pendingOffersCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-500 text-zinc-950 font-black rounded-full text-[10px] flex items-center justify-center ring-2 ring-zinc-950 animate-pulse">
                  {pendingOffersCount}
                </span>
              )}
            </button>

            {/* Saved Wishlist Toggle */}
            <div className="relative">
              <button
                onClick={() => setIsWishlistOpen(!isWishlistOpen)}
                className="relative p-2 rounded-full border border-zinc-800 hover:border-zinc-700 bg-zinc-900/60 hover:bg-zinc-800 text-zinc-300 transition-colors focus:outline-none"
                id="open-wishlist-btn"
                title="Saved items"
              >
                <Heart className="w-4 h-4 text-zinc-200" />
                {savedListings.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center ring-2 ring-zinc-950">
                    {savedListings.length}
                  </span>
                )}
              </button>

              {/* Wishlist Dropdown Menu */}
              <AnimatePresence>
                {isWishlistOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-80 bg-zinc-900/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-zinc-800 p-3.5 z-50 overflow-hidden"
                    onClick={() => setIsWishlistOpen(false)}
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-zinc-800 mb-2.5">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5">
                        <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400" />
                        Saved Archives ({savedListings.length})
                      </span>
                    </div>
                    {savedListings.length === 0 ? (
                      <p className="text-xs text-zinc-400 py-4 text-center">
                        No saved items yet. Tap the heart on any listing to bookmark.
                      </p>
                    ) : (
                      <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                        {savedListings.map((item) => (
                          <div
                            key={item.id}
                            onClick={() => setSelectedItemId(item.id)}
                            className="flex items-center gap-3 p-2 hover:bg-zinc-800/70 rounded-xl cursor-pointer transition-colors border border-transparent hover:border-zinc-700/60"
                          >
                            <img
                              src={item.images[0]}
                              alt={item.title}
                              referrerPolicy="no-referrer"
                              className="w-11 h-11 rounded-lg object-cover border border-zinc-800"
                            />
                            <div className="flex-1 min-w-0 text-left">
                              <h5 className="text-xs font-semibold text-white truncate">{item.title}</h5>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <span className="text-xs font-bold text-amber-400">{formatPrice(item.price)}</span>
                                <span className="text-[10px] text-zinc-500 uppercase">{item.condition}</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Post Item Button */}
            <button
              onClick={() => setIsSellModalOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:from-amber-300 hover:to-amber-500 text-zinc-950 font-bold rounded-full text-xs shadow-md hover:shadow-amber-500/20 transition-all duration-200 group focus:outline-none"
              id="navbar-sell-btn"
            >
              <Plus className="w-3.5 h-3.5 stroke-[3] group-hover:rotate-90 transition-transform duration-200" />
              <span>List Item</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
