import type { AddendumType } from "../api/addenda";
import type { ContractStatus } from "../api/contracts";

export const EXTENSION_MAX_DAYS_BEFORE_EXPIRY = 90;
export const EXTENSION_MAX_DAYS_AFTER_EXPIRY = 30;

export interface Eligibility {
  allowed: boolean;
  reason?: string;
}

export function addendumEligibility(
  type: AddendumType,
  status: ContractStatus,
  daysToEnd: number,
): Eligibility {
  if (type === "EXTENSION") {
    if (status !== "ACTIVE" && status !== "EXPIRED")
      return { allowed: false, reason: "Only previously active contracts can be extended" };
    // Use the business date, including when the lifecycle job has not updated status yet.
    return daysToEnd >= 0
      ? daysToEnd <= EXTENSION_MAX_DAYS_BEFORE_EXPIRY
        ? { allowed: true }
        : { allowed: false, reason: "Extension is only allowed when ≤ 90 days remain" }
      : -daysToEnd <= EXTENSION_MAX_DAYS_AFTER_EXPIRY
        ? { allowed: true }
        : {
            allowed: false,
            reason: "Expired more than 30 days ago – duplicate the contract instead",
          };
  }
  return (status === "APPROVED" || status === "ACTIVE") && daysToEnd >= 0
    ? { allowed: true }
    : { allowed: false, reason: "Only when the contract is approved or active" };
}
