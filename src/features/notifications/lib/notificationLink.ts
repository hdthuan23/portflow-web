// Allow only the actual Workflow review route currently emitted by F09.
// Unknown/missing links remain visible as text; never follow external URLs.
export function notificationLink(link: string | null): string | null {
  if (!link || !/^\/review\/[^/?#]+\/[0-9a-f-]{36}$/i.test(link)) return null;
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
