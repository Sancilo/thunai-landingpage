import {
  BellRing, HeartPulse, Languages, MessageCircleHeart, PhoneMissed, Pill, RefreshCw, Soup,
} from "lucide-react";
import type { ReactNode } from "react";
import { d } from "@/lib/style";
import { TiltGroup } from "./TiltGroup";

type Feature = { icon: ReactNode; t: string; p: string; ex: ReactNode; accent?: "gold" | "sage" };

const FEATURES: Feature[] = [
  {
    icon: <Languages />, t: "Native Language Voice Calls", accent: "gold",
    p: "Warm, patient calls in their own language, on any phone — no app, no smartphone needed.",
    ex: <span className="fx__langs"><span lang="ta">தமிழ்</span><span lang="ml">മലയാളം</span><span>English</span><span lang="te">తెలుగు</span><span lang="hi">हिन्दी</span><span lang="kn">ಕನ್ನಡ</span></span>,
  },
  {
    icon: <Pill />, t: "Medicine Schedule Reminders",
    p: "Gentle reminders that follow the schedule set by family or an authorised caregiver — never Thunai’s own advice.",
    ex: <>8:00 AM · Morning tablet · <em>set by Priya</em></>,
  },
  {
    icon: <HeartPulse />, t: "Daily Well-being Check-ins",
    p: "“How did you sleep?” “How is the knee today?” Small questions that notice when something changes.",
    ex: <>Slept well · knee a little sore</>,
  },
  {
    icon: <Soup />, t: "Meal Check-ins",
    p: "A kind word about breakfast, lunch and dinner — and a note to you if meals start being skipped.",
    ex: <>Breakfast ✓ · Lunch ✓ · Dinner at 6:30 PM</>,
  },
  {
    icon: <MessageCircleHeart />, t: "Parent Requests", accent: "sage",
    p: "Amma can ask for anything — a call from her grandson, help booking a check-up — and it reaches you.",
    ex: <>“Ask Arjun to call me on Sunday.”</>,
  },
  {
    icon: <PhoneMissed />, t: "Missed Call Notifications",
    p: "If a call isn’t answered, Thunai tries again gently — and tells you if it still can’t reach them.",
    ex: <>6:30 PM missed · answered on retry at 6:45</>,
  },
  {
    icon: <BellRing />, t: "Family Updates",
    p: "A short, human summary after every call, shared with the siblings and relatives you choose.",
    ex: <>Shared with Priya · Arjun · Kavya</>,
  },
  {
    icon: <RefreshCw />, t: "Medicine Refill Reminders",
    p: "Know before a strip runs out, based on the quantities you enter — so there’s time to reorder.",
    ex: <>Morning tablet · about 5 days left</>,
  },
];

export function FeatureCards() {
  return (
    <TiltGroup className="fgrid">
      {FEATURES.map((f, i) => (
        <li key={f.t} className={`fx ${f.accent ? `fx--${f.accent}` : ""} reveal`} style={d(`${(i % 4) * 0.07}s`)}>
          <div className="fx__in">
            <span className="fx__glare" aria-hidden="true" />
            <span className="fx__ico" aria-hidden="true">{f.icon}</span>
            <h3>{f.t}</h3>
            <p>{f.p}</p>
            <p className="fx__ex">{f.ex}</p>
          </div>
        </li>
      ))}
    </TiltGroup>
  );
}
