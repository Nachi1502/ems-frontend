"use client";

import { useState, useEffect } from "react";
import {
  PageHeader,
  Button,
  Card,
  TableWrapper,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  Skeleton,
  TableBodySkeleton,
  useToast,
} from "@/components/ui";
import { usePendingFees } from "./hooks";
import { PaymentModal } from "./payment-modal";
import type { PendingFeeRow } from "@/types/fees";
import { getStudentFullName } from "@/types/students";

export function FeesView() {
  const [paymentRow, setPaymentRow] = useState<PendingFeeRow | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const { error: showError } = useToast();

  const { data: pending = [], isLoading, isError } = usePendingFees();

  useEffect(() => {
    if (isError) {
      showError("Failed to load pending fees. Please try again.");
    }
  }, [isError, showError]);

  const totalFee = pending.reduce((sum, r) => sum + r.totalDue, 0);
  const totalPaid = pending.reduce((sum, r) => sum + r.paid, 0);
  const totalDue = pending.reduce((sum, r) => sum + r.balance, 0);

  function openPayment(row: PendingFeeRow) {
    setPaymentRow(row);
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setPaymentRow(null);
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Fees"
        subtitle="View pending fees and record payments."
      />

      {isLoading ? (
        <Card>
          <div className="grid grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-16 w-full rounded-lg" />
            ))}
          </div>
        </Card>
      ) : (
        <Card>
          <h2 className="mb-4 text-sm font-semibold text-foreground">
            Summary (students with pending fees)
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-lg border border-border bg-background/50 p-4">
              <p className="text-xs font-medium text-foreground-muted">
                Total fee
              </p>
              <p className="mt-1 text-lg font-semibold text-foreground">
                {totalFee.toFixed(2)}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-background/50 p-4">
              <p className="text-xs font-medium text-foreground-muted">Paid</p>
              <p className="mt-1 text-lg font-semibold text-foreground">
                {totalPaid.toFixed(2)}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-background/50 p-4">
              <p className="text-xs font-medium text-foreground-muted">Due</p>
              <p className="mt-1 text-lg font-semibold text-danger">
                {totalDue.toFixed(2)}
              </p>
            </div>
          </div>
        </Card>
      )}

      <Card>
        <h2 className="mb-4 text-sm font-semibold text-foreground">
          Students with pending fees
        </h2>
        {isLoading ? (
          <TableWrapper>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Admission No</TableHead>
                  <TableHead>Fee structure</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="text-right">Paid</TableHead>
                  <TableHead className="text-right">Due</TableHead>
                  <TableHead className="w-[100px]" />
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableBodySkeleton rows={6} cols={7} />
              </TableBody>
            </Table>
          </TableWrapper>
        ) : isError ? (
          <p className="py-6 text-center text-sm text-foreground-muted">
            Failed to load. Please try again.
          </p>
        ) : pending.length === 0 ? (
          <p className="py-6 text-center text-sm text-foreground-muted">
            No pending fees.
          </p>
        ) : (
          <TableWrapper>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Admission No</TableHead>
                  <TableHead>Fee structure</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="text-right">Paid</TableHead>
                  <TableHead className="text-right">Due</TableHead>
                  <TableHead className="w-[100px]" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {pending.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="font-medium text-foreground">
                      {getStudentFullName(row.student)}
                    </TableCell>
                    <TableCell className="text-foreground-muted">
                      {row.student.admissionNumber}
                    </TableCell>
                    <TableCell className="text-foreground-muted">
                      {row.feeStructure?.name ?? "—"}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {row.totalDue.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums text-foreground-muted">
                      {row.paid.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums font-medium text-danger">
                      {row.balance.toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <Button
                        onClick={() => openPayment(row)}
                        className="w-full sm:w-auto"
                      >
                        Pay
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableWrapper>
        )}
      </Card>

      <PaymentModal
        open={modalOpen}
        onClose={closeModal}
        row={paymentRow}
      />
    </div>
  );
}
