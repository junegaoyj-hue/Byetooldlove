import React, { useMemo } from 'react';
import { MarketplaceProvider, useMarketplace } from './context/MarketplaceContext';
import { Navbar } from './components/Navbar';
import { FilterBar } from './components/FilterBar';
import { ItemCard } from './components/ItemCard';
import { ItemDetailModal } from './components/ItemDetailModal';
import { SellItemModal } from './components/SellItemModal';
import { ShareModal } from './components/ShareModal';
import { SellerDashboard } from './components/SellerDashboard';
import { Toast } from './components/Toast';
import {
  Sparkles,
  ShieldCheck,
  Clock,
  Tag,
  Share2,
  Package,
  Plus,
  RefreshCw,
  ShoppingBag,
  Search,
  Zap,
} from 'lucide-react';

const MarketplaceMain: React.FC = () => {
  const {
    listings,
    searchQuery,
    selectedCategory,
    selectedCondition,
    maxPrice,
    deliveryFilter,
    sortBy,
    setIsSellModalOpen,
    setIsDashboardOpen,
    currentUser,
    currency,
  } = useMarketplace();

  // Filter and sort listings
  const filteredListings = useMemo(() => {
    return listings
      .filter((item) => {
        // Search query (title, description, brand, location)
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = item.title.toLowerCase().includes(q);
          const matchDesc = item.description.toLowerCase().includes(q);
          const matchBrand = item.brand.toLowerCase().includes(q);
          const matchSeller = item.seller.name.toLowerCase().includes(q);
          const matchLocation = item.seller.location.toLowerCase().includes(q);
          if (!matchTitle && !matchDesc && !matchBrand && !matchSeller && !matchLocation) {
            return false;
          }
        }

        // Category
        if (selectedCategory !== 'All' && item.category !== selectedCategory) {
          return false;
        }

        // Condition
        if (selectedCondition !== 'All' && item.condition !== selectedCondition) {
          return false;
        }

        // Price limit
        if (item.price > maxPrice) {
          return false;
        }

        // Delivery / Pickup
        if (deliveryFilter === 'pickup' && !item.delivery.pickup) {
          return false;
        }
        if (deliveryFilter === 'delivery' && !item.delivery.delivery) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        if (sortBy === 'popular') return (b.offers.length + b.viewsCount) - (a.offers.length + a.viewsCount);
        // default newest
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [listings, searchQuery, selectedCategory, selectedCondition, maxPrice, deliveryFilter, sortBy]);

  return (
    <div className="min-h-screen bg-[#0c0d0e] text-zinc-100 flex flex-col antialiased selection:bg-amber-400 selection:text-zinc-950">
      <Navbar />

      {/* Hero Notice Banner */}
      <div className="bg-zinc-950/80 border-b border-zinc-800/80 py-2.5 px-4 text-xs">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="font-bold text-white tracking-wide">Live Curated Portal:</span>
            <span className="text-zinc-400 hidden sm:inline">
              Verified Pre-Loved Goods • Buyer Bidding & Counter-Offers • 3-Day Reservation Lock • Shareable URLs
            </span>
          </div>

          <div className="flex items-center gap-3 text-[11px] font-semibold">
            <button
              onClick={() => setIsSellModalOpen(true)}
              className="text-amber-400 hover:text-amber-300 font-bold underline flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>List Pre-Loved Item</span>
            </button>
            <span className="text-zinc-700">|</span>
            <button
              onClick={() => setIsDashboardOpen(true)}
              className="text-zinc-400 hover:text-white transition-colors cursor-pointer"
            >
              My Dashboard
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Marketplace Filter Controls */}
        <FilterBar />

        {/* Results Header */}
        <div className="flex items-center justify-between pt-2">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-white tracking-tight">
              {selectedCategory === 'All' ? 'Curated Pre-Loved Archive' : selectedCategory}
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Showing {filteredListings.length} {filteredListings.length === 1 ? 'item' : 'items'} available in {currency}
            </p>
          </div>

          <button
            onClick={() => setIsSellModalOpen(true)}
            className="hidden sm:flex items-center gap-2 px-4 py-2 bg-amber-400 hover:bg-amber-300 text-zinc-950 rounded-xl text-xs font-black shadow-md transition-all cursor-pointer"
            id="main-list-item-btn"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>List Pre-Loved Item</span>
          </button>
        </div>

        {/* Listings Grid */}
        {filteredListings.length === 0 ? (
          <div className="p-12 sm:p-16 text-center bg-zinc-900/60 rounded-3xl border border-zinc-800 shadow-xl space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-zinc-800 text-amber-400 flex items-center justify-center mx-auto shadow-md">
              <Search className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">No matching pre-loved pieces</h3>
              <p className="text-xs text-zinc-400 mt-1 max-w-md mx-auto">
                No items match your active filters or price budget. Try resetting your filters or search keywords.
              </p>
            </div>
            <button
              onClick={() => setIsSellModalOpen(true)}
              className="px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-zinc-950 rounded-xl text-xs font-black transition-all cursor-pointer shadow-md"
            >
              Post an Item for Sale
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {filteredListings.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        )}

        {/* Value Proposition Feature Cards */}
        <section className="pt-10 border-t border-zinc-800/80">
          <div className="text-center max-w-lg mx-auto mb-6">
            <h3 className="text-base font-black text-white tracking-tight">Built for Discerning Pre-Loved Collectors</h3>
            <p className="text-xs text-zinc-400 mt-1">
              Transparent bid negotiations, exclusive 3-day reservation holds, and instant multi-currency display
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 bg-zinc-900/70 rounded-3xl border border-zinc-800 space-y-2.5 hover:border-zinc-700 transition-colors">
              <div className="w-9 h-9 rounded-2xl bg-amber-400/10 text-amber-400 border border-amber-400/20 flex items-center justify-center">
                <Tag className="w-5 h-5 stroke-[2.2]" />
              </div>
              <h4 className="font-bold text-sm text-white">Bid & Counter-Offer Engine</h4>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Submit binding bids with custom logistics notes. Sellers can review, accept, or counter-bid directly with real-time conversion.
              </p>
            </div>

            <div className="p-5 bg-zinc-900/70 rounded-3xl border border-zinc-800 space-y-2.5 hover:border-zinc-700 transition-colors">
              <div className="w-9 h-9 rounded-2xl bg-amber-400/10 text-amber-400 border border-amber-400/20 flex items-center justify-center">
                <Clock className="w-5 h-5 stroke-[2.2]" />
              </div>
              <h4 className="font-bold text-sm text-white">Up to 3-Day Reservation Hold</h4>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Lock any item for up to 72 hours while coordinating in-person inspection, meetup location, or bank payment verification.
              </p>
            </div>

            <div className="p-5 bg-zinc-900/70 rounded-3xl border border-zinc-800 space-y-2.5 hover:border-zinc-700 transition-colors">
              <div className="w-9 h-9 rounded-2xl bg-amber-400/10 text-amber-400 border border-amber-400/20 flex items-center justify-center">
                <Share2 className="w-5 h-5 stroke-[2.2]" />
              </div>
              <h4 className="font-bold text-sm text-white">Direct URL & QR Sharing</h4>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Every published piece features a unique permalink, QR code, and instant WhatsApp broadcast trigger for rapid sharing.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Modals and Overlays */}
      <ItemDetailModal />
      <SellItemModal />
      <ShareModal />
      <SellerDashboard />
      <Toast />

      {/* Footer */}
      <footer className="mt-16 bg-zinc-950 border-t border-zinc-800 py-8 px-4 text-center text-xs text-zinc-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-amber-400" />
            <span className="font-black text-white">ByeToOldLove</span>
            <span>— The Curated Pre-Loved Portal</span>
          </div>

          <div className="flex items-center gap-4 text-[11px] text-zinc-400">
            <span>Logged in as: <strong className="text-zinc-200">{currentUser.name}</strong></span>
            <span>•</span>
            <button
              onClick={() => setIsSellModalOpen(true)}
              className="text-amber-400 font-bold hover:underline cursor-pointer"
            >
              List an Item
            </button>
            <span>•</span>
            <button
              onClick={() => setIsDashboardOpen(true)}
              className="text-amber-400 font-bold hover:underline cursor-pointer"
            >
              Manage Inventory
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <MarketplaceProvider>
      <MarketplaceMain />
    </MarketplaceProvider>
  );
}
