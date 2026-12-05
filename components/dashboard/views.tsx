import {
  AlertCircle, AudioLines, BellRing, CalendarClock, CalendarDays, Check, CheckCheck, Circle, ClipboardList,
  Clock, HeartHandshake, Languages, Lock, MessageCircleHeart, Minus, PhoneCall, PhoneForwarded, PhoneMissed,
  Pill, RefreshCw, RotateCcw, ShieldCheck, Soup, Users,
} from "lucide-react";
import { CountUp } from "./CountUp";
import { Requests } from "./Requests";

/* Everything in this file is fictional sample data for the preview. "Today" is Sunday. */

const DAYS = ["M", "T", "W", "T", "F", "S", "S"] as const;

/* ───────────── Overview ───────────── */

const STATS = [
  { k: "Scheduled", sub: "this week", v: 14, icon: CalendarClock },
  { k: "Completed", sub: "this week", v: 11, icon: CheckCheck },
  { k: "Missed",    sub: "answered on retry", v: 1, icon: PhoneMissed, tone: "flag" },
  { k: "Requests",  sub: "from Amma", v: 2, icon: MessageCircleHeart },
] as const;

const CALLS = [
  { time: "9:00 AM", label: "Morning check-in", status: "Completed", detail: "6 min · cheerful", tone: "ok" },
  { time: "6:30 PM", label: "Evening check-in", status: "Scheduled", detail: "in 4 hours", tone: "soft" },
  { time: "Yesterday 6:30 PM", label: "Evening check-in", status: "Missed", detail: "answered on retry at 6:45", tone: "flag" },
] as const;

const MEDS = [
  { time: "8:00 AM", label: "Morning tablet", status: "Taken", note: "as Amma reported", tone: "ok" },
  { time: "1:30 PM", label: "After-lunch tablet", status: "Reminded", note: "during lunch check-in", tone: "info" },
  { time: "9:00 PM", label: "Night tablet", status: "Upcoming", note: "evening call", tone: "soft" },
] as const;

const MEALS_WEEK = [3, 3, 2, 3, 3, 3, 2] as const;

const NOTES = [
  { icon: RefreshCw, text: "Refill soon — morning tablet, about 5 days left (based on the quantity you entered)", when: "Today", tone: "info" },
  { icon: PhoneMissed, text: "Evening call missed yesterday at 6:30 PM — Amma answered the retry at 6:45", when: "Yesterday", tone: "flag" },
  { icon: Users, text: "Weekly summary shared with Arjun and Kavya", when: "Sunday", tone: "ok" },
] as const;

export function OverviewView() {
  return (
    <>
      <ul className="dstats">
        {STATS.map(s => (
          <li key={s.k} className={`dstat ${"tone" in s ? `dstat--${s.tone}` : ""}`}>
            <s.icon aria-hidden="true" />
            <strong><CountUp to={s.v} /></strong>
            <span>{s.k}</span>
            <em>{s.sub}</em>
          </li>
        ))}
      </ul>

      <div className="dgrid">
        <section className="dcard">
          <h3><PhoneCall aria-hidden="true" /> Calls</h3>
          <ul className="drows">
            {CALLS.map(c => (
              <li key={c.time}>
                <span className="drows__t">{c.time}</span>
                <span className="drows__m"><strong>{c.label}</strong><em>{c.detail}</em></span>
                <span className={`pill pill--${c.tone}`}>{c.status}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="dcard">
          <h3><Pill aria-hidden="true" /> Medicine reminders</h3>
          <ul className="drows">
            {MEDS.map(m => (
              <li key={m.time}>
                <span className="drows__t">{m.time}</span>
                <span className="drows__m"><strong>{m.label}</strong><em>{m.note}</em></span>
                <span className={`pill pill--${m.tone}`}>{m.status}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="dcard">
          <h3><Soup aria-hidden="true" /> Meal check-ins</h3>
          <div className="meals">
            <span className="meal is-ok"><Check aria-hidden="true" /> Breakfast</span>
            <span className="meal is-ok"><Check aria-hidden="true" /> Lunch</span>
            <span className="meal">Dinner · 6:30 PM</span>
          </div>
          <div className="week" aria-label="Meals checked in this week">
            {MEALS_WEEK.map((n, i) => (
              <span key={i} className="week__d">
                <span className="week__dots">{[0, 1, 2].map(k => <i key={k} className={k < n ? "on" : ""} />)}</span>
                {DAYS[i]}
              </span>
            ))}
          </div>
        </section>

        <section className="dcard">
          <h3><MessageCircleHeart aria-hidden="true" /> Parent requests</h3>
          <Requests />
        </section>

        <section className="dcard dcard--wide">
          <h3><BellRing aria-hidden="true" /> Family notifications</h3>
          <ul className="notes">
            {NOTES.map(n => (
              <li key={n.text} className={`notes__i notes__i--${n.tone}`}>
                <span className="notes__ico">{n.tone === "flag" ? <AlertCircle aria-hidden="true" /> : <n.icon aria-hidden="true" />}</span>
                <span>{n.text}</span>
                <em>{n.when}</em>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}

/* ───────────── shared: a week of status marks ───────────── */

type Mark = "ok" | "retry" | "skip" | "next" | "flag";
const MARK: Record<Mark, { icon: typeof Check; label: string }> = {
  ok:    { icon: Check, label: "done" },
  retry: { icon: RotateCcw, label: "answered on retry" },
  skip:  { icon: Minus, label: "skipped" },
  next:  { icon: Circle, label: "still to come" },
  flag:  { icon: AlertCircle, label: "not yet" },
};

function Marks({ marks, label }: { marks: readonly Mark[]; label: string }) {
  return (
    <span className="marks" role="img" aria-label={`${label}: ${marks.map((m, i) => `${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i]} ${MARK[m].label}`).join(", ")}`}>
      {marks.map((m, i) => { const I = MARK[m].icon; return <i key={i} className={`mark mark--${m}`}><I aria-hidden="true" /></i>; })}
    </span>
  );
}

function DayHead() {
  return <span className="marks marks--head" aria-hidden="true">{DAYS.map((d, i) => <i key={i}>{d}</i>)}</span>;
}

/* ───────────── Calls ───────────── */

/* 14 check-ins this week: 11 completed, 1 answered on retry, 1 skipped at Amma's request, 1 still to come */
const CALL_WEEK = {
  morning: ["ok", "ok", "ok", "ok", "ok", "ok", "ok"],
  evening: ["ok", "ok", "skip", "ok", "ok", "retry", "next"],
} as const;

const CALL_PLAN = [
  { icon: Clock, k: "Check-ins", v: "9:00 AM and 6:30 PM, every day" },
  { icon: Pill, k: "Reminder call", v: "1:30 PM — a one-minute nudge for the after-lunch tablet" },
  { icon: Languages, k: "Language", v: <><span lang="ta">தமிழ்</span> Tamil, mixed with English the way Amma speaks</> },
  { icon: AudioLines, k: "Voice", v: "Thunai — calm, soft and unhurried" },
  { icon: PhoneForwarded, k: "If she doesn’t answer", v: "One gentle retry after 15 minutes, then Priya is told" },
] as const;

const SUMMARIES = [
  { when: "Today · 9:00 AM", what: "Morning check-in · 6 min · cheerful", text: "Slept well. Knee a little sore after her walk. Idli for breakfast, and she said she took the morning tablet. Asked for Arjun to call on Sunday." },
  { when: "Yesterday · 6:45 PM", what: "Evening check-in · answered on retry · 5 min", text: "Was at the neighbour’s house when the first call came. Lunch and dinner done. Watching her serial tonight." },
  { when: "Friday · 6:30 PM", what: "Evening check-in · 4 min", text: "All well.", private: true },
  { when: "Wednesday · 6:30 PM", what: "Evening check-in · skipped", text: "Amma said on the morning call that she’d be at the temple for the evening pooja." },
] as const;

export function CallsView() {
  return (
    <div className="dgrid">
      <section className="dcard">
        <h3><CalendarDays aria-hidden="true" /> This week’s check-ins</h3>
        <div className="mgrid">
          <span />
          <DayHead />
          <span className="mgrid__k">9:00 AM</span>
          <Marks marks={CALL_WEEK.morning} label="Morning check-ins" />
          <span className="mgrid__k">6:30 PM</span>
          <Marks marks={CALL_WEEK.evening} label="Evening check-ins" />
        </div>
        <ul className="legend">
          <li><i className="mark mark--ok"><Check aria-hidden="true" /></i> 11 completed</li>
          <li><i className="mark mark--retry"><RotateCcw aria-hidden="true" /></i> 1 on retry</li>
          <li><i className="mark mark--skip"><Minus aria-hidden="true" /></i> 1 skipped, at Amma’s request</li>
          <li><i className="mark mark--next"><Circle aria-hidden="true" /></i> 1 this evening</li>
        </ul>
      </section>

      <section className="dcard">
        <h3><PhoneCall aria-hidden="true" /> Call plan</h3>
        <dl className="dset">
          {CALL_PLAN.map(p => (
            <div key={p.k}>
              <dt><p.icon aria-hidden="true" /> {p.k}</dt>
              <dd>{p.v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="dcard dcard--wide">
        <h3><ClipboardList aria-hidden="true" /> Recent call summaries</h3>
        <ul className="sums">
          {SUMMARIES.map(s => (
            <li key={s.when}>
              <span className="sums__h"><strong>{s.when}</strong><em>{s.what}</em></span>
              <p>
                {s.text}
                {"private" in s && <span className="sums__lock"><Lock aria-hidden="true" /> Amma asked to keep the rest between her and Thunai.</span>}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/* ───────────── Medicines ───────────── */

/* "Taken" is always what Amma said on a call. Thursday's "not yet" was passed on to Priya. */
const MED_WEEK = [
  { name: "Morning tablet", when: "8:00 AM · reminded on the morning call", marks: ["ok", "ok", "ok", "ok", "ok", "ok", "ok"] },
  { name: "After-lunch tablet", when: "1:30 PM · reminder call", marks: ["ok", "ok", "ok", "flag", "ok", "ok", "next"] },
  { name: "Night tablet", when: "9:00 PM · reminded on the evening call", marks: ["ok", "ok", "skip", "ok", "ok", "ok", "next"] },
] as const;

const REFILLS = [
  { name: "Morning tablet", days: 5, of: 30, tone: "info", note: "Refill soon — Priya reminded today" },
  { name: "After-lunch tablet", days: 18, of: 30, tone: "ok", note: "About 18 days left" },
  { name: "Night tablet", days: 22, of: 30, tone: "ok", note: "About 22 days left" },
] as const;

export function MedicinesView() {
  return (
    <div className="dgrid">
      <section className="dcard dcard--wide">
        <h3><Pill aria-hidden="true" /> This week, as Amma reported</h3>
        <div className="mgrid mgrid--meds">
          <span />
          <DayHead />
          {MED_WEEK.map(m => (
            <div key={m.name} className="mgrid__row">
              <span className="mgrid__k"><strong>{m.name}</strong><em>{m.when}</em></span>
              <Marks marks={m.marks} label={m.name} />
            </div>
          ))}
        </div>
        <ul className="legend">
          <li><i className="mark mark--ok"><Check aria-hidden="true" /></i> taken, as she said</li>
          <li><i className="mark mark--flag"><AlertCircle aria-hidden="true" /></i> “not yet” — Priya was told</li>
          <li><i className="mark mark--skip"><Minus aria-hidden="true" /></i> no call that evening</li>
          <li><i className="mark mark--next"><Circle aria-hidden="true" /></i> still to come today</li>
        </ul>
      </section>

      <section className="dcard">
        <h3><RefreshCw aria-hidden="true" /> Refills</h3>
        <ul className="refills">
          {REFILLS.map(r => (
            <li key={r.name}>
              <span className="refills__h"><strong>{r.name}</strong><em>{r.note}</em></span>
              <span className={`refills__bar refills__bar--${r.tone}`}><i style={{ width: `${(r.days / r.of) * 100}%` }} /></span>
            </li>
          ))}
        </ul>
        <p className="dnote">Counted from the quantity Priya entered.</p>
      </section>

      <section className="dcard">
        <h3><ShieldCheck aria-hidden="true" /> Where the schedule comes from</h3>
        <ul className="ticks">
          <li><Check aria-hidden="true" /> Entered by Priya from Amma’s doctor’s prescription</li>
          <li><Check aria-hidden="true" /> Thunai only follows it — it never suggests medicines, doses or changes</li>
          <li><Check aria-hidden="true" /> If Amma says “not yet”, Thunai tells the family and gives no advice</li>
        </ul>
      </section>
    </div>
  );
}

/* ───────────── Family ───────────── */

const PEOPLE = [
  { i: "P", name: "Priya", role: "Daughter · Singapore", note: "Manages Amma’s schedule", you: true },
  { i: "A", name: "Arjun", role: "Son · Dubai", note: "Weekly summary and alerts" },
  { i: "K", name: "Kavya", role: "Granddaughter · Chennai", note: "Weekly summary" },
  { i: "அ", name: "Amma", role: "Kamala · Coimbatore", note: "The one Thunai calls", amma: true },
] as const;

/* who hears what: Priya · Arjun · Kavya */
const UPDATES = [
  ["Daily call summary", [true, false, false]],
  ["Missed-call alert", [true, true, false]],
  ["Medicine “not yet”", [true, false, false]],
  ["Requests from Amma", [true, true, false]],
  ["Weekly summary", [true, true, true]],
] as const;

export function FamilyView() {
  return (
    <div className="dgrid">
      <section className="dcard dcard--wide">
        <h3><Users aria-hidden="true" /> Family circle</h3>
        <ul className="people">
          {PEOPLE.map(p => (
            <li key={p.name} className={"amma" in p ? "is-amma" : ""}>
              <span className="people__av" lang={"amma" in p ? "ta" : undefined} aria-hidden="true">{p.i}</span>
              <span className="people__m">
                <strong>{p.name}{"you" in p && <span className="people__you">You</span>}</strong>
                <em>{p.role}</em>
                <span>{p.note}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="dcard">
        <h3><BellRing aria-hidden="true" /> Who hears what</h3>
        <table className="who">
          <thead>
            <tr><th scope="col"><span className="sr-only">Update</span></th><th scope="col">Priya</th><th scope="col">Arjun</th><th scope="col">Kavya</th></tr>
          </thead>
          <tbody>
            {UPDATES.map(([k, gets]) => (
              <tr key={k}>
                <th scope="row">{k}</th>
                {gets.map((g, i) => (
                  <td key={i}>{g ? <><Check aria-hidden="true" /><span className="sr-only">Yes</span></> : <><Minus aria-hidden="true" className="who__no" /><span className="sr-only">No</span></>}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="dcard">
        <h3><HeartHandshake aria-hidden="true" /> Amma’s say</h3>
        <ul className="ticks">
          <li><Check aria-hidden="true" /> She agreed to the calls herself, on her first call</li>
          <li><Check aria-hidden="true" /> She can pause or stop any call, any time, just by saying so</li>
          <li><Check aria-hidden="true" /> What she asks to keep private stays between her and Thunai</li>
          <li><Check aria-hidden="true" /> Priya gets a fuller note; the weekly summary is a short “all well”</li>
        </ul>
      </section>
    </div>
  );
}
