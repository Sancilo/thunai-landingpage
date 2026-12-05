import * as z from "zod";
import { BUDGET_OPTIONS, FEATURE_OPTIONS, LANGUAGE_OPTIONS } from "./early-access-options";

export { BUDGET_OPTIONS, FEATURE_OPTIONS, LANGUAGE_OPTIONS };

/** Shared by the browser form (loaded on demand) and the API route, so both validate identically. */

const LANG_VALUES = LANGUAGE_OPTIONS.map(o => o.value) as [string, ...string[]];
const FEATURE_VALUES = FEATURE_OPTIONS.map(o => o.value) as [string, ...string[]];
const BUDGET_VALUES = BUDGET_OPTIONS.map(o => o.value) as [string, ...string[]];

const optionalEnum = (values: [string, ...string[]]) =>
  z.union([z.literal(""), z.enum(values)], { error: "Please choose one of the listed options" }).optional().transform(v => v || null);

export const earlyAccessSchema = z.object({
  fullName: z.string().trim()
    .min(2, "Please enter your full name")
    .max(100, "That name is a little long — please shorten it"),
  mobile: z.string().trim()
    .min(1, "Please enter your mobile number")
    .transform(s => s.replace(/[\s\-().]/g, ""))
    .refine(s => /^\+?\d{8,15}$/.test(s), "Enter a valid mobile number, e.g. +91 98765 43210"),
  parentCity: z.string().trim()
    .min(2, "Please tell us which city your parent lives in")
    .max(80, "Please shorten the city name"),
  email: z.string().trim().optional().default("")
    .pipe(z.union([z.literal(""), z.email("Please enter a valid email address")]))
    .transform(v => v || null),
  preferredLanguage: optionalEnum(LANG_VALUES),
  features: z.array(z.enum(FEATURE_VALUES, { error: "Please choose from the listed features" })).max(FEATURE_VALUES.length).default([]),
  monthlyBudget: optionalEnum(BUDGET_VALUES),
  // three separate choices — nothing is bundled, every box starts unticked
  privacyAck: z.literal(true, { error: "Please confirm you are 18+ and have read the Privacy Policy" }),
  contactConsent: z.literal(true, { error: "We need this to contact you about early access" }),
  marketingConsent: z.boolean().optional().default(false),
});

export type EarlyAccessInput = z.input<typeof earlyAccessSchema>;
export type EarlyAccess = z.output<typeof earlyAccessSchema>;
export type FieldErrors = Partial<Record<keyof EarlyAccessInput, string[]>>;

export function fieldErrors(error: z.ZodError): FieldErrors {
  return z.flattenError(error).fieldErrors as FieldErrors;
}
