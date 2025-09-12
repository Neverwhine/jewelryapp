// Authentication Types
export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  createdAt: Date;
  subscription?: SubscriptionPlan;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

// Jewelry Design Types
export interface JewelryDesign {
  id: string;
  userId: string;
  name: string;
  description?: string;
  category: JewelryCategory;
  materials: Material[];
  images: DesignImage[];
  arModel?: ARModel;
  price?: number;
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export enum JewelryCategory {
  RING = 'ring',
  NECKLACE = 'necklace',
  EARRINGS = 'earrings',
  BRACELET = 'bracelet',
  PENDANT = 'pendant',
  BROOCH = 'brooch'
}

export interface Material {
  id: string;
  name: string;
  type: MaterialType;
  color: string;
  price: number;
  properties: Record<string, any>;
}

export enum MaterialType {
  GOLD = 'gold',
  SILVER = 'silver',
  PLATINUM = 'platinum',
  DIAMOND = 'diamond',
  RUBY = 'ruby',
  SAPPHIRE = 'sapphire',
  EMERALD = 'emerald',
  PEARL = 'pearl'
}

export interface DesignImage {
  id: string;
  url: string;
  thumbnail: string;
  type: ImageType;
  order: number;
}

export enum ImageType {
  REFERENCE = 'reference',
  RENDER = 'render',
  PHOTO = 'photo',
  SKETCH = 'sketch'
}

// AR Types
export interface ARModel {
  id: string;
  url: string;
  format: ARModelFormat;
  size: number;
  metadata: Record<string, any>;
}

export enum ARModelFormat {
  USDZ = 'usdz',
  GLB = 'glb',
  GLTF = 'gltf'
}

// API Types
export interface APIResponse<T> {
  data: T;
  message?: string;
  success: boolean;
  error?: string;
}

export interface PaginatedResponse<T> extends APIResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// AI Service Types
export interface AIGenerationRequest {
  prompt: string;
  style?: string;
  materials?: string[];
  category?: JewelryCategory;
  parameters?: Record<string, any>;
}

export interface AIGenerationResponse {
  id: string;
  images: string[];
  metadata: Record<string, any>;
  processing_time: number;
}

// Payment Types
export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  currency: string;
  interval: 'month' | 'year';
  features: string[];
}

export interface PaymentIntent {
  id: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
}

export enum PaymentStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  SUCCEEDED = 'succeeded',
  FAILED = 'failed',
  CANCELED = 'canceled'
}

// Navigation Types
export type RootStackParamList = {
  Home: undefined;
  Auth: undefined;
  Design: { designId?: string };
  Profile: undefined;
  Settings: undefined;
  ARPreview: { designId: string };
  Payment: { planId: string };
  Gallery: undefined;
};

export type TabParamList = {
  Home: undefined;
  Designs: undefined;
  Create: undefined;
  Gallery: undefined;
  Profile: undefined;
};

// File Upload Types
export interface FileUpload {
  uri: string;
  type: string;
  name: string;
}

export interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

// Notification Types
export interface PushNotification {
  id: string;
  title: string;
  body: string;
  data?: Record<string, any>;
  scheduledTime?: Date;
}
