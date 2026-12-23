import mongoose, { Schema } from 'mongoose'

/* ─── Embedded review from scraped data ─── */
export interface IMerchantReview {
  reviewer_name: string
  reviewer_url?: string
  reviewer_photo?: string
  rating: string
  date: string
  text: string
}

export interface IMenuItem {
  name: string
  price: number
  description?: string
  category?: string
  image?: string
}

export interface IServiceItem {
  name: string
  price: number
  duration?: string
  description?: string
  image?: string
}

export interface IMerchant {
  _id?: string
  name: string
  slug: string
  tag?: string
  logo?: string
  coverImage?: string
  description?: string
  about?: string
  city?: string
  address?: string
  full_address?: string
  street?: string
  municipality?: string
  phone?: string
  email?: string
  website?: string
  domain?: string
  verified: boolean
  active: boolean
  rating?: number
  reviewCount?: number
  average_rating?: string
  review_count?: string
  userId?: string
  featured?: boolean
  viewCount?: number
  loyalClients?: number

  /* ─── Groupon-style fields ─── */
  latitude?: string
  longitude?: string
  google_maps_url?: string
  categories?: string[]
  opening_hours?: Record<string, string>
  images?: string[]
  user_reviews?: IMerchantReview[]
  social_media?: Record<string, string>
  search_job?: string
  search_state?: string

  /* ─── Video ─── */
  videoUrl?: string

  /* ─── Menu & Services ─── */
  menu?: IMenuItem[]
  services?: IServiceItem[]

  createdAt?: Date
  updatedAt?: Date
}

const MerchantReviewSchema = new Schema({
  reviewer_name: { type: String },
  reviewer_url: { type: String },
  reviewer_photo: { type: String },
  rating: { type: String },
  date: { type: String },
  text: { type: String },
}, { _id: false })

const MenuItemSchema = new Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  description: { type: String },
  category: { type: String },
  image: { type: String },
}, { _id: false })

const ServiceItemSchema = new Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  duration: { type: String },
  description: { type: String },
  image: { type: String },
}, { _id: false })

const MerchantSchema = new Schema<IMerchant>({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  tag: { type: String },
  logo: { type: String },
  coverImage: { type: String },
  description: { type: String },
  about: { type: String },
  city: { type: String },
  address: { type: String },
  full_address: { type: String },
  street: { type: String },
  municipality: { type: String },
  phone: { type: String },
  email: { type: String },
  website: { type: String },
  domain: { type: String },
  verified: { type: Boolean, default: false },
  active: { type: Boolean, default: true },
  rating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  average_rating: { type: String },
  review_count: { type: String },
  userId: { type: String },
  featured: { type: Boolean, default: false },
  viewCount: { type: Number, default: 0 },
  loyalClients: { type: Number },

  /* Groupon-style */
  latitude: { type: String },
  longitude: { type: String },
  google_maps_url: { type: String },
  categories: [{ type: String }],
  opening_hours: { type: Schema.Types.Mixed },
  images: [{ type: String }],
  user_reviews: [MerchantReviewSchema],
  social_media: { type: Schema.Types.Mixed },
  search_job: { type: String },
  search_state: { type: String },

  /* Video */
  videoUrl: { type: String },

  /* Menu & Services */
  menu: [MenuItemSchema],
  services: [ServiceItemSchema],
}, { timestamps: true })

MerchantSchema.index({ slug: 1 })
MerchantSchema.index({ city: 1 })
MerchantSchema.index({ active: 1 })
MerchantSchema.index({ municipality: 1 })
MerchantSchema.index({ categories: 1 })
MerchantSchema.index({ featured: 1 })
MerchantSchema.index({ name: 'text', categories: 'text', city: 'text', description: 'text', about: 'text' })

export function getMerchantModel() {
  return mongoose.models['Merchant'] as mongoose.Model<IMerchant>
    || mongoose.model<IMerchant>('Merchant', MerchantSchema)
}
