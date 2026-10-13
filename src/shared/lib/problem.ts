import axios from "axios";

export interface Problem {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  errorCode?: string;
  correlationId?: string;
  errors?: ProblemFieldError[];

  [extra: string]: unknown;
}

export interface ProblemFieldError {
  field?: string;
  code?: string;
  message?: string;
}

const MESSAGES: Record<string, string> = {
  AUTH_UNAUTHENTICATED: "Your session has expired. Please sign in again.",
  AUTH_TOKEN_EXPIRED: "Your session has expired. Please sign in again.",
  AUTH_INVALID_TOKEN: "Your session is invalid. Please sign in again.",
  AUTH_USER_INACTIVE: "This account has been disabled.",
  AUTH_USER_NOT_PROVISIONED: "This account has not been assigned to a department.",
  AUTH_FORBIDDEN: "You do not have permission to perform this action.",
  AUTH_SOD_VIOLATION: "Admin accounts cannot take part in approvals (segregation of duties).",
  AUTH_IDP_UNAVAILABLE: "The sign-in server is not responding.",
  AUTH_DELEGATION_OVERLAP:
    "This period overlaps another active delegation. Revoke it or choose different dates.",

  WF_NOT_ASSIGNEE: "You are not the assignee of this step.",
  WF_STEP_NOT_ACTIVE: "This step was just handled by someone else.",
  WF_CONFLICT: "This step was just handled by someone else.",
  WF_ALREADY_VOTED: "You have already submitted your decision for this step.",
  WF_COMMENT_REQUIRED: "Please enter a comment when rejecting or requesting changes.",
  WF_CONDITION_ERROR:
    "The approval condition configuration is invalid. Please contact an administrator.",
  WF_NO_ACTIVE_DEFINITION: "This document type does not have an approval workflow yet.",
  WF_DEFINITION_INVALID: "The workflow definition is not valid.",
  WF_DEFINITION_NOT_EDITABLE: "Only definitions in draft status can be edited.",

  CUS_TAX_CODE_DUPLICATE: "Tax code already exists.",
  CUS_TAX_CODE_INVALID: "Tax code must be 10 or 13 digits (0101234567-001).",
  CUS_NOT_FOUND: "Customer not found, or you do not have permission to view it.",
  CUS_VERSION_CONFLICT: "This customer was just updated by someone else.",

  CTR_NOT_FOUND: "Contract not found, or you do not have permission to view it.",
  CTR_NOT_EDITABLE: "A contract can only be edited while in Draft or Change requested status.",
  CTR_CUSTOMER_NOT_ACTIVE:
    "The customer is suspended – a new contract cannot be created or submitted for approval.",
  CTR_ATTACHMENT_REQUIRED: "At least one attachment or service terms are required.",
  CTR_UNKNOWN_SERVICE: "A service code is no longer in the catalog.",
  CTR_ALREADY_IN_WORKFLOW: "The contract is already in an approval workflow.",
  CTR_CANCEL_REASON_REQUIRED:
    "Cancelling an active contract requires a reason of at least 10 characters.",
  CTR_CRITICAL_FIELD_READONLY: "Critical terms can only be changed through an addendum.",
  CTR_VERSION_CONFLICT: "This contract was just updated by someone else.",
  ADD_NOT_FOUND: "Addendum not found, or you do not have permission to view it.",
  ADD_EXTENSION_WINDOW:
    "Extension is only allowed when the contract has ≤ 90 days left or expires within 30 days.",
  ADD_EXTENSION_PENDING: "The contract already has a pending extension addendum.",
  ADD_EFFECTIVE_OUT_OF_CONTRACT:
    "The addendum effective date falls outside the contract's validity period.",

  PRC_NOT_FOUND: "Price list not found, or you do not have permission to view it.",
  PRC_OVERLAP:
    "The effective period overlaps another price list. Create a new version from the current price list.",
  PRC_RETROACTIVE_BILLED:
    "A payment statement has already been issued for this period – prices cannot be changed retroactively.",
  PRC_VERSION_CONFLICT: "A newer version is already being drafted or awaiting approval.",
  PRC_VERSION_NOT_LATEST: "A new version can only be created from the latest approved version.",
  PRC_USED_IN_BILLING:
    "This price list has been used to issue a payment statement – it cannot be edited.",
  SYS_CONCURRENT_MODIFICATION: "The data was just updated by someone else. Please reload.",
  SYS_VALIDATION: "The data is not valid.",
  SYS_FORBIDDEN: "You do not have permission to perform this action.",
};

export const CONFLICT_CODES = new Set([
  "WF_CONFLICT",
  "WF_STEP_NOT_ACTIVE",
  "CTR_VERSION_CONFLICT",
  "CUS_VERSION_CONFLICT",
  "SYS_CONCURRENT_MODIFICATION",
]);

export function isConflict(error: unknown): boolean {
  const code = errorCodeOf(error);
  return code !== undefined && CONFLICT_CODES.has(code);
}

export function fieldErrorsOf(error: unknown): ProblemFieldError[] {
  return problemOf(error)?.errors ?? [];
}

export function problemOf(error: unknown): Problem | undefined {
  if (!axios.isAxiosError(error)) return undefined;
  const data: unknown = error.response?.data;
  return data && typeof data === "object" ? (data as Problem) : undefined;
}

export function errorCodeOf(error: unknown): string | undefined {
  return problemOf(error)?.errorCode;
}

export function statusOf(error: unknown): number | undefined {
  return axios.isAxiosError(error) ? error.response?.status : undefined;
}

export function errorMessage(error: unknown): string {
  const problem = problemOf(error);
  const text =
    (problem?.errorCode && MESSAGES[problem.errorCode]) ||
    problem?.detail ||
    (axios.isAxiosError(error) && !error.response
      ? "Could not connect to the PortFlow server."
      : "An error occurred.");
  return problem?.correlationId ? `${text} (Reference code: ${problem.correlationId})` : text;
}
