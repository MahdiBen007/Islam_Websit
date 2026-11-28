export type Language = 'ar' | 'en';

export type RegistrationStatus = 'new' | 'pending' | 'approved' | 'rejected';

export interface Specialization {
  id: string;
  nameAr: string;
  nameEn: string;
  icon: 'terminal' | 'engineering' | 'campaign' | 'science' | 'analytics' | 'palette' | 'cpu' | 'book';
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StudentRegistration {
  id: string;
  referenceId: string;
  eventId?: string;
  eventTitleAr?: string;
  eventTitleEn?: string;
  firstName: string;
  lastName: string;
  specializationId: string;
  specializationNameAr: string;
  specializationNameEn: string;
  instagramHandle: string; // Stored normalized with leading @
  university?: string;
  email?: string;
  phone?: string;
  status: RegistrationStatus;
  confirmedAttendance: boolean;
  adminNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRegistrationInput {
  eventId?: string;
  firstName: string;
  lastName: string;
  specializationId: string;
  instagramHandle: string;
  confirmedAttendance: boolean;
  university?: string;
  email?: string;
  phone?: string;
  website?: string;
}

export interface UpdateRegistrationInput {
  firstName?: string;
  lastName?: string;
  specializationId?: string;
  instagramHandle?: string;
  university?: string;
  email?: string;
  phone?: string;
  status?: RegistrationStatus;
  adminNotes?: string;
}

export interface EventSettings {
  clubNameAr: string;
  clubNameEn: string;
  clubSubtitleAr: string;
  clubSubtitleEn: string;
  eventNameAr: string;
  eventNameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  dateAr: string;
  dateEn: string;
  timeAr: string;
  timeEn: string;
  locationAr: string;
  locationEn: string;
  organizerAr: string;
  organizerEn: string;
  organizerSummaryAr: string;
  organizerSummaryEn: string;
  contactEmail: string;
  contactAddressAr: string;
  contactAddressEn: string;
  instagramUrl: string;
  facebookUrl: string;
  capacity: number;
  logoDataUrl: string | null; // null uses official bundled club logo
}

export interface PageCustomizationSettings {
  isRegistrationOpen: boolean;
  heroBadgeAr: string;
  heroBadgeEn: string;
  heroHeadlineAr: string;
  heroHeadlineEn: string;
  heroDescriptionAr: string;
  heroDescriptionEn: string;
  ctaButtonTextAr: string;
  ctaButtonTextEn: string;
  successHeadlineAr: string;
  successHeadlineEn: string;
  successMessageAr: string;
  successMessageEn: string;
  showMetricsBar: boolean;
  showAboutSection: boolean;
  showCapCutBanner: boolean;
  showPrivacyNote: boolean;
}

export interface SystemSettings {
  defaultPublicLanguage: Language;
  defaultAdminLanguage: Language;
  emailNotificationsEnabled: boolean;
  autoConfirmSeatLabel: boolean;
}

/**
 * Authenticated admin user metadata (never stores password or secret credentials).
 */
export interface AdminUser {
  id: string;
  nameAr: string;
  nameEn: string;
  email: string;
  roleAr: string;
  roleEn: string;
}

export interface AuthSession {
  sessionId: string;
  user: AdminUser;
  rememberMe: boolean;
  authenticatedAt: string;
}

export interface AdminNotification {
  id: string;
  titleAr: string;
  titleEn: string;
  messageAr: string;
  messageEn: string;
  isRead: boolean;
  createdAt: string;
  registrationId?: string;
}

export interface RegistrationStats {
  total: number;
  newCount: number;
  pending: number;
  approved: number;
  rejected: number;
  capacity: number;
  remainingSeats: number;
}

export type DigitalProductPresetKey =
  | 'canva_pro'
  | 'capcut_pro'
  | 'chatgpt_plus'
  | 'gemini_pro'
  | 'snap_plus'
  | 'duolingo_super'
  | 'spotify'
  | 'youtube_premium'
  | 'adobe_cc'
  | 'perplexity_pro'
  | 'claude_pro'
  | 'cursor_pro'
  | 'custom';

export interface DigitalSale {
  id: string;
  productKey: DigitalProductPresetKey;
  productName: string;
  durationLabel?: string;
  customerName?: string;
  notes?: string;
  costPrice: number;
  sellPrice: number;
  profit: number;
  soldAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDigitalSaleInput {
  productKey: DigitalProductPresetKey;
  productName: string;
  durationLabel?: string;
  customerName?: string;
  notes?: string;
  costPrice: number;
  sellPrice: number;
  soldAt?: string;
}

export interface UpdateDigitalSaleInput {
  productKey?: DigitalProductPresetKey;
  productName?: string;
  durationLabel?: string;
  customerName?: string;
  notes?: string;
  costPrice?: number;
  sellPrice?: number;
  soldAt?: string;
}

export type EventIconKey =
  | 'sparkles'
  | 'code'
  | 'cpu'
  | 'palette'
  | 'video'
  | 'rocket'
  | 'graduation'
  | 'trophy';

export interface ClubEvent {
  id: string;
  slug: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  dateAr: string;
  dateEn: string;
  timeAr: string;
  timeEn: string;
  locationAr: string;
  locationEn: string;
  capacity: number;
  icon?: EventIconKey;
  logoDataUrl?: string | null;
  isRegistrationOpen: boolean;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateClubEventInput {
  slug: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  dateAr: string;
  dateEn: string;
  timeAr: string;
  timeEn: string;
  locationAr: string;
  locationEn: string;
  capacity: number;
  icon?: EventIconKey;
  logoDataUrl?: string | null;
  isRegistrationOpen: boolean;
  isDefault?: boolean;
}

export type UpdateClubEventInput = Partial<CreateClubEventInput>;
