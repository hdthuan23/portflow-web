import { z } from "zod";

export const TAX_CODE_PATTERN = /^\d{10}(-\d{3})?$/;
export const PHONE_PATTERN = /^\+?[0-9][0-9 ()-]{5,29}[0-9]$/;
export function isValidPhone(value: string): boolean {
  const digits = value.replace(/[^0-9]/g, "").length;
  return PHONE_PATTERN.test(value) && digits >= 7 && digits <= 15;
}
export const MIN_SUSPEND_REASON = 10;

export function normalizeTaxCode(raw: string | null | undefined): string {
  return (raw ?? "").replace(/[\s.]/g, "").toUpperCase();
}

export function isValidTaxCode(raw: string | null | undefined): boolean {
  return TAX_CODE_PATTERN.test(normalizeTaxCode(raw));
}

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Maximum ${max} characters`)
    .optional()
    .nullable()
    .transform((value) => (value ? value : null));

export const contactSchema = z.object({
  name: z
    .string({ error: "Enter a contact name" })
    .trim()
    .min(1, "Enter a contact name")
    .max(200, "Maximum 200 characters"),
  email: z
    .string()
    .trim()
    .optional()
    .nullable()
    .refine((value) => !value || z.email().safeParse(value).success, "Invalid email")
    .transform((value) => (value ? value : null)),
  phone: z
    .string()
    .trim()
    .optional()
    .nullable()
    .refine((value) => !value || isValidPhone(value), "Phone number must contain 7–15 digits")
    .transform((value) => (value ? value : null)),
  role: optionalText(200),
  primary: z.boolean().default(false),
});

export const customerSchema = z
  .object({
    name: z
      .string({ error: "Enter a customer name" })
      .trim()
      .min(1, "Enter a customer name")
      .max(500, "Maximum 500 characters"),
    taxCode: z.string().optional(),
    address: optionalText(2000),
    representative: z
      .object({ fullName: optionalText(200), position: optionalText(200) })
      .optional()
      .nullable(),
    contacts: z.array(contactSchema).max(100).default([]),
  })
  .refine((value) => value.contacts.length === 0 || value.contacts.some((c) => c.primary), {
    message: "Select at least one primary contact",
    path: ["contacts"],
  });

export type CustomerFormValues = z.input<typeof customerSchema>;
export type CustomerFormOutput = z.output<typeof customerSchema>;
