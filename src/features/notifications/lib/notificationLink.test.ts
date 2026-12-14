import { notificationLink } from "./notificationLink";
it("accepts verified review and billing routes and rejects unsafe/missing links", () => {
  const reviewPath = "/review/CONTRACT/0192f0a1-0000-7000-8000-000000000001";
  const billingPath = "/billing/0192f0a1-0000-7000-8000-000000000002";
  expect(notificationLink(reviewPath)).toBe(reviewPath);
  expect(notificationLink(billingPath)).toBe(billingPath);
  for (const link of [
    null,
    "https://example.com",
    "//example.com",
    "/unknown",
    "/billing/not-a-uuid",
    "/billing/0192f0a1-0000-7000-8000-000000000002/extra",
    "javascript:alert(1)",
    reviewPath.replace("CONTRACT", "%ZZ"),
  ])
    expect(notificationLink(link)).toBeNull();
});
