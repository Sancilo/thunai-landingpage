"use client";

import { AlertCircle, Clock, CloudOff, WifiOff } from "lucide-react";

export type Problem = "not_configured" | "server" | "network" | "rate_limited" | null;

export function Err({ id, msg }: { id: string; msg?: string[] }) {
  if (!msg?.length) return null;
  return <p className="ff__err" id={id}><AlertCircle aria-hidden="true" />{msg[0]}</p>;
}

/** Honest failure messages — nothing is ever reported as saved unless it was. */
export function ProblemNote({ problem, what }: { problem: Problem; what: string }) {
  if (!problem) return null;
  return (
    <div className={`ff__problem-in ff__problem--${problem}`} role="alert">
      {problem === "not_configured" && <><CloudOff aria-hidden="true" /><span><strong>Your {what} was not saved.</strong> This form isn’t connected to our database yet, so nothing has been stored.</span></>}
      {problem === "server" && <><AlertCircle aria-hidden="true" /><span><strong>Something went wrong on our side, and your {what} was not saved.</strong> Please try again in a moment.</span></>}
      {problem === "rate_limited" && <><Clock aria-hidden="true" /><span><strong>Too many attempts from your connection.</strong> Please wait a few minutes — your answers are still here.</span></>}
      {problem === "network" && <><WifiOff aria-hidden="true" /><span><strong>We couldn’t reach the server.</strong> Check your connection and try again — your answers are still here.</span></>}
    </div>
  );
}

export async function submit(url: string, body: unknown): Promise<{ status: number; data: Record<string, unknown> } | null> {
  try {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return { status: res.status, data: await res.json().catch(() => ({})) };
  } catch {
    return null;
  }
}

export const problemFrom = (status: number, data: Record<string, unknown>): Problem =>
  status === 503 && data.error === "not_configured" ? "not_configured" : status === 429 ? "rate_limited" : "server";
