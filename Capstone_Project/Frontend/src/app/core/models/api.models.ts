export type UserRole = 'ADMIN' | 'FARMER' | 'CUSTOMER';

export interface UserSummary {
  id: number;
  email: string;
  fullName: string;
  role: UserRole;
  enabled: boolean;
  createdAt: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresInMs: number;
  user: UserSummary;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  role: 'CUSTOMER' | 'FARMER';
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface CustomerProfile {
  id: number;
  userId: number;
  email: string;
  fullName: string;
  phone: string | null;
  preferredCategories: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Address {
  id: number;
  userId: number;
  label: string;
  recipientName: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postalCode: string;
  isDefault: boolean;
  createdAt: string;
}

export interface AddressPayload {
  label: string;
  recipientName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  isDefault: boolean;
}

export type VerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED' | 'SUSPENDED';

export interface FarmerProfile {
  id: number;
  userId: number;
  email: string;
  farmName: string;
  ownerName: string;
  phone: string | null;
  district: string | null;
  state: string | null;
  address: string | null;
  bio: string | null;
  verificationStatus: VerificationStatus;
  rejectionReason: string | null;
  verifiedByAdminId: number | null;
  verifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PublicFarmerCard {
  id: number;
  farmName: string;
  ownerName: string;
  district: string | null;
  state: string | null;
  bio: string | null;
  verificationStatus: VerificationStatus;
}

export interface UpdateFarmerPayload {
  farmName: string;
  ownerName: string;
  phone?: string;
  district: string;
  state: string;
  address?: string;
  bio?: string;
}

export interface ApiErrorBody {
  timestamp?: string;
  status?: number;
  error?: string;
  message?: string;
  path?: string;
  fieldErrors?: Record<string, string>;
}
