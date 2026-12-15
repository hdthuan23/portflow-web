// Allow internal Workflow review, Billing, Contract, and Pricing detail routes emitted by backend notifications.
// Unknown/missing links remain visible as text; never follow external URLs.
export function notificationLink(link: string | null): string | null {
  if (!link) return null;
  if (
    /^\/(?:billing|contracts|pricing)\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}(?![\s\S])/i.test(
      link,
    )
  ) {
    return link;
  }
  if (!/^\/review\/[^/?#]+\/[0-9a-f-]{36}$/i.test(link)) return null;
  try {
    const type = decodeURIComponent(link.split("/")[2]);
    if (
      !type ||
      type.includes("/") ||
      type.includes("\\") ||
      [...type].some((char) => char.charCodeAt(0) < 32)
    )
      return null;
    return link;
  } catch {
    return null;
  }
}
