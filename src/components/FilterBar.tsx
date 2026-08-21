import React, { useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { ItemCategory } from '../types';
import {
  SlidersHorizontal,
  ArrowUpDown,
  Truck,
  MapPin,
  Sparkles,
  RotateCcw,
  Camera,
  Laptop,
  Shirt,
  Armchair,
  Trophy,
  BookOpen,
  Gem,
  LayoutGrid,
} from 'lucide-react';

const CATEGORIES: { label: ItemCategory; icon: React.FC<{ className?: string }> }[] = [
  { label: 'All', icon: LayoutGrid },
  { label: 'Cameras & Photography', icon: Camera },
  { label: 'Electronics & Gadgets', icon: Laptop },
  { label: 'Fashion & Apparel', icon: Shirt },
  { label: 'Home & Furniture', icon: Armchair },
  { label: 'Collectibles & Luxury', icon: Gem },
  { label: 'Sports & Hobbies', icon: Trophy },
  { label: 'Books & Music', icon: BookOpen },
];

const CONDITIONS = [
  'All',
  'Brand New (Sealed)',
  'Like New (Mint)',
  'Gently Used',
  'Well Used',
  'Vintage & Classic',
];

export const FilterBar: React.FC = () => {
  const {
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
    searchQuery,
    setSearchQuery,
    formatPrice,
  } = useMarketplace();

  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  const hasActiveFilters =
    selectedCategory !== 'All' ||
    selectedCondition !== 'All' ||
    deliveryFilter !== 'all' ||
    maxPrice < 3000 ||
    searchQuery !== '';

  const handleReset = () => {
    setSelectedCategory('All');
    setSelectedCondition('All');
    setDeliveryFilter('all');
    setMaxPrice(3000);
    setSearchQuery('');
    setSortBy('newest');
  };

  return (
    <div className="space-y-3.5" id="marketplace-filter-section">
      {/* Category Pills Slider */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1.5 scrollbar-none">
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const isSelected = selectedCategory === cat.label;
          return (
            <button
              key={cat.label}
              onClick={() => setSelectedCategory(cat.label)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold tracking-tight transition-all shrink-0 cursor-pointer focus:outline-none ${
                isSelected
                  ? 'bg-amber-400 text-zinc-950 font-bold shadow-md shadow-amber-400/20 scale-[1.02]'
                  : 'bg-zinc-900/80 text-zinc-300 border border-zinc-800/90 hover:border-zinc-700 hover:text-white hover:bg-zinc-850'
              }`}
              id={`category-pill-${cat.label.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
            >
              <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-zinc-950 stroke-[2.5]' : 'text-zinc-400'}`} />
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Control Bar: Filters, Condition, Delivery, Sort */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-zinc-900/70 backdrop-blur-md p-3 rounded-2xl border border-zinc-800/80 shadow-lg">
        <div className="flex flex-wrap items-center gap-2">
          {/* Advanced Filter Toggle Button */}
          <button
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer focus:outline-none ${
              showAdvancedFilters || hasActiveFilters
                ? 'bg-amber-500/15 border-amber-500/50 text-amber-300'
                : 'bg-zinc-800/60 border-zinc-700/60 text-zinc-300 hover:bg-zinc-800 hover:text-white'
            }`}
            id="toggle-filters-btn"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-amber-400" />
            <span>Price & Filters</span>
            {hasActiveFilters && (
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            )}
          </button>

          {/* Condition Select */}
          <select
            value={selectedCondition}
            onChange={(e) => setSelectedCondition(e.target.value)}
            className="text-xs bg-zinc-800/80 border border-zinc-700/70 text-zinc-200 font-medium rounded-full px-3 py-1.5 focus:outline-none focus:border-amber-400 cursor-pointer"
            id="filter-condition-select"
          >
            <option value="All">All Conditions</option>
            {CONDITIONS.filter((c) => c !== 'All').map((c) => (
              <option key={c} value={c} className="bg-zinc-900 text-zinc-200">
                {c}
              </option>
            ))}
          </select>

          {/* Delivery vs Meetup Filter */}
          <div className="flex items-center rounded-full bg-zinc-950/80 p-0.5 border border-zinc-800 text-xs">
            <button
              onClick={() => setDeliveryFilter('all')}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                deliveryFilter === 'all'
                  ? 'bg-zinc-800 text-white font-semibold shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setDeliveryFilter('pickup')}
              className={`px-2.5 py-1 rounded-full text-xs font-medium transition-all flex items-center gap-1 ${
                deliveryFilter === 'pickup'
                  ? 'bg-zinc-800 text-amber-300 font-semibold shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <MapPin className="w-3 h-3 text-amber-400" />
              <span>Self Pickup</span>
            </button>
            <button
              onClick={() => setDeliveryFilter('delivery')}
              className={`px-2.5 py-1 rounded-full text-xs font-medium transition-all flex items-center gap-1 ${
                deliveryFilter === 'delivery'
                  ? 'bg-zinc-800 text-amber-300 font-semibold shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Truck className="w-3 h-3 text-amber-400" />
              <span>Courier</span>
            </button>
          </div>

          {/* Reset Filters */}
          {hasActiveFilters && (
            <button
              onClick={handleReset}
              className="flex items-center gap-1 text-xs text-zinc-400 hover:text-amber-300 font-medium px-2 py-1 transition-colors"
              id="reset-filters-btn"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
        </div>

        {/* Sort Options */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-zinc-400 font-medium flex items-center gap-1">
            <ArrowUpDown className="w-3.5 h-3.5 text-zinc-400" />
            <span className="hidden sm:inline">Sort:</span>
          </span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="text-xs bg-zinc-800/80 border border-zinc-700/70 text-zinc-100 font-semibold rounded-full px-3 py-1.5 focus:outline-none focus:border-amber-400 cursor-pointer"
            id="sort-select"
          >
            <option value="newest" className="bg-zinc-900 text-zinc-200">Recently Listed</option>
            <option value="price-asc" className="bg-zinc-900 text-zinc-200">Price: Low to High</option>
            <option value="price-desc" className="bg-zinc-900 text-zinc-200">Price: High to Low</option>
            <option value="popular" className="bg-zinc-900 text-zinc-200">Most Coveted (Bids & Views)</option>
          </select>
        </div>
      </div>

      {/* Expandable Advanced Filter Panel */}
      {showAdvancedFilters && (
        <div className="p-4 bg-zinc-900/90 backdrop-blur-md rounded-2xl border border-zinc-800 shadow-xl space-y-4 animate-in fade-in duration-150">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            {/* Price Range Slider */}
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-zinc-200 mb-1.5">
                <span>Maximum Price Range</span>
                <span className="text-amber-400 font-bold font-mono text-sm">
                  {maxPrice >= 3000 ? `No Limit (${formatPrice(3000)}+)` : formatPrice(maxPrice)}
                </span>
              </div>
              <input
                type="range"
                min="50"
                max="3000"
                step="50"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer"
                id="price-range-slider"
              />
              <div className="flex justify-between text-[10px] text-zinc-500 font-mono mt-1">
                <span>{formatPrice(50)}</span>
                <span>{formatPrice(1000)}</span>
                <span>{formatPrice(2000)}</span>
                <span>{formatPrice(3000)}+</span>
              </div>
            </div>

            {/* Quick Price shortcuts */}
            <div className="flex flex-col justify-end">
              <span className="text-xs font-semibold text-zinc-300 mb-1.5">Quick Price Brackets</span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: `Under ${formatPrice(300)}`, val: 300 },
                  { label: `Under ${formatPrice(700)}`, val: 700 },
                  { label: `Under ${formatPrice(1200)}`, val: 1200 },
                  { label: 'All Items', val: 3000 },
                ].map((b) => (
                  <button
                    key={b.label}
                    onClick={() => setMaxPrice(b.val)}
                    className={`text-xs px-3 py-1 rounded-full border font-medium transition-colors ${
                      maxPrice === b.val
                        ? 'bg-amber-400/20 border-amber-400/80 text-amber-300 font-bold'
                        : 'bg-zinc-800/60 border-zinc-700/60 text-zinc-400 hover:text-white hover:bg-zinc-800'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
