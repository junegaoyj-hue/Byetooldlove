import React from 'react';
import { ItemListing } from '../types';
import { useMarketplace } from '../context/MarketplaceContext';
import {
  Heart,
  Share2,
  MapPin,
  Truck,
  Clock,
  Tag,
  MessageSquare,
  Sparkles,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { motion } from 'motion/react';

interface ItemCardProps {
  item: ItemListing;
}

export const ItemCard: React.FC<ItemCardProps> = ({ item }) => {
  const { setSelectedItemId, toggleSaveItem, setShareModalItemId, currentUser, formatPrice } = useMarketplace();

  const isSaved = currentUser.savedItemIds.includes(item.id);
  const isReserved = item.status === 'reserved';
  const isSold = item.status === 'sold';

  // Calculate reservation hours remaining
  let remainingHoursText = '';
  if (isReserved && item.reservation?.expiresAt) {
    const diff = new Date(item.reservation.expiresAt).getTime() - new Date().getTime();
    if (diff > 0) {
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      remainingHoursText = days > 0 ? `${days}d ${hours}h left` : `${hours}h left`;
    }
  }

  const discountPercent =
    item.originalPrice && item.originalPrice > item.price
      ? Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)
      : null;

  const handleCardClick = () => {
    setSelectedItemId(item.id);
  };

  const handleShareClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShareModalItemId(item.id);
  };

  const handleSaveClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleSaveItem(item.id);
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      onClick={handleCardClick}
      className="group bg-zinc-900/90 hover:bg-zinc-900 rounded-2xl border border-zinc-800/90 hover:border-amber-400/50 shadow-md hover:shadow-2xl hover:shadow-amber-500/5 transition-all duration-200 cursor-pointer overflow-hidden flex flex-col h-full"
      id={`item-card-${item.id}`}
    >
      {/* Image Showcase Container */}
      <div className="relative aspect-4/3 overflow-hidden bg-zinc-950">
        <img
          src={item.images[0]}
          alt={item.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
        />

        {/* Subtle Scrim for Contrast */}
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-transparent to-zinc-950/40 pointer-events-none" />

        {/* Condition & Provenance Badge */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider bg-zinc-950/85 backdrop-blur-md text-zinc-200 border border-zinc-700/60 px-2.5 py-1 rounded-full shadow-md">
            {item.condition}
          </span>
          {discountPercent && discountPercent >= 20 && (
            <span className="text-[10px] font-extrabold uppercase tracking-tight bg-amber-400 text-zinc-950 px-2 py-0.5 rounded-full shadow-md">
              -{discountPercent}%
            </span>
          )}
        </div>

        {/* Top Right Quick Buttons */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          {/* Share */}
          <button
            onClick={handleShareClick}
            className="p-2 rounded-full bg-zinc-950/70 hover:bg-zinc-900 text-zinc-300 hover:text-white border border-zinc-700/50 backdrop-blur-md shadow-md hover:scale-105 transition-all"
            title="Share listing link"
            aria-label="Share listing"
          >
            <Share2 className="w-3.5 h-3.5" />
          </button>
          {/* Save / Wishlist */}
          <button
            onClick={handleSaveClick}
            className={`p-2 rounded-full backdrop-blur-md border shadow-md hover:scale-105 transition-all ${
              isSaved
                ? 'bg-rose-500/20 border-rose-500/60 text-rose-400'
                : 'bg-zinc-950/70 hover:bg-zinc-900 border-zinc-700/50 text-zinc-300 hover:text-white'
            }`}
            title={isSaved ? 'Saved to Wishlist' : 'Bookmark item'}
            aria-label="Save item"
          >
            <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-rose-400 text-rose-400' : ''}`} />
          </button>
        </div>

        {/* 3-Day Reservation Status Banner */}
        {isReserved && (
          <div className="absolute bottom-2.5 left-2.5 right-2.5 bg-amber-400/95 backdrop-blur-md text-zinc-950 px-3 py-1.5 rounded-xl flex items-center justify-between text-xs font-bold shadow-lg">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 animate-spin" />
              <span>3-Day Reserve Lock Active</span>
            </span>
            {remainingHoursText && (
              <span className="font-mono text-[10px] bg-zinc-950 text-amber-300 px-2 py-0.5 rounded-md font-semibold">
                {remainingHoursText}
              </span>
            )}
          </div>
        )}

        {/* Sold Overlay */}
        {isSold && (
          <div className="absolute inset-0 bg-zinc-950/80 backdrop-blur-xs flex items-center justify-center">
            <div className="text-center">
              <span className="text-white text-xs font-black tracking-widest uppercase px-4 py-1.5 border border-white/80 rounded-full bg-white/10 backdrop-blur-md">
                Sold Out
              </span>
            </div>
          </div>
        )}

        {/* Photo count indicator */}
        {item.images.length > 1 && !isReserved && !isSold && (
          <div className="absolute bottom-2.5 right-2.5 bg-zinc-950/80 backdrop-blur-md text-zinc-300 text-[10px] font-mono font-medium px-2 py-0.5 rounded-full border border-zinc-800">
            {item.images.length} photos
          </div>
        )}
      </div>

      {/* Item Information */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          {/* Brand & Category */}
          <div className="flex items-center justify-between text-[11px] text-zinc-400 font-medium mb-1">
            <span className="font-bold text-amber-400 tracking-wider uppercase">{item.brand}</span>
            <span className="text-zinc-400">{item.category}</span>
          </div>

          {/* Title */}
          <h3 className="font-bold text-white text-sm line-clamp-2 leading-snug group-hover:text-amber-300 transition-colors">
            {item.title}
          </h3>
        </div>

        {/* Price & Currency Representation */}
        <div>
          <div className="flex items-baseline gap-2.5">
            <span className="text-lg font-black text-white tracking-tight">
              {formatPrice(item.price)}
            </span>
            {item.originalPrice && item.originalPrice > item.price && (
              <span className="text-xs text-zinc-400 line-through">
                {formatPrice(item.originalPrice)}
              </span>
            )}
          </div>

          {/* Delivery & Meetup Location info */}
          <div className="flex items-center gap-2 mt-2 text-[11px]">
            {item.delivery.pickup && (
              <span className="flex items-center gap-1 text-zinc-400">
                <MapPin className="w-3 h-3 text-amber-400 shrink-0" />
                <span className="truncate max-w-[130px]">{item.seller.location}</span>
              </span>
            )}
            {item.delivery.delivery && (
              <span className="flex items-center gap-1 text-emerald-400 font-medium ml-auto">
                <Truck className="w-3 h-3 shrink-0" />
                <span>Courier available</span>
              </span>
            )}
          </div>
        </div>

        {/* Footer: Seller & Activity */}
        <div className="pt-3 border-t border-zinc-800/80 flex items-center justify-between text-[11px] text-zinc-400">
          <div className="flex items-center gap-1.5">
            <img
              src={item.seller.avatar}
              alt={item.seller.name}
              referrerPolicy="no-referrer"
              className="w-4 h-4 rounded-full object-cover ring-1 ring-zinc-700"
            />
            <span className="truncate max-w-[100px] text-zinc-300 font-medium">
              {item.seller.name}
            </span>
            {item.seller.verified && (
              <ShieldCheck className="w-3 h-3 text-emerald-400 shrink-0" />
            )}
          </div>

          <div className="flex items-center gap-2.5">
            {item.offers.length > 0 && (
              <span className="flex items-center gap-1 font-bold text-amber-400 bg-amber-400/10 px-1.5 py-0.5 rounded-full text-[10px]">
                <Tag className="w-2.5 h-2.5" />
                <span>{item.offers.length} bid{item.offers.length > 1 ? 's' : ''}</span>
              </span>
            )}
            {item.questions.length > 0 && (
              <span className="flex items-center gap-1 text-zinc-400 text-[10px]">
                <MessageSquare className="w-2.5 h-2.5" />
                <span>{item.questions.length}</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
