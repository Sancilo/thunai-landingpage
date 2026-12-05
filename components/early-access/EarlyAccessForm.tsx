"use client";

import { AnimatePresence, m } from "motion/react";
import { AlertCircle, Check, Clock, CloudOff, Info, Loader2, LockKeyhole, WifiOff } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { track } from "@/lib/analytics";
import type { EarlyAccessInput, FieldErrors } from "@/lib/early-access";
import { BUDGET_OPTIONS, FEATURE_OPTIONS, LANGUAGE_OPTIONS } from "@/lib/early-access-options";
import { EARLY_ACCESS_CONSENT } from "@/lib/legal/consent-texts";

/* The validation schema (and its library) loads on demand — prefetched the
   moment someone starts the form, so it never weighs on the first page load. */
let schemaModule: Promise<typeof import("@/lib/early-access")> | null = null;
const loadSchema = () => (schemaModule ??= import("@/lib/early-access"));

type Values = Required<Pick<EarlyAccessInput, "fullName" | "mobile" | "parentCity" | "email" | "preferredLanguage" | "monthlyBudget">> & {
  features: string[];
  privacyAck: boolean;
  contactConsent: boolean;
  marketingConsent: boolean;
};
const EMPTY: Values = { fullName: "", mobile: "", parentCity: "", email: "", preferredLanguage: "", features: [], monthlyBudget: "", privacyAck: false, contactConsent: false, marketingConsent: false };
const ORDER: (keyof Values)[] = ["fullName", "mobile", "parentCity", "email", "preferredLanguage", "features", "monthlyBudget", "privacyAck", "contactConsent"];

type Problem = "not_configured" | "server" | "network" | "rate_limited" | null;

function Err({ id, msg }: { id: string; msg?: string[] }) {
  if (!msg?.length) return null;
  return <p className="ff__err" id={id}><AlertCircle aria-hidden="true" />{msg[0]}</p>;
}

export function EarlyAccessForm({ storageReady }: { storageReady: boolean }) {
  const [v, setV] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [tried, setTried] = useState(false);
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState<Problem>(null);
  const [done, setDone] = useState<{ name: string; city: string } | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const honey = useRef<HTMLInputElement>(null);
  const started = useRef(false);
  // after a failed attempt, move focus to the error summary once React has rendered it
  const [attempt, setAttempt] = useState(0);
  useEffect(() => { if (attempt) summaryRef.current?.focus(); }, [attempt]);
  const mountedAt = useRef(0);
  useEffect(() => { mountedAt.current = Date.now(); }, []);

  const validate = async (next: Values): Promise<FieldErrors> => {
    const { earlyAccessSchema, fieldErrors } = await loadSchema();
    const r = earlyAccessSchema.safeParse(next);
    return r.success ? {} : fieldErrors(r.error);
  };
  const update = (patch: Partial<Values>) => {
    const next = { ...v, ...patch };
    setV(next);
    setProblem(null);
    if (tried) void validate(next).then(setErrors); // live re-check once they've tried to submit
  };
  const text = (k: "fullName" | "mobile" | "parentCity" | "email") => (e: ChangeEvent<HTMLInputElement>) => update({ [k]: e.target.value });
  const toggleFeature = (f: string) => update({ features: v.features.includes(f) ? v.features.filter(x => x !== f) : [...v.features, f] });

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setTried(true);
    const errs = await validate(v);
    setErrors(errs);
    const first = ORDER.find(k => errs[k as keyof FieldErrors]?.length);
    if (first) {
      setAttempt(n => n + 1);
      return;
    }

    setSending(true);
    setProblem(null);
    try {
      const res = await fetch("/api/early-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...v, company: honey.current?.value ?? "", elapsedMs: Date.now() - mountedAt.current }),
      });
      if (res.status === 201) {
        track("Registration Success");
        setDone({ name: v.fullName.trim().split(/\s+/)[0], city: v.parentCity.trim() });
        setV(EMPTY);
        setTried(false);
        setErrors({});
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (res.status === 422 && data.fieldErrors) { setErrors(data.fieldErrors); setAttempt(n => n + 1); return; }
      const reason = res.status === 503 && data.error === "not_configured" ? "not_configured" : res.status === 429 ? "rate_limited" : "server";
      track("Registration Not Saved", { reason });
      setProblem(reason === "not_configured" ? "not_configured" : reason === "rate_limited" ? "rate_limited" : "server");
    } catch {
      track("Registration Not Saved", { reason: "network" });
      setProblem("network");
    } finally {
      setSending(false);
    }
  }

  const count = Object.values(errors).filter(m => m?.length).length;
  const aria = (k: keyof FieldErrors, extra?: string) => ({
    "aria-invalid": errors[k]?.length ? true : undefined,
    "aria-describedby": [errors[k]?.length ? `err-${k}` : null, extra].filter(Boolean).join(" ") || undefined,
  });

  return (
    <div className="ff surface">
      <AnimatePresence mode="wait" initial={false}>
        {done ? (
          <m.div
            key="done"
            className="ff__done"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 0.8, 0.24, 1] }}
            role="status"
          >
            <span className="ff__tick" aria-hidden="true">
              <svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24" /><path d="M15 27l7 7 15-16" /></svg>
            </span>
            <h3>You’re on the early access list, {done.name}.</h3>
            <p>
              Thank you. We’ll contact you when early access opens for families with parents in <strong>{done.city}</strong>.
              Before Thunai ever calls your parent, we’ll call <em>you</em> — so you can hear it first.
            </p>
            <button type="button" className="btn btn--ghost" onClick={() => setDone(null)}>Register another family</button>
          </m.div>
        ) : (
          <m.form
            key="form"
            ref={formRef}
            noValidate
            onSubmit={onSubmit}
            onFocus={() => {
              void loadSchema();
              if (!started.current) { started.current = true; track("Form Start"); }
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35 }}
            aria-labelledby="ff-title"
          >
            <h3 className="ff__title" id="ff-title">Join early access</h3>
            <p className="ff__req"><span aria-hidden="true">*</span> Required</p>

            {!storageReady && (
              <p className="ff__banner">
                <Info aria-hidden="true" />
                <span><strong>Preview build:</strong> sign-ups aren’t connected to a database yet, so submissions won’t be saved.</span>
              </p>
            )}

            <div ref={summaryRef} tabIndex={-1} className="ff__summary" role="alert">
              {count > 0 && <><AlertCircle aria-hidden="true" /> Please check {count === 1 ? "1 field" : `${count} fields`} below.</>}
            </div>

            <div className="ff__grid">
              <div className="ff__field">
                <label htmlFor="ea-name">Full name <span className="ff__star" aria-hidden="true">*</span></label>
                <input id="ea-name" name="fullName" autoComplete="name" required value={v.fullName} onChange={text("fullName")} {...aria("fullName")} />
                <Err id="err-fullName" msg={errors.fullName} />
              </div>
              <div className="ff__field">
                <label htmlFor="ea-mobile">Mobile number <span className="ff__star" aria-hidden="true">*</span></label>
                <input id="ea-mobile" name="mobile" type="tel" inputMode="tel" autoComplete="tel" placeholder="+91 98765 43210" required value={v.mobile} onChange={text("mobile")} {...aria("mobile", "hint-mobile")} />
                <span className="ff__hint" id="hint-mobile">Yours — we’ll call you before anyone else.</span>
                <Err id="err-mobile" msg={errors.mobile} />
              </div>
              <div className="ff__field">
                <label htmlFor="ea-city">Parent’s city <span className="ff__star" aria-hidden="true">*</span></label>
                <input id="ea-city" name="parentCity" autoComplete="address-level2" placeholder="e.g. Coimbatore" required value={v.parentCity} onChange={text("parentCity")} {...aria("parentCity")} />
                <Err id="err-parentCity" msg={errors.parentCity} />
              </div>
              <div className="ff__field">
                <label htmlFor="ea-email">Email <span className="ff__opt">optional</span></label>
                <input id="ea-email" name="email" type="email" autoComplete="email" value={v.email} onChange={text("email")} {...aria("email")} />
                <Err id="err-email" msg={errors.email} />
              </div>
            </div>

            <fieldset className="ff__set">
              <legend>Their preferred language <span className="ff__opt">optional</span></legend>
              <div className="ff__chips">
                {LANGUAGE_OPTIONS.map(o => (
                  <label key={o.value} className="ff__chip" lang={o.value} title={o.english}>
                    <input type="radio" name="preferredLanguage" value={o.value} checked={v.preferredLanguage === o.value} onChange={() => update({ preferredLanguage: o.value })} />
                    <span>{o.native}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="ff__set">
              <legend>Features you’re interested in <span className="ff__opt">optional</span></legend>
              <div className="ff__chips">
                {FEATURE_OPTIONS.map(o => (
                  <label key={o.value} className="ff__chip ff__chip--check">
                    <input type="checkbox" name="features" value={o.value} checked={v.features.includes(o.value)} onChange={() => toggleFeature(o.value)} />
                    <span><Check aria-hidden="true" />{o.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="ff__set">
              <legend>Expected monthly budget <span className="ff__opt">optional</span></legend>
              <div className="ff__chips">
                {BUDGET_OPTIONS.map(o => (
                  <label key={o.value} className="ff__chip">
                    <input type="radio" name="monthlyBudget" value={o.value} checked={v.monthlyBudget === o.value} onChange={() => update({ monthlyBudget: o.value })} />
                    <span>{o.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            {/* honeypot — hidden from people, irresistible to bots */}
            <div className="hp" aria-hidden="true">
              <label htmlFor="ea-company">Company</label>
              <input id="ea-company" ref={honey} name="company" tabIndex={-1} autoComplete="off" />
            </div>

            <div className="ff__notice">
              <p className="ff__notice-h">Why we ask, and your choices</p>
              <p>
                We use your name and mobile number to contact you about early access, and your parent’s city (plus any
                optional details) to decide where and in which languages to launch. We don’t ask for your parent’s details
                here — parents give their own <a className="link" href="/parent-consent" target="_blank" rel="noopener">consent</a> later.
              </p>
            </div>

            <div className="ff__consent">
              <label className="ff__check">
                <input type="checkbox" name="privacyAck" checked={v.privacyAck} onChange={e => update({ privacyAck: e.target.checked })} {...aria("privacyAck")} />
                <span className="ff__box" aria-hidden="true"><Check /></span>
                <span>{EARLY_ACCESS_CONSENT.privacyAck.split("the Privacy Policy")[0]}<a className="link" href="/privacy-policy" target="_blank" rel="noopener">the Privacy Policy</a>{EARLY_ACCESS_CONSENT.privacyAck.split("the Privacy Policy")[1]} <span className="ff__star" aria-hidden="true">*</span></span>
              </label>
              <Err id="err-privacyAck" msg={errors.privacyAck} />

              <label className="ff__check">
                <input type="checkbox" name="contactConsent" checked={v.contactConsent} onChange={e => update({ contactConsent: e.target.checked })} {...aria("contactConsent")} />
                <span className="ff__box" aria-hidden="true"><Check /></span>
                <span>{EARLY_ACCESS_CONSENT.contactConsent} <span className="ff__star" aria-hidden="true">*</span></span>
              </label>
              <Err id="err-contactConsent" msg={errors.contactConsent} />

              <label className="ff__check ff__check--optional">
                <input type="checkbox" name="marketingConsent" checked={v.marketingConsent} onChange={e => update({ marketingConsent: e.target.checked })} />
                <span className="ff__box" aria-hidden="true"><Check /></span>
                <span>{EARLY_ACCESS_CONSENT.marketingConsent}</span>
              </label>

              <p className="ff__withdraw">
                You can withdraw any consent at any time on our <a className="link" href="/data-deletion" target="_blank" rel="noopener">Data Requests</a> page.
                Withdrawing doesn’t affect anything done before.
              </p>
            </div>

            <AnimatePresence>
              {problem && (
                <m.div
                  className={`ff__problem ff__problem--${problem}`}
                  role="alert"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <div className="ff__problem-in">
                    {problem === "not_configured" && <><CloudOff aria-hidden="true" /><span><strong>Your details were not saved.</strong> Early access sign-ups aren’t connected to our database yet. Nothing has been stored — please try again once registrations open.</span></>}
                    {problem === "server" && <><AlertCircle aria-hidden="true" /><span><strong>Something went wrong on our side, and your details were not saved.</strong> Please try again in a moment.</span></>}
                    {problem === "rate_limited" && <><Clock aria-hidden="true" /><span><strong>Too many attempts from your connection.</strong> Please wait a few minutes and try again — your details are still here.</span></>}
                    {problem === "network" && <><WifiOff aria-hidden="true" /><span><strong>We couldn’t reach the server.</strong> Check your connection and try again — your details are still here.</span></>}
                  </div>
                </m.div>
              )}
            </AnimatePresence>

            <button type="submit" className="btn btn--solid btn--lg btn--block" disabled={sending}>
              {sending ? <><Loader2 className="spin" aria-hidden="true" /> Sending…</> : "Join Early Access"}
            </button>

            <p className="ff__privacy">
              <LockKeyhole aria-hidden="true" />
              <span>
                We use these details only for the purposes above, never sell them, and you can ask us to delete them at
                any time. Please don’t include medical details. <a className="link" href="/privacy-policy" target="_blank" rel="noopener">Privacy Policy</a> · <a className="link" href="/terms-and-conditions" target="_blank" rel="noopener">Terms</a>
              </span>
            </p>
          </m.form>
        )}
      </AnimatePresence>
    </div>
  );
}
