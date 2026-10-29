import { http } from "@/shared/lib/http";
import { idempotencyHeader } from "@/shared/hooks/useIdempotentMutation";

export type PeriodStatus = "OPEN" | "LOCKED" | "REOPENED";
export type VolumeRecordStatus = "PENDING_RECONCILE" | "CONFIRMED";
export type VolumeRecordSource = "MANUAL" | "IMPORT" | "API";

export interface CreatePeriodRequest {
  contractId: string;
  customerId: string;
  periodFrom: string;
  periodTo: string;
}

export interface RecordRequest {
  serviceCode: string;
  occurredOn: string;
  quantity: number;
  uom: string;
  source: VolumeRecordSource;
  importBatchId?: string;
  reference?: string;
  status: VolumeRecordStatus;
  note?: string;
}

export interface VolumeRecord extends RecordRequest {
  id: string;
}

export interface BillingHold {
  periodId: string;
  sheetId: string;
  lockSeq: number;
  acquiredAt: string;
  releasedAt?: string | null;
}

export interface PeriodResponse {
  id: string;
  contractId: string;
  customerId: string;
  periodFrom: string;
  periodTo: string;
  status: PeriodStatus;
  lockSeq: number;
  lockedAt?: string | null;
  lockedBy?: string | null;
  reopenCount?: number;
  lastReopenReason?: string | null;
  version?: number;
  records?: VolumeRecord[];
  pendingCount?: number;
  holds?: BillingHold[];
}

export interface BatchResult {
  inserted: number;
  updated: number;
}

export function fetchPeriod(id: string): Promise<PeriodResponse> {
  return http.get<PeriodResponse>(`/v1/volume-periods/${id}`).then((res) => res.data);
}

export function createPeriod(input: CreatePeriodRequest, key: string): Promise<PeriodResponse> {
  return http
    .post<PeriodResponse>("/v1/volume-periods", input, idempotencyHeader(key))
    .then((res) => res.data);
}

export function batchRecords(
  id: string,
  records: RecordRequest[],
  key: string,
): Promise<BatchResult> {
  return http
    .post<BatchResult>(`/v1/volume-periods/${id}/records:batch`, records, idempotencyHeader(key))
    .then((res) => res.data);
}

export function lockPeriod(id: string, key: string): Promise<PeriodResponse> {
  return http
    .post<PeriodResponse>(`/v1/volume-periods/${id}/lock`, undefined, idempotencyHeader(key))
    .then((res) => res.data);
}

export function reopenPeriod(id: string, reason: string, key: string): Promise<PeriodResponse> {
  return http
    .post<PeriodResponse>(
      `/v1/volume-periods/${id}/reopen`,
      { reason },
      idempotencyHeader(key),
    )
    .then((res) => res.data);
}
