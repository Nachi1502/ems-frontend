import { api, unwrap } from "@/lib/api";
import type { PendingFeeRow, FeePaymentPayload } from "@/types/fees";

export async function fetchPendingFees(): Promise<PendingFeeRow[]> {
  const res = await api.get("/fees/pending");
  const data = unwrap(res) as PendingFeeRow[] | undefined;
  return Array.isArray(data) ? data : [];
}

export async function payFee(
  payload: FeePaymentPayload
): Promise<unknown> {
  const res = await api.post("/fees/pay", payload);
  return unwrap(res);
}
