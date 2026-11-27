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

it("allows only an exact internal contract detail URL", () => {
  const id = "0192f0a1-0000-7000-8000-000000000001";
  const path = `/contracts/${id}`;
  expect(notificationLink(path)).toBe(path);
  for (const invalid of [
    `https://example.com${path}`,
    `//example.com${path}`,
    `${path}/edit`,
    `${path}/`,
    `${path}?tab=addenda`,
    `${path}#detail`,
    `${path}\n`,
    `/contracts/../${id}`,
    `/contracts/%2f${id}`,
    `/contracts\\${id}`,
    "/contracts/------------------------------------",
    "/contracts/123",
  ])
    expect(notificationLink(invalid)).toBeNull();
});
