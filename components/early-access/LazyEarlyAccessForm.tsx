"use client";
import { lazyOnVisible } from "../ui/lazyOnVisible";
export const LazyEarlyAccessForm = lazyOnVisible("early-access", () => import("./EarlyAccessForm").then(m => m.EarlyAccessForm));
