export function documentQueryKeys(
  documentType: string,
  documentId: string,
): (readonly unknown[])[] {
  switch (documentType) {
    case "CONTRACT":
      return [["contract", documentId], ["contracts"]];
    case "ADDENDUM":
      return [["addendum", documentId]];
    case "PRICE_LIST":
      return [
        ["price-list"],
        ["price-lists"],
        ["price-list-versions"],
        ["price-compare"],
        ["price-history"],
        ["resolve"],
        ["overlap-check"],
        ["global-reference"],
      ];
    case "PAYMENT_SHEET":
      return [["billing"]];
    default:
      return [];
  }
}
