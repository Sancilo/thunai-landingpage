import * as z from "zod";
import { LANGUAGE_OPTIONS } from "@/lib/early-access-options";
import { FREQUENCIES, REQUEST_ROLES, REQUEST_TYPES, TIME_WINDOWS, UPDATE_TYPES } from "./options";

const values = <T extends readonly { value: string }[]>(o: T) => o.map(x => x.value) as [T[number]["value"], ...T[number]["value"][]];

export const phone = z.string().trim()
  .min(1, "Please enter a mobile number")
  .transform(s => s.replace(/[\s\-().]/g, ""))
  .refine(s => /^\+?\d{8,15}$/.test(s), "Enter a valid mobile number, e.g. +91 98765 43210");

const optionalPhone = z.string().trim().optional().default("")
  .transform(s => s.replace(/[\s\-().]/g, ""))
  .refine(s => s === "" || /^\+?\d{8,15}$/.test(s), "Enter a valid mobile number");

/**
 * Parent consent. Only the parent — or someone helping a parent who is present
 * and agrees — can submit. Family-only and guardian cases are handled outside
 * this form. Optional consents are separate and default to false; sharing
 * choices are only kept when the matching consent is given.
 */
/** Let cross-field checks run alongside field errors, so every problem shows on the first submit. */
const whenObject = (p: { value: unknown }) => typeof p.value === "object" && p.value !== null;

export const parentConsentSchema = z.object({
  filledBy: z.enum(["self", "assisted"], { error: "Only the parent, or someone helping a parent who is present, can give this consent" }),
  helperName: z.string().trim().max(100).optional().default(""),
  parentName: z.string().trim().min(1, "Tell us how Thunai should address you").max(80),
  mobile: phone,
  language: z.enum(values(LANGUAGE_OPTIONS), { error: "Choose the language for your calls" }),
  frequency: z.enum(values(FREQUENCIES), { error: "Choose how often you’d like calls" }),
  timeWindows: z.array(z.enum(values(TIME_WINDOWS))).min(1, "Choose at least one time of day"),
  familyContactName: z.string().trim().max(100).optional().default(""),
  familyContactRelation: z.string().trim().max(40).optional().default(""),
  updateTypes: z.array(z.enum(values(UPDATE_TYPES))).max(UPDATE_TYPES.length).default([]),
  automatedCalls: z.literal(true, { error: "Calls can’t start without this consent" }),
  voiceProcessing: z.literal(true, { error: "Thunai can’t hold a conversation without this consent" }),
  medicineReminders: z.boolean().default(false),
  familyUpdates: z.boolean().default(false),
}).superRefine((v, ctx) => {
  // runs even when other fields have errors (see `whenObject`), so read values defensively
  const len = (x: unknown) => (typeof x === "string" ? x.length : 0);
  const types = Array.isArray(v.updateTypes) ? v.updateTypes : [];
  if (v.filledBy === "assisted" && len(v.helperName) < 2) ctx.addIssue({ code: "custom", path: ["helperName"], message: "Please tell us who is helping" });
  if (v.familyUpdates && len(v.familyContactName) < 2) ctx.addIssue({ code: "custom", path: ["familyContactName"], message: "Who should receive the updates?" });
  if (v.familyUpdates && types.filter(t => t !== "medicine-status" || v.medicineReminders).length === 0) ctx.addIssue({ code: "custom", path: ["updateTypes"], message: "Choose at least one update to share, or untick family updates" });
}, { when: whenObject }).transform(v => ({
  ...v,
  // never keep sharing choices the parent hasn't consented to
  updateTypes: v.familyUpdates ? v.updateTypes.filter(t => t !== "medicine-status" || v.medicineReminders) : [],
  familyContactName: v.familyUpdates ? v.familyContactName : "",
  familyContactRelation: v.familyUpdates ? v.familyContactRelation : "",
  helperName: v.filledBy === "assisted" ? v.helperName : "",
}));

export const dataRequestSchema = z.object({
  type: z.enum(values(REQUEST_TYPES), { error: "Choose what you’d like us to do" }),
  role: z.enum(values(REQUEST_ROLES), { error: "Tell us who you are" }),
  fullName: z.string().trim().min(2, "Please enter your name").max(100),
  mobile: optionalPhone,
  email: z.string().trim().optional().default("").pipe(z.union([z.literal(""), z.email("Please enter a valid email")])),
  reference: z.string().trim().max(40).optional().default(""),
  details: z.string().trim().max(1000, "Please keep this under 1,000 characters").optional().default(""),
  confirmIdentity: z.literal(true, { error: "Please confirm this request is about your own data, or that you’re authorised to make it" }),
}).refine(v => v.mobile || v.email, { path: ["mobile"], message: "Give the mobile number or email you used with us, so we can find and verify your data", when: whenObject });

export type ParentConsentInput = z.input<typeof parentConsentSchema>;
export type ParentConsent = z.output<typeof parentConsentSchema>;
export type DataRequestInput = z.input<typeof dataRequestSchema>;
export type DataRequest = z.output<typeof dataRequestSchema>;
export type Errors = Record<string, string[] | undefined>;
export const flatErrors = (e: z.ZodError): Errors => z.flattenError(e).fieldErrors as Errors;
