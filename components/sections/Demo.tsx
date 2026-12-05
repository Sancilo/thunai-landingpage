import { ShieldCheck, Sparkles } from "lucide-react";
import { demoAudio, modelLabel } from "@/lib/demo-audio";
import { d } from "@/lib/style";
import { Eyebrow } from "../BrandMark";
import { LazyConversationDemo } from "../demo/LazyConversationDemo";

export function Demo() {
  const recorded = Object.keys(demoAudio.tracks).length > 0;
  return (
    <section className="sect demo" id="demo" aria-labelledby="demo-title">
      <div className="demo__wash" aria-hidden="true"><span className="orb orb--d" data-par="0.06" suppressHydrationWarning /></div>
      <div className="shell">
        <header className="sect__head sect__head--center">
          <Eyebrow>Product demo · scripted, not a live call</Eyebrow>
          <h2 className="h2 reveal" id="demo-title" style={d(".06s")}>
            Listen to a gentle check-in<br />with <span lang="ta" className="h2__ta">அம்மா</span>.
          </h2>
          <p className="lede reveal" style={d(".1s")}>
            A short check-in call — warm, patient and respectful — in Tamil, Telugu, Kannada, Malayalam,
            Hindi, Bengali or English. Pick a language and press play.
          </p>
        </header>

        <div className="reveal" style={d(".14s")}>
          <LazyConversationDemo />
        </div>

        <div className="demo__notes reveal" style={d(".1s")}>
          <p className="note-line">
            <Sparkles aria-hidden="true" />
            <span>
              <strong>This is a product demo.</strong> The conversation is scripted, and nothing plays until you press
              Play. {recorded
                ? `Both voices were recorded in advance with ${modelLabel} — synthetic voices, not real people.`
                : "Thunai’s lines will be spoken by a synthetic voice recorded in advance — never a real person."}{" "}
              No real call is placed, and no calling service is connected to this page.
            </span>
          </p>
          <p className="note-line">
            <ShieldCheck aria-hidden="true" />
            <span>
              <strong>Medical safety.</strong> Thunai only reminds parents about medicine schedules entered by family or an
              authorised caregiver. It never recommends medicines, doses or treatment — and parents can always say
              they haven’t taken a medicine, or would rather not answer.
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
