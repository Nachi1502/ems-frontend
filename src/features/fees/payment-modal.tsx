"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Modal, Button, Input, useToast } from "@/components/ui";
import { usePayFee } from "./hooks";
import type { PaymentMode as PaymentModeType } from "@/types/fees";
import { paymentFormSchema, type PaymentFormValues } from "./schemas";
import type { PendingFeeRow } from "@/types/fees";
import { getStudentFullName } from "@/types/students";

const PAYMENT_MODES = [
  { value: "CASH", label: "Cash" },
  { value: "CARD", label: "Card" },
  { value: "UPI", label: "UPI" },
  { value: "BANK_TRANSFER", label: "Bank Transfer" },
  { value: "CHEQUE", label: "Cheque" },
  { value: "OTHER", label: "Other" },
] as const;

interface PaymentModalProps {
  open: boolean;
  onClose: () => void;
  row: PendingFeeRow | null;
}

export function PaymentModal({ open, onClose, row }: PaymentModalProps) {
  const { toast, error: showError } = useToast();
  const mutation = usePayFee();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentFormSchema),
    defaultValues: {
      amount: 0,
      paymentDate: new Date().toISOString().slice(0, 10),
      mode: "CASH",
      reference: "",
    },
  });

  const balance = row?.balance ?? 0;
  const maxAmount = balance;

  function onOpenChange(isOpen: boolean) {
    if (!isOpen) {
      reset({
        amount: 0,
        paymentDate: new Date().toISOString().slice(0, 10),
        mode: "CASH",
        reference: "",
      });
      onClose();
    }
  }

  async function onSubmit(values: PaymentFormValues) {
    if (!row) return;
    try {
      await mutation.mutateAsync({
        studentFeeId: row.id,
        amount: Number(values.amount),
        paymentDate: values.paymentDate,
        mode: values.mode as PaymentModeType,
        reference: values.reference?.trim() || undefined,
      });
      toast("Payment recorded successfully.", "success");
      onOpenChange(false);
    } catch (err: unknown) {
      const message =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response
              ?.data?.message
          : null;
      showError(
        typeof message === "string" ? message : "Payment failed. Please try again."
      );
    }
  }

  const studentName = row ? getStudentFullName(row.student) : "";
  const structureName = row?.feeStructure?.name ?? "";

  return (
    <Modal
      open={open}
      onClose={() => onOpenChange(false)}
      title="Record payment"
    >
      {row && (
        <div className="mb-4 rounded-lg border border-border bg-background/50 p-3 text-sm">
          <p className="font-medium text-foreground">{studentName}</p>
          <p className="text-foreground-muted">{structureName}</p>
          <p className="mt-1 font-medium text-foreground">
            Due: {maxAmount.toFixed(2)}
          </p>
        </div>
      )}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label
            htmlFor="payment-amount"
            className="mb-1 block text-sm font-medium text-foreground"
          >
            Amount <span className="text-danger">*</span>
          </label>
          <input
            id="payment-amount"
            type="number"
            step="0.01"
            min="0.01"
            max={maxAmount}
            className="flex h-10 w-full rounded-xl border border-[var(--input)] bg-surface px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-[var(--ring)] focus:ring-offset-2 disabled:opacity-50"
            {...register("amount", { valueAsNumber: true })}
          />
          {errors.amount && (
            <p className="mt-1 text-sm text-danger">{errors.amount.message}</p>
          )}
          {maxAmount > 0 && (
            <p className="mt-1 text-xs text-foreground-muted">
              Max: {maxAmount.toFixed(2)}
            </p>
          )}
        </div>
        <div>
          <label
            htmlFor="payment-date"
            className="mb-1 block text-sm font-medium text-foreground"
          >
            Payment date <span className="text-danger">*</span>
          </label>
          <Input
            id="payment-date"
            type="date"
            {...register("paymentDate")}
          />
          {errors.paymentDate && (
            <p className="mt-1 text-sm text-danger">
              {errors.paymentDate.message}
            </p>
          )}
        </div>
        <div>
          <label
            htmlFor="payment-mode"
            className="mb-1 block text-sm font-medium text-foreground"
          >
            Mode
          </label>
          <select
            id="payment-mode"
            className="flex h-10 w-full rounded-xl border border-[var(--input)] bg-surface px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-[var(--ring)] focus:ring-offset-2"
            {...register("mode")}
          >
            {PAYMENT_MODES.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label
            htmlFor="payment-reference"
            className="mb-1 block text-sm font-medium text-foreground"
          >
            Reference
          </label>
          <Input
            id="payment-reference"
            placeholder="e.g. receipt number"
            {...register("reference")}
          />
          {errors.reference && (
            <p className="mt-1 text-sm text-danger">
              {errors.reference.message}
            </p>
          )}
        </div>
        <div className="flex justify-end gap-2 border-t border-border pt-4">
          <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" disabled={!row} isLoading={mutation.isPending}>
            Record payment
          </Button>
        </div>
      </form>
    </Modal>
  );
}
