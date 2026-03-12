"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchPendingFees, payFee } from "./api";
import type { FeePaymentPayload } from "@/types/fees";

export const feesKeys = {
  all: ["fees"] as const,
  pending: ["fees", "pending"] as const,
};

export function usePendingFees() {
  return useQuery({
    queryKey: feesKeys.pending,
    queryFn: fetchPendingFees,
  });
}

export function usePayFee() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: FeePaymentPayload) => payFee(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: feesKeys.all });
    },
  });
}
