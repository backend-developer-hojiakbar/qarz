

export enum Role {
  BORROWER = 'Qarz Oluvchi',
  LENDER = 'Qarz Beruvchi',
}

export enum LoanStatus {
  AWAITING_APPROVAL = 'Tasdiqlash kutilmoqda',
  ACTIVE = 'Aktiv',
  PAID = 'Toʻlangan',
  OVERDUE = 'Muddati o\'tgan',
  DECLINED = 'Rad etilgan',
}

export interface MyIdProfile {
  common_data: {
    first_name: string;
    last_name: string;
    pinfl: string;
    birth_date: string;
  },
  doc_data: {
    pass_data: string;
  },
  address: {
    permanent_address: string;
  }
}

export interface User {
  id: number;
  name: string;
  rating: number;
  verified: boolean;
  passportVerified: boolean;
  addressVerified: boolean;
  password?: string;
  pinfl?: string;
  passData?: string;
}

export interface LoanEvent {
  date: string;
  description: string;
}

export interface Payment {
  id: string;
  date: string;
  description: string;
  amount: number;
}

export interface EvidenceFile {
  name: string;
  type: string;
  uploaderId: number;
  dataUrl: string;
}

export interface Loan {
  id: number;
  borrower: User;
  lender?: User;
  amount: number;
  currency: 'UZS' | 'USD';
  exchangeRate?: number;
  term: number; // in months
  purpose: string;
  status: LoanStatus;
  requestDate: string;
  fundingDate?: string;
  dueDate: string;
  events: LoanEvent[];
  payments: Payment[];
  borrowerSigned?: string;
  lenderSigned?: string;
  legalDocument?: string;
  evidence?: EvidenceFile[];
  isPublic?: boolean;
  witnesses?: User[];
  qrCodeDataUrl?: string;
}

export interface RiskAnalysisResult {
  riskLevel: 'Past' | "O'rta" | 'Yuqori';
  explanation: string;
  suggestedPenaltyRate: number; // This is kept for the Gemini response type but will be ignored.
  error?: string;
}

export interface Lawyer {
  id: number;
  name: string;
  photoUrl: string; // URL to photo or placeholder
  specialization: string;
  experience: number; // in years
  successRate: number; // percentage
  description: string;
}