import { http } from "@/shared/lib/http";

export type AuditKind = "BUSINESS" | "TECHNICAL" | "SECURITY";

export interface AuditEntry {
  id: number;
  occurredAt: string;
  kind: AuditKind;
  actorId?: string;
  actorNameSnapshot: string;
  onBehalfOf?: string;
  entityType: string;
  entityId: string;
  rootType: string;
  rootId: string;
  action: string;
  fromStatus?: string;
  toStatus?: string;
  note?: string;
  correlationId?: string;
  before?: unknown;
  after?: unknown;
  payload?: unknown;
  prevHash: string;
  hash: string;
}

export interface VerifyResult {
  valid: boolean;
  checkedCount: number;
  firstBrokenId?: number;
  expectedHash?: string;
  actualHash?: string;
}

export interface AuditSearchParams {
  entityType?: string;
  entityId?: string;
  action?: string;
}

export function fetchTimeline(rootType: string, rootId: string): Promise<AuditEntry[]> {
  return http
    .get<AuditEntry[]>("/v1/audit/timeline", { params: { rootType, rootId } })
    .then((res) => res.data);
}

export function searchAudit(params: AuditSearchParams): Promise<AuditEntry[]> {
  return http.get<AuditEntry[]>("/v1/audit", { params }).then((res) => res.data);
}

export function fetchAuditEntry(id: number): Promise<AuditEntry> {
  return http.get<AuditEntry>(`/v1/audit/${id}`).then((res) => res.data);
}

export function verifyAuditChain(from: string, to: string): Promise<VerifyResult> {
  return http
    .post<VerifyResult>("/v1/audit/verify-chain", { from, to })
    .then((res) => res.data);
}
