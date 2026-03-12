export type PaymentMode =
  | "CASH"
  | "CARD"
  | "UPI"
  | "BANK_TRANSFER"
  | "CHEQUE"
  | "OTHER";

export interface StudentSummary {
  id: string;
  tenantId: string;
  admissionNumber: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string | null;
  email: string | null;
  phone: string | null;
  guardianName: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface FeeStructureItem {
  id: string;
  feeStructureId: string;
  feeHeadId: string;
  amount: string;
}

export interface FeeStructureSummary {
  id: string;
  tenantId: string;
  academicYearId: string;
  classId: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  items: FeeStructureItem[];
  class?: { id: string; name: string };
  academicYear?: { id: string; name: string };
}

export interface PendingFeeRow {
  id: string;
  tenantId: string;
  studentId: string;
  feeStructureId: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  student: StudentSummary;
  feeStructure: FeeStructureSummary;
  totalDue: number;
  paid: number;
  balance: number;
}

export interface FeePaymentPayload {
  studentFeeId: string;
  amount: number;
  paymentDate: string; // YYYY-MM-DD
  mode?: PaymentMode;
  reference?: string;
}
