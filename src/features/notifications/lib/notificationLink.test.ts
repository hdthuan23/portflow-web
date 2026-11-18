import { notificationLink } from "./notificationLink";
it("accepts verified review route and rejects unsafe/missing links", () => {
  const path = "/review/CONTRACT/0192f0a1-0000-7000-8000-000000000001";
  expect(notificationLink(path)).toBe(path);
  for (const link of [
    null,
    "https://example.com",
    "//example.com",
    "/unknown",
    "javascript:alert(1)",
    path.replace("CONTRACT", "%ZZ"),
  ])
    expect(notificationLink(link)).toBeNull();
});
