/** Options for the parent-consent and data-request forms (no validation library — loads instantly). */
export const FILLED_BY = [
  { value: "self", label: "I am the parent who will receive the calls" },
  { value: "assisted", label: "I’m helping my parent, who is here with me and agrees" },
  { value: "family", label: "I’m a family member setting this up" },
  { value: "guardian", label: "I’m my parent’s legally appointed guardian" },
] as const;

export const FREQUENCIES = [
  { value: "daily", label: "Once a day" },
  { value: "twice-daily", label: "Twice a day" },
  { value: "alternate-days", label: "Every other day" },
  { value: "weekly", label: "Once a week" },
] as const;

export const TIME_WINDOWS = [
  { value: "morning", label: "Morning (8–11 am)" },
  { value: "afternoon", label: "Afternoon (12–3 pm)" },
  { value: "evening", label: "Evening (5–8 pm)" },
] as const;

export const UPDATE_TYPES = [
  { value: "wellbeing", label: "How I’m feeling (a short summary)" },
  { value: "medicine-status", label: "Whether I took my medicines", needs: "medicineReminders" },
  { value: "meals", label: "Whether I had my meals" },
  { value: "requests", label: "Things I ask Thunai to tell my family" },
] as const;

export const REQUEST_TYPES = [
  { value: "delete", label: "Delete my data" },
  { value: "withdraw", label: "Withdraw my consent" },
  { value: "access", label: "Get a copy / summary of my data" },
  { value: "correct", label: "Correct my data" },
  { value: "nominate", label: "Nominate someone to act for me" },
  { value: "grievance", label: "Raise a grievance" },
] as const;

export const REQUEST_ROLES = [
  { value: "family", label: "Family member who joined early access" },
  { value: "parent", label: "Parent" },
  { value: "guardian", label: "Legal guardian" },
  { value: "other", label: "Someone else" },
] as const;
