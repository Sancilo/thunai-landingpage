import { Clock } from "lucide-react";
import { Logo } from "../ui/Logo";
import { DashTabs } from "./DashTabs";
import { CallsView, FamilyView, MedicinesView, OverviewView } from "./views";

/* Everything in the dashboard preview is fictional sample data. */

export function DashboardPreview() {
  return (
    <DashTabs
      brand={<span className="dash__brand"><Logo size={56} alt="" /> Thunai <em>Family</em></span>}
      end={<><span className="demo-tag">Demo</span><span className="dash__me" aria-hidden="true">P</span></>}
      profile={
        <aside className="dcard dash__profile">
          <div className="prof__head">
            <span className="prof__av" lang="ta">அ</span>
            <div>
              <strong>Kamala Ramaswamy</strong>
              <span>Amma · 72 · Coimbatore</span>
            </div>
          </div>
          <dl className="prof__dl">
            <div><dt>Language</dt><dd><span lang="ta">தமிழ்</span> Tamil</dd></div>
            <div><dt>Daily calls</dt><dd>9:00 AM · 6:30 PM</dd></div>
            <div><dt>Medicine schedule</dt><dd>Entered by Priya from her doctor’s prescription</dd></div>
            <div><dt>Family</dt><dd>Priya · Arjun · Kavya</dd></div>
          </dl>
          <p className="prof__next"><Clock aria-hidden="true" /> Next call today at <strong>6:30 PM</strong></p>
        </aside>
      }
      views={[
        { id: "overview", label: "Overview", content: <OverviewView /> },
        { id: "calls", label: "Calls", content: <CallsView /> },
        { id: "medicines", label: "Medicines", content: <MedicinesView /> },
        { id: "family", label: "Family", content: <FamilyView /> },
      ]}
    />
  );
}
