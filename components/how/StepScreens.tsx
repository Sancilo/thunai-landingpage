import { Check, ChevronRight } from "lucide-react";
import { StatusBar } from "../ui/Phone3D";

/* Four small app screens that illustrate each setup step. Sized in cqw so they
   fit both the 3D phone and the flat mobile cards. */

function Head({ step, title }: { step: string; title: string }) {
  return (
    <div className="ss__head">
      <span className="ss__step">Step {step} of 04</span>
      <strong className="ss__title">{title}</strong>
    </div>
  );
}

export function AddParentScreen() {
  return (
    <div className="ss">
      <StatusBar />
      <Head step="01" title="Add your parent" />
      <div className="ss__fields">
        {[
          ["Name", "Kamala"],
          ["You call her", "Amma"],
          ["Mobile", "+91 98••• ••210"],
          ["City", "Coimbatore"],
        ].map(([k, v]) => (
          <div className="ss__field" key={k}><span>{k}</span><strong>{v}</strong></div>
        ))}
      </div>
      <p className="ss__hint">Anything Thunai should know? “Her morning walk, her grandson Arjun.”</p>
      <span className="ss__cta">Continue <ChevronRight /></span>
    </div>
  );
}

export function LanguageScreen() {
  const langs: [string, string, string][] = [
    ["ta", "தமிழ்", "Tamil"], ["ml", "മലയാളം", "Malayalam"], ["en", "English", "English"],
    ["te", "తెలుగు", "Telugu"], ["hi", "हिन्दी", "Hindi"], ["kn", "ಕನ್ನಡ", "Kannada"],
  ];
  return (
    <div className="ss">
      <StatusBar />
      <Head step="02" title="Preferred language" />
      <ul className="ss__langs">
        {langs.map(([code, name, en]) => (
          <li key={code} className={code === "ta" ? "is-on" : ""}>
            <span lang={code}>{name}</span>
            <em>{en}</em>
            <i>{code === "ta" && <Check />}</i>
          </li>
        ))}
      </ul>
      <p className="ss__bubble" lang="ta">வணக்கம் அம்மா, எப்படி இருக்கீங்க?</p>
    </div>
  );
}

export function ScheduleScreen() {
  return (
    <div className="ss">
      <StatusBar />
      <Head step="03" title="Calling schedule" />
      <p className="ss__k">Daily calls</p>
      <div className="ss__chips"><span>9:00 AM</span><span>6:30 PM</span><span className="is-add">+ Add</span></div>
      <p className="ss__k">Medicine schedule <em>from her doctor’s prescription</em></p>
      <div className="ss__rows">
        <div><span>Morning tablet</span><strong>8:00 AM</strong></div>
        <div><span>After-lunch tablet</span><strong>1:30 PM</strong></div>
      </div>
      <p className="ss__k">Meal check-ins</p>
      <div className="ss__toggles">
        {["Breakfast", "Lunch", "Dinner"].map(m => (
          <div key={m}><span>{m}</span><i className="tog is-on" /></div>
        ))}
      </div>
    </div>
  );
}

export function UpdatesScreen() {
  return (
    <div className="ss">
      <StatusBar />
      <Head step="04" title="Family updates" />
      <div className="ss__feed">
        <div className="ss__card">
          <span className="ss__t">Today · 9:06 AM</span>
          <strong>Call with Amma · 6 min</strong>
          <p>She sounded cheerful and slept well.</p>
          <div className="ss__tags"><span>Tablet ✓</span><span>Breakfast ✓</span></div>
        </div>
        <div className="ss__card ss__card--req">
          <span className="ss__t">Request</span>
          <strong>“Ask Arjun to call me on Sunday.”</strong>
        </div>
        <div className="ss__card ss__card--soft">
          <span className="ss__t">Shared with</span>
          <strong>Priya · Arjun · Kavya</strong>
        </div>
      </div>
    </div>
  );
}
