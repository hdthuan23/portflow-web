// Allow internal Workflow review and contract detail routes.
// Unknown/missing links remain visible as text; never follow external URLs.
export function notificationLink(link: string | null): string | null {
  if (!link) return null;
  const contractDetail = /^\/contracts\/[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
  if (contractDetail.test(link) && link.length === "/contracts/".length + 36) return link;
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
