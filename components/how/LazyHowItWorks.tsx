"use client";
import { lazyOnVisible } from "../ui/lazyOnVisible";
export const LazyHowItWorks = lazyOnVisible("how", () => import("./HowItWorks").then(m => m.HowItWorks));
