import { z } from "zod";

const paymentModes = [
  "CASH",
  "CARD",
  "UPI",
  "BANK_TRANSFER",
  "CHEQUE",
  "OTHER",
] as const;

export const paymentFormSchema = z.object({
  amount: z
    .number()
    .min(0.01, "Amount must be at least 0.01"),
  paymentDate: z.string().min(1, "Payment date is required"),
  mode: z.enum(paymentModes).optional(),
  reference: z.string().max(100).optional(),
});

export type PaymentFormValues = z.infer<typeof paymentFormSchema>;
