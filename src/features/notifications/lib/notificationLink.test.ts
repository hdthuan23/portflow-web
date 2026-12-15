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

it.each(["billing", "contracts", "pricing"])(
  "allows only the exact internal %s detail path",
  (route) => {
    const id = "0192f0a1-0000-7000-8000-000000000001";
    const path = `/${route}/${id}`;
    expect(notificationLink(path)).toBe(path);
    for (const invalid of [
      `https://example.com${path}`,
      `//example.com${path}`,
      `${path}/edit`,
      `${path}/`,
      `${path}?tab=detail`,
      `${path}#detail`,
      `${path}\n`,
      `/${route}/../${id}`,
      `/${route}/%2f${id}`,
      `/${route}\\${id}`,
      `/${route}/------------------------------------`,
    ]) {
      expect(notificationLink(invalid)).toBeNull();
    }
  },
);
