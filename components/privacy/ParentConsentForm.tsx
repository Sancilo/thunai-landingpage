"use client";

import { Check, Copy, Loader2, ShieldCheck } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { LANGUAGE_OPTIONS } from "@/lib/early-access-options";
import { PARENT_CONSENT } from "@/lib/legal/consent-texts";
import { FILLED_BY, FREQUENCIES, TIME_WINDOWS, UPDATE_TYPES } from "@/lib/privacy/options";
import { flatErrors, parentConsentSchema, type Errors } from "@/lib/privacy/schemas";
import { Err, ProblemNote, problemFrom, submit, type Problem } from "./FormBits";

type FilledBy = (typeof FILLED_BY)[number]["value"];
type V = {
  helperName: string; parentName: string; mobile: string; language: string; frequency: string;
  timeWindows: string[]; familyContactName: string; familyContactRelation: string; updateTypes: string[];
  automatedCalls: boolean; voiceProcessing: boolean; medicineReminders: boolean; familyUpdates: boolean;
};
const EMPTY: V = {
  helperName: "", parentName: "", mobile: "", language: "", frequency: "", timeWindows: [], familyContactName: "",
  familyContactRelation: "", updateTypes: [], automatedCalls: false, voiceProcessing: false, medicineReminders: false, familyUpdates: false,
};

export function ParentConsentForm({ supportEmail }: { supportEmail: string | null }) {
  const [who, setWho] = useState<FilledBy | null>(null);
  const [v, setV] = useState<V>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [tried, setTried] = useState(false);
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState<Problem>(null);
  const [done, setDone] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const summary = useRef<HTMLDivElement>(null);
  const mounted = useRef(0);
  useEffect(() => { mounted.current = Date.now(); }, []);
  useEffect(() => { if (attempt) summary.current?.focus(); }, [attempt]);

  const payload = (next: V) => ({ ...next, filledBy: who });
  const validate = (next: V) => { const r = parentConsentSchema.safeParse(payload(next)); return r.success ? {} : flatErrors(r.error); };
  const update = (patch: Partial<V>) => { const next = { ...v, ...patch }; setV(next); setProblem(null); if (tried) setErrors(validate(next)); };
  const toggle = (k: "timeWindows" | "updateTypes", val: string) => update({ [k]: v[k].includes(val) ? v[k].filter(x => x !== val) : [...v[k], val] } as Partial<V>);
  const aria = (k: string) => ({ "aria-invalid": errors[k]?.length ? true : undefined, "aria-describedby": errors[k]?.length ? `pc-err-${k}` : undefined });

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setTried(true);
    const errs = validate(v);
    setErrors(errs);
    if (Object.values(errs).some(m => m?.length)) { setAttempt(n => n + 1); return; }
    setSending(true);
    const res = await submit("/api/parent-consent", { ...payload(v), elapsedMs: Date.now() - mounted.current });
    setSending(false);
    if (!res) { setProblem("network"); return; }
    if (res.status === 201) { setDone(String(res.data.reference ?? "")); return; }
    if (res.status === 422 && res.data.fieldErrors) { setErrors(res.data.fieldErrors as Errors); setAttempt(n => n + 1); return; }
    setProblem(problemFrom(res.status, res.data));
  }

  if (done !== null) {
    return (
      <div className="ff surface pc-done" role="status">
        <ShieldCheck aria-hidden="true" />
        <h3>Thank you — your consent is recorded.</h3>
        {done && <p className="pc-ref">Reference <strong>{done}</strong></p>}
        <p><strong>Nothing starts yet.</strong> Thunai is in early access. Before any call, Thunai will confirm with you on the number you gave, in your language. You can change your mind at any time.</p>
        <p><a className="link" href="/data-deletion">Change or withdraw your consent</a></p>
      </div>
    );
  }

  const count = Object.values(errors).filter(m => m?.length).length;
  const canShareMedicine = v.medicineReminders;

  return (
    <form className="ff surface pc" noValidate onSubmit={onSubmit} aria-labelledby="pc-title">
      <h3 className="ff__title" id="pc-title">Parent consent form</h3>
      <p className="ff__req">Every box starts unticked. <span aria-hidden="true">*</span> Required.</p>

      <fieldset className="ff__set">
        <legend>Who is filling in this form? <span className="ff__star" aria-hidden="true">*</span></legend>
        <div className="pc-who">
          {FILLED_BY.map(o => (
            <label key={o.value} className={`pc-who__opt ${who === o.value ? "is-on" : ""}`}>
              <input type="radio" name="filledBy" value={o.value} checked={who === o.value} onChange={() => { setWho(o.value); setErrors({}); setTried(false); setProblem(null); }} />
              <span>{o.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {who === "family" && (
        <div className="pc-stop" role="status">
          <p><strong>Thunai needs your parent’s own agreement.</strong> A family member can’t give consent on a parent’s behalf. Please share this page with your parent, or fill it in together while they’re with you (choose “I’m helping my parent”).</p>
          <button type="button" className="btn btn--ghost" onClick={async () => { await navigator.clipboard?.writeText(location.href).catch(() => {}); setCopied(true); }}>
            {copied ? <><Check aria-hidden="true" /> Link copied</> : <><Copy aria-hidden="true" /> Copy link to share</>}
          </button>
        </div>
      )}

      {who === "guardian" && (
        <div className="pc-stop" role="status">
          <p><strong>Guardian consent needs your appointment to be verified first</strong>, so it can’t be given through this form. Please contact us{supportEmail ? <> at <a className="link" href={`mailto:${supportEmail}`}>{supportEmail}</a></> : " (contact details will be published before registrations open)"} and we’ll explain what’s needed.</p>
        </div>
      )}

      {(who === "self" || who === "assisted") && (
        <>
          <div ref={summary} tabIndex={-1} className="ff__summary" role="alert">
            {count > 0 && <>Please check {count === 1 ? "1 answer" : `${count} answers`} below.</>}
          </div>

          {who === "assisted" && (
            <div className="ff__field">
              <label htmlFor="pc-helper">Your name (the person helping) <span className="ff__star" aria-hidden="true">*</span></label>
              <input id="pc-helper" value={v.helperName} onChange={e => update({ helperName: e.target.value })} {...aria("helperName")} />
              <span className="ff__hint">Please read each part to your parent and tick only what they agree to.</span>
              <Err id="pc-err-helperName" msg={errors.helperName} />
            </div>
          )}

          <div className="ff__grid">
            <div className="ff__field">
              <label htmlFor="pc-name">How should Thunai address you? <span className="ff__star" aria-hidden="true">*</span></label>
              <input id="pc-name" placeholder="e.g. Amma, Kamala" value={v.parentName} onChange={e => update({ parentName: e.target.value })} {...aria("parentName")} />
              <Err id="pc-err-parentName" msg={errors.parentName} />
            </div>
            <div className="ff__field">
              <label htmlFor="pc-mobile">Phone number Thunai should call <span className="ff__star" aria-hidden="true">*</span></label>
              <input id="pc-mobile" type="tel" inputMode="tel" autoComplete="tel" placeholder="+91 98765 43210" value={v.mobile} onChange={e => update({ mobile: e.target.value })} {...aria("mobile")} />
              <Err id="pc-err-mobile" msg={errors.mobile} />
            </div>
          </div>

          <fieldset className="ff__set">
            <legend>Language for your calls <span className="ff__star" aria-hidden="true">*</span></legend>
            <div className="ff__chips">
              {LANGUAGE_OPTIONS.map(o => (
                <label key={o.value} className="ff__chip" lang={o.value} title={o.english}>
                  <input type="radio" name="language" value={o.value} checked={v.language === o.value} onChange={() => update({ language: o.value })} />
                  <span>{o.native}</span>
                </label>
              ))}
            </div>
            <Err id="pc-err-language" msg={errors.language} />
          </fieldset>

          <fieldset className="ff__set">
            <legend>How often? <span className="ff__star" aria-hidden="true">*</span></legend>
            <div className="ff__chips">
              {FREQUENCIES.map(o => (
                <label key={o.value} className="ff__chip">
                  <input type="radio" name="frequency" value={o.value} checked={v.frequency === o.value} onChange={() => update({ frequency: o.value })} />
                  <span>{o.label}</span>
                </label>
              ))}
            </div>
            <Err id="pc-err-frequency" msg={errors.frequency} />
          </fieldset>

          <fieldset className="ff__set">
            <legend>Which times suit you? <span className="ff__star" aria-hidden="true">*</span></legend>
            <div className="ff__chips">
              {TIME_WINDOWS.map(o => (
                <label key={o.value} className="ff__chip ff__chip--check">
                  <input type="checkbox" name="timeWindows" value={o.value} checked={v.timeWindows.includes(o.value)} onChange={() => toggle("timeWindows", o.value)} />
                  <span><Check aria-hidden="true" />{o.label}</span>
                </label>
              ))}
            </div>
            <Err id="pc-err-timeWindows" msg={errors.timeWindows} />
          </fieldset>

          <div className="pc-consents">
            <p className="ff__notice-h">Your consent — each is separate</p>

            {([["automatedCalls", true], ["voiceProcessing", true], ["medicineReminders", false], ["familyUpdates", false]] as const).map(([k, required]) => (
              <div key={k} className="pc-consent">
                <label className={`ff__check ${required ? "" : "ff__check--optional"}`}>
                  <input type="checkbox" name={k} checked={v[k]} onChange={e => update({ [k]: e.target.checked, ...(k === "familyUpdates" && !e.target.checked ? { updateTypes: [] } : {}) } as Partial<V>)} {...aria(k)} />
                  <span className="ff__box" aria-hidden="true"><Check /></span>
                  <span>{PARENT_CONSENT[k]} {required ? <span className="ff__star" aria-hidden="true">*</span> : <em className="ff__opt">optional</em>}</span>
                </label>
                <Err id={`pc-err-${k}`} msg={errors[k]} />
              </div>
            ))}

            {v.familyUpdates && (
              <div className="pc-share">
                <div className="ff__grid">
                  <div className="ff__field">
                    <label htmlFor="pc-fam">Family member who may receive updates <span className="ff__star" aria-hidden="true">*</span></label>
                    <input id="pc-fam" placeholder="e.g. Priya" value={v.familyContactName} onChange={e => update({ familyContactName: e.target.value })} {...aria("familyContactName")} />
                    <Err id="pc-err-familyContactName" msg={errors.familyContactName} />
                  </div>
                  <div className="ff__field">
                    <label htmlFor="pc-rel">Relationship <span className="ff__opt">optional</span></label>
                    <input id="pc-rel" placeholder="e.g. daughter" value={v.familyContactRelation} onChange={e => update({ familyContactRelation: e.target.value })} />
                  </div>
                </div>
                <fieldset className="ff__set">
                  <legend>What may they see? <span className="ff__star" aria-hidden="true">*</span></legend>
                  <div className="pc-types">
                    {UPDATE_TYPES.map(o => {
                      const blocked = "needs" in o && !canShareMedicine;
                      return (
                        <label key={o.value} className={`ff__check ff__check--optional ${blocked ? "is-disabled" : ""}`}>
                          <input type="checkbox" disabled={blocked} checked={v.updateTypes.includes(o.value) && !blocked} onChange={() => toggle("updateTypes", o.value)} />
                          <span className="ff__box" aria-hidden="true"><Check /></span>
                          <span>{o.label}{blocked && <em className="ff__opt"> — needs the medicine reminder consent above</em>}</span>
                        </label>
                      );
                    })}
                  </div>
                  <Err id="pc-err-updateTypes" msg={errors.updateTypes} />
                </fieldset>
              </div>
            )}
          </div>

          <div className="pc-withdraw">
            <p><strong>You can change your mind at any time.</strong> Once calls begin, just say “stop” on any call. You can also withdraw on our <a className="link" href="/data-deletion">Data Requests</a> page{supportEmail ? <> or by emailing <a className="link" href={`mailto:${supportEmail}`}>{supportEmail}</a></> : ""}. Withdrawing doesn’t affect anything done before.</p>
          </div>

          <ProblemNote problem={problem} what="consent" />

          <button type="submit" className="btn btn--solid btn--lg btn--block" disabled={sending}>
            {sending ? <><Loader2 className="spin" aria-hidden="true" /> Saving…</> : "Give my consent"}
          </button>
          <p className="ff__privacy">Nothing starts yet. Before any call, Thunai will confirm with you by phone. <a className="link" href="/privacy-policy">Privacy Policy</a></p>
        </>
      )}
    </form>
  );
}
