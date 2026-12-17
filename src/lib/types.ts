export type Category = {
  _id: string;
  name: string;
  description: string;
  image: string;
  pricePerKg: number;
  examples: string[];
  recyclable: boolean;
  isActive: boolean;
  usageCount?: number;
  createdAt?: string;
};

export type Area = { _id: string; name: string; city: string; description: string; isActive: boolean; usageCount?: number };

export type RecyclingCenter = { _id: string; name: string; address: string; city: string; phone: string; isActive: boolean };

export type RequestItem = {
  _id: string;
  category: string;
  name: string;
  image?: string;
  pricePerKg: number;
  estimatedWeight: number;
  description?: string;
  wasteImage?: string;
  actualWeight: number | null;
  recyclableWeight: number | null;
  nonRecyclableWeight: number | null;
  recyclingCenter?: { id: string | null; name: string };
  processingNotes?: string;
  processingStatus: "PENDING" | "PROCESSED";
  processedAt?: string;
};

export type Person = { id: string; name: string; email: string; phone?: string };

export type CollectionRequest = {
  _id: string;
  requestNumber: string;
  customer: Person;
  operator: Person | null;
  items: RequestItem[];
  pickup: { address: string; area: string; areaName: string; city: string; preferredDate: string; timeSlot: string; instructions?: string };
  schedule?: { date?: string; timeSlot?: string };
  status: string;
  paymentStatus: string;
  estimatedFee: number;
  finalFee: number | null;
  collection?: { collectedAt?: string; proofImage?: string; notes?: string };
  rejectionReason?: string;
  cancelReason?: string;
  statusHistory?: { status: string; note?: string; by?: string; at: string }[];
  payments?: Payment[];
  createdAt: string;
  updatedAt: string;
  paidAt?: string;
  completedAt?: string;
};

export type Payment = {
  _id: string;
  request: string;
  requestNumber: string;
  customerName?: string;
  amount: number;
  currency: string;
  method: string;
  sessionId: string;
  transactionId?: string;
  status: "PENDING" | "PAID" | "FAILED" | "CANCELLED";
  failureReason?: string;
  paidAt?: string;
  createdAt: string;
};

export type AppUser = {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  image?: string;
  address?: string;
  role: "customer" | "operator" | "admin";
  isActive: boolean;
  createdAt?: string;
  stats?: { assigned: number; completed: number; collectedKg: number };
};

export type Notification = { _id: string; title: string; message: string; type: string; link?: string; isRead: boolean; createdAt: string };

export type Paginated<T> = { data: T[]; meta: { total: number; page: number; limit: number; totalPages: number } };
