"use client";

import { AnimatePresence, m } from "motion/react";
import { BellRing, CalendarClock, Languages, UserRoundPlus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Phone3D } from "../ui/Phone3D";
import { AddParentScreen, LanguageScreen, ScheduleScreen, UpdatesScreen } from "./StepScreens";

const STEPS = [
  {
    n: "01", icon: UserRoundPlus, Screen: AddParentScreen,
    t: "Add your parent",
    p: "Their name, number and city — and the small things that matter to them, like the morning walk or a grandchild’s name.",
  },
  {
    n: "02", icon: Languages, Screen: LanguageScreen,
    t: "Choose their preferred language",
    p: "Tamil, Malayalam, English, Telugu, Hindi or Kannada — spoken the respectful, everyday way they speak at home.",
  },
  {
    n: "03", icon: CalendarClock, Screen: ScheduleScreen,
    t: "Set their calling schedule",
    p: "Choose call times and meal check-ins, and enter the medicine schedule from their doctor or caregiver. Thunai only reminds — it never advises.",
  },
  {
    n: "04", icon: BellRing, Screen: UpdatesScreen,
    t: "Receive meaningful family updates",
    p: "A short, human summary after every call — and an alert straight away if a call is missed or something needs you.",
  },
];

export function HowItWorks() {
  const [active, setActive] = useState(0);
  const list = useRef<HTMLOListElement>(null);

  // the step crossing the middle of the viewport drives the sticky phone
  useEffect(() => {
    const items = list.current?.querySelectorAll<HTMLElement>("[data-step]");
    if (!items) return;
    const io = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.step)); }),
      { rootMargin: "-46% 0px -46% 0px" },
    );
    items.forEach(el => io.observe(el));
    return () => io.disconnect();
  }, []);

  const ActiveScreen = STEPS[active].Screen;

  return (
    <div className="how__grid">
      <div className="how__visual" aria-hidden="true">
        <div className="how__sticky">
          <Phone3D className="p3d--how" pose={{ x: 5, y: -12, z: 1 }} decorative>
            {/* screens cross-fade (old and new overlap) so there is never a blank moment */}
            <AnimatePresence initial={false}>
              <m.div
                key={active}
                className="how__screen"
                initial={{ opacity: 0, x: 14, scale: 0.985 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: -14, scale: 0.985 }}
                transition={{ duration: 0.6, ease: [0.22, 0.8, 0.24, 1] }}
              >
                <ActiveScreen />
              </m.div>
            </AnimatePresence>
          </Phone3D>
        </div>
      </div>

      <ol className="how__steps" ref={list}>
        {/* progress rail: a CSS scroll-driven animation — no JavaScript measuring layout */}
        <span className="how__rail" aria-hidden="true"><i /></span>
        {STEPS.map(({ n, icon: Icon, t, p, Screen }, i) => (
          // className stays fixed: the scroll reveal adds "is-in" to it, and a className that
          // changed with the active step made React wipe that out, hiding steps already shown.
          // (suppressHydrationWarning: the reveal can add "is-in" before this lazily hydrated section hydrates)
          <li key={n} data-step={i} data-active={i === active} className="hstep reveal" suppressHydrationWarning>
            <span className="hstep__node" aria-hidden="true"><Icon /></span>
            <span className="hstep__n" aria-hidden="true">{n}</span>
            <h3>{t}</h3>
            <p>{p}</p>
            {/* on small screens each step shows its own screen inline */}
            <div className="hstep__mini" aria-hidden="true"><Screen /></div>
          </li>
        ))}
      </ol>
    </div>
  );
}
