import { idempotencyHeader } from "@/shared/hooks/useIdempotentMutation";
import { http } from "@/shared/lib/http";
import type { PageResponse } from "@/shared/types/api";

export interface PaymentSheet {
  id: string; number: string; kind: string; contractId: string; customerId: string;
  periodId: string; periodFrom: string; periodTo: string; volumeLockSeq: number;
  currency: string; status: string; subtotal: number; taxTotal: number; grandTotal: number;
}
export interface PaymentSheetLine {
  id: string; lineNo: number; serviceCode: string; serviceNameSnapshot: string;
  uomSnapshot: string; segmentFrom: string; segmentTo: string;
  billedQuantity: number; unitPriceSnapshot: number; amount: number; taxAmount: number;
}
export interface PaymentSheetDetail { sheet: PaymentSheet; lines: PaymentSheetLine[] }
export interface CreateSheetInput {
  contractId: string; periodId: string; periodFrom: string; periodTo: string;
  volumeLockSeq: number;
  lines: { serviceCode: string; from: string; to: string; quantity: number; priceListId: string }[];
}
export interface BillingCreateOptions {
  contracts: { id: string; number: string; title: string; customerName: string; effectiveFrom: string; effectiveTo: string; currency: string }[];
  periods: { id: string; contractId: string; periodFrom: string; periodTo: string; lockSeq: number; status: string }[];
  services: { code: string; name: string; uom: string; mandatory: boolean; priceListId: string; priceListCode: string; unitPrice: number }[];
  volumes: { serviceCode: string; segmentFrom: string; segmentTo: string; quantity: number }[];
}
const root = "/v1/payment-sheets";
export const billingApi = {
  createOptions: (contractId?: string, periodId?: string) =>
    http.get<BillingCreateOptions>(`${root}/create-options`, { params: { contractId, periodId } }).then(r => r.data),
  list: (status?: string, page = 0, size = 20) =>
    http.get<PageResponse<PaymentSheet>>(root, { params: { status, page, size } }).then(r => r.data),
  create: (body: CreateSheetInput, key: string) =>
    http.post<PaymentSheetDetail>(root, body, idempotencyHeader(key)).then(r => r.data),
};
