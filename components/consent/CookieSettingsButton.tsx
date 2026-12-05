"use client";

import { useCookieConsent } from "./CookieConsent";

/** Persistent “Cookie Settings” link for every footer. */
export function CookieSettingsButton({ className = "" }: { className?: string }) {
  const { openSettings } = useCookieConsent();
  return <button type="button" className={`cookie-settings ${className}`.trim()} onClick={openSettings}>Cookie Settings</button>;
}
