export type ItemCategory =
  | 'All'
  | 'Fashion & Apparel'
  | 'Electronics & Gadgets'
  | 'Home & Furniture'
  | 'Cameras & Photography'
  | 'Collectibles & Luxury'
  | 'Sports & Hobbies'
  | 'Books & Music';

export type ItemCondition =
  | 'Brand New (Sealed)'
  | 'Like New (Mint)'
  | 'Gently Used'
  | 'Well Used'
  | 'Vintage & Classic';

export type PaymentMethod =
  | 'Cash upon Meetup'
  | 'PayNow / Fast Bank'
  | 'Zelle / Venmo'
  | 'Credit / Debit Card'
  | 'PayPal';

export type OfferStatus = 'pending' | 'accepted' | 'declined' | 'countered';

export interface BuyerOffer {
  id: string;
  itemId: string;
  buyerId: string;
  buyerName: string;
  buyerAvatar: string;
  amount: number;
  message?: string;
  createdAt: string;
  status: OfferStatus;
  counterAmount?: number;
  sellerResponseNote?: string;
}

export interface ItemQuestion {
  id: string;
  itemId: string;
  askerId: string;
  askerName: string;
  askerAvatar: string;
  question: string;
  createdAt: string;
  answer?: string;
  answeredAt?: string;
}

export interface ReservationInfo {
  buyerId: string;
  buyerName: string;
  buyerEmail?: string;
  buyerContact?: string;
  reservedAt: string;
  expiresAt: string; // ISO String (up to 3 days from reservedAt)
  durationHours: number; // 24, 48, or 72 hours
  notes?: string;
  status: 'active' | 'expired' | 'completed' | 'cancelled';
}

export interface DeliveryOptions {
  pickup: boolean;
  pickupLocation?: string;
  pickupTiming?: string;
  delivery: boolean;
  deliveryFee?: number;
  deliveryNotes?: string;
}

export interface SellerProfile {
  id: string;
  name: string;
  avatar: string;
  badge?: string;
  rating: number;
  reviewsCount: number;
  joinedDate: string;
  responseRate: string;
  location: string;
  verified: boolean;
  listingsCount: number;
}

export interface ItemListing {
  id: string;
  title: string;
  description: string;
  price: number;
  originalPrice?: number;
  category: ItemCategory;
  brand: string;
  condition: ItemCondition;
  images: string[];
  paymentMethods: PaymentMethod[];
  delivery: DeliveryOptions;
  seller: SellerProfile;
  status: 'available' | 'reserved' | 'sold';
  createdAt: string;
  updatedAt?: string;
  viewsCount: number;
  likesCount: number;
  offers: BuyerOffer[];
  questions: ItemQuestion[];
  reservation?: ReservationInfo;
  featured?: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: 'buyer' | 'seller' | 'both';
  savedItemIds: string[];
}

export type CurrencyCode =
  | 'USD'
  | 'EUR'
  | 'GBP'
  | 'SGD'
  | 'JPY'
  | 'AUD'
  | 'CAD'
  | 'HKD'
  | 'CHF'
  | 'AED';

