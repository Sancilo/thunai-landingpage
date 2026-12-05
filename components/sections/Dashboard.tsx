import { d } from "@/lib/style";
import { Eyebrow } from "../BrandMark";
import { DashboardPreview } from "../dashboard/DashboardPreview";

export function Dashboard() {
  return (
    <section className="sect dashsec" id="dashboard" aria-labelledby="dash-title">
      <div className="shell">
        <header className="sect__head sect__head--center">
          <Eyebrow>Family dashboard preview</Eyebrow>
          <h2 className="h2 reveal" id="dash-title" style={d(".06s")}>Amma’s day, at a glance —<br /><em>wherever you are.</em></h2>
          <p className="lede reveal" style={d(".1s")}>
            Calls, reminders, meals and requests in one calm place. Not a wall of charts — just what a thoughtful
            sibling would tell you.
          </p>
        </header>
        <div className="dash__stage">
          <DashboardPreview />
        </div>
        <p className="dash__caption">All names, numbers and health details shown are fictional <strong>demo data</strong>.</p>
      </div>
    </section>
  );
}
