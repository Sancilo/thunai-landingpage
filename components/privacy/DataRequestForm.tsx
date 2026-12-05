"use client";

import { Check, Loader2, MailCheck } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { REQUEST_ROLES, REQUEST_TYPES } from "@/lib/privacy/options";
import { dataRequestSchema, flatErrors, type Errors } from "@/lib/privacy/schemas";
import { Err, ProblemNote, problemFrom, submit, type Problem } from "./FormBits";

type V = { type: string; role: string; fullName: string; mobile: string; email: string; reference: string; details: string; confirmIdentity: boolean };
const EMPTY: V = { type: "", role: "", fullName: "", mobile: "", email: "", reference: "", details: "", confirmIdentity: false };

export function DataRequestForm() {
  const [v, setV] = useState<V>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [tried, setTried] = useState(false);
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState<Problem>(null);
  const [done, setDone] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const summary = useRef<HTMLDivElement>(null);
  const mounted = useRef(0);
  useEffect(() => { mounted.current = Date.now(); }, []);
  useEffect(() => { if (attempt) summary.current?.focus(); }, [attempt]);

  const validate = (next: V) => { const r = dataRequestSchema.safeParse(next); return r.success ? {} : flatErrors(r.error); };
  const update = (patch: Partial<V>) => { const next = { ...v, ...patch }; setV(next); setProblem(null); if (tried) setErrors(validate(next)); };
  const aria = (k: string) => ({ "aria-invalid": errors[k]?.length ? true : undefined, "aria-describedby": errors[k]?.length ? `dr-err-${k}` : undefined });

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setTried(true);
    const errs = validate(v);
    setErrors(errs);
    if (Object.values(errs).some(m => m?.length)) { setAttempt(n => n + 1); return; }
    setSending(true);
    const res = await submit("/api/data-requests", { ...v, elapsedMs: Date.now() - mounted.current });
    setSending(false);
    if (!res) { setProblem("network"); return; }
    if (res.status === 201) { setDone(String(res.data.reference ?? "")); return; }
    if (res.status === 422 && res.data.fieldErrors) { setErrors(res.data.fieldErrors as Errors); setAttempt(n => n + 1); return; }
    setProblem(problemFrom(res.status, res.data));
  }

  if (done !== null) {
    return (
      <div className="ff surface pc-done" role="status">
        <MailCheck aria-hidden="true" />
        <h3>Your request has been received.</h3>
        {done && <p className="pc-ref">Reference <strong>{done}</strong> — please keep it.</p>}
        <p>Before we act, we’ll contact you on the mobile number or email you gave to confirm it’s really you. Nothing is deleted or shared until then.</p>
      </div>
    );
  }

  const count = Object.values(errors).filter(m => m?.length).length;
  return (
    <form className="ff surface" noValidate onSubmit={onSubmit} aria-labelledby="dr-title">
      <h3 className="ff__title" id="dr-title">Make a request</h3>
      <p className="ff__req"><span aria-hidden="true">*</span> Required</p>
      <div ref={summary} tabIndex={-1} className="ff__summary" role="alert">{count > 0 && <>Please check {count === 1 ? "1 answer" : `${count} answers`} below.</>}</div>

      <fieldset className="ff__set">
        <legend>What would you like us to do? <span className="ff__star" aria-hidden="true">*</span></legend>
        <div className="ff__chips">
          {REQUEST_TYPES.map(o => (
            <label key={o.value} className="ff__chip">
              <input type="radio" name="type" value={o.value} checked={v.type === o.value} onChange={() => update({ type: o.value })} {...aria("type")} />
              <span>{o.label}</span>
            </label>
          ))}
        </div>
        <Err id="dr-err-type" msg={errors.type} />
      </fieldset>

      <fieldset className="ff__set">
        <legend>Who are you? <span className="ff__star" aria-hidden="true">*</span></legend>
        <div className="ff__chips">
          {REQUEST_ROLES.map(o => (
            <label key={o.value} className="ff__chip">
              <input type="radio" name="role" value={o.value} checked={v.role === o.value} onChange={() => update({ role: o.value })} />
              <span>{o.label}</span>
            </label>
          ))}
        </div>
        <Err id="dr-err-role" msg={errors.role} />
      </fieldset>

      <div className="ff__grid">
        <div className="ff__field">
          <label htmlFor="dr-name">Your full name <span className="ff__star" aria-hidden="true">*</span></label>
          <input id="dr-name" autoComplete="name" value={v.fullName} onChange={e => update({ fullName: e.target.value })} {...aria("fullName")} />
          <Err id="dr-err-fullName" msg={errors.fullName} />
        </div>
        <div className="ff__field">
          <label htmlFor="dr-ref">Reference number <span className="ff__opt">optional</span></label>
          <input id="dr-ref" placeholder="e.g. THN-PC-7KQ2-M9XA" value={v.reference} onChange={e => update({ reference: e.target.value })} />
        </div>
        <div className="ff__field">
          <label htmlFor="dr-mobile">Mobile number you used</label>
          <input id="dr-mobile" type="tel" inputMode="tel" autoComplete="tel" value={v.mobile} onChange={e => update({ mobile: e.target.value })} {...aria("mobile")} />
          <Err id="dr-err-mobile" msg={errors.mobile} />
        </div>
        <div className="ff__field">
          <label htmlFor="dr-email">Email you used</label>
          <input id="dr-email" type="email" autoComplete="email" value={v.email} onChange={e => update({ email: e.target.value })} {...aria("email")} />
          <Err id="dr-err-email" msg={errors.email} />
        </div>
      </div>
      <p className="ff__hint">Give at least one — we use it to find your data and to confirm the request is really from you.</p>

      <div className="ff__field">
        <label htmlFor="dr-details">Anything else we should know? <span className="ff__opt">optional</span></label>
        <textarea id="dr-details" rows={4} maxLength={1000} value={v.details} onChange={e => update({ details: e.target.value })} aria-describedby="dr-details-hint" />
        <span className="ff__hint" id="dr-details-hint">Please don’t include medical or health details.</span>
        <Err id="dr-err-details" msg={errors.details} />
      </div>

      <div className="ff__consent">
        <label className="ff__check">
          <input type="checkbox" name="confirmIdentity" checked={v.confirmIdentity} onChange={e => update({ confirmIdentity: e.target.checked })} {...aria("confirmIdentity")} />
          <span className="ff__box" aria-hidden="true"><Check /></span>
          <span>This request is about my own data, or I am authorised to make it (for example as a legal guardian). <span className="ff__star" aria-hidden="true">*</span></span>
        </label>
        <Err id="dr-err-confirmIdentity" msg={errors.confirmIdentity} />
      </div>

      <ProblemNote problem={problem} what="request" />
      <button type="submit" className="btn btn--solid btn--lg btn--block" disabled={sending}>
        {sending ? <><Loader2 className="spin" aria-hidden="true" /> Sending…</> : "Send request"}
      </button>
      <p className="ff__privacy">We use these details only to handle your request. <a className="link" href="/privacy-policy">Privacy Policy</a></p>
    </form>
  );
}
