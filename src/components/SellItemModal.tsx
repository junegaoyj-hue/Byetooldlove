import React, { useState, useRef } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import {
  ItemCategory,
  ItemCondition,
  PaymentMethod,
} from '../types';
import { PHOTO_PRESETS } from '../data/mockData';
import {
  Upload,
  Image as ImageIcon,
  X,
  Plus,
  Trash2,
  DollarSign,
  MapPin,
  Truck,
  CreditCard,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Check,
  Zap,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const CATEGORIES: ItemCategory[] = [
  'Cameras & Photography',
  'Electronics & Gadgets',
  'Fashion & Apparel',
  'Home & Furniture',
  'Collectibles & Luxury',
  'Sports & Hobbies',
  'Books & Music',
];

const CONDITIONS: { label: ItemCondition; desc: string }[] = [
  { label: 'Brand New (Sealed)', desc: 'Never opened or unsealed, pristine original packaging' },
  { label: 'Like New (Mint)', desc: 'Flawless condition, handled briefly with zero visible marks' },
  { label: 'Gently Used', desc: 'Light signs of careful use, fully functional with all parts' },
  { label: 'Well Used', desc: 'Visible authentic character/wear but thoroughly operational' },
  { label: 'Vintage & Classic', desc: 'Rare archival or retro piece with rich natural patina' },
];

const AVAILABLE_PAYMENTS: PaymentMethod[] = [
  'Cash upon Meetup',
  'PayNow / Fast Bank',
  'Zelle / Venmo',
  'Credit / Debit Card',
  'PayPal',
];

export const SellItemModal: React.FC = () => {
  const {
    isSellModalOpen,
    setIsSellModalOpen,
    addListing,
    currentUser,
    setShareModalItemId,
    currency,
    unconvertPrice,
    convertPrice,
  } = useMarketplace();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState<ItemCategory>('Cameras & Photography');
  const [condition, setCondition] = useState<ItemCondition>('Like New (Mint)');
  
  // Local currency prices entered by user
  const [inputPrice, setInputPrice] = useState<number | ''>('');
  const [inputOriginalPrice, setInputOriginalPrice] = useState<number | ''>('');
  
  const [description, setDescription] = useState('');
  const [images, setImages] = useState<string[]>([]);
  
  // Payment methods
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([
    'Cash upon Meetup',
    'PayNow / Fast Bank',
    'Zelle / Venmo',
  ]);

  // Delivery & Pickup
  const [pickupEnabled, setPickupEnabled] = useState(true);
  const [pickupLocation, setPickupLocation] = useState('Central District / Orchard Lobby (Flexible weekdays)');
  const [pickupTiming, setPickupTiming] = useState('Evenings & weekends flexible');
  
  const [deliveryEnabled, setDeliveryEnabled] = useState(true);
  const [deliveryFee, setDeliveryFee] = useState<number | ''>(0);
  const [deliveryNotes, setDeliveryNotes] = useState('Insured, tracked doorstep courier with protective bubble wrap');

  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isSellModalOpen) return null;

  // Handle local image file upload
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files: File[] = Array.from(e.target.files);
      files.forEach((file: File) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          if (reader.result) {
            setImages((prev) => [...prev, reader.result as string]);
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const addPresetImage = (url: string) => {
    if (!images.includes(url)) {
      setImages((prev) => [...prev, url]);
    }
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const togglePaymentMethod = (method: PaymentMethod) => {
    setPaymentMethods((prev) =>
      prev.includes(method) ? prev.filter((m) => m !== method) : [...prev, method]
    );
  };

  const applyDescriptionTemplate = (templateType: 'tech' | 'fashion' | 'furniture' | 'luxury') => {
    if (templateType === 'tech') {
      setDescription(
        'Purchased brand new. Kept in pristine working condition with screen protector applied on day 1. Includes original packaging, certified power adapter, lens caps, and invoice. Reason for selling: Upgrading kit.'
      );
    } else if (templateType === 'fashion') {
      setDescription(
        'Authentic archival piece worn only twice for special events. Stored in temperature-controlled cedar closet in original dust bag. Hardware remains mirror-glossy with no scratches or stains.'
      );
    } else if (templateType === 'luxury') {
      setDescription(
        'Original owner with complete provenance papers, matching serial numbers, and original presentation box. Carefully babied and functioning within factory chronometer specs.'
      );
    } else {
      setDescription(
        'Ergonomic, pristine condition with fully functioning hydraulic lift and tension adjustments. Breathable Pellicle weave without sagging. Smoke-free and pet-free studio collection.'
      );
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (images.length === 0) {
      alert('Please upload or select at least 1 photo of your pre-loved item.');
      return;
    }
    if (!inputPrice || Number(inputPrice) <= 0) {
      alert('Please specify a valid asking price.');
      return;
    }
    if (paymentMethods.length === 0) {
      alert('Please select at least one accepted payment method.');
      return;
    }

    setIsSubmitting(true);

    // Convert active currency price back to base USD storage
    const basePrice = unconvertPrice(Number(inputPrice));
    const baseOriginalPrice = inputOriginalPrice ? unconvertPrice(Number(inputOriginalPrice)) : undefined;
    const baseDeliveryFee = deliveryEnabled && deliveryFee !== '' ? unconvertPrice(Number(deliveryFee)) : 0;

    const newId = addListing({
      title,
      brand: brand || 'Unbranded / Custom',
      category,
      condition,
      price: basePrice,
      originalPrice: baseOriginalPrice,
      description,
      images,
      paymentMethods,
      delivery: {
        pickup: pickupEnabled,
        pickupLocation: pickupEnabled ? pickupLocation : undefined,
        pickupTiming: pickupEnabled ? pickupTiming : undefined,
        delivery: deliveryEnabled,
        deliveryFee: baseDeliveryFee,
        deliveryNotes: deliveryEnabled ? deliveryNotes : undefined,
      },
      seller: {
        id: currentUser.id,
        name: currentUser.name,
        avatar: currentUser.avatar,
        rating: 5.0,
        reviewsCount: 14,
        joinedDate: 'Member since 2024',
        responseRate: '100% within 10 mins',
        location: pickupLocation.split('/')[0] || 'Central Area',
        verified: true,
        listingsCount: 1,
      },
      status: 'available',
      featured: false,
    });

    setIsSubmitting(false);
    setIsSellModalOpen(false);

    // Automatically prompt share link
    setShareModalItemId(newId);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-black/80 backdrop-blur-md overflow-y-auto"
      id="sell-modal-backdrop"
      onClick={() => setIsSellModalOpen(false)}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 15 }}
        className="w-full max-w-3xl bg-zinc-900 rounded-3xl shadow-2xl border border-zinc-800 overflow-hidden my-auto max-h-[92vh] flex flex-col text-zinc-100 ring-1 ring-white/10"
        id="sell-modal-content"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-zinc-950/70 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-amber-400 text-zinc-950 shadow-md">
              <Upload className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <h2 className="text-lg font-black text-white tracking-tight">List a Pre-Loved Archive Piece</h2>
              <p className="text-xs text-zinc-400">Set asked price, high-res photos, pickup coordinates, and payment terms</p>
            </div>
          </div>
          <button
            onClick={() => setIsSellModalOpen(false)}
            className="p-1.5 rounded-full text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
            id="close-sell-modal-btn"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-7 flex-1">
          {/* 1. Photo Upload Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
                <span>1. Photos & Visual Condition</span>
                <span className="text-amber-400 font-semibold">* ({images.length} uploaded)</span>
              </label>
              <span className="text-[11px] text-zinc-500">First image will serve as primary showcase cover</span>
            </div>

            {/* Photo Preview Grid & Upload Trigger */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {images.map((img, idx) => (
                <div
                  key={idx}
                  className="relative group rounded-2xl overflow-hidden aspect-square border border-zinc-800 bg-zinc-950 shadow-md"
                >
                  <img
                    src={img}
                    alt={`Upload ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  {idx === 0 && (
                    <span className="absolute top-2 left-2 bg-zinc-950/85 backdrop-blur-md text-amber-300 border border-zinc-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                      Cover
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => removeImage(idx)}
                    className="absolute top-2 right-2 bg-rose-600/90 hover:bg-rose-600 text-white p-1.5 rounded-full opacity-90 group-hover:opacity-100 transition-opacity shadow-md cursor-pointer"
                    title="Remove photo"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}

              {/* Upload Box */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className="cursor-pointer border-2 border-dashed border-zinc-700 hover:border-amber-400 hover:bg-amber-400/5 rounded-2xl aspect-square flex flex-col items-center justify-center p-3 text-center transition-all bg-zinc-950/50 group"
                id="photo-upload-dropzone"
              >
                <div className="p-3 rounded-full bg-zinc-800 text-zinc-300 group-hover:text-amber-400 group-hover:scale-110 shadow-md mb-2 transition-transform">
                  <Plus className="w-5 h-5 stroke-[2.5]" />
                </div>
                <span className="text-xs font-bold text-zinc-200">Upload Photos</span>
                <span className="text-[10px] text-zinc-500 mt-0.5">JPG, PNG, WebP</span>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  multiple
                  accept="image/*"
                  className="hidden"
                />
              </div>
            </div>

            {/* Quick Sample Presets */}
            <div className="pt-2">
              <span className="text-[11px] font-semibold text-zinc-400 block mb-1.5">
                Quick sample luxury/archival photos:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {PHOTO_PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => addPresetImage(preset.url)}
                    className="text-[11px] px-3 py-1 rounded-full bg-zinc-800/80 hover:bg-amber-400/20 hover:text-amber-300 text-zinc-300 border border-zinc-700/60 transition-colors cursor-pointer"
                  >
                    + {preset.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 2. Essentials: Title, Brand, Category, Condition */}
          <div className="space-y-4 pt-3 border-t border-zinc-800">
            <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider block">
              2. Item Identity & Classification
            </label>

            <div>
              <label className="block text-xs font-bold text-zinc-300 mb-1">
                Item Title <span className="text-amber-400">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Leica Q2 Monochrom / Rolex Submariner Date / Acne Studios Musubi Mini"
                className="w-full text-sm bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-2.5 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 text-white"
                id="sell-title-input"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">
                  Brand / Maison / Creator
                </label>
                <input
                  type="text"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="e.g. Leica, Rolex, Acne Studios, Herman Miller, Bang & Olufsen"
                  className="w-full text-xs bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-2.5 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 text-white"
                  id="sell-brand-input"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">
                  Category <span className="text-amber-400">*</span>
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ItemCategory)}
                  className="w-full text-xs bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-2.5 focus:outline-none focus:border-amber-400 text-white cursor-pointer"
                  id="sell-category-select"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat} className="bg-zinc-900 text-zinc-200">
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Condition selector */}
            <div>
              <label className="block text-xs font-bold text-zinc-300 mb-2">
                Item Condition <span className="text-amber-400">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                {CONDITIONS.map((c) => (
                  <button
                    key={c.label}
                    type="button"
                    onClick={() => setCondition(c.label)}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      condition === c.label
                        ? 'border-amber-400 bg-amber-400/10 shadow-md ring-1 ring-amber-400/30'
                        : 'border-zinc-800 hover:border-zinc-700 bg-zinc-950/60'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">{c.label}</span>
                      {condition === c.label && <Check className="w-3.5 h-3.5 text-amber-400 stroke-[3]" />}
                    </div>
                    <p className="text-[10px] text-zinc-400 mt-1 leading-tight">{c.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 3. Pricing & Valuation */}
          <div className="space-y-4 pt-3 border-t border-zinc-800">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider block">
                3. Asking Price & Valuation ({currency})
              </label>
              <span className="text-[11px] text-amber-400 font-mono">
                Currency: {currency}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">
                  Asking Price ({currency}) <span className="text-amber-400">*</span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="1"
                    required
                    value={inputPrice}
                    onChange={(e) => setInputPrice(e.target.value === '' ? '' : Number(e.target.value))}
                    placeholder="e.g. 1250"
                    className="w-full text-base font-bold text-white bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-2.5 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 font-mono"
                    id="sell-price-input"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-mono font-bold text-zinc-500">
                    {currency}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">
                  Original Retail / MSRP ({currency}) (Optional)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="1"
                    value={inputOriginalPrice}
                    onChange={(e) => setInputOriginalPrice(e.target.value === '' ? '' : Number(e.target.value))}
                    placeholder="e.g. 2100"
                    className="w-full text-base text-zinc-200 bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-2.5 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 font-mono"
                    id="sell-original-price-input"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-mono font-bold text-zinc-500">
                    {currency}
                  </span>
                </div>
                {inputPrice && inputOriginalPrice && Number(inputOriginalPrice) > Number(inputPrice) && (
                  <p className="text-[11px] text-emerald-400 font-medium mt-1">
                    Displays a {Math.round(((Number(inputOriginalPrice) - Number(inputPrice)) / Number(inputOriginalPrice)) * 100)}% markdown discount from retail.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* 4. Description */}
          <div className="space-y-2 pt-3 border-t border-zinc-800">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider block">
                4. Description & Story <span className="text-amber-400">*</span>
              </label>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] text-zinc-400 mr-1">Templates:</span>
                <button
                  type="button"
                  onClick={() => applyDescriptionTemplate('tech')}
                  className="text-[10px] px-2.5 py-0.5 bg-zinc-800 hover:bg-zinc-750 rounded-full text-zinc-300 cursor-pointer"
                >
                  Tech/Camera
                </button>
                <button
                  type="button"
                  onClick={() => applyDescriptionTemplate('luxury')}
                  className="text-[10px] px-2.5 py-0.5 bg-zinc-800 hover:bg-zinc-750 rounded-full text-zinc-300 cursor-pointer"
                >
                  Watch/Luxury
                </button>
                <button
                  type="button"
                  onClick={() => applyDescriptionTemplate('fashion')}
                  className="text-[10px] px-2.5 py-0.5 bg-zinc-800 hover:bg-zinc-750 rounded-full text-zinc-300 cursor-pointer"
                >
                  Fashion
                </button>
                <button
                  type="button"
                  onClick={() => applyDescriptionTemplate('furniture')}
                  className="text-[10px] px-2.5 py-0.5 bg-zinc-800 hover:bg-zinc-750 rounded-full text-zinc-300 cursor-pointer"
                >
                  Design
                </button>
              </div>
            </div>
            <textarea
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe usage provenance, reason for letting go, any subtle cosmetic marks, included original boxes, certificates, accessories..."
              className="w-full text-xs bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-3 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 text-zinc-100 leading-relaxed"
              id="sell-description-input"
            />
          </div>

          {/* 5. Payment Methods */}
          <div className="space-y-3 pt-3 border-t border-zinc-800">
            <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
              <CreditCard className="w-4 h-4 text-amber-400" />
              <span>5. Accepted Payment Methods</span>
              <span className="text-amber-400 font-semibold">*</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {AVAILABLE_PAYMENTS.map((method) => {
                const isSelected = paymentMethods.includes(method);
                return (
                  <button
                    key={method}
                    type="button"
                    onClick={() => togglePaymentMethod(method)}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-amber-400/20 border border-amber-400 text-amber-300 shadow-sm'
                        : 'bg-zinc-950 border border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 text-amber-400 stroke-[3]" />}
                    <span>{method}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 6. Pick up or Delivery Options */}
          <div className="space-y-4 pt-3 border-t border-zinc-800">
            <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-amber-400" />
              <span>6. Fulfillment & Handover Options</span>
            </label>

            {/* Self Pickup */}
            <div className="p-4 bg-zinc-950/70 rounded-2xl border border-zinc-800 space-y-3">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={pickupEnabled}
                  onChange={(e) => setPickupEnabled(e.target.checked)}
                  className="rounded accent-amber-400 focus:ring-amber-400 border-zinc-700"
                />
                <span className="text-xs font-bold text-white">
                  Allow In-Person Meetup & Self-Inspection Pickup
                </span>
              </label>

              {pickupEnabled && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-300 mb-1">
                      Meetup / Pickup Coordinates
                    </label>
                    <input
                      type="text"
                      value={pickupLocation}
                      onChange={(e) => setPickupLocation(e.target.value)}
                      placeholder="e.g. Soho Loft / Central MRT Lobby"
                      className="w-full text-xs bg-zinc-900 border border-zinc-700 rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-300 mb-1">
                      Preferred Pickup Timing
                    </label>
                    <input
                      type="text"
                      value={pickupTiming}
                      onChange={(e) => setPickupTiming(e.target.value)}
                      placeholder="e.g. Weekday evenings or weekends"
                      className="w-full text-xs bg-zinc-900 border border-zinc-700 rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Courier Delivery */}
            <div className="p-4 bg-zinc-950/70 rounded-2xl border border-zinc-800 space-y-3">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={deliveryEnabled}
                  onChange={(e) => setDeliveryEnabled(e.target.checked)}
                  className="rounded accent-amber-400 focus:ring-amber-400 border-zinc-700"
                />
                <span className="text-xs font-bold text-white">
                  Offer Tracked Courier Delivery
                </span>
              </label>

              {deliveryEnabled && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-300 mb-1">
                      Delivery Fee ({currency})
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        value={deliveryFee}
                        onChange={(e) => setDeliveryFee(e.target.value === '' ? '' : Number(e.target.value))}
                        placeholder="0 for complimentary courier"
                        className="w-full text-xs bg-zinc-900 border border-zinc-700 rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-amber-400 font-mono"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-300 mb-1">
                      Courier Logistics Notes
                    </label>
                    <input
                      type="text"
                      value={deliveryNotes}
                      onChange={(e) => setDeliveryNotes(e.target.value)}
                      placeholder="e.g. Next-day tracked insured courier dispatch"
                      className="w-full text-xs bg-zinc-900 border border-zinc-700 rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Publishing Guarantee banner */}
          <div className="p-3.5 bg-amber-500/10 rounded-2xl border border-amber-500/30 flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0" />
            <p className="text-xs text-amber-300 leading-snug">
              Upon publishing, your unique shareable listing URL will be created immediately with QR code & social broadcast buttons.
            </p>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-800">
            <button
              type="button"
              onClick={() => setIsSellModalOpen(false)}
              className="px-5 py-2.5 text-xs font-semibold text-zinc-400 hover:text-white rounded-xl hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 px-6 py-2.5 text-xs font-black bg-amber-400 hover:bg-amber-300 text-zinc-950 rounded-xl shadow-lg hover:shadow-amber-400/20 transition-all cursor-pointer"
              id="publish-listing-submit-btn"
            >
              <span>Publish Listing</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
